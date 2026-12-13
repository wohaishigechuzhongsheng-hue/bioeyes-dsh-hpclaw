import { createHash, randomUUID } from 'node:crypto';
import { researchRelativeParts } from './research-paths.mjs';

const COLLECTION = 'research-batches';
const idPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
const json = value => JSON.stringify(value, (_key, item) => item && typeof item === 'object' && !Array.isArray(item)
  ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
const clone = value => JSON.parse(JSON.stringify(value));
const terminal = new Set(['completed', 'failed', 'cancelled', 'blocked']);
const sensitiveField = /(?:password|passphrase|private.?key|ssh.?key|api.?key|authorization|credential|access.?token|refresh.?token|secret)/i;
const protectedPathPart = /^(?:\.dsh(?:-.*)?|\.ssh|\.codex|\.agents|\.aws|\.env(?:\..*)?|\.credentials\.yaml|secrets|sessions|mnemon|vault|credentials|id_rsa|id_ed25519|encryption\.dpapi|team-secrets\.enc|cordis\.patch\.yml)$/i;
function safeValue(value, redact) {
  if (typeof value === 'string') return redact(value);
  if (Array.isArray(value)) return value.map(item => safeValue(item, redact));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !sensitiveField.test(key))
    .map(([key, item]) => [key, safeValue(item, redact)]));
}

