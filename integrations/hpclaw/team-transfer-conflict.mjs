import crypto from 'node:crypto';
import fs from 'node:fs';
import { link, lstat, open, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

export const TRANSFER_TARGET_EXISTS_CODE = 'TRANSFER_TARGET_EXISTS';
export const TRANSFER_ATOMIC_OVERWRITE_UNAVAILABLE_CODE = 'TRANSFER_ATOMIC_OVERWRITE_UNAVAILABLE';
export const TRANSFER_OVERWRITE_COMMIT_UNKNOWN_CODE = 'TRANSFER_OVERWRITE_COMMIT_UNKNOWN';
const OVERWRITE_COMMIT_UNKNOWN_MESSAGE = '远端覆盖结果未确认。请重连核对目标和临时文件，再决定是否发起新的传输。';

export function assertTransferCommitSettled(task) {
  if (task.error === OVERWRITE_COMMIT_UNKNOWN_MESSAGE) throw new Error(OVERWRITE_COMMIT_UNKNOWN_MESSAGE);
}

export function normalizeConflictPolicy(policy) {
  const value = typeof policy === 'string' ? policy.trim() : '';
  if (value === 'overwrite' || value === 'rename' || value === 'resume' || value === 'skip') {
    return value;
  }
  return 'skip';
}

export function nextConflictSiblingPath(targetPath, attempt = 1, { posix = false } = {}) {
  const pathMod = posix ? path.posix : path.win32;
  const dir = pathMod.dirname(targetPath);
  const base = pathMod.basename(targetPath);
  const isDotOnly = base.startsWith('.') && base.indexOf('.', 1) === -1;
  const ext = isDotOnly ? '' : pathMod.extname(base);
  const stem = ext ? base.slice(0, base.length - ext.length) : base;
  const suffix = attempt <= 99
    ? ` (${attempt})`
    : ` (${attempt}-${crypto.randomBytes(2).toString('hex')})`;
  const candidate = `${stem}${suffix}${ext}`;
  if (posix) return dir === '/' ? `/${candidate}` : `${dir}/${candidate}`;
  return pathMod.join(dir, candidate);
}

export function isTargetExistsError(error) {
  const code = error?.code;
  return code === 'EEXIST' || code === 'EISDIR' || code === TRANSFER_TARGET_EXISTS_CODE;
}

export function isMissingPathError(error) {
  const code = error?.code;
  const status = error?.status ?? error?.httpStatus;
  const message = error instanceof Error ? error.message : String(error || '');
  return status === 404
    || code === 2
    || code === 'ENOENT'
    || code === 'ENOTDIR'
    || code === 'NOT_FOUND'
    || code === 'FILE_NOT_FOUND'
    || /no such file|not found|does not exist/i.test(message);
}

export function isTransportError(error) {
  const code = error?.code;
  const message = error instanceof Error ? error.message : String(error || '');
  return code === 'ECONNRESET'
    || code === 'EPIPE'
    || code === 'ETIMEDOUT'
    || code === 'ECONNABORTED'
    || code === 'ENOTCONN'
    || code === 'ECONNREFUSED'
    || code === 'EHOSTUNREACH'
    || code === 'ENETUNREACH'
    || code === 'ERR_SOCKET_CLOSED'
    || code === 'ERR_STREAM_PREMATURE_CLOSE'
    || /connection|channel (?:closed|ended)|not connected|socket|broken pipe|ended unexpectedly|reset by peer|no response|\beof\b/i.test(message);
}

export function createTargetExistsError(targetPath, policy = 'skip') {
  return Object.assign(new Error('目标文件已存在，已保留原文件未覆盖'), {
    code: TRANSFER_TARGET_EXISTS_CODE,
    conflictOutcome: 'skipped',
    preservedExisting: true,
    targetPath,
    conflictPolicy: policy,
  });
}

export function createAtomicOverwriteUnavailableError(targetPath, temporaryPath, cause) {
  return Object.assign(
    new Error('远端服务器不支持原子覆盖替换，已保留原文件与临时文件，未删除目标文件'),
    {
      code: TRANSFER_ATOMIC_OVERWRITE_UNAVAILABLE_CODE,
      preservedExisting: true,
      preservedTemporaryPath: temporaryPath,
      targetPath,
      cause,
    },
  );
}

function eexistError(targetPath) {
  return Object.assign(new Error(`Target file already exists: ${targetPath}`), { code: 'EEXIST' });
}

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'"'"'`)}'`;
}

