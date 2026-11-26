import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FORMAT = 'hpclaw-team-private-v1';
const AAD = Buffer.from(FORMAT, 'utf8');
const MAX_SECRET_BYTES = 64 * 1024;
const MAX_PROFILES = 64;
const SECRET_KEYS = new Set(['clusterPassword', 'savedPassword', 'totpSecret', 'totpRemember']);

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function assertKeyHex(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/i.test(value)) {
    throw new TypeError('keyHex must be exactly 32 bytes encoded as 64 hex characters');
  }
  return Buffer.from(value, 'hex');
}

function emptyVault() {
  return { version: 1, secrets: {}, profiles: [] };
}

function validateVault(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1
    || !value.secrets || typeof value.secrets !== 'object' || Array.isArray(value.secrets)
    || !Array.isArray(value.profiles)) {
    throw new Error('Invalid encrypted vault payload');
  }
  for (const [key, secret] of Object.entries(value.secrets)) {
    if (!SECRET_KEYS.has(key) || typeof secret !== 'string' || Buffer.byteLength(secret, 'utf8') > MAX_SECRET_BYTES) {
      throw new Error('Invalid encrypted vault payload');
    }
  }
  if (value.profiles.length > MAX_PROFILES) throw new Error('Invalid encrypted vault payload');
  for (const profile of value.profiles) validateStoredProfile(profile);
  return value;
}

function validateStoredProfile(profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)
    || typeof profile.id !== 'string' || typeof profile.host !== 'string'
    || typeof profile.username !== 'string' || !Number.isInteger(profile.port)
    || typeof profile.name !== 'string' || typeof profile.password !== 'string'
    || typeof profile.totpSecret !== 'string') {
    throw new Error('Invalid encrypted vault payload');
  }
}

function encryptVault(vault, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(vault), 'utf8'), cipher.final()]);
  return JSON.stringify({
    format: FORMAT,
    iv: iv.toString('base64url'),
    tag: cipher.getAuthTag().toString('base64url'),
    ciphertext: ciphertext.toString('base64url'),
  });
}

function decryptVault(text, key) {
  let envelope;
  try { envelope = JSON.parse(text); } catch { throw new Error('Encrypted vault is unreadable'); }
  if (!envelope || envelope.format !== FORMAT
    || !/^[A-Za-z0-9_-]{16}$/.test(envelope.iv || '')
    || !/^[A-Za-z0-9_-]{22}$/.test(envelope.tag || '')
    || typeof envelope.ciphertext !== 'string' || !/^[A-Za-z0-9_-]+$/.test(envelope.ciphertext)) {
    throw new Error('Encrypted vault is unreadable');
  }
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(envelope.iv, 'base64url'));
    decipher.setAAD(AAD);
    decipher.setAuthTag(Buffer.from(envelope.tag, 'base64url'));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(envelope.ciphertext, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    return validateVault(JSON.parse(plaintext));
  } catch {
    throw new Error('Encrypted vault authentication or payload validation failed');
  }
}

function atomicWrite(filePath, text, io) {
  const temporaryPath = `${filePath}.${process.pid}.${crypto.randomBytes(8).toString('hex')}.tmp`;
  let descriptor;
  try {
    io.mkdirSync(path.dirname(filePath), { recursive: true });
    descriptor = io.openSync(temporaryPath, 'wx', 0o600);
    io.writeFileSync(descriptor, text, 'utf8');
    io.fsyncSync(descriptor);
    io.closeSync(descriptor);
    descriptor = undefined;
    io.renameSync(temporaryPath, filePath);
    // Best-effort directory sync improves crash durability where supported.
    if (typeof io.openSync === 'function' && typeof io.fsyncSync === 'function') {
      try {
        const dirFd = io.openSync(path.dirname(filePath), 'r');
        try { io.fsyncSync(dirFd); } finally { io.closeSync(dirFd); }
      } catch { /* directory fsync is not supported on every Windows filesystem */ }
    }
  } catch (error) {
    if (descriptor !== undefined) {
      try { io.closeSync(descriptor); } catch { /* keep the original write error */ }
    }
    try { io.unlinkSync(temporaryPath); } catch { /* no temporary file or already removed */ }
    throw error;
  }
}