function normalizePlan({ taskId, sessionId, target, projectId, plan, redact }) {
  if (!idPattern.test(taskId || '') || !idPattern.test(sessionId || '')) throw new Error('Stable task and session identities are required');
  if (!target || !idPattern.test(target.id || '') || !idPattern.test(target.sessionId || '') || typeof target.workdir !== 'string') throw new Error('An explicit target identity, SSH session, and remote workdir are required');
  if (projectId !== undefined && (!idPattern.test(projectId) || target.projectId !== projectId)) throw new Error('Target project identity does not match the requested project');
  if (!plan || !Array.isArray(plan.steps) || !plan.steps.length) throw new Error('A non-empty immutable batch plan is required');
  const ids = new Set();
  const steps = plan.steps.map(raw => {
    if (!raw || !idPattern.test(raw.id || '') || ids.has(raw.id)) throw new Error('Step IDs must be unique stable identifiers');
    ids.add(raw.id);
    if (typeof raw.script !== 'string' || !raw.script.trim()) throw new Error(`Step ${raw.id} requires a script`);
    if (raw.resources !== undefined) throw new Error(`Step ${raw.id} resource settings must be declared as scheduler directives in its script`);
    const dependencies = raw.dependencies ?? [];
    if (!Array.isArray(dependencies) || dependencies.some(dep => !idPattern.test(dep))) throw new Error(`Step ${raw.id} dependencies are invalid`);
    const script = redact(raw.script);
    if (script !== raw.script) throw new Error(`Step ${raw.id} script contains sensitive text and cannot be frozen for approval`);
    const content = raw.content == null ? null : typeof raw.content === 'string' ? redact(raw.content) : safeValue(raw.content, redact);
    const parameters = safeValue(raw.parameters ?? {}, redact);
    if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) throw new Error(`Step ${raw.id} parameters must be an environment map`);
    for (const [name, value] of Object.entries(parameters)) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) || !['string', 'number', 'boolean'].includes(typeof value)) throw new Error(`Step ${raw.id} has an invalid environment parameter`);
    }
    const input = raw.input == null ? null : safeValue(raw.input, redact);
    if (input !== null) {
      if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(key => key !== 'files')) throw new Error(`Step ${raw.id} supports only input.files`);
      if (input.files !== undefined) {
        if (!Array.isArray(input.files)) throw new Error(`Step ${raw.id} input.files must be an array`);
        const seenFiles = new Set();
        input.files = input.files.map(file => {
          if (!file || typeof file !== 'object' || Array.isArray(file) || typeof file.path !== 'string' || !/^[a-f0-9]{64}$/i.test(file.sha256 || '')) throw new Error(`Step ${raw.id} input file requires a relative path and SHA-256`);
          let filePath;
          try { filePath = researchRelativeParts(file.path).join('/'); }
          catch { throw new Error(`Step ${raw.id} input file path is protected or unsafe`); }
          if (seenFiles.has(filePath)) throw new Error(`Step ${raw.id} input file path is duplicated`);
          seenFiles.add(filePath);
          return { path: filePath, sha256: file.sha256.toLowerCase() };
        });
      }
    }
    const inputHash = input === null ? null : digest(json(input));
    if (raw.inputHash !== undefined && raw.inputHash !== inputHash) throw new Error(`Step ${raw.id} input hash does not match its frozen input`);
    let validation = raw.validation == null ? null : safeValue(raw.validation, redact);
    if (validation !== null) {
      if (!validation || typeof validation !== 'object' || Array.isArray(validation)
        || Object.keys(validation).some(key => !['path', 'passedField'].includes(key))
        || typeof validation.path !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(validation.passedField || '')) throw new Error(`Step ${raw.id} validation must name a relative JSON path and boolean passedField`);
      try { validation = { path: researchRelativeParts(validation.path).join('/'), passedField: validation.passedField }; }
      catch { throw new Error(`Step ${raw.id} validation path is protected or unsafe`); }
    }
    return {
      id: raw.id, script, scriptHash: digest(script), content, contentHash: content === null ? null : digest(json(content)),
      parameters, parametersHash: digest(json(parameters)), input, inputHash,
      dependencies: [...new Set(dependencies)].sort(), resourceGroup: raw.resourceGroup ?? 'default',
      concurrency: raw.concurrency ?? 1,
      outputScope: raw.outputScope ?? [], validation,
    };
  });
  for (const step of steps) {
    if (step.dependencies.includes(step.id) || step.dependencies.some(dep => !ids.has(dep))) throw new Error(`Step ${step.id} has an unknown or self dependency`);
    if (!Number.isInteger(step.concurrency) || step.concurrency < 1 || step.concurrency > 64) throw new Error(`Step ${step.id} concurrency must be from 1 to 64`);
    if (typeof step.resourceGroup !== 'string' || !idPattern.test(step.resourceGroup)) throw new Error(`Step ${step.id} resource group is invalid`);
    if (!Array.isArray(step.outputScope)) throw new Error(`Step ${step.id} output scope must be an array`);
    step.outputScope = step.outputScope.map(item => {
      try { return researchRelativeParts(item).join('/'); }
      catch { throw new Error(`Step ${step.id} output scope contains a protected or unsafe path`); }
    }).sort();
  }
  const groupLimits = new Map();
  for (const step of steps) {
    const limit = groupLimits.get(step.resourceGroup);
    if (limit !== undefined && limit !== step.concurrency) throw new Error(`Resource group ${step.resourceGroup} must use one consistent concurrency limit`);
    groupLimits.set(step.resourceGroup, step.concurrency);
  }
  const visiting = new Set(), visited = new Set();
  const byId = new Map(steps.map(step => [step.id, step]));
  const visit = id => {
    if (visiting.has(id)) throw new Error('Batch plan dependency cycle detected');
    if (visited.has(id)) return;
    visiting.add(id); for (const dep of byId.get(id).dependencies) visit(dep);
    visiting.delete(id); visited.add(id);
  };
  for (const step of steps) visit(step.id);
  if (!target.workdir.startsWith('/') || target.workdir.includes('\\') || target.workdir.includes('\0') || target.workdir === '/') throw new Error('Target workdir must be a scoped absolute POSIX path');
  const remoteParts = target.workdir.split('/').filter(Boolean);
  if (remoteParts.some(part => part === '.' || part === '..' || part.trim() !== part || protectedPathPart.test(part))) throw new Error('Target workdir contains a protected or unsafe path segment');
  if (target.workdir.replace(/\/+$/, '') !== `/${remoteParts.join('/')}`) throw new Error('Target workdir is not a canonical POSIX path');
  try { researchRelativeParts(remoteParts.join('/')); }
  catch { throw new Error('Target workdir contains a protected or unsafe path segment'); }
  if (target.scheduler !== undefined && !['lsf', 'slurm', 'pbs'].includes(target.scheduler)) throw new Error('Target scheduler must be an explicitly detected supported scheduler');
  const identity = { host: String(target.host || ''), port: Number(target.port), username: String(target.username || ''), home: String(target.home || ''), scheduler: target.scheduler || '' };
  if (!identity.host || !Number.isInteger(identity.port) || identity.port < 1 || identity.port > 65535 || !identity.username || !identity.home
    || !['lsf', 'slurm', 'pbs'].includes(identity.scheduler)) throw new Error('Target requires a complete HPClaw host identity and detected scheduler');
  if (!identity.home.startsWith('/') || identity.home.includes('\\') || identity.home.includes('\0')) throw new Error('Target home must be an absolute POSIX path');
  const identityFingerprint = digest(json(identity));
  if (target.identityFingerprint !== undefined && target.identityFingerprint !== identityFingerprint) throw new Error('Target identity fingerprint does not match its explicit host identity');
  if (typeof target.hostKeyFingerprint !== 'string' || !/^[a-f0-9]{64}$/i.test(target.hostKeyFingerprint)) throw new Error('An explicit 64-character SSH host key fingerprint is required');
  const targetCopy = { id: target.id, sessionId: target.sessionId, workdir: target.workdir.replace(/\/+$/, ''), ...identity,
    identityFingerprint, hostKeyFingerprint: target.hostKeyFingerprint.toLowerCase(),
    ...(target.projectId ? { projectId: target.projectId } : {}),
    ...(target.scheduler ? { scheduler: target.scheduler } : {}) };
  const frozenPlan = { taskId, sessionId, projectId: projectId ?? target.projectId ?? null, target: targetCopy,
    maxConcurrency: plan.maxConcurrency ?? 2, steps };
  if (!Number.isInteger(frozenPlan.maxConcurrency) || frozenPlan.maxConcurrency < 1 || frozenPlan.maxConcurrency > 64) throw new Error('Batch concurrency must be from 1 to 64');
  return frozenPlan;
}

