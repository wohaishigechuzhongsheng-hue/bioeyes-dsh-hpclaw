const FINGERPRINT_RE = /^[a-f0-9]{64}$/i;

function normalizeHost(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('SSH host is required');
  return value.trim().toLocaleLowerCase('en-US').replace(/\.+$/, '');
}

function normalizePort(value) {
  const port = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('SSH port is invalid');
  return port;
}

function normalizeUsername(value) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n\0]/.test(value)) throw new Error('SSH username is required');
  return value.trim();
}

function normalizeFingerprint(value) {
  if (typeof value !== 'string' || !FINGERPRINT_RE.test(value.trim())) throw new Error('verified SSH fingerprint must be 64 hexadecimal characters');
  return value.trim().toLowerCase();
}

/** Capture the server identity only after login verified its host fingerprint. */
export function captureTeamTransferIdentity(session) {
  const info = session?.info;
  if (!info || typeof info !== 'object') throw new Error('SSH session identity is unavailable');
  return Object.freeze({
    host: normalizeHost(info.host),
    port: normalizePort(info.port),
    username: normalizeUsername(info.username),
    fingerprint: normalizeFingerprint(info.fingerprint),
  });
}

function normalizeStoredIdentity(identity) {
  if (!identity || typeof identity !== 'object') return undefined;
  try {
    return {
      host: normalizeHost(identity.host),
      port: normalizePort(identity.port),
      username: normalizeUsername(identity.username),
      fingerprint: normalizeFingerprint(identity.fingerprint),
    };
  } catch { return undefined; }
}

function sameIdentity(left, right) {
  return left.host === right.host
    && left.port === right.port
    && left.username === right.username
    && left.fingerprint === right.fingerprint;
}

/**
 * Decide whether a paused/failed upload or download can be rebound to a new
 * authenticated session after process restart. This function has no side
 * effects; callers must still validate local paths before binding the task.
 */
export function canRecoverTeamTransfer(task, newSid, resolveSession) {
  if (!task || typeof task !== 'object' || typeof resolveSession !== 'function') return false;
  if (task.direction !== 'upload' && task.direction !== 'download') return false;
  if (task.state !== 'paused' && task.state !== 'failed') return false;
  if (typeof newSid !== 'string' || !newSid.trim()) return false;

  const expected = normalizeStoredIdentity(task.teamRemoteIdentity);
  if (!expected) return false;

  const oldSid = typeof task.sessionId === 'string' ? task.sessionId.trim() : '';
  let candidate;
  try {
    if (oldSid && resolveSession(oldSid)) return false;
    candidate = resolveSession(newSid);
  } catch { return false; }
  if (!candidate) return false;
  let actual;
  try { actual = captureTeamTransferIdentity(candidate); }
  catch { return false; }
  return sameIdentity(expected, actual);
}
