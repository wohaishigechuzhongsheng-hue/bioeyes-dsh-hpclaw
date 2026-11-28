import path from 'node:path';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { captureTeamTransferIdentity, canRecoverTeamTransfer } from './team-transfer-recovery.mjs';
import { localMoveNoClobber } from './team-transfer-conflict.mjs';

function requirePath(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required`);
  return value;
}

/**
 * Team transfer path guard. It wraps the existing TransferAdapter so the
 * upstream TransferEngine keeps ownership of queueing, progress, retry,
 * pause, cancel, and conflict handling.
 */
export function createTeamTransferGuards(localFiles, { resolveSession } = {}) {
  if (!localFiles || typeof localFiles.assertPath !== 'function' || typeof localFiles.assertPathSync !== 'function') {
    throw new Error('team local file path guard is required');
  }

  const assertAsync = (value, options) => localFiles.assertPath(requirePath(value, 'local path'), options);
  const assertSync = (value, options) => localFiles.assertPathSync(requirePath(value, 'local path'), options);

  async function assertTransferEnqueueScope(input) {
    if (!input || typeof input !== 'object') throw new Error('transfer request is required');
    const direction = input.direction;
    if (!['upload', 'download', 'remote-copy'].includes(direction)) throw new Error('invalid transfer direction');

    // remote-copy's localPath and temporaryPath are paths on the destination
    // cluster. Only upload/download use local disk paths.
    if (direction === 'upload') {
      try { await assertAsync(input.localPath, { write: false }); }
      catch (error) { error.code = 'TEAM_LOCAL_PATH_DENIED'; throw error; }
    } else if (direction === 'download') {
      try {
        await assertAsync(input.localPath, { write: true, allowMissing: true });
        await assertAsync(input.temporaryPath, { write: true, allowMissing: true });
      } catch (error) { error.code = 'TEAM_LOCAL_PATH_DENIED'; throw error; }
    }
    return input;
  }

  async function assertBulkTransferEnqueueScope(input) {
    if (!Array.isArray(input) || input.length === 0) throw new Error('transfers must be a non-empty array');
    for (const task of input) await assertTransferEnqueueScope(task);
    return input;
  }

  function recoverOwnedTask(task, sessionId, { metadataOnly = false } = {}) {
    if (!canRecoverTeamTransfer(task, sessionId, resolveSession)) return false;
    if (!metadataOnly) {
      try {
        if (task.direction === 'upload') assertSync(task.localPath, { write: false });
        else {
          assertSync(task.localPath, { write: true, allowMissing: true });
          assertSync(task.temporaryPath, { write: true, allowMissing: true });
        }
      } catch (error) { error.code = 'TEAM_LOCAL_PATH_DENIED'; throw error; }
    }
    // Invoked by an explicit task action; read/list operations never bind.
    task.sessionId = sessionId;
    return true;
  }

  function wrapTransferAdapter(adapter) {
    if (!adapter || typeof adapter !== 'object') throw new Error('transfer adapter is required');
    return {
      ...adapter,
      localFingerprint: async localPath => {
        await assertAsync(localPath, { write: false });
        return adapter.localFingerprint(localPath);
      },
      localSize: async localPath => {
        await assertAsync(localPath, { write: false });
        return adapter.localSize(localPath);
      },
      openLocalRead: (localPath, offset) => {
        assertSync(localPath, { write: false });
        return adapter.openLocalRead(localPath, offset);
      },
      openLocalWrite: (localPath, offset) => {
        assertSync(localPath, { write: true, allowMissing: true });
        return adapter.openLocalWrite(localPath, offset);
      },
      verify: async (localPath, referencePath, mode, context) => {
        if (mode === 'size') {
          const localBytes = await (async () => {
            await assertAsync(localPath, { write: false });
            return adapter.localSize(localPath);
          })();
          const remoteBytes = await adapter.remoteSize(referencePath, context.sessionId);
          if (localBytes !== remoteBytes) throw new Error('size mismatch');
          return;
        }
        const localHash = createHash('sha256');
        const remoteHash = createHash('sha256');
        assertSync(localPath, { write: false });
        await Promise.all([
          pipeline(adapter.openLocalRead(localPath, 0), localHash),
          pipeline(adapter.openRemoteRead(referencePath, 0, context.sessionId), remoteHash),
        ]);
        if (localHash.digest('hex') !== remoteHash.digest('hex')) throw new Error('checksum mismatch');
      },
      localRename: async (from, to) => {
        await assertAsync(from, { write: true });
        await assertAsync(to, { write: true, allowMissing: true });
        return adapter.localRename(from, to);
      },
      localMoveNoClobber: async (from, to) => {
        await assertAsync(from, { write: true });
        await assertAsync(to, { write: true, allowMissing: true });
        if (typeof adapter.localMoveNoClobber === 'function') {
          return adapter.localMoveNoClobber(from, to);
        }
        return localMoveNoClobber(from, to, { assertPath: assertAsync });
      },
      localUnlink: async localPath => {
        await assertAsync(localPath, { write: true, allowMissing: true });
        return adapter.localUnlink(localPath);
      },
    };
  }

  function decodeHtmlAssetSegments(raw) {
    if (typeof raw !== 'string' || !raw) throw new Error('local HTML asset path is required');
    return raw.split('/').map(segment => {
      let decoded;
      try { decoded = decodeURIComponent(segment); }
      catch { throw new Error('invalid encoded local HTML asset path'); }
      if (!decoded || decoded === '.' || decoded === '..' || /[\\/\0]/.test(decoded)) {
        throw new Error('invalid local HTML asset path');
      }
      return decoded;
    });
  }

  function htmlAssetTokenAndSegments(req) {
    // Mounted Express middleware sees req.path with the mount prefix removed,
    // while req.params is still empty. Prefer the raw URL so encoded slashes
    // and traversal segments cannot be normalized away before validation.
    const rawUrl = String(req.originalUrl || req.url || '');
    const rawPath = rawUrl.split(/[?#]/, 1)[0];
    const mountedPath = typeof req.path === 'string' ? req.path : '';
    let suffix;
    for (const candidate of [rawPath, mountedPath]) {
      const marker = candidate.includes('/api/local/files/html-assets/')
        ? '/api/local/files/html-assets/'
        : candidate.startsWith('/html-assets/') ? '/html-assets/' : undefined;
      if (marker) {
        suffix = candidate.slice(candidate.indexOf(marker) + marker.length);
        break;
      }
    }

    let token;
    let rawAsset;
    if (suffix !== undefined) {
      const slash = suffix.indexOf('/');
      if (slash < 1) throw new Error('invalid local HTML asset URL');
      token = suffix.slice(0, slash);
      rawAsset = suffix.slice(slash + 1);
    }

    // Also accept router-populated params for direct handler composition and
    // tests; prereoute mounting normally supplies neither parameter.
    token ||= req.params?.rootToken;
    if (!rawAsset && typeof req.params?.[0] === 'string') {
      rawAsset = req.params[0].split('/').map(segment => encodeURIComponent(segment)).join('/');
    }
    if (!/^[A-Za-z0-9_-]+$/.test(token || '')) throw new Error('invalid local HTML asset token');

    let tokenValue;
    try { tokenValue = JSON.parse(Buffer.from(token, 'base64url').toString('utf8')); }
    catch { throw new Error('invalid local HTML asset token'); }
    if (!tokenValue || typeof tokenValue.root !== 'string' || !path.win32.isAbsolute(tokenValue.root)) {
      throw new Error('invalid local HTML asset root');
    }
    if (tokenValue.workspace !== undefined && tokenValue.workspace !== null
      && (typeof tokenValue.workspace !== 'string' || !path.win32.isAbsolute(tokenValue.workspace))) {
      throw new Error('invalid local HTML asset workspace');
    }
    return { root: tokenValue.root, workspace: tokenValue.workspace, segments: decodeHtmlAssetSegments(rawAsset) };
  }

  function legacyPathCandidates(req) {
    const candidates = [];
    const requestedWorkspace = typeof req.body?.workspace === 'string' ? req.body.workspace
      : typeof req.query?.workspace === 'string' ? req.query.workspace : undefined;
    const workspace = requestedWorkspace || localFiles.defaultRoot;
    const add = (value, base = workspace) => {
      if (typeof value !== 'string' || !value.trim()) return;
      // The workspace request value is only a path-resolution hint. The
      // resulting path still has to pass the local service's real root grant.
      candidates.push(path.win32.isAbsolute(value) ? value : path.win32.resolve(base, value));
    };

    let htmlAsset;
    const urlPath = String(req.originalUrl || req.url || req.path || '').split(/[?#]/, 1)[0];
    if (urlPath.includes('/html-assets/') || req.path?.includes('/html-assets/') || req.params?.rootToken) {
      htmlAsset = htmlAssetTokenAndSegments(req);
      const relative = htmlAsset.segments.join(path.win32.sep);
      const relativeFromRoot = path.win32.relative(htmlAsset.root, path.win32.resolve(htmlAsset.root, relative));
      if (!relativeFromRoot || relativeFromRoot === '..' || relativeFromRoot.startsWith(`..${path.win32.sep}`)
        || path.win32.isAbsolute(relativeFromRoot)) throw new Error('local HTML asset escapes its report directory');
      candidates.push(path.win32.resolve(htmlAsset.root, relative));
    } else {
      add(req.body?.path);
      add(req.query?.path);
      if (Array.isArray(req.body?.paths)) for (const value of req.body.paths) add(value);
    }
    return { candidates, requestedWorkspace, htmlAsset };
  }

  function legacyLocalFilesMiddleware() {
    return (req, res, next) => {
      Promise.resolve().then(async () => {
        const { candidates, requestedWorkspace, htmlAsset } = legacyPathCandidates(req);
        if (candidates.length === 0) throw new Error('local file path is required');
        if (requestedWorkspace) await assertAsync(requestedWorkspace, { write: false });
        if (htmlAsset?.workspace) await assertAsync(htmlAsset.workspace, { write: false });
        if (htmlAsset) await assertAsync(htmlAsset.root, { write: false });
        for (const candidate of candidates) await assertAsync(candidate, { write: false });
      }).then(() => next(), error => {
        if (res.headersSent) return;
        res.status(403).json({ error: { code: 'TEAM_LOCAL_PATH_DENIED', message: error instanceof Error ? error.message : String(error) } });
      });
    };
  }

  return { wrapTransferAdapter, assertTransferEnqueueScope, assertBulkTransferEnqueueScope, legacyLocalFilesMiddleware,
    sessionIdentity: captureTeamTransferIdentity, canRecoverTask: (task, id) => canRecoverTeamTransfer(task, id, resolveSession), recoverOwnedTask };
}