function sftpNoResult(invoke) {
  return new Promise((resolve, reject) => {
    invoke(error => (error ? reject(error) : resolve()));
  });
}

async function sftpPathExists(sftp, remotePath) {
  try {
    await new Promise((resolve, reject) => {
      sftp.stat(remotePath, error => (error ? reject(error) : resolve()));
    });
    return true;
  } catch (error) {
    if (isMissingPathError(error)) return false;
    throw error;
  }
}

/**
 * Atomic no-clobber local file move.
 * Uses kernel-atomic hardlink (`link` -> `EEXIST` if destination exists) + unlink,
 * falling back to kernel-atomic `open(to, 'wx')` + stream copy + unlink when
 * hardlinks are unsupported across volumes or filesystems.
 */
export async function localMoveNoClobber(from, to, { assertPath } = {}) {
  if (assertPath) {
    await assertPath(from, { write: true });
    await assertPath(to, { write: true, allowMissing: true });
  }
  try {
    await link(from, to);
    await unlink(from).catch(() => {});
    return;
  } catch (error) {
    if (error?.code === 'EEXIST' || error?.code === 'EISDIR') {
      throw eexistError(to);
    }
    const canFallback = ['EXDEV', 'EPERM', 'ENOTSUP', 'ENOSYS', 'EMLINK', 'EINVAL'].includes(error?.code);
    if (!canFallback) throw error;
    try {
      await lstat(to);
      throw eexistError(to);
    } catch (statError) {
      if (statError?.code === 'EEXIST') throw statError;
      if (!isMissingPathError(statError)) throw statError;
    }
    let handle;
    let created = false;
    try {
      handle = await open(to, 'wx');
      created = true;
      await pipeline(fs.createReadStream(from), handle.createWriteStream());
    } catch (copyError) {
      await handle?.close().catch(() => {});
      handle = undefined;
      if (created) await unlink(to).catch(() => {});
      if (copyError?.code === 'EEXIST' || copyError?.code === 'EISDIR') throw eexistError(to);
      throw copyError;
    } finally {
      await handle?.close().catch(() => {});
    }
    await unlink(from).catch(() => {});
  }
}

/**
 * Atomic / no-clobber remote file move.
 * NEVER invokes `ext_openssh_rename` (which overwrites) and NEVER unlinks `to`.
 * Prefers kernel-atomic `hardlink@openssh.com`, then POSIX shell atomic `ln`,
 * then pre-stat + portable SFTPv3 `rename` (with zero unlink-retry).
 */
export async function remoteMoveNoClobber({ sftp, from, to, execRemote, sessionId }) {
  if (await sftpPathExists(sftp, to)) {
    throw eexistError(to);
  }

  if (typeof sftp.ext_openssh_hardlink === 'function') {
    try {
      await sftpNoResult(cb => sftp.ext_openssh_hardlink(from, to, cb));
      await sftpNoResult(cb => sftp.unlink(from, cb)).catch(() => {});
      return;
    } catch {
      if (await sftpPathExists(sftp, to)) throw eexistError(to);
      // Extension unsupported or cross-device; fall through to POSIX ln / SFTPv3 rename.
    }
  }

  if (typeof execRemote === 'function') {
    const command = [
      `if ln -- ${shellQuote(from)} ${shellQuote(to)} 2>/dev/null; then`,
      `  rm -f -- ${shellQuote(from)}; printf '__HPCLAW_NOCLOBBER_OK__\\n';`,
      `elif [ -e ${shellQuote(to)} ] || [ -L ${shellQuote(to)} ]; then`,
      `  printf '__HPCLAW_NOCLOBBER_EXISTS__\\n';`,
      'else',
      `  printf '__HPCLAW_NOCLOBBER_FALLBACK__\\n';`,
      'fi',
    ].join(' ');
    try {
      const output = await execRemote(command, sessionId, 15_000);
      if (typeof output === 'string') {
        if (output.includes('__HPCLAW_NOCLOBBER_OK__')) return;
        if (output.includes('__HPCLAW_NOCLOBBER_EXISTS__')) throw eexistError(to);
      }
    } catch (error) {
      if (isTargetExistsError(error)) throw error;
      // Non-POSIX shell or mock exec; fall through to portable SFTP no-clobber.
    }
  }

  if (await sftpPathExists(sftp, to)) {
    throw eexistError(to);
  }
  try {
    await sftpNoResult(cb => sftp.rename(from, to, cb));
  } catch (renameError) {
    if (await sftpPathExists(sftp, to)) throw eexistError(to);
    throw renameError;
  }
}

