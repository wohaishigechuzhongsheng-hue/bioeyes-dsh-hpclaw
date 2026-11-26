import crypto from 'node:crypto';
import net from 'node:net';

const COOKIE_NAME = 'hpclaw_team_session';
const TICKET_TTL_MS = 60_000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_TICKETS = 32;
const MAX_SESSIONS = 64;
export const DSH_DEFAULT_MODEL_ALIAS = 'dsh-default';

function digest(value) {
  return crypto.createHash('sha256').update(value).digest();
}

function constantTimeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  return crypto.timingSafeEqual(digest(left), digest(right));
}

function validSecret(value, name) {
  if (typeof value !== 'string' || value.length < 16 || value.length > 4096 || /[\r\n\0]/.test(value)) {
    throw new TypeError(`${name} must be a 16-4096 character secret`);
  }
  return value;
}

function localHttpUrl(value, name, allowPath) {
  let url;
  try { url = new URL(value); } catch { throw new TypeError(`${name} must be an HTTP localhost URL`); }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const local = host === 'localhost' || host === '::1'
    || (net.isIPv4(host) && Number(host.split('.')[0]) === 127);
  if (!local || url.protocol !== 'http:' || url.username || url.password || url.search || url.hash
    || (!allowPath && url.pathname !== '/')) {
    throw new TypeError(`${name} must be an HTTP localhost URL without credentials, query or fragment`);
  }
  return url;
}

function readCookie(header) {
  if (typeof header !== 'string' || header.length > 8192) return '';
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== COOKIE_NAME) continue;
    const value = part.slice(separator + 1).trim();
    return /^[A-Za-z0-9_-]{32,128}$/.test(value) ? value : '';
  }
  return '';
}

function isLoopback(address) {
  if (typeof address !== 'string') return false;
  const normalized = address.toLowerCase().split('%')[0];
  if (normalized === '::1') return true;
  const ipv4 = normalized.startsWith('::ffff:') ? normalized.slice(7) : normalized;
  return net.isIPv4(ipv4) && Number(ipv4.split('.')[0]) === 127;
}

