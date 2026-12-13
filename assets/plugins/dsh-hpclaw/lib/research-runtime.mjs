import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createReviewCoordinator, isResearchReviewer } from './research-review.mjs';
import { redactResearchText } from './research-redaction.mjs';
import * as skillFilesystem from '@deepseek-ai/dsh-skill-filesystem';
import { assertNoResearchReparse, assertResearchDirectory, isWithinResearchRoot, protectedResearchPathPart } from './research-paths.mjs';

const protectedPart = protectedResearchPathPart;
const sensitiveKey = /(?:password|passphrase|private.?key|ssh.?key|api.?key|authorization|credential|access.?token|refresh.?token|secret)/i;
const maximumEvidenceBytes = 1024 * 1024;
const maximumEvidenceFiles = 16;
const maximumEvidenceTotalBytes = 4 * 1024 * 1024;
const TASK_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;
const MAX_OBSERVED_SESSIONS = 256;
const inside = (root, target) => target === root || target.startsWith(root + path.sep);
const runtimeMessage = message => ['runtime-context', 'system-prompt'].includes(message?.source?.kind);

const projectDirectoryErrors = {
  unset: 'A valid absolute session working directory (cwd) is required',
  missing: 'The session working directory (cwd) does not exist on disk',
  'not-directory': 'The session working directory (cwd) must be a directory',
  protected: 'Protected directories cannot be research project roots',
  reparse: 'Research reparse/symbolic paths are forbidden',
  inaccessible: 'The session working directory (cwd) could not be accessed',
};
const projectDirectoryStateByCode = {
  ENOENT: 'missing', ENOTDIR: 'not-directory', RESEARCH_PATH_PROTECTED: 'protected', RESEARCH_PATH_REPARSE: 'reparse',
};

function inspectProjectDirectory(cwd, protectedRoots) {
  if (typeof cwd !== 'string' || !cwd.trim() || !path.isAbsolute(cwd)) return { state: 'unset' };
  try {
    const canonical = assertResearchDirectory(cwd);
    if (protectedRoots.some(directory => isWithinResearchRoot(directory, canonical))) return { state: 'protected' };
    return { state: 'ready', canonical };
  } catch (error) {
    const code = error?.code;
    return { state: Object.hasOwn(projectDirectoryStateByCode, code) ? projectDirectoryStateByCode[code] : 'inaccessible' };
  }
}

function requireProjectDirectory(cwd, protectedRoots) {
  const project = inspectProjectDirectory(cwd, protectedRoots);
  if (project.state !== 'ready') throw new Error(projectDirectoryErrors[project.state]);
  return project.canonical;
}

export function sanitizeResearchValue(value, redact) {
  if (typeof value === 'string') return redact(value);
  if (Array.isArray(value)) return value.map(item => sanitizeResearchValue(item, redact));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !sensitiveKey.test(key))
    .map(([key, item]) => [key, sanitizeResearchValue(item, redact)]));
}

export function collectVisibleTaskHistory(agent, redact, { fromSeq = 0, toSeq = Infinity, events, allowEmpty = false } = {}) {
  const session = agent?.session;
  if ((!events && typeof session?.snapshotEvents !== 'function') || typeof session?.deriveEventMessage !== 'function') {
    throw new Error('The official session history API is required');
  }
  const history = [];
  for (const event of events || session.snapshotEvents()) {
    if (event.seq < fromSeq || event.seq > toSeq) continue;
    if (event.type?.startsWith('request/')) continue;
    const message = session.deriveEventMessage(event);
    if (!message || runtimeMessage(message) || !['user', 'assistant', 'tool'].includes(message.role)) continue;
    const content = (message.content || []).filter(block => block.type !== 'reasoning');
    history.push(sanitizeResearchValue({ seq: event.seq, role: message.role,
      ...(message.id === undefined ? {} : { id: message.id }),
      ...(message.toolCallId === undefined ? {} : { toolCallId: message.toolCallId }),
      ...(message.isError === undefined ? {} : { isError: message.isError }), content }, redact));
  }
  if (!allowEmpty && history.length === 0) throw new Error('Visible task history is empty');
  return history;
}

