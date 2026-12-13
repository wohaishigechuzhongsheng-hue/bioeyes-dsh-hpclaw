import { createHash, randomUUID } from 'node:crypto';

const requests = 'research-gui-requests';
const activeRequests = 'research-gui-request-active';
const messages = 'research-gui-request-messages';
const attemptTurns = 'research-gui-request-turns';
const settled = new Set(['denied', 'executed', 'failed', 'not_executed', 'reconciled']);
const MAX_RECENT_RECEIPTS = 32;
const requestIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const fingerprintPattern = /^[a-f0-9]{64}$/;
const key = (sessionId, id) => JSON.stringify([sessionId, id]);
const deny = reason => ({ kind: 'deny', reason });

function describeTool(name, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return undefined;
  let fields;
  if (name === 'research_resume_task') fields = ['taskId'];
  if (name === 'research_remote' && args.action === 'exec') fields = ['action', 'batchId', 'command'];
  if (name === 'research_batch') {
    if (args.action === 'execute' || args.action === 'resume') fields = ['action', 'batchId'];
    if (args.action === 'cancel') fields = ['action', 'batchId', 'jobId'];
  }
  if (!fields || Object.keys(args).length !== fields.length
    || fields.some(field => !Object.hasOwn(args, field) || typeof args[field] !== 'string' || !args[field].trim())) return undefined;
  const fingerprint = createHash('sha256').update(JSON.stringify([name, ...fields.map(field => args[field])])).digest('hex');
  return { name, action: args.action || 'resumeTask', fingerprint, ...(fields.includes('batchId') ? { batchId: args.batchId } : {}) };
}

function isControlledCall(name, action) {
  return name === 'research_resume_task'
    || (name === 'research_batch' && action !== 'get' && action !== 'list')
    || (name === 'research_remote' && action !== 'sessions' && action !== 'jobs');
}

function rejection(message, httpStatus) {
  return Object.assign(new Error(message), { httpStatus });
}

function validateIntentFingerprint(fingerprint) {
  if (fingerprint !== undefined && (typeof fingerprint !== 'string' || !fingerprintPattern.test(fingerprint))) {
    throw rejection('科研请求参数摘要无效。', 400);
  }
}

function nativeResult(record, event) {
  const message = event.data.message;
  if (message.isError) {
    return record.status === 'approved'
      ? { status: 'needs_reconcile', reason: 'native_tool_outcome_uncertain' }
      : { status: 'failed', reason: 'native_tool_not_dispatched' };
  }
  if (record.status !== 'approved') return { status: 'needs_reconcile', reason: 'native_approval_unverified' };
  const block = message.content?.find(block => block.type === 'text');
  let result;
  try { result = JSON.parse(block?.text); } catch { /* Results may be transformed by official tool presentation. */ }
  if (result?.status === 'unknown' || result?.status === 'needs-reconcile'
    || (Array.isArray(result?.steps) && result.steps.some(step => ['unknown', 'needs-reconcile'].includes(step?.status)))) {
    return { status: 'needs_reconcile', reason: 'remote_outcome_uncertain' };
  }
  if (record.name === 'research_remote' && result?.ok !== true) {
    // The SSH bridge can report a timeout or disconnect as a normal tool value.
    // Only an explicit, known preflight rejection proves nothing was dispatched.
    return result?.ok === false && result.code === 'submission_preflight_failed'
      ? { status: 'failed', reason: 'native_tool_reported_failure' }
      : { status: 'needs_reconcile', reason: 'remote_outcome_uncertain' };
  }
  if (result?.ok === false) return { status: 'failed', reason: 'native_tool_reported_failure' };
  return { status: 'executed' };
}

