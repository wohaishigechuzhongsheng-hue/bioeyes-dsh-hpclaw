const SOURCE_CHANGED = '源文件已变化，不能继续此传输。请核对文件后重新发起传输。';
const SOURCE_UNRECORDED = '旧传输未记录源文件身份，不能继续写入临时文件。请重新发起传输。';

// Backport of TRACE v0.5.14's source metadata check for the team's upload and download paths.
export async function validateTransferSource(task, adapter, persist, signal) {
  if (task.direction === 'remote-copy') return;
  const expected = task.teamSourceFingerprint;
  if (!expected && task.transferredBytes > 0) throw new Error(SOURCE_UNRECORDED);

  const actual = task.direction === 'upload'
    ? await adapter.localFingerprint(task.localPath)
    : await adapter.remoteFingerprint(task.remotePath, task.sessionId);
  signal.throwIfAborted();
  if (!Number.isSafeInteger(actual?.size) || actual.size < 0 || !Number.isFinite(actual.mtime)) {
    throw new Error('无法确认源文件大小和修改时间，传输已停止。');
  }
  if (expected) {
    if (actual.size !== expected.size || actual.mtime !== expected.mtime || actual.ctime !== expected.ctime
      || actual.ino !== expected.ino || actual.dev !== expected.dev) throw new Error(SOURCE_CHANGED);
    return;
  }

  const previousSize = task.totalBytes;
  task.teamSourceFingerprint = actual;
  task.totalBytes = actual.size;
  try {
    await persist();
  } catch (error) {
    delete task.teamSourceFingerprint;
    task.totalBytes = previousSize;
    throw new Error('无法保存源文件身份，传输已停止。', { cause: error });
  }
}

export async function readTransferCheckpoint(task, adapter) {
  if (task.transferredBytes === 0) return 0;
  let offset;
  try {
    offset = task.direction === 'upload'
      ? await adapter.remoteSize(task.temporaryPath, task.sessionId)
      : await adapter.localSize(task.temporaryPath);
  } catch (error) {
    if (error?.code !== 'ENOENT' && error?.code !== 2) throw error;
    return 0;
  }
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > task.teamSourceFingerprint.size) {
    throw new Error('传输临时文件大小与源文件不符，已保留临时文件。请重新发起传输。');
  }
  return offset;
}