function sendJson(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

function requestPath(req) {
  if (typeof req.path === 'string') return req.path;
  try { return new URL(req.url || '/', 'http://localhost').pathname; } catch { return '/'; }
}

function header(req, name) {
  if (typeof req.get === 'function') return req.get(name);
  return req.headers?.[name.toLowerCase()];
}

function configFromEnv(env = process.env) {
  return {
    gatewayOrigin: env.HPCLAW_TEAM_GATEWAY_ORIGIN,
    gatewayToken: env.HPCLAW_TEAM_GATEWAY_TOKEN,
  };
}

/**
 * Use the private gateway's alias for the model selected by the DSH host.
 */
export function createTeamProfile(_input, override = undefined) {
  const config = override || configFromEnv();
  const gateway = localHttpUrl(config.gatewayOrigin, 'gatewayOrigin', true);
  const gatewayToken = validSecret(config.gatewayToken, 'gatewayToken');
  return {
    provider: 'custom-openai',
    baseUrl: `${gateway.origin}${gateway.pathname.replace(/\/+$/, '')}`,
    model: DSH_DEFAULT_MODEL_ALIAS,
    apiKey: gatewayToken,
  };
}

/**
 * Express-compatible loopback gate for the isolated HPClaw team service.
 * The middleware never reads the request body, so streaming, multipart and
 * Socket.IO polling requests remain owned by their normal handlers.
 */
export function createTeamAdapter({
  token,
  gatewayOrigin,
  gatewayToken,
  serverOrigin,
  now = Date.now,
} = {}) {
  token = validSecret(token, 'token');
  gatewayToken = validSecret(gatewayToken, 'gatewayToken');
  const serverUrl = localHttpUrl(serverOrigin, 'serverOrigin', false);
  localHttpUrl(gatewayOrigin, 'gatewayOrigin', true);

  const tickets = new Map(); // ticket digest -> expiry
  const sessions = new Map(); // cookie-token digest -> expiry
  let stopped = false;

  function prune() {
    const time = now();
    for (const [key, expiresAt] of tickets) if (expiresAt <= time) tickets.delete(key);
    for (const [key, expiresAt] of sessions) if (expiresAt <= time) sessions.delete(key);
  }

  function issueTicket(candidateToken) {
    if (stopped || !constantTimeEqual(candidateToken, token)) return null;
    prune();
    if (tickets.size >= MAX_TICKETS) return null;
    const ticket = crypto.randomBytes(32).toString('base64url');
    tickets.set(digest(ticket).toString('hex'), now() + TICKET_TTL_MS);
    return ticket;
  }

  function consumeTicket(ticket) {
    if (typeof ticket !== 'string' || !/^[A-Za-z0-9_-]{32,128}$/.test(ticket)) return false;
    const key = digest(ticket).toString('hex');
    const expiresAt = tickets.get(key);
    tickets.delete(key); // consume before checking/issuing a session: always one shot
    return !stopped && typeof expiresAt === 'number' && expiresAt > now();
  }

  function originAllowed(req) {
    const origin = header(req, 'Origin');
    const fetchSite = header(req, 'Sec-Fetch-Site');
    if (typeof fetchSite === 'string' && fetchSite.toLowerCase() === 'cross-site') return false;
    if (origin === undefined || origin === '') return true;
    if (typeof origin !== 'string' || origin === 'null' || origin !== serverUrl.origin) return false;
    const host = header(req, 'Host');
    return typeof host === 'string' && host.toLowerCase() === serverUrl.host.toLowerCase();
  }

  function authenticated(req) {
    const supplied = header(req, 'X-HPClaw-Team');
    if (constantTimeEqual(supplied, token)) return true;
    const cookie = readCookie(header(req, 'Cookie'));
    if (!cookie) return false;
    prune();
    const expiresAt = sessions.get(digest(cookie).toString('hex'));
    return typeof expiresAt === 'number' && expiresAt > now();
  }

  function middleware(req, res, next) {
    if (stopped) return sendJson(res, 503, { error: 'Team service unavailable' });
    if (!isLoopback(req.socket?.remoteAddress)) return sendJson(res, 403, { error: 'Loopback access required' });
    const path = requestPath(req);
    const method = String(req.method || 'GET').toUpperCase();
    // A valid one-time ticket is the cross-site bootstrap capability. All API
    // calls and mutations still require the normal same-origin fence.
    const ticketNavigation = path === '/team/open' && method === 'GET' && !header(req, 'Origin');
    if (!ticketNavigation && !originAllowed(req)) return sendJson(res, 403, { error: 'Cross-origin request denied' });
    if (path === '/healthz') return next();

    if (path === '/api/team/open' && method === 'POST') {
      const ticket = issueTicket(header(req, 'X-HPClaw-Team'));
      if (!ticket) return sendJson(res, 401, { error: 'Invalid team access token' });
      return sendJson(res, 200, { ticket });
    }

    if (path === '/team/open' && method === 'GET') {
      let ticket = '';
      try { ticket = new URL(req.originalUrl || req.url || '/', serverUrl).searchParams.get('ticket') || ''; } catch { /* invalid URL */ }
      if (!consumeTicket(ticket)) return sendJson(res, 403, { error: 'Invalid or expired ticket' });
      prune();
      if (sessions.size >= MAX_SESSIONS) return sendJson(res, 503, { error: 'Team session capacity reached' });
      const sessionToken = crypto.randomBytes(32).toString('base64url');
      sessions.set(digest(sessionToken).toString('hex'), now() + SESSION_TTL_MS);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Set-Cookie', `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_MS / 1000}`);
      res.statusCode = 303;
      res.setHeader('Location', '/');
      return res.end();
    }

    if (!authenticated(req)) return sendJson(res, 401, { error: 'Team access required' });

    if (path === '/api/team/config' && method === 'GET') {
      return sendJson(res, 200, { models: [DSH_DEFAULT_MODEL_ALIAS], defaultModel: DSH_DEFAULT_MODEL_ALIAS, sharedGateway: true });
    }
    return next();
  }

  // Socket.IO WebSocket upgrades bypass Express middleware. The host can use
  // this same predicate from Socket.IO's allowRequest hook; polling still passes
  // through middleware above.
  middleware.authorizeSocketHandshake = req => !stopped
    && isLoopback(req.socket?.remoteAddress)
    && originAllowed(req)
    && (requestPath(req) === '/healthz' || authenticated(req));

  function shutdown() {
    stopped = true;
    tickets.clear();
    sessions.clear();
  }

  return { middleware, issueTicket, shutdown };
}