function assertApproval(approval, batch, sessionId) {
  if (!approval || approval.approved !== true || typeof approval.toolCallId !== 'string' || !approval.toolCallId
    || approval.batchId !== batch.batchId || approval.planHash !== batch.planHash
    || approval.sessionId !== sessionId || batch.sessionId !== sessionId) throw new Error('A native approval bound to this session, batch, and immutable plan is required');
}

export function createResearchBatchEngine({ store, adapter, redact = value => String(value), onEvent = () => {} } = {}) {
  if (!store || typeof store.get !== 'function' || typeof store.put !== 'function' || typeof store.list !== 'function') throw new TypeError('A durable research store is required');
  if (!adapter || typeof adapter.submit !== 'function' || typeof adapter.poll !== 'function' || typeof adapter.reconcile !== 'function' || typeof adapter.cancel !== 'function') throw new TypeError('A deterministic submit/poll/reconcile/cancel adapter is required');
  const locks = new Map();
  let closed = false;
  const emit = async batch => { await store.put(COLLECTION, batch.batchId, batch); try { onEvent({ sessionId: batch.sessionId, batch: publicBatch(batch) }); } catch {} };
  const publicBatch = batch => clone(batch);
  async function owned(batchId, sessionId) {
    const batch = await store.get(COLLECTION, batchId);
    if (!batch) throw new Error('Batch not found');
    if (batch.sessionId !== sessionId) throw new Error('Batch belongs to a different research session');
    return batch;
  }
  async function locked(batchId, fn) {
    const previous = locks.get(batchId) || Promise.resolve();
    let release; const gate = new Promise(resolve => { release = resolve; });
    const slot = previous.then(() => gate);
    locks.set(batchId, slot);
    await previous;
    try { return await fn(); } finally { release(); if (locks.get(batchId) === slot) locks.delete(batchId); }
  }
  async function transition(batch, step, status, fields = {}) {
    Object.assign(step, fields, { status, updatedAt: new Date().toISOString() });
    batch.revision++; batch.updatedAt = new Date().toISOString();
    await emit(batch);
  }
  function dependencyStatus(batch, step) {
    return step.plan.dependencies.map(id => batch.steps.find(candidate => candidate.id === id));
  }
  async function blockFailedDependents(batch) {
    let changed;
    do {
      changed = false;
      for (const step of batch.steps) {
        if (!['prepared', 'queued', 'paused'].includes(step.status)) continue;
        if (dependencyStatus(batch, step).some(dep => ['failed', 'blocked', 'cancelled'].includes(dep.status))) {
          await transition(batch, step, 'blocked', { reason: 'A dependency did not complete' });
          changed = true;
        }
      }
    } while (changed);
  }
  function rollup(batch) {
    const states = batch.steps.map(step => step.status);
    if (states.every(status => status === 'completed')) batch.status = 'completed';
    else if (states.some(status => status === 'running' || status === 'submitting' || status === 'unknown' || status === 'needs-reconcile')) batch.status = 'running';
    else if (states.some(status => status === 'failed' || status === 'blocked')) batch.status = 'partial';
    else if (states.every(status => terminal.has(status))) batch.status = 'cancelled';
    else batch.status = 'prepared';
  }
  async function executeReady(batch, signal, { queuePrepared = false } = {}) {
    if (adapter.verifyTarget && batch.steps.some(step => ['prepared', 'queued'].includes(step.status)
      && dependencyStatus(batch, step).every(dep => dep.status === 'completed'))) {
      await adapter.verifyTarget(batch.target, signal);
    }
    if (queuePrepared) for (const step of batch.steps) if (step.status === 'prepared') step.status = 'queued';
    const submitting = new Set();
    const occupiesSlot = step => submitting.has(step.id) || ['preallocated', 'submitting', 'running'].includes(step.status);
    let madeProgress = true;
    let pending = [];
    const runStep = async step => {
      if (digest(step.plan.script) !== step.plan.scriptHash
        || (step.plan.content === null ? null : digest(json(step.plan.content))) !== step.plan.contentHash
        || digest(json(step.plan.parameters)) !== step.plan.parametersHash
        || (step.plan.input === null ? null : digest(json(step.plan.input))) !== step.plan.inputHash) {
        await transition(batch, step, 'failed', { error: 'Frozen plan material failed its content hash check' });
        return;
      }
      const operationId = step.operationId || `${batch.batchId}:${step.id}`;
      if (!step.operationId) { step.operationId = operationId; step.status = 'preallocated'; batch.revision++; await emit(batch); }
      await transition(batch, step, 'submitting', { operationId });
      let result;
      try { result = await adapter.submit({ operationId, step: clone(step.plan), target: clone(batch.target), signal }); }
      catch (error) {
        await transition(batch, step, 'unknown', { error: redact(error?.message || error), note: 'Submit outcome is unknown; reconcile before retrying' });
        for (const sibling of batch.steps) if (sibling.id !== step.id && sibling.plan.resourceGroup === step.plan.resourceGroup && ['prepared', 'queued'].includes(sibling.status)) await transition(batch, sibling, 'paused', { reason: 'Resource group has an uncertain remote operation' });
        return;
      }
      if (!result || typeof result.jobId !== 'string' || !result.jobId) {
        await transition(batch, step, 'unknown', { response: result ?? null, note: 'Submit result is ambiguous; reconcile before retrying' });
        for (const sibling of batch.steps) if (sibling.id !== step.id && sibling.plan.resourceGroup === step.plan.resourceGroup && ['prepared', 'queued'].includes(sibling.status)) await transition(batch, sibling, 'paused', { reason: 'Resource group has an uncertain remote operation' });
        return;
      }
      if (result.status === 'unknown') {
        await transition(batch, step, 'unknown', { jobId: result.jobId, response: result, note: 'Submit outcome is uncertain; reconcile before retrying' });
        for (const sibling of batch.steps) if (sibling.id !== step.id && sibling.plan.resourceGroup === step.plan.resourceGroup && ['prepared', 'queued'].includes(sibling.status)) await transition(batch, sibling, 'paused', { reason: 'Resource group has an uncertain remote operation' });
        return;
      }
      if (result.status === 'failed' || result.status === 'cancelled') {
        await transition(batch, step, result.status, { jobId: result.jobId, result, error: redact(result.error || `Remote step ${result.status}`) }); return;
      }
      const qcFailed = result.status === 'completed' && step.plan.validation && result.validation?.passed !== true;
      await transition(batch, step, qcFailed ? 'failed' : result.status === 'completed' ? 'completed' : 'running', {
        jobId: result.jobId, result: result.status === 'completed' ? result : null,
        ...(qcFailed ? { error: 'Configured validation did not pass' } : {}),
      });
    };
    while (madeProgress && !signal?.aborted) {
      madeProgress = false;
      for (const step of batch.steps) {
        if (!['prepared', 'queued'].includes(step.status)) continue;
        if (batch.steps.some(s => s.plan.resourceGroup === step.plan.resourceGroup && ['paused', 'unknown', 'needs-reconcile'].includes(s.status))) continue;
        const deps = dependencyStatus(batch, step);
        if (deps.some(dep => ['failed', 'blocked', 'cancelled'].includes(dep.status))) { await transition(batch, step, 'blocked', { reason: 'A dependency did not complete' }); madeProgress = true; continue; }
        if (deps.some(dep => dep.status !== 'completed')) continue;
        if (batch.steps.filter(occupiesSlot).length >= batch.plan.maxConcurrency) continue;
        const groupActive = batch.steps.filter(s => s.plan.resourceGroup === step.plan.resourceGroup && occupiesSlot(s)).length;
        if (groupActive >= step.plan.concurrency) continue;
        submitting.add(step.id); madeProgress = true;
        const work = runStep(step).finally(() => { submitting.delete(step.id); });
        // Schedule bounded parallel operations while preserving per-batch durable transitions.
        pending.push(work);
      }
      if (pending.length) { await Promise.all(pending); pending = []; }
    }
    await blockFailedDependents(batch);
    rollup(batch); batch.revision++; batch.updatedAt = new Date().toISOString(); await emit(batch);
    return publicBatch(batch);
  }
  async function refreshOne(batch, step, signal) {
    if (!['running', 'needs-reconcile', 'unknown'].includes(step.status)) return;
    const args = { operationId: step.operationId, jobId: step.jobId, step: clone(step.plan), target: clone(batch.target), signal };
    const result = step.status === 'needs-reconcile' || step.status === 'unknown'
      ? await adapter.reconcile(args) : await adapter.poll(args);
    if (!result || result.status === 'unknown') { await transition(batch, step, 'unknown', { result: result ?? null }); return; }
    if (result.status === 'running' || result.status === 'queued') { await transition(batch, step, 'running', { jobId: result.jobId ?? step.jobId, result }); return; }
    if (result.status === 'completed') {
      const qcFailed = step.plan.validation && result.validation?.passed !== true;
      await transition(batch, step, qcFailed ? 'failed' : 'completed', { jobId: result.jobId ?? step.jobId, result, ...(qcFailed ? { error: 'Configured validation did not pass' } : {}) }); return;
    }
    if (result.status === 'failed' || result.status === 'cancelled') { await transition(batch, step, result.status, { jobId: result.jobId ?? step.jobId, result, error: redact(result.error || `Remote step ${result.status}`) }); return; }
    throw new Error(`Adapter returned unsupported status for ${step.id}`);
  }
  const ready = (async () => {
    for (const batch of await store.list(COLLECTION)) {
      let changed = false;
      for (const step of batch.steps) if (['running', 'submitting', 'preallocated'].includes(step.status)) {
        step.status = 'needs-reconcile'; step.updatedAt = new Date().toISOString(); changed = true;
      }
      const priorRevision = batch.revision;
      await blockFailedDependents(batch);
      if (changed || batch.revision !== priorRevision) { rollup(batch); batch.revision++; batch.updatedAt = new Date().toISOString(); await emit(batch); }
    }
  })();
  return Object.freeze({
    async prepare({ taskId, sessionId, target, projectId, plan }) {
      await ready;
      const normalized = normalizePlan({ taskId, sessionId, target, projectId, plan, redact });
      const planHash = digest(json(normalized));
      const prepareKey = 'prepare:' + JSON.stringify([sessionId, taskId, planHash]);
      return locked(prepareKey, async () => {
        if (closed) throw new Error('Batch engine is closed');
        const existing = (await store.list(COLLECTION)).find(batch => batch.sessionId === sessionId && batch.taskId === taskId && batch.planHash === planHash);
        if (existing) return publicBatch(existing);
        const batchId = randomUUID(); const now = new Date().toISOString();
        const batch = { batchId, taskId, sessionId, target: normalized.target, projectId: normalized.projectId, plan: normalized,
          planHash, revision: 0, status: 'prepared', createdAt: now, updatedAt: now,
          steps: normalized.steps.map(planStep => ({ id: planStep.id, plan: planStep, status: 'prepared', updatedAt: now })) };
        await emit(batch); return publicBatch(batch);
      });
    },
    async get({ batchId, sessionId }) { await ready; return publicBatch(await owned(batchId, sessionId)); },
    async list({ sessionId }) {
      await ready;
      return (await store.list(COLLECTION))
        .filter(batch => batch.sessionId === sessionId)
        .map(batch => publicBatch(batch));
    },
    async execute({ batchId, sessionId, approval, signal }) {
      await ready;
      return locked(batchId, async () => {
        const batch = await owned(batchId, sessionId); assertApproval(approval, batch, sessionId);
        if (signal?.aborted) throw signal.reason || new Error('Execution aborted');
        if (batch.steps.some(step => ['unknown', 'needs-reconcile'].includes(step.status))) throw new Error('Reconcile uncertain operations before executing this batch');
        return executeReady(batch, signal, { queuePrepared: true });
      });
    },
    async reconcile({ batchId, sessionId, signal }) {
      await ready;
      return locked(batchId, async () => {
        const batch = await owned(batchId, sessionId);
        for (const step of batch.steps) await refreshOne(batch, step, signal);
        await blockFailedDependents(batch);
        for (const step of batch.steps) if (step.status === 'paused' && !batch.steps.some(s => s.plan.resourceGroup === step.plan.resourceGroup && ['unknown', 'needs-reconcile'].includes(s.status))) await transition(batch, step, 'prepared');
        rollup(batch); batch.revision++; await emit(batch); return publicBatch(batch);
      });
    },
    async resume({ batchId, sessionId, approval, signal }) {
      await ready;
      return locked(batchId, async () => {
        const batch = await owned(batchId, sessionId); assertApproval(approval, batch, sessionId);
        for (const step of batch.steps) await refreshOne(batch, step, signal);
        await blockFailedDependents(batch);
        for (const step of batch.steps) if (step.status === 'paused' && !batch.steps.some(s => s.plan.resourceGroup === step.plan.resourceGroup && ['unknown', 'needs-reconcile'].includes(s.status))) await transition(batch, step, 'prepared');
        if (batch.steps.some(step => ['unknown', 'needs-reconcile'].includes(step.status))) { rollup(batch); await emit(batch); return publicBatch(batch); }
        for (const step of batch.steps) if (step.status === 'prepared' || step.status === 'queued') step.status = 'prepared';
        return executeReady(batch, signal);
      });
    },
    async cancel({ batchId, sessionId, jobId, approval, signal }) {
      await ready;
      return locked(batchId, async () => {
        const batch = await owned(batchId, sessionId); assertApproval(approval, batch, sessionId);
        if (typeof jobId !== 'string' || !jobId) throw new Error('An exact remote job ID is required');
        const step = batch.steps.find(candidate => candidate.jobId === jobId);
        if (step?.status === 'cancelled') return publicBatch(batch);
        if (!step || !['running', 'needs-reconcile', 'unknown'].includes(step.status)) throw new Error('The exact job is not an active batch operation');
        if (step.cancelRequestedAt && step.cancelApprovalCallId === approval.toolCallId) {
          await refreshOne(batch, step, signal);
          await blockFailedDependents(batch);
          rollup(batch); await emit(batch); return publicBatch(batch);
        }
        step.cancelRequestedAt = new Date().toISOString(); step.cancelApprovalCallId = approval.toolCallId; step.cancelAttempts = (step.cancelAttempts || 0) + 1; batch.revision++; await emit(batch);
        let result;
        try { result = await adapter.cancel({ operationId: step.operationId, jobId, target: clone(batch.target), signal }); }
        catch (error) { result = { status: 'unknown', error: redact(error?.message || error) }; }
        if (result?.status === 'cancelled') await transition(batch, step, 'cancelled', { result });
        else await transition(batch, step, 'unknown', { result: result ?? null, note: 'Cancellation outcome requires reconciliation' });
        await blockFailedDependents(batch);
        rollup(batch); await emit(batch); return publicBatch(batch);
      });
    },
    async close() { await ready; closed = true; for (const batch of await store.list(COLLECTION)) {
      let changed = false;
      for (const step of batch.steps) if (['running', 'submitting', 'preallocated'].includes(step.status)) { step.status = 'needs-reconcile'; changed = true; }
      if (changed) { rollup(batch); batch.revision++; await emit(batch); }
    } },
  });
}
