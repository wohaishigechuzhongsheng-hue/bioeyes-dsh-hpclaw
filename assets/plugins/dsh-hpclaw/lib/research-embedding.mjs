import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { assertNoResearchReparse, isWithinResearchRoot, researchRelativeParts } from './research-paths.mjs';

const REASON_UNDEPLOYED = '当前安装没有通过验证的 EmbeddingGemma 2 模型配置，可继续使用词法检索与公开数据库。';
const REASON_UNVERIFIED = 'EmbeddingGemma 2 尚未通过参考推理验证。请使用通过验证的锁文件与对应权重。';
const REASON_NO_PYTHON = '缺少独立的向量推理 Python。请在科研数据目录的 embedding/.venv 中配置该环境。';
const REASON_INVALID_LOCK = '向量模型锁文件无效。请核对 model-lock.json 的格式、权重路径和摘要，然后重启 DSH。';
const REASON_MISSING_WEIGHTS = '向量模型权重不完整。请按 model-lock.json 恢复对应文件，然后重启 DSH。';
const REASON_CLOSED = '本地向量推理服务已关闭。';

function abortError(message = '本地向量推理请求已取消') {
  const error = new Error(message);
  error.name = 'AbortError';
  return error;
}

function waitWithSignal(ms, signal) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function createResearchEmbedding({
  home,
  pythonExecutable,
  redact = String,
  timeoutMs = 120000,
  baseBackoffMs = 250,
  maxBackoffMs = 5000,
  maxConsecutiveFailures = 5,
  cooldownMs = 30000,
  spawnImpl = spawn,
}) {
  const lockFile = path.join(home, 'dsh-bundle-runtime', 'research', 'embedding', 'model-lock.json');
  let lock = null;
  let configState = 'unconfigured';
  let configFailure = REASON_UNDEPLOYED;
  let child = null;
  let reader = null;
  let sequence = 0;
  let closed = false;
  let consecutiveFailures = 0;
  let nextRetryAt = 0;
  let lastRuntimeError = null;
  let inferenceSucceeded = false;
  const closeController = new AbortController();
  const pending = new Map();

  if (fs.existsSync(lockFile)) {
    try {
      assertNoResearchReparse(lockFile);
      const candidate = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      if (candidate.id !== 'google/embeddinggemma-2' || !/^[a-f0-9]{40}$/.test(candidate.revision || '') || candidate.dimensions !== 768
        || !['bfloat16', 'float32'].includes(candidate.precision) || !path.isAbsolute(candidate.weightsPath || '')
        || !isWithinResearchRoot(path.dirname(lockFile), path.resolve(candidate.weightsPath))
        || !Array.isArray(candidate.files) || !candidate.files.length) {
        throw new Error('Invalid embedding model lock');
      }
      const files = candidate.files.map(file => {
        if (!/^[a-f0-9]{64}$/.test(file.sha256 || '')) throw new Error('Invalid embedding model checksum');
        return path.join(candidate.weightsPath, ...researchRelativeParts(file.path));
      });
      files.forEach(file => assertNoResearchReparse(file, { allowMissing: true }));
      const missing = files.some(file => !fs.statSync(file, { throwIfNoEntry: false })?.isFile());
      if (missing) {
        configState = 'weights-missing';
        configFailure = REASON_MISSING_WEIGHTS;
      } else {
        lock = candidate;
        configState = candidate.evaluation?.referencePassed === true ? 'configured' : 'unverified';
        configFailure = configState === 'configured' ? null : REASON_UNVERIFIED;
      }
    } catch {
      configState = 'invalid-lock';
      configFailure = REASON_INVALID_LOCK;
    }
  }

  const model = lock
    ? { id: lock.id, revision: lock.revision, dimensions: 768, precision: lock.precision, preprocessing: lock.preprocessing }
    : { id: 'google/embeddinggemma-2', dimensions: 768 };

  const hasPython = () => {
    if (typeof pythonExecutable !== 'string' || !pythonExecutable.trim()) return false;
    try {
      return fs.existsSync(pythonExecutable) && fs.statSync(pythonExecutable).isFile();
    } catch {
      return false;
    }
  };

  const isCoolingDown = () => consecutiveFailures >= maxConsecutiveFailures && Date.now() < nextRetryAt;

  const currentReason = () => {
    if (closed) return REASON_CLOSED;
    if (configFailure) return configFailure;
    if (!hasPython()) return REASON_NO_PYTHON;
    if (isCoolingDown()) {
      return `本地向量推理进程连续异常，正在短暂冷却后自动恢复（${lastRuntimeError || '工作进程异常'}）；期间词法检索与公开数据库检索仍可正常使用。`;
    }
    return null;
  };

  const isAvailable = () => !closed && !configFailure && hasPython() && !isCoolingDown();

  const rejectPending = (message, targetChild = null) => {
    const safeMessage = redact(message);
    for (const [reqId, item] of [...pending.entries()]) {
      if (targetChild && item.owner !== targetChild) continue;
      clearTimeout(item.timer);
      pending.delete(reqId);
      item.reject(new Error(safeMessage));
    }
  };

  const recordTransientFailure = message => {
    const safeMessage = redact(message);
    lastRuntimeError = safeMessage;
    consecutiveFailures += 1;
    if (consecutiveFailures >= maxConsecutiveFailures) {
      nextRetryAt = Date.now() + cooldownMs;
    } else {
      const delay = Math.min(maxBackoffMs, baseBackoffMs * (2 ** Math.min(consecutiveFailures - 1, 6)));
      nextRetryAt = Date.now() + delay;
    }
    return safeMessage;
  };

  const teardownWorker = (activeChild, activeReader, message, { kill = false, countFailure = true } = {}) => {
    if (activeReader) {
      try { activeReader.close(); } catch { /* ignore */ }
    }
    const isCurrent = child === activeChild;
    if (isCurrent) {
      child = null;
      if (reader === activeReader) reader = null;
    }
    if (kill && activeChild) {
      try { activeChild.kill(); } catch { /* ignore */ }
    }
    if (!closed && countFailure && isCurrent) {
      const safe = recordTransientFailure(message);
      rejectPending(safe, activeChild);
    } else if (message) {
      rejectPending(message, activeChild);
    }
  };

  const start = () => {
    if (child) return child;
    const reason = currentReason();
    if (reason) throw new Error(reason);
    if (consecutiveFailures >= maxConsecutiveFailures && Date.now() >= nextRetryAt) {
      consecutiveFailures = 0;
      nextRetryAt = 0;
    }
    const worker = fileURLToPath(new URL('./research-embedding-worker.py', import.meta.url));
    const env = Object.fromEntries(['SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'PATH', 'CUDA_PATH'].filter(key => process.env[key]).map(key => [key, process.env[key]]));
    Object.assign(env, {
      PYTHONIOENCODING: 'utf-8',
      PYTHONUTF8: '1',
      HF_HUB_OFFLINE: '1',
      TRANSFORMERS_OFFLINE: '1',
      TOKENIZERS_PARALLELISM: 'false',
    });
    const spawned = spawnImpl(pythonExecutable, ['-I', '-B', worker, lockFile], { windowsHide: true, env, stdio: ['pipe', 'pipe', 'pipe'] });
    const activeReader = createInterface({ input: spawned.stdout });
    child = spawned;
    reader = activeReader;

    spawned.stdin?.on('error', () => { /* Handled via child error/exit lifecycle. */ });
    spawned.stderr?.on('data', () => {}); // Third-party diagnostics never enter the native conversation.
    spawned.once('error', error => {
      teardownWorker(spawned, activeReader, `本地向量推理进程启动失败：${error?.message || error}`, { kill: false, countFailure: true });
    });
    spawned.once('exit', (code, exitSignal) => {
      const detail = exitSignal ? `信号 ${exitSignal}` : `退出码 ${code ?? '未知'}`;
      teardownWorker(spawned, activeReader, `本地向量推理进程意外退出（${detail}）`, { kill: false, countFailure: true });
    });
    activeReader.on('line', line => {
      if (!line.trim()) return;
      let response;
      try {
        response = JSON.parse(line);
      } catch {
        teardownWorker(spawned, activeReader, '本地向量推理进程返回了无效的 JSON 输出', { kill: true, countFailure: true });
        return;
      }
      const request = pending.get(response.id);
      if (!request) return;
      clearTimeout(request.timer);
      pending.delete(response.id);
      if (response.error) {
        request.reject(new Error(redact(response.error)));
      } else {
        consecutiveFailures = 0;
        nextRetryAt = 0;
        lastRuntimeError = null;
        request.resolve(response);
      }
    });
    return spawned;
  };

  const embed = async (input, { modality = 'text', purpose = 'query', signal } = {}) => {
    if (signal?.aborted) throw abortError();
    if (!['text', 'code', 'image', 'audio', 'video'].includes(modality)) {
      throw new Error('Unsupported embedding modality');
    }
    const reason = currentReason();
    if (reason) throw new Error(reason);
    if (!child && nextRetryAt > Date.now()) {
      const waitSignal = signal ? AbortSignal.any([signal, closeController.signal]) : closeController.signal;
      try {
        await waitWithSignal(nextRetryAt - Date.now(), waitSignal);
      } catch (error) {
        if (closed) throw new Error(REASON_CLOSED);
        throw error;
      }
      if (signal?.aborted) throw abortError();
      const afterWaitReason = currentReason();
      if (afterWaitReason) throw new Error(afterWaitReason);
    }
    const activeChild = start();
    const activeReader = reader;
    const id = ++sequence;
    const request = new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const current = pending.get(id);
        if (!current) return;
        pending.delete(id);
        const timeoutMsg = '本地向量推理请求超时，已终止卡死的工作进程并将按需重建';
        teardownWorker(activeChild, activeReader, timeoutMsg, { kill: true, countFailure: true });
        reject(new Error(timeoutMsg));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer, owner: activeChild });
      try {
        activeChild.stdin.write(JSON.stringify({ id, input, modality, purpose }) + '\n');
      } catch (error) {
        clearTimeout(timer);
        pending.delete(id);
        teardownWorker(activeChild, activeReader, `向本地向量推理进程写入失败：${error?.message || error}`, { kill: true, countFailure: true });
        reject(new Error(redact(error?.message || error)));
      }
    });
    const onAbort = () => {
      const entry = pending.get(id);
      if (!entry) return;
      clearTimeout(entry.timer);
      pending.delete(id);
      entry.reject(abortError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const response = await request;
      if (!Array.isArray(response.vector) || response.vector.length !== 768 || response.vector.some(value => !Number.isFinite(value))) {
        throw new Error('Embedding worker returned an invalid vector');
      }
      inferenceSucceeded = true;
      return { vector: response.vector, model };
    } finally {
      signal?.removeEventListener('abort', onAbort);
    }
  };

  return Object.freeze({
    model,
    get available() { return isAvailable(); },
    embed,
    status() {
      const reason = currentReason();
      let setupState = configState;
      if (closed) setupState = 'closed';
      else if (!configFailure && !hasPython()) setupState = 'python-missing';
      else if (isCoolingDown()) setupState = 'cooldown';
      else if (lastRuntimeError) setupState = 'retrying';
      else if (inferenceSucceeded) setupState = 'ready';
      const setupMessage = reason || (setupState === 'ready' ? '本次 DSH 运行中已完成本地向量推理。'
        : setupState === 'retrying' ? '向量进程启动异常。检索时将自动重试，期间可继续使用词法检索。'
          : '模型锁与 Python 已配置，首次向量检索时加载模型。');
      return {
        id: model.id,
        available: isAvailable(),
        model,
        reason,
        setupState,
        setupMessage,
        quantized: false,
        quantization: 'INT8 候选尚未验证',
        realInferenceVerified: !!lock?.evaluation?.referencePassed,
        ...(lastRuntimeError ? { lastRuntimeError } : {}),
      };
    },
    async close() {
      closed = true;
      closeController.abort();
      const activeChild = child;
      const activeReader = reader;
      child = null;
      reader = null;
      rejectPending(REASON_CLOSED);
      if (activeReader) {
        try { activeReader.close(); } catch { /* ignore */ }
      }
      if (activeChild) {
        const exit = new Promise(resolve => {
          const fallback = setTimeout(resolve, 2000);
          activeChild.once('exit', () => { clearTimeout(fallback); resolve(); });
        });
        try { activeChild.kill(); } catch { /* ignore */ }
        await exit;
      }
    },
  });
}