/**
 * Atomic remote overwrite move.
 * NEVER calls `sftp.unlink(to)` before renaming `from` -> `to`, so an interrupted
 * connection or unsupported server can NEVER lose both the existing target and the
 * uploaded `.part` staging file.
 *
 * Strategy:
 * 1. OpenSSH `posix-rename@openssh.com` (`sftp.ext_openssh_rename`), kernel-atomic.
 * 2. Standard SFTP `rename(from, to)` (succeeds atomically when target is absent or
 *    server supports atomic overwrite directly).
 * 3. Otherwise require a server that supports atomic overwrite. Shell `mv`
 *    can interpret a new directory as a container or copy across filesystems.
 */
export async function remoteMoveOverwrite({ sftp, from, to }) {
  const unconfirmed = cause => Object.assign(new Error(OVERWRITE_COMMIT_UNKNOWN_MESSAGE, { cause }), {
    code: TRANSFER_OVERWRITE_COMMIT_UNKNOWN_CODE,
  });
  if (typeof sftp.ext_openssh_rename === 'function') {
    try {
      await sftpNoResult(cb => sftp.ext_openssh_rename(from, to, cb));
      return;
    } catch (error) {
      if (isTransportError(error)) throw unconfirmed(error);
      // An explicit rejection can be followed by a standard SFTP rename.
    }
  }

  try {
    await sftpNoResult(cb => sftp.rename(from, to, cb));
  } catch (error) {
    if (isTransportError(error)) throw unconfirmed(error);
    if (await sftpPathExists(sftp, to)) {
      throw createAtomicOverwriteUnavailableError(to, from, error);
    }
    throw error;
  }
}

async function fallbackLocalNoClobber(adapter, from, to) {
  try {
    await adapter.localSize(to);
    throw eexistError(to);
  } catch (error) {
    if (isTargetExistsError(error)) throw error;
    if (!isMissingPathError(error)) throw error;
  }
  await adapter.localRename(from, to);
}

async function fallbackRemoteNoClobber(adapter, from, to, sessionId) {
  try {
    await adapter.remoteSize(to, sessionId);
    throw eexistError(to);
  } catch (error) {
    if (isTargetExistsError(error)) throw error;
    if (!isMissingPathError(error)) throw error;
  }
  await adapter.remoteRename(from, to, sessionId);
}

async function cleanupTemporary(task, adapter) {
  try {
    if (task.direction === 'upload' || task.direction === 'remote-copy') {
      await adapter.remoteUnlink(task.temporaryPath, task.sessionId);
    } else {
      await adapter.localUnlink(task.temporaryPath);
    }
  } catch {
    // Best-effort cleanup of staging .part file.
  }
}

/**
 * Pre-transfer short-circuit for `skip` (including default/`ask`): if the
 * destination already exists before streaming begins, preserve it untouched
 * without wasting bandwidth. Phase 3 `finalizeTransferDestination` ALSO
 * enforces atomic no-clobber for post-preflight / mid-transfer TOCTOU races.
 */