function assertPlainObject(value, message = 'Request body must be an object') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw httpError(400, message);
  return value;
}

function boundedString(value, name, maxBytes = 4096, { optional = false } = {}) {
  if (value === undefined && optional) return undefined;
  if (typeof value !== 'string' || Buffer.byteLength(value, 'utf8') > maxBytes) {
    throw httpError(400, `${name} must be a string within the size limit`);
  }
  return value;
}

function identityId(host, port, username) {
  const normalizedPort = Number(String(port).trim());
  const portKey = Number.isInteger(normalizedPort) && normalizedPort > 0
    ? normalizedPort
    : String(port).trim();
  return `${host.trim().toLowerCase()}:${portKey}:${username.trim()}`;
}

function profileMetadata(profile) {
  return {
    id: profile.id,
    name: profile.name,
    group: profile.group || 'default',
    host: profile.host,
    port: profile.port,
    username: profile.username,
    favorite: !!profile.favorite,
    defaultLocalPath: profile.defaultLocalPath,
    defaultRemotePath: profile.defaultRemotePath,
    fingerprint: profile.fingerprint,
    hasSavedPassword: !!profile.password,
    hasSavedTotp: !!profile.totpSecret,
    lastUsedAt: profile.lastUsedAt,
  };
}

function requestProfile(input, existing) {
  const source = assertPlainObject(input);
  const host = boundedString(source.host, 'host', 1024).trim();
  const username = boundedString(source.username, 'username', 1024).trim();
  const portText = String(source.port ?? '22').trim();
  const port = Number(portText);
  if (!host || !username || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw httpError(400, 'Profile identity is invalid');
  }
  const password = boundedString(source.password, 'password', MAX_SECRET_BYTES, { optional: true });
  const totpSecret = boundedString(source.totpSecret, 'totpSecret', MAX_SECRET_BYTES, { optional: true });
  const optionalText = (name, max = 2048) => source[name] === undefined
    ? existing?.[name]
    : boundedString(source[name], name, max);
  const profile = {
    id: identityId(host, port, username),
    name: source.name === undefined ? `${username}@${host}` : boundedString(source.name, 'name', 1024),
    group: optionalText('group', 256) || 'default',
    host,
    port,
    username,
    favorite: source.favorite === undefined ? !!existing?.favorite : !!source.favorite,
    defaultLocalPath: optionalText('defaultLocalPath'),
    defaultRemotePath: optionalText('defaultRemotePath'),
    fingerprint: optionalText('fingerprint', 2048),
    lastUsedAt: source.lastUsedAt === undefined ? Date.now() : Number(source.lastUsedAt),
    password: password === undefined ? existing?.password || '' : password,
    totpSecret: totpSecret === undefined ? existing?.totpSecret || '' : totpSecret,
  };
  if (!Number.isFinite(profile.lastUsedAt)) throw httpError(400, 'lastUsedAt is invalid');
  return profile;
}

function route(app, method, pattern, handler) {
  app[method](pattern, (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    Promise.resolve().then(() => handler(req, res)).catch(error => {
      if (typeof next === 'function') return next(error);
      const status = Number.isInteger(error?.status) ? error.status : 500;
      return res.status(status).json({ error: status >= 500 ? 'Private storage operation failed' : error.message });
    });
  });
}

/**
 * Register team-only encrypted persistence routes. The caller must install its
 * authorization middleware and JSON parser first. Only dataRoot/team-secrets.enc
 * is accessed; no DSH homes, SSH files, or existing Electron credential files
 * are read or modified.
 *
 * `io` is an optional filesystem seam used by node:test to simulate atomic
 * replacement failure. Production callers should omit it.
 */