export function createResearchGuiRequests({ ctx, store, createMessage }) {
  if (typeof ctx?.on !== 'function' || typeof store?.transaction !== 'function' || typeof createMessage !== 'function') {
    throw new TypeError('Native session events, durable request storage and official messages are required');
  }
  const instance = randomUUID();
  const turns = new Map();
  const pendingMessages = new Map();
  const listeners = [];
  let closed = false;

  const get = (sessionId, requestId) => store.get(requests, key(sessionId, requestId));
  const put = record => store.put(requests, key(record.sessionId, record.requestId), record);
  const listForSession = store.db.prepare(`SELECT body FROM research_records
    WHERE collection = ? AND id >= ? AND id < ?
      AND json_extract(body, '$.sessionId') = ? AND json_type(body, '$.alias') IS NULL
    ORDER BY CASE WHEN json_extract(body, '$.status') IN (${[...settled].map(() => '?').join(',')}) THEN 1 ELSE 0 END,
      json_extract(body, '$.updatedAt') DESC, id DESC LIMIT ?`);
  const current = record => record?.instance === instance;
  const view = record => {
    const interrupted = (closed || !current(record)) && !settled.has(record.status) && record.status !== 'needs_reconcile';
    return {
      requestId: record.requestId,
      status: interrupted ? 'needs_reconcile' : record.status,
      tool: record.name,
      action: record.action,
      ...(typeof record.batchId === 'string' && record.batchId ? { batchId: record.batchId } : {}),
      reason: interrupted ? 'previous_runtime_interrupted' : record.reason,
      updatedAt: record.updatedAt,
    };
  };
  const lookup = (sessionId, requestId) => {
    const record = get(sessionId, requestId);
    return record?.alias ? get(sessionId, record.alias) : record;
  };
  const release = record => {
    const activeKey = key(record.sessionId, record.fingerprint);
    if (store.get(activeRequests, activeKey)?.requestId === record.requestId) store.remove(activeRequests, activeKey);
  };
  const update = (sessionId, requestId, fields) => store.transaction(() => {
    const record = get(sessionId, requestId);
    if (!current(record) || settled.has(record.status) || record.status === 'needs_reconcile') return undefined;
    const next = put({ ...record, ...fields, updatedAt: new Date().toISOString() });
    if (settled.has(next.status)) release(next);
    return next;
  });

  function claimed({ agent, message, turn }) {
    if (closed) return;
    const sessionId = agent?.id;
    if (typeof sessionId !== 'string' || typeof message?.id !== 'string' || !Number.isInteger(turn)) return;
    const messageKey = key(sessionId, message.id);
    const expected = pendingMessages.get(messageKey);
    pendingMessages.delete(messageKey);
    const requestId = expected ?? store.get(messages, messageKey)?.requestId;
    if (!requestId) return;
    const binding = { requestId, turn, blocked: true };
    turns.set(sessionId, binding);
    store.put(attemptTurns, key(sessionId, turn), { requestId });
    const record = get(sessionId, requestId);
    if (current(record) && record.status === 'queued' && record.messageId === message.id) {
      binding.blocked = !update(sessionId, requestId, { status: 'waiting_for_model' });
    }
  }

  function discarded({ agent, message }) {
    if (closed) return;
    if (typeof agent?.id !== 'string' || typeof message?.id !== 'string') return;
    const messageKey = key(agent.id, message.id);
    const requestId = pendingMessages.get(messageKey) ?? store.get(messages, messageKey)?.requestId;
    pendingMessages.delete(messageKey);
    if (requestId) update(agent.id, requestId, { status: 'not_executed', reason: 'native_message_discarded' });
  }

  function openBinding(agent) {
    const sessionId = agent?.id;
    const binding = turns.get(sessionId);
    if (binding) return binding;
    const open = agent && ctx.agents?.turnBoundaryOf?.(agent.session)?.openTurnStartSeq;
    const turn = Number.isInteger(open) ? agent.session?.eventAt?.(open)?.data?.turn : undefined;
    return Number.isInteger(turn) && store.get(attemptTurns, key(sessionId, turn)) ? { blocked: true } : undefined;
  }

  async function preExecute(exec, next) {
    if (!isControlledCall(exec.name, exec.arguments?.action)) return next();
    if (closed) return deny('The workbench request service is no longer active');
    const sessionId = exec.agent?.id;
    const binding = openBinding(exec.agent);
    if (!binding) return next();
    if (binding.blocked || binding.callId) return deny('The workbench request is no longer executable in this turn');
    const descriptor = describeTool(exec.name, exec.arguments);
    const record = get(sessionId, binding.requestId);
    if (!descriptor || !current(record) || record.status !== 'waiting_for_model' || descriptor.fingerprint !== record.fingerprint) {
      return deny('The tool and arguments must match the exact workbench request for this turn');
    }
    if (typeof exec.callId !== 'string' || !exec.callId || exec.parent) {
      return deny('The workbench request requires a directly observable native tool call');
    }
    // Reserve the single attempt before calling any middleware or asking the user.
    binding.callId = exec.callId;
    if (!update(sessionId, binding.requestId, { callId: exec.callId })) {
      return deny('The workbench request could not reserve a native approval attempt');
    }
    const decision = await next();
    if (closed) return deny('The workbench request service is no longer active');
    const latest = get(sessionId, binding.requestId);
    if (!current(latest) || latest.status !== 'waiting_for_model') {
      return deny('The workbench request is no longer executable in this turn');
    }
    if (decision.kind === 'deny') update(sessionId, binding.requestId, { status: 'denied', reason: 'native_policy_denied' });
    if (decision.kind === 'cancel') update(sessionId, binding.requestId, { status: 'not_executed', reason: 'native_policy_cancelled' });
    return decision.kind === 'allow' ? { kind: 'ask', reason: 'Approve this exact research workbench request.' } : decision;
  }

  function guardDispatch(exec) {
    if (!isControlledCall(exec.name, exec.arguments?.action)) return undefined;
    if (closed) return 'The workbench request service is no longer active';
    const binding = openBinding(exec.agent);
    if (!binding) return undefined;
    const record = !binding.blocked && get(exec.agent.id, binding.requestId);
    if (!current(record) || record.status !== 'approved' || binding.callId !== exec.callId) {
      return 'The native approval no longer authorizes this workbench request';
    }
  }

  function sessionEvent(session, event) {
    if (closed) return;
    const sessionId = session?.id;
    const binding = turns.get(sessionId);
    if (!binding) {
      if (typeof sessionId === 'string' && event.type === 'turn/end' && Number.isInteger(event.data.turn)) {
        const turnKey = key(sessionId, event.data.turn);
        if (store.get(attemptTurns, turnKey)) store.remove(attemptTurns, turnKey);
      }
      return;
    }
    const turnEnded = event.type === 'turn/end' && event.data.turn === binding.turn;
    if (turnEnded) {
      turns.delete(sessionId);
      store.remove(attemptTurns, key(sessionId, binding.turn));
    }
    if (binding.blocked || (!turnEnded && !['approval/asked', 'approval/decided', 'tool/result'].includes(event.type))) return;
    const record = get(sessionId, binding.requestId);
    if (!current(record) || settled.has(record.status) || record.status === 'needs_reconcile') return;
    if (event.type === 'approval/asked' && binding.callId && event.data.callId === binding.callId && event.data.toolName === record.name) {
      update(sessionId, binding.requestId, { status: 'approval_pending', approvalId: event.data.id });
    } else if (event.type === 'approval/decided' && record.approvalId && event.data.id === record.approvalId) {
      const outcome = event.data.outcome;
      update(sessionId, binding.requestId, outcome === 'allowed-once'
        ? { status: 'approved' }
        : { status: 'denied', reason: outcome === 'rejected' ? 'native_approval_rejected' : 'native_approval_unavailable_or_cancelled' });
    } else if (event.type === 'tool/result' && event.data.turn === binding.turn && binding.callId
      && event.data.message?.toolCallId === binding.callId) {
      update(sessionId, binding.requestId, nativeResult(record, event));
    } else if (turnEnded) {
      update(sessionId, binding.requestId, record.status === 'approved'
        ? { status: 'needs_reconcile', reason: 'native_result_missing' }
        : { status: 'not_executed', reason: 'native_turn_ended_without_dispatch' });
    }
  }

  const close = () => {
    if (closed) return;
    closed = true;
    for (const dispose of listeners.reverse()) dispose?.();
    turns.clear();
    pendingMessages.clear();
  };
  try {
    listeners.push(ctx.on('agent/inbox/claimed', claimed));
    listeners.push(ctx.on('agent/inbox/discarded', discarded));
    listeners.push(ctx.on('agent/disposed', ({ agent }) => { if (agent) turns.delete(agent.id); }));
    listeners.push(ctx.on('tools/pre-execute', preExecute));
    if (typeof ctx.tools?.guard === 'function') listeners.push(ctx.tools.guard(guardDispatch));
    listeners.push(ctx.on('session/event', sessionEvent));
  } catch (error) {
    close();
    throw error;
  }

  return Object.freeze({
    queue({ agent, tool, prompt, requestId, intentFingerprint }) {
      if (closed) throw rejection('科研请求跟踪服务暂不可用。', 503);
      if (typeof agent?.id !== 'string' || !agent.id || typeof agent.send !== 'function') throw rejection('请选择可接收科研请求的 DSH 主会话。', 409);
      const sessionId = agent.id;
      const descriptor = describeTool(tool?.name, tool?.args);
      if (!descriptor || typeof prompt !== 'string' || !prompt.trim()) throw rejection('科研工作台请求参数无效。', 400);
      const clientId = requestId;
      const id = clientId === undefined ? randomUUID() : clientId;
      if (typeof id !== 'string' || !requestIdPattern.test(id)) throw rejection('科研请求 ID 无效。', 400);
      validateIntentFingerprint(intentFingerprint);

      let message;
      const { record, duplicate } = store.transaction(() => {
        const original = get(sessionId, id);
        if (original) {
          const byId = original.alias ? get(sessionId, original.alias) : original;
          if (!byId || original.intentFingerprint !== intentFingerprint || byId.fingerprint !== descriptor.fingerprint) {
            throw rejection('同一科研请求 ID 已绑定其他操作。', 409);
          }
          return { record: byId, duplicate: true };
        }
        const activeKey = key(sessionId, descriptor.fingerprint);
        const activeId = store.get(activeRequests, activeKey)?.requestId;
        const active = activeId && get(sessionId, activeId);
        if (active && !settled.has(active.status)) {
          if (clientId !== undefined) store.put(requests, key(sessionId, id), { alias: active.requestId, intentFingerprint });
          return { record: active, duplicate: true };
        }
        message = createMessage({ content: [{ type: 'text', text: prompt }], source: { kind: 'user' } });
        if (typeof message?.id !== 'string' || !message.id) throw rejection('DSH 未提供科研请求消息标识。', 503);
        const messageKey = key(sessionId, message.id);
        if (store.get(messages, messageKey)) throw rejection('DSH 科研请求消息标识重复。', 409);
        const queued = put({
          ...descriptor, requestId: id, sessionId, instance, intentFingerprint, messageId: message.id,
          status: 'queued', updatedAt: new Date().toISOString(),
        });
        store.put(messages, messageKey, { requestId: id });
        store.put(activeRequests, activeKey, { requestId: id });
        return { record: queued, duplicate: false };
      });
      if (!duplicate) {
        const messageKey = key(sessionId, message.id);
        pendingMessages.set(messageKey, record.requestId);
        try { agent.send(message, 'next-turn', true); }
        catch {
          pendingMessages.delete(messageKey);
          update(sessionId, record.requestId, { status: 'needs_reconcile', reason: 'native_enqueue_uncertain' });
        }
      }
      return { ...view(get(sessionId, record.requestId) ?? record), duplicate };
    },
    replay(sessionId, requestId, intentFingerprint) {
      if (closed) throw rejection('科研请求跟踪服务暂不可用。', 503);
      if (requestId === undefined) return undefined;
      if (typeof sessionId !== 'string' || typeof requestId !== 'string' || !requestIdPattern.test(requestId)) {
        throw rejection('科研请求 ID 无效。', 400);
      }
      validateIntentFingerprint(intentFingerprint);
      const original = get(sessionId, requestId);
      if (!original) return undefined;
      const record = original.alias ? get(sessionId, original.alias) : original;
      if (!record || original.intentFingerprint !== intentFingerprint) throw rejection('同一科研请求 ID 已绑定其他操作。', 409);
      return { ...view(record), duplicate: true };
    },
    acknowledge(sessionId, requestId) {
      if (closed) throw rejection('科研请求跟踪服务暂不可用。', 503);
      if (typeof sessionId !== 'string' || !sessionId || typeof requestId !== 'string' || !requestIdPattern.test(requestId)) {
        throw rejection('科研请求 ID 无效。', 400);
      }
      return store.transaction(() => {
        const record = lookup(sessionId, requestId);
        if (!record) throw rejection('当前会话中未找到该科研请求。', 404);
        if (record.status === 'reconciled') return view(record);
        if (view(record).status !== 'needs_reconcile') throw rejection('只有待对账的科研请求可以确认已核对。', 409);
        const updatedAt = new Date().toISOString();
        const reconciled = put({
          ...record,
          status: 'reconciled',
          reason: 'user_reconciliation_confirmed',
          reconciliation: { previousStatus: record.status, previousReason: record.reason, confirmedAt: updatedAt },
          updatedAt,
        });
        release(reconciled);
        return view(reconciled);
      });
    },
    read(sessionId, requestId) {
      if (closed) throw rejection('科研请求跟踪服务暂不可用。', 503);
      if (typeof sessionId !== 'string' || typeof requestId !== 'string' || !requestIdPattern.test(requestId)) return undefined;
      const record = lookup(sessionId, requestId);
      return record ? view(record) : undefined;
    },
    list(sessionId) {
      if (typeof sessionId !== 'string' || !sessionId) return [];
      // The primary key bounds this read to one session, even when IDs contain quotes.
      const prefix = JSON.stringify([sessionId]).slice(0, -1);
      return listForSession.all(requests, prefix + ',', prefix + '-', sessionId, ...settled, MAX_RECENT_RECEIPTS)
        .map(row => view(JSON.parse(row.body)));
    },
    close,
  });
}