export async function precheckTransferConflict({ task, adapter }) {
  const policy = normalizeConflictPolicy(task.conflictPolicy);
  if (policy !== 'skip') return;

  const isRemoteDest = task.direction === 'upload' || task.direction === 'remote-copy';
  const targetPath = task.direction === 'upload' ? task.remotePath : task.localPath;
  try {
    if (isRemoteDest) {
      await adapter.remoteSize(targetPath, task.sessionId);
    } else {
      await adapter.localSize(targetPath);
    }
  } catch (error) {
    if (isMissingPathError(error)) return;
    throw error;
  }

  await cleanupTemporary(task, adapter);
  task.conflictOutcome = 'skipped';
  task.preservedExisting = true;
  throw createTargetExistsError(targetPath, policy);
}

/**
 * Phase 3 conflict-aware atomic finalization for upload, download, and remote-copy.
 */
export async function finalizeTransferDestination({ task, adapter, signal, persist, maxRenameAttempts = 100 }) {
  const policy = normalizeConflictPolicy(task.conflictPolicy);
  const isRemoteDest = task.direction === 'upload' || task.direction === 'remote-copy';
  const from = task.temporaryPath;
  const targetPath = task.direction === 'upload' ? task.remotePath : task.localPath;

  if (policy === 'overwrite') {
    if (isRemoteDest) {
      assertTransferCommitSettled(task);
      signal?.throwIfAborted();
      delete task.preservedExisting;
      delete task.preservedTemporaryPath;
      const previousError = task.error;
      // Keep the commit uncertain across a restart until the server acknowledges it.
      task.error = OVERWRITE_COMMIT_UNKNOWN_MESSAGE;
      try {
        await persist?.();
        signal?.throwIfAborted();
        await adapter.remoteRename(from, targetPath, task.sessionId);
        task.error = undefined;
      } catch (error) {
        if (error?.code !== TRANSFER_OVERWRITE_COMMIT_UNKNOWN_CODE) task.error = previousError;
        if (error?.preservedExisting === true) {
          task.preservedExisting = true;
          task.preservedTemporaryPath = error.preservedTemporaryPath;
        }
        throw error;
      }
    } else {
      await adapter.localRename(from, targetPath);
    }
    task.conflictOutcome = 'overwritten';
    return { finalPath: targetPath, outcome: 'overwritten' };
  }

  const moveNoClobber = async destination => {
    if (isRemoteDest) {
      if (typeof adapter.remoteMoveNoClobber === 'function') {
        await adapter.remoteMoveNoClobber(from, destination, task.sessionId);
      } else {
        await fallbackRemoteNoClobber(adapter, from, destination, task.sessionId);
      }
      return;
    }
    if (typeof adapter.localMoveNoClobber === 'function') {
      await adapter.localMoveNoClobber(from, destination);
    } else {
      await fallbackLocalNoClobber(adapter, from, destination);
    }
  };

  if (policy === 'rename') {
    for (let attempt = 0; attempt <= maxRenameAttempts; attempt++) {
      const candidate = attempt === 0
        ? targetPath
        : nextConflictSiblingPath(targetPath, attempt, { posix: isRemoteDest });
      try {
        await moveNoClobber(candidate);
        if (task.direction === 'upload') task.remotePath = candidate;
        else task.localPath = candidate;
        const outcome = attempt === 0 ? 'created' : 'renamed';
        task.conflictOutcome = outcome;
        return { finalPath: candidate, outcome };
      } catch (error) {
        if (isTargetExistsError(error)) continue;
        throw error;
      }
    }
    await cleanupTemporary(task, adapter);
    throw new Error('未能为冲突文件生成可用的新文件名');
  }

  // Default ('skip' / 'ask') and 'resume': atomic no-clobber preservation.
  try {
    await moveNoClobber(targetPath);
    task.conflictOutcome = 'created';
    return { finalPath: targetPath, outcome: 'created' };
  } catch (error) {
    if (isTargetExistsError(error)) {
      await cleanupTemporary(task, adapter);
      task.conflictOutcome = 'skipped';
      task.preservedExisting = true;
      throw createTargetExistsError(targetPath, policy);
    }
    throw error;
  }
}