export function registerPrivateStore(app, { dataRoot, keyHex, io = fs } = {}) {
  if (!app || typeof app.get !== 'function' || typeof app.post !== 'function' || typeof app.delete !== 'function') {
    throw new TypeError('An Express-compatible app is required');
  }
  if (typeof dataRoot !== 'string' || !path.isAbsolute(dataRoot)) throw new TypeError('dataRoot must be absolute');
  const key = assertKeyHex(keyHex);
  const vaultPath = path.join(dataRoot, 'team-secrets.enc');
  let vault;
  let initPromise;
  let mutationQueue = Promise.resolve();

  async function load() {
    if (!initPromise) {
      initPromise = Promise.resolve().then(() => {
        if (!io.existsSync(vaultPath)) return (vault = emptyVault());
        vault = decryptVault(io.readFileSync(vaultPath, 'utf8'), key);
        return vault;
      });
    }
    return initPromise;
  }

  async function update(mutator) {
    const operation = mutationQueue.then(async () => {
      const current = await load();
      const next = JSON.parse(JSON.stringify(current));
      const result = mutator(next);
      atomicWrite(vaultPath, encryptVault(next, key), io);
      vault = next;
      initPromise = Promise.resolve(vault);
      return result;
    });
    mutationQueue = operation.then(() => undefined, () => undefined);
    return operation;
  }

  route(app, 'get', '/api/team/secrets/:key', async (req, res) => {
    const keyName = req.params?.key;
    if (!SECRET_KEYS.has(keyName)) throw httpError(400, 'Secret key is not allowed');
    const current = await load();
    return res.json({ key: keyName, value: current.secrets[keyName] ?? '' });
  });

  route(app, 'post', '/api/team/secrets/:key', async (req, res) => {
    const keyName = req.params?.key;
    if (!SECRET_KEYS.has(keyName)) throw httpError(400, 'Secret key is not allowed');
    const body = assertPlainObject(req.body);
    const value = boundedString(body.value, 'value', MAX_SECRET_BYTES);
    await update(next => { next.secrets[keyName] = value; });
    return res.json({ success: true });
  });

  route(app, 'delete', '/api/team/secrets/:key', async (req, res) => {
    const keyName = req.params?.key;
    if (!SECRET_KEYS.has(keyName)) throw httpError(400, 'Secret key is not allowed');
    await update(next => { delete next.secrets[keyName]; });
    return res.json({ success: true });
  });

  route(app, 'get', '/api/team/profiles', async (_req, res) => {
    const current = await load();
    return res.json({ profiles: current.profiles.map(profileMetadata) });
  });

  route(app, 'post', '/api/team/profiles', async (req, res) => {
    const body = assertPlainObject(req.body);
    const input = body.profile === undefined ? body : body.profile;
    let saved;
    await update(next => {
      const provisional = assertPlainObject(input);
      const host = boundedString(provisional.host, 'host', 1024).trim();
      const username = boundedString(provisional.username, 'username', 1024).trim();
      const port = Number(String(provisional.port ?? '22').trim());
      if (!host || !username || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw httpError(400, 'Profile identity is invalid');
      }
      const id = identityId(host, port, username);
      const index = next.profiles.findIndex(profile => profile.id === id
        || identityId(profile.host, profile.port, profile.username) === id);
      const existing = index >= 0 ? next.profiles[index] : undefined;
      saved = requestProfile(input, existing);
      if (!existing && next.profiles.length >= MAX_PROFILES) throw httpError(400, 'Profile limit reached');
      if (index >= 0) next.profiles[index] = saved;
      else next.profiles.push(saved);
    });
    return res.status(200).json({ profile: profileMetadata(saved) });
  });

  route(app, 'delete', '/api/team/profiles/:id', async (req, res) => {
    const id = boundedString(req.params?.id, 'id', 2048);
    const current = await load();
    if (!current.profiles.some(profile => profile.id === id)) throw httpError(404, 'Profile not found');
    await update(next => { next.profiles = next.profiles.filter(profile => profile.id !== id); });
    return res.json({ success: true });
  });

  route(app, 'get', '/api/team/profiles/:id/credentials', async (req, res) => {
    const id = boundedString(req.params?.id, 'id', 2048);
    const current = await load();
    const profile = current.profiles.find(row => row.id === id);
    if (!profile) throw httpError(404, 'Profile not found');
    return res.json({ password: profile.password, totpSecret: profile.totpSecret });
  });

  return Object.freeze({ filePath: vaultPath });
}