export function captureResearchEvidence(cwd, files, redact, protectedRoots = []) {
  if (!path.isAbsolute(cwd || '') || !Array.isArray(files) || files.length === 0) throw new Error('A task directory and evidence files are required');
  if (!fs.existsSync(cwd)) throw new Error('The task evidence directory does not exist on disk');
  assertNoResearchReparse(cwd);
  const root = fs.realpathSync(cwd);
  if (protectedRoots.some(directory => isWithinResearchRoot(directory, root))) throw new Error('Protected directories cannot be research evidence roots');
  if (root.split(/[\\/]/).some(part => protectedPart.test(part))) throw new Error('Protected directories cannot be research evidence roots');
  if (files.length > maximumEvidenceFiles) throw new Error(`Research evidence is limited to ${maximumEvidenceFiles} files per submission (received ${files.length})`);
  let totalBytes = 0;
  return files.map(relative => {
    if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || /^[A-Za-z]:/.test(relative)) throw new Error('Evidence paths must be relative to the task directory');
    const safeLabel = redact(relative.replaceAll('\\', '/'));
    const parts = relative.split(/[\\/]/);
    if (parts.some(part => !part || part === '.' || part === '..' || protectedPart.test(part)
      || /[<>:"|?*\u0000-\u001f]/.test(part) || /[ .]$/.test(part)
      || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) throw new Error(`Protected or traversing evidence path: "${safeLabel}"`);
    let cursor = root;
    for (const part of parts) {
      cursor = path.join(cursor, part);
      if (fs.lstatSync(cursor).isSymbolicLink()) throw new Error(`Reparse/symbolic evidence paths are not permitted: "${safeLabel}"`);
    }
    const canonical = fs.realpathSync(cursor);
    if (!inside(root, canonical) || protectedRoots.some(directory => isWithinResearchRoot(directory, canonical))
      || canonical.split(/[\\/]/).some(part => protectedPart.test(part))) throw new Error(`Evidence leaves the task directory or enters a protected path: "${safeLabel}"`);
    const before = fs.statSync(canonical);
    if (!before.isFile()) throw new Error(`Research evidence "${safeLabel}" must be a regular UTF-8 text file`);
    if (before.size > maximumEvidenceBytes) throw new Error(`Research evidence "${safeLabel}" is ${before.size} bytes, exceeding the 1 MiB (${maximumEvidenceBytes} bytes) per-file limit`);
    totalBytes += before.size;
    if (totalBytes > maximumEvidenceTotalBytes) throw new Error(`Research evidence "${safeLabel}" (${before.size} bytes) brings cumulative size to ${totalBytes} bytes, exceeding the total 4 MiB (${maximumEvidenceTotalBytes} bytes) I/O limit`);
    const bytes = fs.readFileSync(canonical);
    const after = fs.statSync(canonical);
    if (before.size !== after.size || before.mtimeMs !== after.mtimeMs || fs.realpathSync(cursor) !== canonical) throw new Error(`Evidence "${safeLabel}" changed while being captured`);
    let content;
    try { content = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { throw new Error(`Research evidence "${safeLabel}" (${bytes.length} bytes) is not valid UTF-8 text`); }
    if (content.includes('\u0000')) throw new Error(`Research evidence "${safeLabel}" (${bytes.length} bytes) contains NUL bytes and must be UTF-8 text`);
    return Object.freeze({ path: relative.replaceAll('\\', '/'), bytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'), content: redact(content) });
  });
}

export function createResearchRuntime({ ctx, home, redact: legacyRedact, store, services = {}, protectedRoots = [], reviewPreset }) {
  if (!path.isAbsolute(home || '') || typeof legacyRedact !== 'function') throw new TypeError('Explicit team home and redactor are required');
  const redact = value => redactResearchText(String(value), legacyRedact);
  const tasks = new Map();
  for (const task of store?.list('research-tasks') || []) {
    if (!task.sessionId || !task.taskId || !Number.isInteger(task.startSeq)) throw new Error('Invalid persisted research task');
    tasks.set(task.sessionId, { ...task, needsResume: true });
  }
  const saveTask = (sessionId, task) => { if (store) store.put('research-tasks', sessionId, { ...task, sessionId }); };
  const pending = new Set();
  const completing = new Set();
  const skillForks = new Map();
  const skillForkMounts = new Set();
  const observedSessions = new Map();
  const trackedAgentContexts = new WeakSet();
  const runtimeDisposers = [];
  const shutdown = new AbortController();
  const evictObservedSession = agentId => {
    if (!agentId) return;
    observedSessions.delete(agentId);
    skillForks.delete(agentId);
  };
  const trackAgentDisposal = agent => {
    if (!agent?.id || !agent.ctx || typeof agent.ctx.effect !== 'function' || trackedAgentContexts.has(agent.ctx)) return;
    trackedAgentContexts.add(agent.ctx);
    const agentId = agent.id;
    try { agent.ctx.effect(() => () => evictObservedSession(agentId)); } catch { /* Best-effort cleanup registration. */ }
  };
  const rememberObservedSession = (agent, observation) => {
    trackAgentDisposal(agent);
    if (observedSessions.has(agent.id)) observedSessions.delete(agent.id);
    observedSessions.set(agent.id, { inheritedEventCount: Number(observation?.inheritedEventCount || 0) });
    while (observedSessions.size > MAX_OBSERVED_SESSIONS) {
      const oldest = observedSessions.keys().next().value;
      if (oldest === undefined) break;
      observedSessions.delete(oldest);
    }
  };
  if (typeof ctx.on === 'function') {
    const disposeCreated = ctx.on('agent/created', event => trackAgentDisposal(event?.agent || event));
    if (typeof disposeCreated === 'function') runtimeDisposers.push(disposeCreated);
    const disposeRemoved = ctx.on('agent/disposed', event => {
      const target = event?.agent || event;
      evictObservedSession(target?.id || event?.agentId || event?.sessionId);
    });
    if (typeof disposeRemoved === 'function') runtimeDisposers.push(disposeRemoved);
  }
  const eventListeners = new Set();
  const closeListeners = new Set();
  let eventSeq = 0;
  const notify = (topic, sessionId = null) => {
    const event = Object.freeze({ seq: ++eventSeq, topic: String(topic || 'update'), sessionId: sessionId || null, at: new Date().toISOString() });
    for (const listener of [...eventListeners]) {
      try { listener(event); } catch { /* Observer failures must never break runtime state transitions. */ }
    }
    return event;
  };
  const subscribe = listener => {
    if (typeof listener !== 'function') throw new TypeError('Event listener must be a function');
    eventListeners.add(listener);
    return () => eventListeners.delete(listener);
  };
  const onClose = listener => {
    if (typeof listener !== 'function') throw new TypeError('Close listener must be a function');
    closeListeners.add(listener);
    return () => closeListeners.delete(listener);
  };
  if (typeof services.bindEventSink === 'function') services.bindEventSink((topic, sessionId) => notify(topic, sessionId));
  const coordinator = createReviewCoordinator({ subagents: ctx.subagents, redact, store, reviewPreset,
    onChange(review, identity) {
      const task = tasks.get(identity.parentId);
      if (task && task.taskId === identity.taskId && task.review !== review) { task.review = review; saveTask(identity.parentId, task); }
      notify('review', identity.parentId);
    },
  });
  let registrationError;
  let configured = false;
  let settleRegistration;
  const ready = new Promise(resolve => { settleRegistration = resolve; });
  const canUseResearch = agent => Boolean(agent?.id && agent.session
    && !agent.session.header?.parentSession && agent.session.header?.origin !== 'subagent'
    && !isResearchReviewer(agent));
  const requireResearch = agent => {
    if (!canUseResearch(agent)) throw new Error('Research tools require a primary DSH session');
  };
  const readEvents = async agent => {
    if (ctx.sessionQuery?.readSession) {
      const observation = await ctx.sessionQuery.readSession(agent.id);
      if (observation.session?.id && observation.session.id !== agent.id) throw new Error('Official session observation identity does not match');
      rememberObservedSession(agent, observation);
      return observation.events;
    }
    return agent.session?.snapshotEvents?.(); // Isolated legacy fixtures only.
  };
  const mountProjectSkills = (agent, task) => {
    const binding = { taskId: redact(task.taskId), startSeq: task.startSeq };
    if (!agent.ctx?.plugin) return binding;
    const existing = skillForks.get(agent.id);
    if (existing) return existing.ready;
    const activeRoot = path.join(home, 'skills', 'research', 'projects', task.projectId, 'active');
    assertNoResearchReparse(activeRoot, { allowMissing: true });
    fs.mkdirSync(activeRoot, { recursive: true });
    const fork = agent.ctx.plugin(skillFilesystem, { providerName: 'bioeyes-project-' + task.projectId, includeDefaultRoots: false, customSkillDirs: [activeRoot], watch: true });
    const entry = { fork: null, ready: null };
    entry.ready = Promise.resolve(fork).then(resolved => {
      entry.fork = resolved;
      if (shutdown.signal.aborted) throw new Error('Research runtime is closing');
      return binding;
    }, async error => {
      if (skillForks.get(agent.id) === entry) skillForks.delete(agent.id);
      try { await entry.fork?.dispose?.(); } catch { /* Keep the original activation failure. */ }
      throw error;
    });
    skillForks.set(agent.id, entry);
    const trackedMount = entry.ready.catch(() => {}).finally(() => skillForkMounts.delete(trackedMount));
    skillForkMounts.add(trackedMount);
    trackAgentDisposal(agent);
    return entry.ready;
  };
  const validateTaskId = taskId => {
    if (typeof taskId !== 'string' || !TASK_ID_PATTERN.test(taskId)) {
      throw new Error(`A stable taskId matching ${TASK_ID_PATTERN} (1-96 ASCII letters, digits, ".", "_" or "-", starting with an alphanumeric character) is required`);
    }
  };
  function beginTask({ agent, taskId, observedEvents }) {
    requireResearch(agent);
    shutdown.signal.throwIfAborted();
    if (ctx.sessionQuery?.readSession && !observedEvents) return readEvents(agent).then(events => beginTask({ agent, taskId, observedEvents: events }));
    validateTaskId(taskId);
    const existing = tasks.get(agent.id);
    if (existing) {
      if (existing.taskId !== taskId) throw new Error('Each research session binds one task; keep the original taskId instead of resetting review rounds');
      if (existing.needsResume) throw new Error('Persisted task requires research_resume_task before continuing');
      return mountProjectSkills(agent, existing);
    }
    if (agent.session?.inheritedEventCount > 0 || observedSessions.get(agent.id)?.inheritedEventCount > 0) throw new Error('Research task creation requires a fresh, unseeded research session');
    const events = observedEvents || agent.session?.snapshotEvents?.();
    if (!events) throw new Error('The official session history API is required');
    const messages = events.map(event => agent.session.deriveEventMessage(event)).filter(Boolean);
    const bindingCalls = new Set(messages.filter(message => message.role === 'assistant')
      .flatMap(message => message.content || [])
      .filter(block => block.type === 'tool-call' && block.name === 'research_begin_task').map(block => block.id));
    const hasPriorBinding = messages.some(message => message.role === 'tool' && bindingCalls.has(message.toolCallId)
      && !message.isError && message.content?.some(block => {
        if (block.type !== 'text') return false;
        try { const value = JSON.parse(block.text); return typeof value.taskId === 'string' && Number.isInteger(value.startSeq); }
        catch { return false; }
      }));
    if (hasPriorBinding) throw new Error('Cannot bind a new task in a session with a prior research_begin_task after runtime reload; use research_resume_task if a persisted task exists, or start a fresh research session without resetting review history');
    const input = [...events].reverse().find(event => {
      if (event.type?.startsWith('request/')) return false;
      const message = agent.session.deriveEventMessage(event);
      return message?.role === 'user' && !runtimeMessage(message);
    });
    if (!input || !Number.isInteger(input.seq)) throw new Error('A visible task-start request is required');
    const sessionCwd = agent.session?.header?.cwd;
    const canonicalCwd = requireProjectDirectory(sessionCwd, protectedRoots);
    const task = { taskId, projectId: createHash('sha256').update(canonicalCwd).digest('hex').slice(0, 24), startSeq: input.seq, cwd: sessionCwd, executionStatus: 'preparing', evidence: [], materials: {} };
    saveTask(agent.id, task);
    tasks.set(agent.id, task);
    notify('task', agent.id);
    return mountProjectSkills(agent, task);
  }

  async function completeTask(input) {
    requireResearch(input.agent);
    const sessionId = input.agent.id;
    if (shutdown.signal.aborted) throw new Error('Research runtime is closing');
    if (completing.has(sessionId)) throw new Error('A review for this task is already running or being prepared');
    completing.add(sessionId);
    const work = finishTask(input);
    pending.add(work);
    try { return await work; }
    finally { pending.delete(work); completing.delete(sessionId); }
  }

  async function finishTask({ agent, taskId, files, revisionNumber = 0, executionStatus, signal }) {
    if (!['completed', 'partial', 'failed'].includes(executionStatus)) throw new Error('An explicit task executionStatus ("completed", "partial", or "failed") is required');
    validateTaskId(taskId);
    const existing = tasks.get(agent.id);
    if (!existing) throw new Error('Call research_begin_task before completing this research task (local-only tasks can call research_complete_task directly without creating an HPC research_batch)');
    if (existing.taskId !== taskId) throw new Error('Each research session binds one task; keep the original taskId instead of resetting review rounds');
    if (existing.needsResume) throw new Error('Persisted task requires research_resume_task before continuing');
    if (existing?.review?.status === 'running') throw new Error('A review for this task is already running');
    const cwd = agent.session?.header?.cwd;
    if (typeof cwd !== 'string' || !cwd.trim() || !path.isAbsolute(cwd)) throw new Error('A valid absolute session working directory (cwd) is required');
    if (existing.cwd && existing.cwd !== cwd) throw new Error('Research task working directory cannot change');
    const events = await readEvents(agent);
    const history = collectVisibleTaskHistory(agent, redact, { fromSeq: existing.startSeq, events });
    const evidence = captureResearchEvidence(cwd, files, redact, protectedRoots);
    const fingerprint = createHash('sha256').update(JSON.stringify({ executionStatus,
      evidence: evidence.map(({ path: file, sha256 }) => ({ path: file, sha256 })).sort((a, b) => a.path.localeCompare(b.path)) })).digest('hex');
    if (existing?.review?.status === 'completed' && existing.review.revisionNumber === revisionNumber
      && existing.fingerprint !== fingerprint) throw new Error('Evidence changed after this review; a completed revision cannot be reused for different artifacts');
    if (!signal) throw new Error('A native tool cancellation signal is required');
    if (services.batch) {
      const batches = await services.batch.list({ sessionId: agent.id });
      if (batches.some(batch => batch.steps.some(step => ['running', 'submitting', 'preallocated', 'queued', 'unknown', 'needs-reconcile'].includes(step.status)))) throw new Error('Finish or reconcile active batch operations before task review');
      if (executionStatus === 'completed' && batches.some(batch => batch.status !== 'completed')) throw new Error('Partial or unexecuted batches cannot be reported as completed');
    }
    const task = existing;
    const combined = AbortSignal.any([signal, shutdown.signal]);
    const review = await coordinator.startReview({
      parent: agent, taskId, cwd, history, evidence, revisionNumber, signal: combined, evidenceFingerprint: fingerprint,
      persistAdmission(admitted) {
        const material = { throughSeq: events.at(-1)?.seq ?? 0, evidence, fingerprint };
        const updated = {
          ...task, executionStatus, evidence, fingerprint, review: admitted,
          materials: { ...task.materials, [revisionNumber]: material },
        };
        saveTask(agent.id, updated);
        return () => { Object.assign(task, updated); };
      },
    });
    task.review = review;
    saveTask(agent.id, task);
    return { executionStatus, taskId: redact(taskId), evidence: evidence.map(({ content, ...entry }) => entry), review };
  }

  return Object.freeze({
    home, canUseResearch, requireResearch, beginTask, completeTask, services, notify, subscribe, onClose,
    bindReviewer: agent => coordinator.bindReviewer(agent),
    reviewerFor: agent => coordinator.reviewerFor(agent),
    binding(agent) { requireResearch(agent); const task = tasks.get(agent.id); if (!task || task.needsResume) throw new Error('An active research task binding is required'); return { taskId: task.taskId, projectId: task.projectId, sessionId: agent.id, cwd: task.cwd || agent.session.header.cwd, selectedBatchId: task.selectedBatchId }; },
    persistedTask(agent) { requireResearch(agent); const task = tasks.get(agent.id); return task ? { taskId: task.taskId, projectId: task.projectId, cwd: task.cwd || agent.session?.header?.cwd || null, selectedBatchId: task.selectedBatchId || null, executionStatus: task.executionStatus, needsResume: !!task.needsResume } : null; },
    async selectBatch(agent, batchId) { requireResearch(agent); const batch = await services.batch.get({ batchId, sessionId: agent.id }); const task = tasks.get(agent.id); if (!task || task.needsResume) throw new Error('An active task is required'); task.selectedBatchId = batch.batchId; saveTask(agent.id, task); notify('batch', agent.id); return batch; },
    async resumeTask({ agent, taskId }) {
      requireResearch(agent);
      shutdown.signal.throwIfAborted();
      const task = tasks.get(agent.id);
      if (!task || task.taskId !== taskId || task.cwd !== agent.session.header.cwd) throw new Error('No matching persisted task and directory');
      requireProjectDirectory(task.cwd, protectedRoots);
      const work = Promise.resolve(mountProjectSkills(agent, task)).then(() => {
        shutdown.signal.throwIfAborted();
        const review = coordinator.resume(agent.id, taskId) || task.review;
        const resumed = { ...task, review, needsResume: false };
        saveTask(agent.id, resumed);
        Object.assign(task, resumed);
        notify('task', agent.id);
        return { taskId: redact(taskId), resumed: true, revisionNumber: review?.revisionNumber ?? 0, automaticExecution: false };
      });
      pending.add(work);
      try { return await work; } finally { pending.delete(work); }
    },
    async reviewMaterial({ agent, revisionNumber = 0, cursor = 0, file, fromSeq, toSeq }) {
      const reviewer = coordinator.reviewerFor(agent);
      if (!reviewer || reviewer.revisionNumber !== revisionNumber) throw new Error('An active independent reviewer for this round is required');
      const parentId = reviewer.parentId;
      const task = parentId && tasks.get(parentId);
      if (task?.taskId !== reviewer.taskId) throw new Error('No authorized parent review material');
      const material = task?.materials?.[revisionNumber];
      const parent = parentId && ctx.agents?.get(parentId);
      if (!material || !parent || !Number.isInteger(cursor) || cursor < 0) throw new Error('No authorized parent review material');
      if (file !== undefined && (typeof file !== 'string' || !file.trim() || file.length > 1024)) throw new Error('Invalid evidence file filter');
      if (fromSeq !== undefined && (!Number.isInteger(fromSeq) || fromSeq < 0)) throw new Error('Invalid fromSeq filter');
      if (toSeq !== undefined && (!Number.isInteger(toSeq) || toSeq < 0)) throw new Error('Invalid toSeq filter');
      if (fromSeq !== undefined && toSeq !== undefined && fromSeq > toSeq) throw new Error('Invalid sequence range');
      const hasSeqFilter = fromSeq !== undefined || toSeq !== undefined;
      const normalizedFile = file !== undefined ? file.trim().replaceAll('\\', '/') : undefined;
      const includeHistory = normalizedFile === undefined || hasSeqFilter;
      const includeEvidence = normalizedFile !== undefined || !hasSeqFilter;
      const effectiveFrom = fromSeq !== undefined ? Math.max(task.startSeq, fromSeq) : task.startSeq;
      const effectiveTo = toSeq !== undefined ? Math.min(material.throughSeq, toSeq) : material.throughSeq;
      const history = includeHistory && effectiveFrom <= effectiveTo
        ? collectVisibleTaskHistory(parent, redact, { fromSeq: effectiveFrom, toSeq: effectiveTo, events: await readEvents(parent), allowEmpty: hasSeqFilter })
        : [];
      const evidence = includeEvidence
        ? (normalizedFile !== undefined ? material.evidence.filter(entry => entry.path === normalizedFile) : material.evidence)
        : [];
      const rawRecords = [...history.map(value => ({ kind: 'history', value })), ...evidence.map(value => ({ kind: 'evidence', value }))];
      const maxPageBytes = 128 * 1024;
      const manifest = {
        evidenceFiles: material.evidence.map(({ path: filePath, bytes, sha256 }) => ({ path: filePath, bytes, sha256 })),
        seqRange: { from: task.startSeq, to: material.throughSeq },
      };
      const baseEnvelopeBytes = Buffer.byteLength(JSON.stringify({
        revisionNumber,
        fingerprint: material.fingerprint,
        records: [],
        nextCursor: 999999,
        totalRecords: 999999,
        manifest,
      }), 'utf8');
      const maxRecordBytes = Math.max(4096, maxPageBytes - baseEnvelopeBytes - 256);

      const splitUtf8StringLossless = (input, budgetBytes) => {
        const text = String(input ?? '');
        if (text.length === 0) return [{ text: '', start: 0, end: 0 }];
        const slices = [];
        let start = 0;
        while (start < text.length) {
          let low = 1;
          let high = Math.min(text.length - start, budgetBytes);
          let best = 0;
          while (low <= high) {
            const rawMid = Math.floor((low + high) / 2);
            let candidateEnd = start + rawMid;
            // Never split inside a UTF-16 surrogate pair; keep rawMid untouched so binary search always terminates.
            if (candidateEnd < text.length) {
              const code = text.charCodeAt(candidateEnd - 1);
              if (code >= 0xD800 && code <= 0xDBFF) {
                if (candidateEnd - 1 > start) candidateEnd -= 1;
                else if (candidateEnd + 1 <= text.length) candidateEnd += 1;
              }
            }
            const candidate = text.slice(start, candidateEnd);
            if (Buffer.byteLength(JSON.stringify(candidate), 'utf8') <= budgetBytes) {
              best = Math.max(best, candidateEnd - start);
              low = rawMid + 1;
            } else {
              high = rawMid - 1;
            }
          }
          let end = start + best;
          if (end <= start) {
            const firstCode = text.charCodeAt(start);
            end = (firstCode >= 0xD800 && firstCode <= 0xDBFF && start + 2 <= text.length)
              ? start + 2
              : start + 1;
          }
          slices.push({ text: text.slice(start, end), start, end });
          start = end;
        }
        return slices;
      };

      const expandRecord = rawRecord => {
        if (Buffer.byteLength(JSON.stringify(rawRecord), 'utf8') <= maxRecordBytes) return [rawRecord];
        if (rawRecord.kind === 'evidence') {
          const { content, ...meta } = rawRecord.value;
          const wrapperBytes = Buffer.byteLength(JSON.stringify({
            kind: 'evidence',
            value: {
              ...meta,
              content: '',
              isChunk: true,
              chunkIndex: 99999,
              totalChunks: 99999,
              chunkCharStart: 9999999,
              chunkCharEnd: 9999999,
              fingerprint: material.fingerprint,
            },
          }), 'utf8');
          const contentBudget = Math.max(1024, maxRecordBytes - wrapperBytes - 64);
          const slices = splitUtf8StringLossless(content, contentBudget);
          return slices.map((slice, idx) => ({
            kind: 'evidence',
            value: {
              ...meta,
              content: slice.text,
              isChunk: true,
              chunkIndex: idx,
              totalChunks: slices.length,
              chunkCharStart: slice.start,
              chunkCharEnd: slice.end,
              fingerprint: material.fingerprint,
            },
          }));
        }
        // Oversized history record: preserve simple text events cleanly; fall back to lossless JSON slicing for arbitrary blocks.
        const msg = rawRecord.value;
        const blocks = Array.isArray(msg?.content) ? msg.content : [];
        const allPlainText = blocks.length > 0 && blocks.every(block => block && block.type === 'text' && typeof block.text === 'string' && Object.keys(block).every(k => k === 'type' || k === 'text'));
        if (allPlainText && blocks.length === 1) {
          const { content: _ignored, ...msgMeta } = msg;
          const wrapperBytes = Buffer.byteLength(JSON.stringify({
            kind: 'history',
            value: {
              ...msgMeta,
              content: [{ type: 'text', text: '' }],
              isChunk: true,
              chunkEncoding: 'text',
              chunkIndex: 99999,
              totalChunks: 99999,
              chunkCharStart: 9999999,
              chunkCharEnd: 9999999,
              fingerprint: material.fingerprint,
            },
          }), 'utf8');
          const textBudget = Math.max(1024, maxRecordBytes - wrapperBytes - 64);
          const slices = splitUtf8StringLossless(blocks[0].text, textBudget);
          return slices.map((slice, idx) => ({
            kind: 'history',
            value: {
              ...msgMeta,
              content: [{ type: 'text', text: slice.text }],
              isChunk: true,
              chunkEncoding: 'text',
              chunkIndex: idx,
              totalChunks: slices.length,
              chunkCharStart: slice.start,
              chunkCharEnd: slice.end,
              fingerprint: material.fingerprint,
            },
          }));
        }
        const serialized = JSON.stringify(msg);
        const wrapperBytes = Buffer.byteLength(JSON.stringify({
          kind: 'history',
          value: {
            seq: msg?.seq,
            role: msg?.role,
            content: [{ type: 'text', text: '' }],
            isChunk: true,
            chunkEncoding: 'json',
            chunkIndex: 99999,
            totalChunks: 99999,
            chunkCharStart: 9999999,
            chunkCharEnd: 9999999,
            fingerprint: material.fingerprint,
          },
        }), 'utf8');
        const jsonBudget = Math.max(1024, maxRecordBytes - wrapperBytes - 64);
        const slices = splitUtf8StringLossless(serialized, jsonBudget);
        return slices.map((slice, idx) => ({
          kind: 'history',
          value: {
            seq: msg?.seq,
            role: msg?.role,
            content: [{ type: 'text', text: slice.text }],
            isChunk: true,
            chunkEncoding: 'json',
            chunkIndex: idx,
            totalChunks: slices.length,
            chunkCharStart: slice.start,
            chunkCharEnd: slice.end,
            fingerprint: material.fingerprint,
          },
        }));
      };

      const records = rawRecords.flatMap(expandRecord);
      const page = [];
      for (let index = cursor; index < records.length && page.length < 16; index++) {
        page.push(records[index]);
        const candidateNext = cursor + page.length < records.length ? cursor + page.length : null;
        const candidateResponse = {
          revisionNumber,
          fingerprint: material.fingerprint,
          records: page,
          nextCursor: candidateNext,
          totalRecords: records.length,
          manifest,
        };
        if (Buffer.byteLength(JSON.stringify(candidateResponse), 'utf8') > maxPageBytes) {
          page.pop();
          break;
        }
      }
      return {
        revisionNumber,
        fingerprint: material.fingerprint,
        records: page,
        nextCursor: cursor + page.length < records.length ? cursor + page.length : null,
        totalRecords: records.length,
        manifest,
      };
    },
    async runOperation(signal, execute) {
      if (!signal) throw new Error('Native operation cancellation signal required');
      const work = Promise.resolve().then(() => execute(AbortSignal.any([signal, shutdown.signal])));
      pending.add(work); try { return await work; } finally { pending.delete(work); }
    },
    redactError(error) { return redact(error?.message || String(error)); },
    whenConfigured() { return ready; },
    setConfigured() { configured = true; settleRegistration({ ok: true }); notify('task', null); },
    setRegistrationError(error) { registrationError = redact(error?.message || String(error)); settleRegistration({ ok: false, error: registrationError }); },
    status(agent) {
      const task = agent?.id ? tasks.get(agent.id) : undefined;
      const enabled = configured && canUseResearch(agent);
      const cwd = agent?.session?.header?.cwd;
      return {
        enabled,
        integration: 'official-dsh-plugin',
        phase: services.retrieval ? 'P2-P6' : 'P1',
        ...(registrationError ? { error: registrationError } : {}),
        ...(typeof cwd === 'string' && cwd ? { sessionCwd: redact(cwd) } : {}),
        ...(enabled ? { projectDirectoryState: inspectProjectDirectory(cwd, protectedRoots).state } : {}),
        review: task?.review ? { round: task.review.revisionNumber, maxRevisions: 3, status: task.review.status,
          ...(task.review.verdict === undefined ? {} : { verdict: task.review.verdict }),
          ...(task.review.result === undefined ? {} : { result: sanitizeResearchValue(task.review.result, redact) }),
          ...(task.review.error === undefined ? {} : { error: redact(task.review.error) }) } : null,
        capabilities: { nativeSkills: configured, nativeReview: configured,
          hybridSearch: !!services.retrieval, mediaIndexing: !!services.embedding?.available, hpcExecution: !!services.batch, persistentRecovery: !!store, productionMemoryIsolationVerified: false },
        retrieval: services.retrieval?.status?.() || null,
        embedding: services.embedding?.status?.() || null,
        task: task ? {
          taskId: redact(task.taskId),
          ...(task.projectId ? { projectId: task.projectId } : {}),
          ...(task.cwd ? { cwd: redact(task.cwd) } : {}),
          ...(task.selectedBatchId ? { selectedBatchId: task.selectedBatchId } : {}),
          executionStatus: task.executionStatus,
          needsResume: !!task.needsResume,
        } : null,
      };
    },
    async close() {
      shutdown.abort(new Error('Research plugin unloaded'));
      settleRegistration({ ok: false, error: 'Research plugin unloaded' });
      for (const dispose of runtimeDisposers.splice(0).reverse()) { try { dispose(); } catch {} }
      for (const listener of [...closeListeners]) { try { listener(); } catch {} }
      closeListeners.clear();
      eventListeners.clear();
      observedSessions.clear();
      await Promise.allSettled([...pending, ...skillForkMounts]);
      for (const entry of skillForks.values()) await entry.fork?.dispose?.();
      skillForks.clear();
      for (const service of Object.values(services)) await service?.close?.();
      store?.close();
    },
  });
}
