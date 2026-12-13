import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { RESEARCH_STYLE_ID, researchCss } from './research-style.mjs';
import { researchStore, selectTopicRevision } from './research-client-store.mjs';

export const inject = ['slots', 'sidebarRightTabs'];
export const RESEARCH_TAB_ID = 'bioeyes-research';
export const API = 'api/dsh-hpclaw/research';
const h = React.createElement;

export function shallowResearchStateEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  return aKeys.length === bKeys.length && aKeys.every(key => Object.is(a[key], b[key]));
}

export function useResearchStoreSelector(selector, equal = Object.is) {
  const selectorRef = useRef(selector);
  const equalRef = useRef(equal);
  const snapshotRef = useRef({ ready: false, value: null });
  const getSnapshotRef = useRef(null);
  selectorRef.current = selector;
  equalRef.current = equal;
  if (!getSnapshotRef.current) {
    getSnapshotRef.current = () => {
      const next = selectorRef.current(researchStore.getSnapshot());
      if (!snapshotRef.current.ready || !equalRef.current(snapshotRef.current.value, next)) {
        snapshotRef.current = { ready: true, value: next };
      }
      return snapshotRef.current.value;
    };
  }
  return useSyncExternalStore(researchStore.subscribe, getSnapshotRef.current, getSnapshotRef.current);
}

export const EXECUTION_LABELS = {
  preparing: '准备中',
  completed: '已完成',
  partial: '部分完成',
  failed: '失败',
};

export const BATCH_LABELS = {
  ...EXECUTION_LABELS,
  prepared: '已准备',
  preallocated: '预分配',
  queued: '已排队',
  submitting: '提交中',
  running: '运行中',
  paused: '已暂停',
  cancelled: '已取消',
  canceled: '已取消',
  blocked: '依赖未通过',
  unknown: '待确认',
  'needs-reconcile': '待同步',
};

export const RESOURCE_LABELS = {
  candidate: '候选',
  staged: '待采用方案',
  active: '已采用',
  revoked: '已撤回',
  archived: '已归档',
  reference: '参考资料',
  excluded: '已排除',
};

export const WORKFLOW_LABELS = {
  candidate: '待采用方案',
  staged: '待采用方案',
  active: '已采用',
  revoked: '已撤回',
};

export const SEVERITY_LABELS = {
  critical: '严重',
  high: '高',
  medium: '中',
  low: '低',
  info: '提示',
};

export const DISPOSITION_LABELS = {
  open: '待解决',
  resolved: '已解决',
  unverified: '未验证',
  'accepted-risk': '已接受风险',
  'not-applicable': '不适用',
};

export const SSH_STATE_LABELS = {
  connected: '已连接',
  connecting: '连接中',
  disconnected: '已断开',
  reconnecting: '重连中',
  error: '连接异常',
};

export const JOB_STATUS_LABELS = {
  RUN: '运行中 (RUN)',
  PEND: '排队中 (PEND)',
  DONE: '已完成 (DONE)',
  EXIT: '异常退出 (EXIT)',
  PSUSP: '挂起 (PSUSP)',
  USUSP: '用户挂起 (USUSP)',
  SSUSP: '系统挂起 (SSUSP)',
  R: '运行中 (R)',
  PD: '排队中 (PD)',
  CD: '已完成 (CD)',
  F: '失败 (F)',
  CA: '已取消 (CA)',
  TO: '超时 (TO)',
  Q: '排队中 (Q)',
  C: '已完成 (C)',
  H: '挂起 (H)',
  running: '运行中',
  queued: '排队中',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
};

export const TRANSFER_STATE_LABELS = {
  queued: '排队中',
  running: '传输中',
  paused: '已暂停',
  retrying: '重试中',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
};

export const CHANNEL_LABELS = {
  lexical: '词法',
  vector: '向量',
  api: '公开库',
  web: '网页',
  ncbi: 'NCBI',
  crossref: 'Crossref',
  github: 'GitHub',
  wikipedia: 'Wikipedia',
  text: '文本',
  code: '代码',
  pdf: 'PDF',
  image: '图像',
};

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
const SAFE_IMAGE_DATA_URL = /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_TABLE_COLUMNS = 50;
const GUI_HEADERS = {
  'Content-Type': 'application/json',
  'X-BioEyes-Research': 'gui',
};

let mountedStyleCount = 0;
let inflightBackendStart = null;

/**
 * Injects a single deduplicated <style> tag into document.head across both
 * Left Workbench, Right Cockpit, and the DSH right-sidebar guide surface;
 * safe when document is absent.
 */
export function retainResearchStyle() {
  const doc = globalThis.document;
  if (!doc || !doc.head || typeof doc.createElement !== 'function') return () => {};
  mountedStyleCount += 1;
  let styleEl = typeof doc.getElementById === 'function' ? doc.getElementById(RESEARCH_STYLE_ID) : null;
  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = RESEARCH_STYLE_ID;
    styleEl.textContent = researchCss;
    doc.head.appendChild(styleEl);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    mountedStyleCount = Math.max(0, mountedStyleCount - 1);
    if (mountedStyleCount === 0 && typeof doc.getElementById === 'function') {
      const current = doc.getElementById(RESEARCH_STYLE_ID);
      if (current?.parentNode) current.parentNode.removeChild(current);
    }
  };
}

export function useResearchStyle() {
  useEffect(() => retainResearchStyle(), []);
}

/**
 * Plain string coercion that preserves UUIDs intact (use for code, logs,
 * file previews, retrieval excerpts, file paths, and SHA-256 values).
 */
export function rawText(value, fallback = '—') {
  if (value === undefined || value === null || value === '') return fallback;
  return typeof value === 'string' ? value : String(value);
}

/**
 * Identity-masked string formatter (use for session/batch/internal UI badges).
 */
export function text(value, fallback = '—') {
  if (value === undefined || value === null || value === '') return fallback;
  const result = typeof value === 'string' ? value : String(value);
  return result
    .replace(UUID, '内部标识已隐藏')
    .replace(/bioeyes-(?:research|review)/gi, '科研模式');
}

export function humanizeReason(reason) {
  if (!reason) return '';
  const str = String(reason).trim();
  if (!str) return '';
  const lower = str.toLowerCase();
  if (lower === 'offline candidate' || lower === 'model not installed' || lower.includes('embedding model is not installed')) {
    return '本地嵌入模型未就绪（词法检索与公开库通道仍可正常使用）';
  }
  if (lower === 'vector channel unavailable') {
    return '本地向量检索暂未启用（当前使用词法检索与公开数据库通道）';
  }
  if (lower === 'public api channel unavailable') {
    return '公开数据库通道暂不可用';
  }
  if (lower === 'excluded-runtime') return '运行时排除项（不提供文本预览）';
  if (lower === 'binary') return '二进制文件（不支持文本预览）';
  if (lower === 'unreadable') return '文件内容暂时无法读取';
  return str;
}

export function humanizeSshState(state) {
  if (!state) return '已连接';
  return SSH_STATE_LABELS[state] || SSH_STATE_LABELS[String(state).toLowerCase()] || text(state);
}

export function humanizeJobStatus(status) {
  if (!status) return '状态未知';
  return JOB_STATUS_LABELS[status] || JOB_STATUS_LABELS[String(status).toUpperCase()] || rawText(status);
}

export function humanizeTransferState(state) {
  if (!state) return '状态未知';
  return TRANSFER_STATE_LABELS[state] || text(state);
}

export function errText(error) {
  const raw = error?.message || String(error || '');
  if (!raw) return '暂时无法读取';
  const lower = raw.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('fetch failed')) {
    return '无法连接到本地 DSH 科研服务，请确认 DSH 桌面端正在运行。';
  }
  if (lower.includes('aborted') || lower.includes('aborterror')) {
    return '请求已取消。';
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return '请求超时，请稍后重试。';
  }
  return text(raw, '暂时无法读取');
}

export function shortHash(value, len = 10) {
  if (typeof value !== 'string' || !value) return '—';
  return value.length > len ? value.slice(0, len) : value;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${bytes} B`;
}

export function formatSpeed(bytesPerSecond) {
  if (!Number.isFinite(bytesPerSecond) || bytesPerSecond <= 0) return '';
  return `${formatBytes(bytesPerSecond)}/s`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  try {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? rawText(value) : date.toLocaleString();
  } catch {
    return rawText(value);
  }
}

export function clipUtf8(value, maxBytes = 10000) {
  const str = typeof value === 'string' ? value : String(value ?? '');
  if (!str) return '';
  let bytes = 0;
  let end = 0;
  for (let i = 0; i < str.length; ) {
    const cp = str.codePointAt(i);
    const charBytes = cp <= 0x7f ? 1 : cp <= 0x7ff ? 2 : cp <= 0xffff ? 3 : 4;
    const step = cp > 0xffff ? 2 : 1;
    if (bytes + charBytes > maxBytes) {
      return `${str.slice(0, end)}\n…（已按 16 KiB 上下文上限安全截断）`;
    }
    bytes += charBytes;
    i += step;
    end = i;
  }
  return str;
}

export function backendStatusInfo(bridge) {
  const phase = bridge?.phase || (bridge?.ready ? 'ready' : 'stopped');
  if (phase === 'ready' || bridge?.ready === true) return { phase: 'ready', label: '已就绪', tone: 'ok' };
  if (phase === 'starting') return { phase: 'starting', label: '启动中', tone: 'info' };
  if (phase === 'failed' || bridge?.error) return { phase: 'failed', label: '异常', tone: 'error' };
  return { phase: 'stopped', label: '按需待命', tone: 'neutral' };
}

export function reviewStatus(review) {
  if (!review) return '尚未开始';
  if (review.status === 'running') return '审查中';
  if (review.status === 'failed') return '失败';
  if (review.status === 'interrupted') return '已中断（待恢复）';
  if (review.status === 'cancelled' || review.status === 'canceled') return '已取消';
  if (review.status === 'completed' && review.verdict === 'needs_revision') return '待修订';
  if (review.status === 'completed' && review.verdict === 'ready') return '可交付候选';
  return '待处理';
}

export function reviewVerdict(review) {
  const verdict = review?.verdict || review?.result?.verdict;
  if (verdict === 'ready') return '可交付候选';
  if (verdict === 'needs_revision') return '建议修订';
  return '尚无结论';
}

export function roundLabel(review) {
  if (!review) return '尚无审查轮次';
  const round = Number.isInteger(review.round)
    ? review.round
    : Number.isInteger(review.revisionNumber) ? review.revisionNumber : 0;
  return round === 0 ? 'R0（初审）' : `R${round}（第 ${round} 次修订复审）`;
}

export function normalizedStatus(value) {
  return BATCH_LABELS[value] || TRANSFER_STATE_LABELS[value] || text(value, '状态未知');
}

export function statusTone(value) {
  if (['completed', 'active', 'ready', 'RUN', 'R', 'DONE', 'CD', 'C', 'connected'].includes(value)) return 'ok';
  if (['running', 'submitting', 'queued', 'starting', 'PEND', 'PD', 'Q', 'staged', 'candidate', 'retrying', 'connecting'].includes(value)) return 'info';
  if (['partial', 'paused', 'unknown', 'needs-reconcile', 'needs_revision', 'interrupted', 'blocked', 'PSUSP', 'USUSP', 'SSUSP', 'H', 'reconnecting'].includes(value)) return 'warn';
  if (['failed', 'EXIT', 'F', 'TO', 'CA', 'error', 'revoked', 'cancelled', 'canceled', 'disconnected'].includes(value)) return 'error';
  return 'neutral';
}

export function modelName(model) {
  return typeof model === 'string' ? model : model?.name || model?.id || '';
}

export function sourceLabel(source) {
  if (!source) return '—';
  if (typeof source === 'string') return rawText(source);
  return rawText(source.name || source.manifest?.name || source.root || source.scope);
}

export function adoptionLabel(resource) {
  return resource?.adoptionStatus || resource?.adoption?.status
    || (resource?.active || resource?.status === 'active' || resource?.adoption?.adopted === true
      ? '已采用'
      : resource?.status === 'revoked'
        ? '已撤回'
        : resource?.adoption?.adopted === false || resource?.kind === 'skill'
          ? '尚未采用'
          : undefined);
}

export function resourceTitle(item, index) {
  const assetName = item?.kind === 'skill' ? item.path?.split('/').at(-2) : item?.path?.split('/').at(-1);
  return text(item?.name || item?.title || item?.label || assetName, `资源 ${index + 1}`);
}

export function safeBatchLabel(batch, index) {
  const created = batch?.createdAt || batch?.updatedAt;
  const host = batch?.target?.host || batch?.target?.label;
  const prefix = `实验批次 ${index + 1}`;
  const parts = [prefix];
  if (host) parts.push(text(host));
  if (created) parts.push(formatDateTime(created));
  return parts.join(' · ');
}

export function batchRows(data) {
  return Array.isArray(data?.batches) ? data.batches : Array.isArray(data?.items) ? data.items : [];
}

export function countConnectedSsh(sessions) {
  if (!Array.isArray(sessions)) return 0;
  return sessions.filter(item => item && (!item.state || item.state === 'connected')).length;
}

export function retrievalDegradedReasons(data) {
  if (!Array.isArray(data?.degraded)) return [];
  const apiNotRequested = data?.channels?.api?.status === 'not_requested';
  return data.degraded.filter(reason => {
    if (!apiNotRequested) return true;
    return reason !== 'public API channel not requested' && reason !== '未启用公开数据库检索通道';
  });
}

export function isRetrievalDegraded(data) {
  if (Array.isArray(data?.degraded)) {
    return retrievalDegradedReasons(data).length > 0;
  }
  return Boolean(data?.degraded);
}

function channelDisplayName(key) {
  return CHANNEL_LABELS[key] || CHANNEL_LABELS[String(key || '').toLowerCase()] || rawText(key);
}

export function retrievalChannelsList(data) {
  if (Array.isArray(data?.channels)) return data.channels.map(item => channelDisplayName(item));
  if (!data?.channels || typeof data.channels !== 'object') return [];
  return Object.entries(data.channels)
    .filter(([, value]) => value && value.status !== 'not_requested')
    .map(([key, value]) => {
      const label = channelDisplayName(key);
      return value.status === 'degraded' ? `${label}（降级）` : label;
    });
}

/**
 * Formats JSON for inspection while redacting only internal session/batch/task/run
 * identities; preserves generic `id` fields and UUIDs inside user data/configs.
 */
export function safeJson(value) {
  try {
    const clean = (item, key = '') => {
      if (/^(?:sessionId|batchId|taskId|runId)$/i.test(key)) return undefined;
      if (typeof item === 'string') return rawText(item);
      if (Array.isArray(item)) return item.map(entry => clean(entry)).filter(entry => entry !== undefined);
      if (item && typeof item === 'object') {
        return Object.fromEntries(
          Object.entries(item)
            .map(([name, entry]) => [name, clean(entry, name)])
            .filter(([, entry]) => entry !== undefined),
        );
      }
      return item;
    };
    return JSON.stringify(clean(value), null, 2);
  } catch {
    return '内容暂时无法显示';
  }
}

export function buildUrl(route, params = {}) {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '');
  if (!entries.length) return `${API}/${route}`;
  const search = new URLSearchParams(entries.map(([key, value]) => [key, String(value)]));
  return `${API}/${route}?${search.toString()}`;
}

export async function getJson(route, params = {}, signal) {
  const response = await fetch(buildUrl(route, params), { method: 'GET', cache: 'no-store', signal });
  let value;
  try { value = await response.json(); } catch { throw new Error('科研工作台返回了无法读取的数据'); }
  if (!response.ok) throw new Error(value?.error || '科研工作台暂不可用');
  return value;
}

export async function postRawJson(route, body = {}, signal) {
  const response = await fetch(`${API}/${route}`, {
    method: 'POST',
    cache: 'no-store',
    headers: GUI_HEADERS,
    body: JSON.stringify(body),
    signal,
  });
  let data;
  try { data = await response.json(); } catch { data = { error: '科研工作台返回了无法读取的响应' }; }
  return { ok: response.ok, status: response.status, data };
}

export async function postJson(route, body = {}, signal) {
  const { ok, data } = await postRawJson(route, body, signal);
  if (!ok) throw new Error(data?.error || '操作暂时无法完成');
  return data;
}

export async function postLocalAction(input, signal) {
  if (input?.confirm !== true) throw new Error('此本地管理操作需要明确确认');
  const data = await postJson('action', input, signal);
  researchStore.bumpRevision({ topic: 'action', action: input.action, sessionId: input.sessionId || null });
  return data;
}

export async function postAgentRequest(sessionId, input, signal) {
  if (!sessionId) throw new Error('请先打开要操作的官方会话');
  const data = await postJson('request', { sessionId, ...input }, signal);
  if (data?.queued !== true) throw new Error('请求未进入主 Agent 队列');
  return data;
}

const APPROVAL_STATUS = {
  sending: '正在发送请求',
  queued: '已排队，等待主 Agent 发起审批',
  waiting_for_model: '等待主 Agent 处理',
  approval_pending: '待批准，请查看 DSH 原生审批',
  approved: '审批已通过，等待执行结果',
  denied: '审批未通过，工具未执行',
  executed: '工具已执行，作业进度以调度器状态为准',
  failed: '工具未能完成此请求',
  not_executed: '主 Agent 未执行此请求',
  needs_reconcile: '执行结果待确认，请同步作业状态',
  reconciled: '已核对，已结束待对账',
  error: '未收到提交回执',
  limit: '请先处理已提交的审批请求',
};
const ACTIVE_APPROVAL_STATUS = new Set(['queued', 'waiting_for_model', 'approval_pending', 'approved']);
const STORED_APPROVAL_STATUS = new Set([...ACTIVE_APPROVAL_STATUS, 'denied', 'executed', 'failed', 'not_executed', 'needs_reconcile', 'reconciled']);
const APPROVAL_LABELS = { resumeTask: '恢复任务', executeBatch: '执行批次', resumeBatch: '继续批次', cancelJob: '取消作业', exec: '远端命令' };
const STORED_APPROVAL_ACTIONS = { resumeTask: 'resumeTask', execute: 'executeBatch', resume: 'resumeBatch', cancel: 'cancelJob', exec: 'exec' };
const MAX_RETAINED_APPROVALS = 32;
const APPROVAL_REQUEST_TIMEOUT_MS = 10000;
const APPROVAL_HYDRATE_RETRY_MS = Object.freeze([1000, 3000]);

async function getApprovalJson(route, params, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener?.('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(), APPROVAL_REQUEST_TIMEOUT_MS);
  try {
    return await getJson(route, params, controller.signal);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', abort);
  }
}

export function useMountedRef() {
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  return mountedRef;
}

export function researchProjectDirectoryNotice(status) {
  switch (status?.projectDirectoryState) {
    case 'unset': return '当前会话没有项目目录。请在 DSH 中打开项目目录，再新建科研会话。';
    case 'missing': return '当前会话的项目目录已不存在。请恢复原目录，或打开现有项目目录后新建会话。';
    case 'not-directory': return '当前会话的工作路径指向文件。请打开该文件所在的项目目录后新建会话。';
    case 'protected': return '当前会话位于受保护目录。请打开实际项目目录后新建会话。';
    case 'reparse': return '当前会话使用链接目录。请在 DSH 中打开实际的项目目录。';
    case 'inaccessible': return '当前会话的项目目录无法访问。请检查目录权限或连接后刷新。';
    default: return '';
  }
}

export function useResearchApprovals(sessionId, batchId, section = '') {
  const entries = useRef(new Map());
  const [snapshot, setSnapshot] = useState([]);
  const [limitNotice, setLimitNotice] = useState(null);
  const mountedRef = useMountedRef();
  const scope = JSON.stringify([section, batchId || '']);
  const active = useRef(null);
  active.current = { sessionId, scope };
  const isCurrentScope = () => active.current?.sessionId === sessionId && active.current.scope === scope;
  const publish = () => {
    if (!mountedRef.current) return;
    setSnapshot([...entries.current.values()]
      .sort((a, b) => (a.updatedAt || '').localeCompare(b.updatedAt || '')));
  };
  const keyOf = input => JSON.stringify([sessionId, input.action || 'exec', input.taskId || '',
    input.batchId || '', input.jobId || '', input.command || '']);
  const receiptKey = requestId => JSON.stringify([sessionId, requestId]);
  const inScope = entry => entry.sessionId === sessionId && (!entry.batchId || entry.batchId === batchId);
  const pending = entry => entry?.status === 'sending'
    || Boolean(entry?.requestId && ACTIVE_APPROVAL_STATUS.has(entry.status));
  const blocksSubmission = entry => pending(entry) || entry?.status === 'needs_reconcile';
  const canForget = entry => !blocksSubmission(entry) && !(entry.status === 'error' && entry.retryId);
  const isPending = input => blocksSubmission(entries.current.get(keyOf(input)))
    || [...entries.current.values()].some(entry => entry.hydrated && entry.sessionId === sessionId
      && entry.action === input.action && blocksSubmission(entry) && (
        entry.action === 'resumeTask' || ((entry.action === 'executeBatch' || entry.action === 'resumeBatch')
          && entry.batchId && entry.batchId === input.batchId)
      ));
  const reserve = key => {
    if (entries.current.has(key) || entries.current.size < MAX_RETAINED_APPROVALS) return true;
    const eviction = [...entries.current].find(([, entry]) => canForget(entry))
      ?? [...entries.current].find(([, entry]) => entry.hydrated && !inScope(entry) && !entry.controller);
    return Boolean(eviction && entries.current.delete(eviction[0]));
  };
  const setLocalReceipt = (key, entry) => {
    const storedKey = receiptKey(entry.requestId);
    const stored = key !== storedKey && entries.current.get(storedKey);
    if (stored && !stored.controller) {
      entries.current.delete(storedKey);
      if (stored.updatedAt > entry.updatedAt) {
        entry = { ...entry, updatedAt: stored.updatedAt, status: stored.status, pollError: stored.pollError };
      }
    }
    entries.current.set(key, entry);
  };

  useEffect(() => () => {
    for (const entry of entries.current.values()) entry.controller?.abort();
    entries.current.clear();
  }, []);

  useEffect(() => () => {
    let interrupted = false;
    for (const [key, entry] of entries.current) {
      if (entry.sessionId !== sessionId || entry.scope !== scope || !entry.controller) continue;
      entry.controller.abort();
      const interruptedSubmit = entry.status === 'sending';
      entries.current.set(key, { ...entry, controller: undefined, status: interruptedSubmit ? 'error' : entry.status,
        recoverId: interruptedSubmit ? entry.retryId : entry.requestId });
      interrupted = true;
    }
    if (interrupted && mountedRef.current) publish();
  }, [sessionId, scope]);

  useEffect(() => {
    if (!sessionId) return undefined;
    const controller = new AbortController();
    const beforeRead = new Map(entries.current);
    let retryTimer;
    let attempt = 0;
    async function hydrate() {
      try {
        const data = await getApprovalJson('request', { sessionId }, controller.signal);
        if (controller.signal.aborted || !isCurrentScope() || !Array.isArray(data?.requests)) return;
        const receipts = data.requests.slice(0, MAX_RETAINED_APPROVALS).filter(item =>
          typeof item?.requestId === 'string' && item.requestId && STORED_APPROVAL_STATUS.has(item.status)
          && Object.hasOwn(STORED_APPROVAL_ACTIONS, item.action) && (!item.batchId || item.batchId === batchId));
        // Insert older receipts first so the newest settled receipt remains available in a full cache.
        receipts.sort((a, b) => String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')));
        let changed = false;
        for (const receipt of receipts) {
          const { requestId, status } = receipt;
          const matching = item => item.sessionId === sessionId && (item.requestId === requestId || item.retryId === requestId);
          const existing = [...entries.current].find(([, item]) => matching(item));
          const updatedAt = typeof receipt.updatedAt === 'string' ? receipt.updatedAt : '';
          if (existing) {
            const [key, entry] = existing;
            // Polls and explicit actions own local progress. A previously opened pane may have since acknowledged this receipt.
            const recoveredFailedSend = !entry.requestId && entry.status === 'error' && entry.retryId === requestId;
            const acknowledgedElsewhere = entry.status === 'needs_reconcile' && status === 'reconciled' && updatedAt >= entry.updatedAt;
            if (entry === beforeRead.get(key) && !entry.controller && !entry.recoverId && (recoveredFailedSend || acknowledgedElsewhere)) {
              entries.current.set(key, { ...entry, requestId, status, updatedAt, message: '', pollError: false });
              changed = true;
            }
          } else {
            const key = receiptKey(requestId);
            if ([...beforeRead.values()].some(matching) || !reserve(key)) continue;
            entries.current.set(key, { sessionId, scope, batchId: receipt.batchId || '', action: STORED_APPROVAL_ACTIONS[receipt.action],
              requestId, status, updatedAt, hydrated: true });
            changed = true;
          }
        }
        if (changed) publish();
      } catch {
        if (controller.signal.aborted || attempt >= APPROVAL_HYDRATE_RETRY_MS.length) return;
        const delay = APPROVAL_HYDRATE_RETRY_MS[attempt++];
        retryTimer = setTimeout(() => void hydrate(), delay);
      }
    }
    void hydrate();
    return () => { controller.abort(); clearTimeout(retryTimer); };
  }, [sessionId, scope]);

  const visible = snapshot.filter(inScope);
  const recoveryIds = JSON.stringify([...new Set(visible.filter(entry => entry.recoverId).map(entry => entry.recoverId))].sort());
  useEffect(() => {
    const ids = JSON.parse(recoveryIds);
    if (!ids.length) return undefined;
    const controller = new AbortController();
    void Promise.all(ids.map(async recoverId => {
      let receipt;
      try {
        const data = await getApprovalJson('request', { sessionId, requestId: recoverId }, controller.signal);
        if (typeof data?.requestId === 'string' && data.requestId && STORED_APPROVAL_STATUS.has(data.status)) receipt = data;
      } catch { /* If the POST never reached DSH, the original ID remains available for explicit retry. */ }
      return [recoverId, receipt];
    })).then(results => {
      if (controller.signal.aborted) return;
      const recovered = new Map(results);
      let changed = false;
      for (const [key, entry] of entries.current) {
        if (entry.sessionId !== sessionId || !recovered.has(entry.recoverId) || entry.controller) continue;
        const receipt = recovered.get(entry.recoverId);
        setLocalReceipt(key, { ...entry, recoverId: undefined, ...(receipt ? {
          requestId: receipt.requestId, status: receipt.status, message: '', pollError: false,
          updatedAt: receipt.updatedAt || entry.updatedAt,
          duplicate: entry.duplicate || receipt.requestId !== entry.recoverId,
        } : {}) });
        changed = true;
      }
      if (changed) publish();
    });
    return () => controller.abort();
  }, [sessionId, scope, recoveryIds]);

  const pollingIds = JSON.stringify([...new Set(visible.filter(entry => entry.requestId && !entry.recoverId && pending(entry)).map(entry => entry.requestId))].sort());
  useEffect(() => {
    const ids = JSON.parse(pollingIds);
    if (!ids.length) return undefined;
    const controller = new AbortController();
    let nextPoll;
    async function poll() {
      await Promise.all(ids.map(async requestId => {
        let update;
        try {
          const data = await getApprovalJson('request', { sessionId, requestId }, controller.signal);
          if (data?.requestId !== requestId || !STORED_APPROVAL_STATUS.has(data.status)) throw new Error('Invalid approval receipt');
          update = { requestId, status: data.status, ...(data.updatedAt ? { updatedAt: data.updatedAt } : {}), pollError: false };
        } catch {
          update = { requestId, pollError: true };
        }
        if (controller.signal.aborted) return;
        let changed = false;
        for (const [key, entry] of entries.current) {
          if (!inScope(entry) || entry.requestId !== requestId || entry.recoverId || !pending(entry)) continue;
          const next = { ...entry, ...update };
          if (next.status !== entry.status || next.pollError !== entry.pollError || next.updatedAt !== entry.updatedAt) {
            entries.current.set(key, next);
            changed = true;
          }
        }
        if (changed) publish();
      }));
      if (controller.signal.aborted) return;
      const stillPending = [...entries.current.values()].some(entry =>
        inScope(entry) && entry.requestId && !entry.recoverId && pending(entry));
      if (stillPending) nextPoll = setTimeout(() => void poll(), 2500);
    }
    void poll();
    return () => { controller.abort(); clearTimeout(nextPoll); };
  }, [sessionId, scope, pollingIds]);

  async function submit(input) {
    if (!isCurrentScope()) return false;
    const key = keyOf(input);
    const prior = entries.current.get(key);
    if (isPending(input)) return false;
    const retryId = prior?.status === 'error' ? prior.retryId : undefined;
    const id = retryId || globalThis.crypto?.randomUUID?.();
    const controller = new AbortController();
    const sent = { sessionId, scope, batchId: input.batchId || '', action: input.action || 'exec', status: 'sending', retryId: id, controller,
      updatedAt: new Date().toISOString() };
    for (const [otherKey, entry] of entries.current) {
      if (entry.sessionId === sessionId && entry.batchId === sent.batchId && canForget(entry)) entries.current.delete(otherKey);
    }
    if (!reserve(key)) {
      setLimitNotice({ sessionId, scope, batchId: sent.batchId, action: sent.action, status: 'limit' });
      return false;
    }
    setLimitNotice(null);
    entries.current.set(key, sent);
    publish();
    try {
      const data = await postAgentRequest(sessionId, { ...input, ...(id ? { requestId: id } : {}) }, controller.signal);
      if (controller.signal.aborted) return false;
      const requestId = typeof data.requestId === 'string' && data.requestId ? data.requestId : undefined;
      const status = requestId && STORED_APPROVAL_STATUS.has(data.status) ? data.status : 'queued';
      setLocalReceipt(key, { ...sent, controller: undefined, requestId, status, duplicate: data.duplicate === true,
        updatedAt: data.updatedAt || sent.updatedAt });
      publish();
      return true;
    } catch (error) {
      if (controller.signal.aborted) return false;
      entries.current.set(key, { ...sent, controller: undefined, status: 'error', message: errText(error) });
      publish();
      return false;
    }
  }

  async function acknowledge(entry) {
    if (!isCurrentScope() || entry.sessionId !== sessionId || (entry.batchId && entry.batchId !== batchId)) return false;
    const matching = [...entries.current].filter(([, item]) => item.sessionId === sessionId && item.requestId === entry.requestId
      && item.status === 'needs_reconcile');
    if (!matching.length || matching.some(([, item]) => item.controller)) return false;
    const controller = new AbortController();
    for (const [key, item] of matching) entries.current.set(key, { ...item, scope, controller, message: '' });
    publish();
    let result;
    try {
      const data = await postJson('request', { sessionId, requestId: entry.requestId, action: 'acknowledgeRequest', confirm: true }, controller.signal);
      if (data?.requestId !== entry.requestId || data.status !== 'reconciled') throw new Error('未收到结束待对账回执');
      result = { status: data.status, updatedAt: data.updatedAt || new Date().toISOString(), recoverId: undefined, pollError: false };
    } catch (error) {
      result = { message: errText(error) };
    }
    if (controller.signal.aborted) return false;
    for (const [key, item] of matching) {
      if (entries.current.get(key)?.controller === controller) {
        entries.current.delete(key);
        entries.current.set(key, { ...item, controller: undefined, message: '', ...result });
      }
    }
    publish();
    return result.status === 'reconciled';
  }

  const notice = limitNotice?.sessionId === sessionId && limitNotice.scope === scope ? [limitNotice] : [];
  return { visible: [...visible, ...notice], submit, acknowledge, isPending };
}

export function ResearchApprovalFeedback({ approvals, onOpenConversation, onAcknowledge }) {
  const [acknowledgement, setAcknowledgement] = useState(null);
  const ongoing = approvals.filter(entry => entry.status === 'sending' || (entry.requestId && ACTIVE_APPROVAL_STATUS.has(entry.status)));
  const mostRecent = approvals.at(-1);
  const needsReconcile = approvals.filter(entry => entry.status === 'needs_reconcile');
  const retryable = approvals.filter(entry => entry.status === 'error' && entry.retryId);
  const visible = [...new Map([...ongoing, ...needsReconcile, ...retryable, ...(mostRecent ? [mostRecent] : [])]
    .map(entry => [entry.requestId || entry, entry])).values()];
  const acknowledgedEntry = acknowledgement && needsReconcile.find(entry => entry.requestId === acknowledgement.requestId
    && entry.sessionId === acknowledgement.sessionId && entry.batchId === acknowledgement.batchId);
  useEffect(() => {
    if (acknowledgement && !acknowledgedEntry) setAcknowledgement(null);
  }, [acknowledgement, Boolean(acknowledgedEntry)]);
  return h(React.Fragment, {}, ...visible.map((entry, index) => h('div', {
    key: entry.requestId || `${entry.action}-${index}`,
    className: 'bioeyes-notice bioeyes-row-between',
  }, h('span', { role: 'status' }, `${APPROVAL_LABELS[entry.action] || '审批请求'}：${
    entry.status === 'executed' && (entry.action === 'resumeTask' || entry.action === 'exec') ? '工具已执行'
      : entry.status === 'needs_reconcile' && entry.action === 'resumeTask' ? '结果待确认，请在原会话核对任务状态'
        : entry.status === 'needs_reconcile' && entry.action === 'exec' ? '结果待确认，请核对终端记录与集群实际状态'
          : APPROVAL_STATUS[entry.status]
  }${entry.duplicate ? '（沿用已有回执）' : ''}${entry.recoverId ? '。正在核对原请求回执。' : ''}${entry.message ? `。${text(entry.message)}` : ''}${entry.pollError ? '。暂时无法读取最新回执，正在重试。' : ''}`),
  (entry.status === 'queued' || entry.status === 'approval_pending') && onOpenConversation && h('button', {
    type: 'button', className: 'bioeyes-btn-compact', onClick: onOpenConversation,
  }, '返回会话查看审批'),
  entry.status === 'needs_reconcile' && entry.requestId && onAcknowledge && h('button', {
    type: 'button', className: 'bioeyes-btn-compact', disabled: Boolean(entry.controller),
    onClick: () => setAcknowledgement({ sessionId: entry.sessionId, batchId: entry.batchId, requestId: entry.requestId }),
  }, '已核对，结束待对账'))),
  acknowledgedEntry && h(ConfirmModal, {
    open: true,
    title: '确认结束待对账',
    description: '请先核对原会话、终端记录或调度器等实际证据。确认只记录核对完成。今后发起新操作仍须经过 DSH 原生审批。',
    details: text(acknowledgedEntry.message, ''),
    confirmLabel: '确认已核对',
    busy: Boolean(acknowledgedEntry.controller),
    onConfirm: () => onAcknowledge(acknowledgedEntry),
    onCancel: () => setAcknowledgement(null),
  }));
}

export async function postResearchContext(sessionId, payload, signal) {
  if (!sessionId) throw new Error('请先打开要发送上下文的 DSH 会话');
  const clamp = (val, maxChars, maxBytes) => clipUtf8(String(val || '').slice(0, maxChars), maxBytes);
  const safeBody = {
    sessionId,
    kind: payload?.kind || 'custom',
    title: clamp(payload?.title || '科研工作台参考信息', 240, 360),
    ...(payload?.summary ? { summary: clamp(payload.summary, 900, 1200) } : {}),
    ...(payload?.content ? { content: clipUtf8(payload.content, 10000) } : {}),
    ...(payload?.prompt ? { prompt: clamp(payload.prompt, 900, 1200) } : {}),
  };
  const data = await postJson('context', safeBody, signal);
  if (data?.queued !== true) throw new Error('上下文未能写入当前会话队列');
  return data;
}

export const postContextMessage = postResearchContext;

export async function postBackendStart(signal) {
  const data = await postJson('global/backend/start', {}, signal);
  researchStore.bumpRevision({ topic: 'bridge' });
  return data;
}

/**
 * Deduplicated silent backend startup helper for cluster/file views so users
 * never encounter manual "启动后端" gates during normal flows.
 */
export async function ensureBackendSilently(bridge) {
  if (bridge?.ready === true || bridge?.phase === 'ready') {
    return { ok: true, bridge, alreadyReady: true };
  }
  if (!inflightBackendStart) {
    inflightBackendStart = postBackendStart().finally(() => {
      inflightBackendStart = null;
    });
  }
  return inflightBackendStart;
}

// ---------- Safe Highlight & Markdown Renderers ----------

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightTerms(content, query) {
  const raw = rawText(content, '');
  if (!raw) return raw;
  const q = String(query || '').trim();
  if (!q) return raw;
  const tokens = [...new Set(
    q.split(/[\s,，。；;、"'`()（）[\]【】{}<>|\\/]+/)
      .map(tok => tok.trim())
      .filter(tok => tok.length >= 2 || /[\u4e00-\u9fff]/.test(tok)),
  )].sort((a, b) => b.length - a.length).slice(0, 12);
  if (!tokens.length) return raw;
  const pattern = new RegExp(`(${tokens.map(escapeRegex).join('|')})`, 'gi');
  const parts = raw.split(pattern);
  if (parts.length <= 1) return raw;
  return parts.map((part, idx) => (idx % 2 === 1
    ? h('mark', { key: idx, className: 'bioeyes-mark' }, part)
    : part));
}

function renderInlineMarkdown(line) {
  const tokens = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match;
  let idx = 0;
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > last) tokens.push(line.slice(last, match.index));
    const tok = match[0];
    if (tok.startsWith('`') && tok.endsWith('`')) {
      tokens.push(h('code', { key: `md-c-${idx++}` }, tok.slice(1, -1)));
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      tokens.push(h('strong', { key: `md-b-${idx++}` }, tok.slice(2, -2)));
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      tokens.push(h('em', { key: `md-i-${idx++}` }, tok.slice(1, -1)));
    } else {
      tokens.push(tok);
    }
    last = match.index + tok.length;
  }
  if (last < line.length) tokens.push(line.slice(last));
  return tokens.length === 1 && typeof tokens[0] === 'string' ? tokens[0] : tokens;
}

export function MarkdownPreview({ content = '', stripFrontmatter = false }) {
  const normalized = String(content || '').replace(/\r\n/g, '\n');
  const body = stripFrontmatter
    ? normalized.replace(/^---\s*\n[\s\S]*?\n---(?:\s*\n|$)/, '')
    : normalized;
  const lines = body.split('\n');
  const blocks = [];
  let i = 0;
  let keySeq = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(h('pre', { key: `b-${keySeq++}`, className: 'bioeyes-pre' }, codeLines.join('\n')));
      continue;
    }
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      blocks.push(h(`h${level}`, { key: `b-${keySeq++}` }, renderInlineMarkdown(heading[2])));
      i += 1;
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) {
      blocks.push(h('hr', { key: `b-${keySeq++}` }));
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(h('blockquote', { key: `b-${keySeq++}` }, renderInlineMarkdown(quoteLines.join(' '))));
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
        i += 1;
      }
      blocks.push(h('ul', { key: `b-${keySeq++}` }, ...items.map((item, idx) => h('li', { key: idx }, renderInlineMarkdown(item)))));
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(h('ol', { key: `b-${keySeq++}` }, ...items.map((item, idx) => h('li', { key: idx }, renderInlineMarkdown(item)))));
      continue;
    }
    const paraLines = [];
    while (
      i < lines.length
      && lines[i].trim()
      && !/^```/.test(lines[i].trim())
      && !/^(#{1,4})\s+/.test(lines[i])
      && !/^>\s?/.test(lines[i])
      && !/^\s*[-*+]\s+/.test(lines[i])
      && !/^\s*\d+\.\s+/.test(lines[i])
      && !/^(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push(h('p', { key: `b-${keySeq++}` }, renderInlineMarkdown(paraLines.join(' '))));
  }

  return h('div', { className: 'bioeyes-markdown' }, ...blocks);
}

// ---------- Reusable UI Primitives ----------

export function Badge({ tone = 'neutral', children, title }) {
  const cls = tone === 'neutral' ? 'bioeyes-badge' : `bioeyes-badge bioeyes-badge-${tone}`;
  return h('span', { className: cls, title }, children);
}

export function Line({ label, value, raw = false }) {
  return h('p', { style: { margin: '4px 0' } }, h('strong', {}, `${label}：`), raw ? rawText(value) : text(value));
}

export function ToastBanner({ toast, onDismiss, actionLabel, onAction }) {
  if (!toast || !toast.message) return null;
  const tone = toast.tone === 'error' ? 'error' : toast.tone === 'ok' ? 'ok' : 'info';
  return h('div', {
    className: `bioeyes-toast bioeyes-toast-${tone}`,
    role: tone === 'error' ? 'alert' : 'status',
  },
  h('span', {}, toast.message),
  h('div', { className: 'bioeyes-row' },
    actionLabel && onAction && h('button', {
      type: 'button',
      className: 'bioeyes-btn-compact',
      onClick: onAction,
    }, actionLabel),
    onDismiss && h('button', {
      type: 'button',
      className: 'bioeyes-btn-compact',
      'aria-label': '关闭提示',
      onClick: onDismiss,
    }, '关闭')));
}

export function ConfirmModal({
  open,
  title,
  description,
  details,
  error = '',
  confirmLabel = '确认执行',
  cancelLabel = '取消',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null);
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  const busyRef = useRef(busy);
  onCancelRef.current = onCancel;
  busyRef.current = busy;

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = globalThis.document?.activeElement || null;
    cancelBtnRef.current?.focus?.();
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => {
      if (event?.key === 'Escape' && !busyRef.current) {
        event.preventDefault?.();
        onCancelRef.current?.();
      }
      if (event?.key === 'Tab') {
        const modal = modalRef.current;
        const activeElement = globalThis.document?.activeElement;
        const focusable = modal?.querySelectorAll?.('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (activeElement === first || !modal?.contains?.(activeElement))) {
          event.preventDefault?.();
          last.focus?.();
        } else if (!event.shiftKey && (activeElement === last || !modal?.contains?.(activeElement))) {
          event.preventDefault?.();
          first.focus?.();
        }
      }
    };
    target.addEventListener('keydown', onKeyDown);
    return () => {
      target.removeEventListener?.('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return h('div', {
    className: 'bioeyes-modal-backdrop',
    role: 'presentation',
    onClick: event => {
      if (event.target === event.currentTarget && !busy) onCancel?.();
    },
  },
  h('div', {
    className: 'bioeyes-modal',
    ref: modalRef,
    role: 'dialog',
    'aria-modal': true,
    'aria-label': title || '确认操作',
  },
  h('h3', {}, title || '确认操作'),
  description && h('p', {}, description),
  error && h('p', { role: 'alert', style: { margin: 0 } }, error),
  details && h('div', { className: 'bioeyes-card-subtle bioeyes-mono bioeyes-modal-details' }, details),
  h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end', marginTop: '4px' } },
    h('button', { ref: cancelBtnRef, type: 'button', onClick: onCancel, disabled: busy }, cancelLabel),
    h('button', {
      type: 'button',
      className: danger ? 'bioeyes-btn-danger' : 'bioeyes-research-primary',
      onClick: onConfirm,
      disabled: busy,
    }, busy ? '正在处理…' : confirmLabel))));
}

export function ReviewCard({
  review,
  compact = false,
  embedded = false,
  canSendToChat = false,
  requestBusy = false,
  onSendToChat,
}) {
  const findings = Array.isArray(review?.result?.findings)
    ? review.result.findings
    : Array.isArray(review?.findings)
      ? review.findings
      : [];
  const summary = review?.result?.summary || review?.summary || '';
  const tone = review?.verdict === 'ready'
    ? 'ok'
    : review?.verdict === 'needs_revision' || review?.status === 'interrupted'
      ? 'warn'
      : review?.status === 'failed'
        ? 'error'
        : review?.status === 'running'
          ? 'info'
          : 'neutral';

  const body = h(React.Fragment, {},
    !embedded && h('div', { className: 'bioeyes-row-between' },
      h('h3', { style: { margin: 0 } }, '独立审查（R0–R3）'),
      h(Badge, { tone }, reviewStatus(review))),
    h('div', { className: 'bioeyes-row', style: { marginTop: embedded ? '0px' : '6px' } },
      h(Badge, { tone: 'neutral' }, roundLabel(review)),
      h(Badge, { tone: review?.verdict === 'ready' ? 'ok' : review?.verdict === 'needs_revision' ? 'warn' : 'neutral' },
        `结论：${reviewVerdict(review)}`),
      review?.maxRevisions && h('span', { className: 'bioeyes-muted' }, `最多 ${review.maxRevisions} 轮修订复审`)),
    review?.error && h('p', { role: 'alert', style: { marginTop: '6px' } }, text(review.error)),
    summary && h('p', { style: { marginTop: '6px' } }, h('strong', {}, '审查摘要：'), text(summary)),
    !review && h('p', { className: 'bioeyes-muted' }, '当前任务尚未发起 R0 初审；完成后将由独立审查代理输出结构化结论。'),
    findings.length > 0 && h('div', { className: 'bioeyes-stack', style: { marginTop: '6px' } },
      h('div', { className: 'bioeyes-muted' }, `审查发现（${findings.length} 项）`),
      ...findings.map((item, index) => {
        const sev = SEVERITY_LABELS[item.severity] ? item.severity : 'info';
        const sevTone = sev === 'critical' || sev === 'high' ? 'error' : sev === 'medium' ? 'warn' : sev === 'low' ? 'info' : 'neutral';
        const dispTone = item.disposition === 'resolved' ? 'ok' : item.disposition === 'open' || item.disposition === 'unverified' ? 'warn' : 'neutral';
        const isOpenFinding = !item.disposition || item.disposition === 'open' || item.disposition === 'unverified';
        return h('div', {
          key: item.id || index,
          className: `bioeyes-finding bioeyes-sev-${sev}`,
          'data-finding-severity': sev,
        },
        h('div', { className: 'bioeyes-row-between' },
          h('div', { className: 'bioeyes-row' },
            h(Badge, { tone: sevTone }, SEVERITY_LABELS[sev] || text(sev)),
            h(Badge, { tone: dispTone }, DISPOSITION_LABELS[item.disposition] || text(item.disposition)),
            item.id && h('span', { className: 'bioeyes-mono bioeyes-muted' }, rawText(item.id))),
          canSendToChat && onSendToChat && isOpenFinding && h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: requestBusy,
            onClick: () => onSendToChat({
              kind: 'review-finding',
              title: `审查发现 ${item.id || `#${index + 1}`}（${SEVERITY_LABELS[sev] || sev}）`,
              summary: item.recommendation || item.evidence || '审查发现待修订',
              content: [
                `轮次：${roundLabel(review)}`,
                `发现编号：${item.id || `#${index + 1}`}`,
                `严重程度：${SEVERITY_LABELS[sev] || sev}`,
                `状态：${DISPOSITION_LABELS[item.disposition] || item.disposition || '待解决'}`,
                `证据：${rawText(item.evidence)}`,
                `影响：${rawText(item.impact)}`,
                `建议：${rawText(item.recommendation)}`,
                item.verification ? `验证方式：${rawText(item.verification)}` : '',
              ].filter(Boolean).join('\n'),
              prompt: `请针对审查发现 ${item.id || `#${index + 1}`} 进行修订并补充验证证据。`,
            }),
          }, '让主 Agent 修订')),
        h('p', {}, h('strong', {}, '证据：'), rawText(item.evidence)),
        h('p', {}, h('strong', {}, '影响：'), rawText(item.impact)),
        h('p', {}, h('strong', {}, '建议：'), rawText(item.recommendation)),
        !compact || item.verification
          ? h('p', {}, h('strong', {}, '验证：'), rawText(item.verification))
          : null);
      })));

  if (embedded) {
    return h('div', { className: 'bioeyes-stack', 'aria-label': '科研审查详情' }, body);
  }
  return h('article', { className: 'bioeyes-card', 'aria-label': '科研审查卡片' }, body);
}

export function comparisonVerdict(passed) {
  if (passed === true) return { tone: 'ok', label: '通过' };
  if (passed === false) return { tone: 'error', label: '未通过' };
  return { tone: 'warn', label: '待核验（证据不足）' };
}

export function ComparisonTable({ comparisons = [], compact = false }) {
  if (!Array.isArray(comparisons) || comparisons.length === 0) {
    return h('p', { className: 'bioeyes-muted' }, '暂无基线与候选对比报告。');
  }
  return h('div', { className: 'bioeyes-stack' },
    ...comparisons.map((report, index) => {
      const measurements = Array.isArray(report.measurements) ? report.measurements : [];
      const baseHash = shortHash(report.baseline?.workflow?.hash);
      const candHash = shortHash(report.candidate?.workflow?.hash);
      const verdict = comparisonVerdict(report.passed);
      return h('article', { key: `${report.evaluationId || 'cmp'}-${index}`, className: 'bioeyes-card-subtle' },
        h('div', { className: 'bioeyes-row-between' },
          h('strong', {}, text(report.evaluationId, `评估对比 ${index + 1}`)),
          h('div', { className: 'bioeyes-row' },
            h(Badge, { tone: verdict.tone }, verdict.label),
            report.passed != null && report.requiresUserAdoption && !report.adopted && h(Badge, { tone: 'warn' }, '待采用方案'))),
        h('div', { className: 'bioeyes-muted bioeyes-mono', style: { marginTop: '4px' } },
          `基线 ${baseHash} → 候选 ${candHash}`),
        compact
          ? h('div', { className: 'bioeyes-row', style: { marginTop: '6px' } },
            ...measurements.map((m, idx) => h(Badge, { key: m.metric || idx, tone: m.withinTolerance ? 'ok' : 'error' },
              `${text(m.metric)}: ${Number.isFinite(m.candidate) ? m.candidate.toFixed(4) : text(m.candidate)} (${m.improvement >= 0 ? '+' : ''}${Number.isFinite(m.improvement) ? m.improvement.toFixed(4) : text(m.improvement)})`)))
          : measurements.length > 0 && h('div', { className: 'bioeyes-table-wrap', style: { marginTop: '8px' } },
            h('table', { className: 'bioeyes-table', 'aria-label': `对比指标 ${text(report.evaluationId)}` },
              h('thead', {},
                h('tr', {},
                  h('th', {}, '指标'),
                  h('th', {}, '基线'),
                  h('th', {}, '候选'),
                  h('th', {}, '变化'),
                  h('th', {}, '容差判定'))),
              h('tbody', {},
                ...measurements.map((m, idx) => h('tr', { key: m.metric || idx },
                  h('td', {}, text(m.metric)),
                  h('td', { className: 'bioeyes-mono' }, Number.isFinite(m.baseline) ? m.baseline.toFixed(4) : text(m.baseline)),
                  h('td', { className: 'bioeyes-mono' }, Number.isFinite(m.candidate) ? m.candidate.toFixed(4) : text(m.candidate)),
                  h('td', { className: 'bioeyes-mono' }, Number.isFinite(m.improvement) ? `${m.improvement >= 0 ? '+' : ''}${m.improvement.toFixed(4)}` : text(m.improvement)),
                  h('td', {}, h(Badge, { tone: m.withinTolerance ? 'ok' : 'error' }, m.withinTolerance ? '达标' : '回退超限'))))))));
    }));
}

function parseDelimitedRows(raw, delimiter = ',') {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && raw[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some(item => item !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    if (row.some(item => item !== '')) rows.push(row);
  }
  return rows;
}

export function RichFilePreview({
  preview,
  fallbackTitle = '文件预览',
  canSendToChat = false,
  requestBusy = false,
  onSendToChat,
  onOpenInWorkbench,
}) {
  const [showRawView, setShowRawView] = useState(false);
  useEffect(() => { setShowRawView(false); }, [preview?.path]);
  if (!preview) return null;

  const title = rawText(preview.path || fallbackTitle, fallbackTitle);
  const rawContent = preview.content ?? preview.text ?? '';
  const pathLower = String(preview.path || fallbackTitle || '').toLowerCase();
  const inferredKind = preview.kind
    || (preview.dataUrl ? 'image'
      : pathLower.endsWith('.json') ? 'json'
        : pathLower.endsWith('.csv') || pathLower.endsWith('.tsv') ? 'table'
          : (pathLower.endsWith('.md') || pathLower.endsWith('.markdown') || pathLower.endsWith('.rmd')) ? 'markdown'
            : 'text');

  let body;
  let columnsTruncated = false;
  if (inferredKind === 'image') {
    const safeUrl = typeof preview.dataUrl === 'string' && SAFE_IMAGE_DATA_URL.test(preview.dataUrl.trim())
      ? preview.dataUrl.trim()
      : '';
    body = safeUrl
      ? h('img', { className: 'bioeyes-preview-img', src: safeUrl, alt: title })
      : h('p', { role: 'alert' }, '图像数据格式未通过安全校验，已拒绝内嵌显示。');
  } else if (inferredKind === 'table' && !showRawView) {
    const delimiter = preview.delimiter || (pathLower.endsWith('.tsv') ? '\t' : ',');
    const rows = parseDelimitedRows(String(rawContent), delimiter);
    const header = rows[0] || [];
    const shownHeader = header.slice(0, MAX_TABLE_COLUMNS);
    columnsTruncated = header.length > shownHeader.length;
    const dataRows = rows.slice(1, 101);
    body = rows.length > 0
      ? h('div', { className: 'bioeyes-stack' },
        h('div', { className: 'bioeyes-row-between' },
          h('span', { className: 'bioeyes-muted' }, `表格预览（${Math.max(0, rows.length - 1)} 行${rows.length > 101 ? '，仅展示前 100 行' : ''}）`),
          h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setShowRawView(true) }, '查看原文')),
          h('div', { className: 'bioeyes-table-wrap' },
          h('table', { className: 'bioeyes-table' },
            h('thead', {}, h('tr', {}, ...shownHeader.map((col, i) => h('th', { key: i }, col)))),
            h('tbody', {}, ...dataRows.map((cols, rIdx) => h('tr', { key: rIdx },
              ...shownHeader.map((_, cIdx) => h('td', { key: cIdx }, cols[cIdx] ?? ''))))))))
      : h('pre', { className: 'bioeyes-pre' }, rawText(rawContent, ''));
  } else if (inferredKind === 'markdown' && !showRawView) {
    body = h('div', { className: 'bioeyes-stack' },
      h('div', { className: 'bioeyes-row-between' },
        h('span', { className: 'bioeyes-muted' }, 'Markdown 渲染视图'),
        h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setShowRawView(true) }, '查看原文')),
      h(MarkdownPreview, { content: String(rawContent) }));
  } else if (inferredKind === 'json') {
    let formatted = String(rawContent);
    try { formatted = JSON.stringify(JSON.parse(formatted), null, 2); } catch { /* truncated JSON stays raw */ }
    body = h('pre', { className: 'bioeyes-pre' }, formatted);
  } else {
    body = h('div', { className: 'bioeyes-stack' },
      (inferredKind === 'table' || inferredKind === 'markdown') && h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end' } },
        h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setShowRawView(false) },
          inferredKind === 'table' ? '切换表格视图' : '切换渲染视图')),
      h('pre', { className: 'bioeyes-pre' }, rawText(rawContent, '')));
  }

  const canSendContent = inferredKind !== 'image' || Boolean(preview.path);

  return h('article', { className: 'bioeyes-card', 'aria-label': '文件预览' },
    h('div', { className: 'bioeyes-row-between' },
      h('strong', { className: 'bioeyes-mono bioeyes-truncate', title }, title),
      h('div', { className: 'bioeyes-row' },
        preview.mime && h(Badge, { tone: 'neutral' }, preview.mime),
        Number.isFinite(preview.totalSize) && h('span', { className: 'bioeyes-muted' }, formatBytes(preview.totalSize)),
        (preview.truncated || (inferredKind === 'table' && columnsTruncated)) && h(Badge, { tone: 'warn' }, '已截断预览'),
        onOpenInWorkbench && h('button', {
          type: 'button',
          className: 'bioeyes-link-btn',
          onClick: onOpenInWorkbench,
        }, '在主工作台打开'),
        canSendToChat && onSendToChat && canSendContent && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          disabled: requestBusy,
          onClick: () => onSendToChat({
            kind: 'file',
            title: `文件：${title}`,
            summary: `${preview.mime || inferredKind} · ${Number.isFinite(preview.totalSize) ? formatBytes(preview.totalSize) : '预览片段'}`,
            content: inferredKind === 'image'
              ? `图像路径：${title}（MIME: ${preview.mime || 'image'}，大小：${formatBytes(preview.totalSize)}）`
              : clipUtf8(String(rawContent), 10000),
            prompt: `请帮我分析文件 ${title} 的核心内容、异常项与下一步建议。`,
          }),
        }, '发给当前会话分析'))),
    body);
}

export function StepsList({
  steps = [],
  canCancel = false,
  requestBusy = false,
  onCancelJob,
  canSendToChat = false,
  onSendToChat,
}) {
  if (!Array.isArray(steps) || steps.length === 0) {
    return h('p', { className: 'bioeyes-muted' }, '该实验批次没有步骤记录。');
  }
  return h('div', { className: 'bioeyes-stack' },
    ...steps.map((step, index) => {
      const deps = step.dependencies || step.plan?.dependencies || [];
      const activeJob = Boolean(step.jobId && ['running', 'unknown', 'needs-reconcile'].includes(step.status));
      const isUrgent = ['failed', 'blocked', 'unknown', 'needs-reconcile'].includes(step.status);
      const validation = step.validation || step.result?.validation;
      const validationText = validation
        ? (typeof validation === 'string'
          ? validation
          : validation.status || validation.result
            || (validation.passed === true
              ? `通过${validation.path ? `（${validation.path}）` : ''}`
              : validation.passed === false
                ? `未通过${validation.reason ? `：${validation.reason}` : ''}`
                : undefined))
        : step.plan?.validation
          ? `${step.plan.validation.path} (${step.plan.validation.passedField})`
          : undefined;

      return h('div', { key: step.id || index, className: 'bioeyes-card-subtle' },
        h('div', { className: 'bioeyes-row-between' },
          h('strong', {}, rawText(step.title || step.label || step.plan?.title || step.id, `步骤 ${index + 1}`)),
          h('div', { className: 'bioeyes-row' },
            step.plan?.resourceGroup && h(Badge, { tone: 'neutral' }, step.plan.resourceGroup),
            h(Badge, { tone: statusTone(step.status) }, normalizedStatus(step.status)))),
        deps.length > 0 && h(Line, {
          label: '依赖',
          raw: true,
          value: deps.map(dep => (typeof dep === 'string' ? dep : dep.title || dep.label || dep.id)).join('、'),
        }),
        step.jobId && h(Line, { label: '作业编号', raw: true, value: step.jobId }),
        step.job && !step.jobId && h(Line, { label: '作业', value: step.job.status || step.job.state }),
        validationText && h(Line, { label: '验证', raw: true, value: validationText }),
        step.error && h('p', { role: 'alert' }, rawText(step.error)),
        step.note && h('p', { className: 'bioeyes-muted' }, rawText(step.note)),
        ((canCancel && activeJob && onCancelJob) || (canSendToChat && isUrgent && onSendToChat)) && h('div', { className: 'bioeyes-row', style: { marginTop: '4px' } },
          canSendToChat && isUrgent && onSendToChat && h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: requestBusy,
            onClick: () => onSendToChat({
              kind: 'batch-step',
              title: `异常步骤：${step.id || `步骤 ${index + 1}`}（${normalizedStatus(step.status)}）`,
              summary: step.error || step.reason || validationText || '步骤执行失败或阻塞',
              content: clipUtf8([
                `步骤：${step.id || `步骤 ${index + 1}`}`,
                `状态：${normalizedStatus(step.status)}`,
                step.jobId ? `作业编号：${step.jobId}` : '',
                validationText ? `验证结果：${validationText}` : '',
                step.error ? `错误：${step.error}` : '',
                step.reason ? `原因：${step.reason}` : '',
                step.plan?.script ? `\n脚本：\n${step.plan.script}` : '',
              ].filter(Boolean).join('\n'), 10000),
              prompt: `请排查失败/阻塞步骤 ${step.id || `步骤 ${index + 1}`} 的原因并给出修复方案。`,
            }),
          }, '发给当前会话排查'),
          canCancel && activeJob && onCancelJob && h('button', {
            type: 'button',
            className: 'bioeyes-btn-danger bioeyes-btn-compact',
            disabled: requestBusy,
            onClick: () => onCancelJob(step.jobId),
          }, `取消作业 ${step.jobId}`)));
    }));
}

export function TerminalEntriesList({
  entries = [],
  receipt,
  canSendToChat = false,
  requestBusy = false,
  onSendToChat,
}) {
  return h('div', { className: 'bioeyes-stack' },
    entries.length === 0
      ? h('p', { className: 'bioeyes-muted' }, '没有终端或作业记录。')
      : entries.map((entry, index) => {
        const stderrText = entry?.stderr || entry?.result?.stderr || entry?.result?.error || entry?.error || '';
        const stdoutText = entry?.stdout || entry?.result?.stdout || entry?.result?.output || '';
        const hasError = Boolean(stderrText || (Number.isInteger(entry?.result?.exitCode) && entry.result.exitCode !== 0) || entry?.status === 'failed');
        const label = rawText(entry?.title || entry?.step || entry?.kind, `记录 ${index + 1}`);
        return h('article', { key: index, className: 'bioeyes-card-subtle' },
          h('div', { className: 'bioeyes-row-between' },
            h('strong', {}, label),
            h('div', { className: 'bioeyes-row' },
              entry?.status && h(Badge, { tone: statusTone(entry.status) }, normalizedStatus(entry.status)),
              canSendToChat && onSendToChat && hasError && h('button', {
                type: 'button',
                className: 'bioeyes-research-primary bioeyes-btn-compact',
                disabled: requestBusy,
                onClick: () => onSendToChat({
                  kind: 'terminal-error',
                  title: `终端异常：${label}`,
                  summary: stderrText ? String(stderrText).slice(0, 180) : `退出码 ${entry?.result?.exitCode ?? '非零'}`,
                  content: clipUtf8([
                    entry?.command ? `命令：\n${entry.command}` : '',
                    Number.isInteger(entry?.result?.exitCode) ? `退出码：${entry.result.exitCode}` : '',
                    stderrText ? `错误输出：\n${stderrText}` : '',
                    stdoutText ? `标准输出：\n${stdoutText}` : '',
                  ].filter(Boolean).join('\n\n'), 10000),
                  prompt: '请结合以下终端错误输出排查问题原因，并给出可执行修复步骤。',
                }),
              }, '发给当前会话排查'))),
          entry?.command && h(React.Fragment, {},
            h('div', { className: 'bioeyes-muted', style: { marginTop: '4px' } }, '命令'),
            h('pre', { className: 'bioeyes-pre' }, rawText(entry.command))),
          entry?.commandReceipt && h(React.Fragment, {},
            h('div', { className: 'bioeyes-muted', style: { marginTop: '4px' } }, '命令回执'),
            h('pre', { className: 'bioeyes-pre' }, typeof entry.commandReceipt === 'string' ? rawText(entry.commandReceipt) : safeJson(entry.commandReceipt))),
          stdoutText && h(React.Fragment, {},
            h('div', { className: 'bioeyes-muted', style: { marginTop: '4px' } }, '标准输出'),
            h('pre', { className: 'bioeyes-pre' }, rawText(stdoutText))),
          stderrText && h(React.Fragment, {},
            h('div', { className: 'bioeyes-muted', style: { marginTop: '4px' } }, '错误输出'),
            h('pre', { className: 'bioeyes-pre' }, rawText(stderrText))),
          Number.isInteger(entry?.result?.exitCode) && h(Line, { label: '退出码', value: entry.result.exitCode }),
          (entry?.timestamp || entry?.at) && h(Line, { label: '时间', value: formatDateTime(entry.timestamp || entry.at) }));
      }),
    receipt && h('article', { className: 'bioeyes-card-subtle' },
      h('strong', {}, '命令回执'),
      h('pre', { className: 'bioeyes-pre' }, safeJson(receipt))));
}

export function RetrievalSearchView({
  data,
  error,
  loading,
  query,
  setQuery,
  mode,
  setMode,
  includePublicApi = false,
  setIncludePublicApi,
  scope,
  setScope,
  onSearch,
  onRefresh,
  compact = false,
  canSendToChat = false,
  requestBusy = false,
  onSendToChat,
}) {
  const [expandedHits, setExpandedHits] = useState({});
  useEffect(() => { setExpandedHits({}); }, [data?.query]);

  const hits = Array.isArray(data?.hits) ? data.hits : [];
  const degraded = isRetrievalDegraded(data);
  const degradedReasons = retrievalDegradedReasons(data);
  const channels = retrievalChannelsList(data);
  const activeQuery = data?.query || query || '';
  const vectorStatus = data?.modelStatus
    || data?.model?.status
    || (data?.channels?.vector?.status === 'available'
      ? '已就绪'
      : data?.channels?.vector?.status === 'degraded' ? '未就绪（词法降级）' : undefined);

  return h('div', { className: 'bioeyes-stack' },
    h('form', {
      className: 'bioeyes-row',
      onSubmit: event => { event.preventDefault(); onSearch(); },
    },
    h('select', {
      value: mode,
      onChange: event => setMode(event.target.value),
      'aria-label': '检索通道',
    },
    h('option', { value: 'local' }, '本地与项目资料'),
    h('option', { value: 'official' }, 'DSH 官方网页检索')),
    mode === 'local' && setScope && h('select', {
      value: scope || '',
      onChange: event => setScope(event.target.value),
      'aria-label': '语料范围',
    },
    h('option', { value: '' }, '全部范围'),
    h('option', { value: 'public' }, '共享公共库'),
    h('option', { value: 'project' }, '当前项目库')),
    h('input', {
      className: 'bioeyes-grow',
      value: query,
      onChange: event => setQuery(event.target.value),
      placeholder: '输入问题或关键词',
      'aria-label': '检索问题',
    }),
    h('button', { type: 'submit', className: 'bioeyes-research-primary' }, '检索'),
    onRefresh && h('button', { type: 'button', onClick: onRefresh }, '刷新')),
    mode === 'local' && setIncludePublicApi && h('label', { className: 'bioeyes-row bioeyes-muted', style: { cursor: 'pointer' } },
      h('input', {
        type: 'checkbox',
        checked: Boolean(includePublicApi),
        onChange: event => setIncludePublicApi(event.target.checked),
        style: { minHeight: 'auto', width: 'auto' },
      }),
      '含公开学术库（NCBI / Crossref / GitHub / Wikipedia）'),
    error && h('p', { role: 'alert' }, error),
    loading && h('p', { role: 'status' }, '正在检索…'),
    data && h('div', { className: 'bioeyes-stack' },
      data.query && h('div', { className: 'bioeyes-row' },
        h(Badge, { tone: degraded ? 'warn' : 'ok' }, degraded ? '降级结果' : '正常'),
        data.official && h(Badge, { tone: 'info' }, 'DSH 官方网页检索'),
        !data.official && vectorStatus && h(Badge, { tone: 'neutral' }, `向量模型：${vectorStatus}`),
        modelName(data.model) && h('span', { className: 'bioeyes-muted' }, `模型：${rawText(modelName(data.model))}`)),
      channels.length > 0 && h(Line, { label: '检索通道', raw: true, value: channels.join('、') }),
      degraded && degradedReasons.length > 0 && h('p', { className: 'bioeyes-muted' }, `降级原因：${degradedReasons.map(r => humanizeReason(r)).join('；')}`),
      data.message && h('p', { className: 'bioeyes-muted' }, rawText(data.message)),
      hits.length === 0
        ? h('p', { className: 'bioeyes-muted' }, data.query ? '没有检索命中。' : '输入关键词后点击检索。')
        : hits.map((hit, index) => {
          const hitKey = hit.id || `hit-${index}`;
          const locator = hit?.locator || {};
          const fullText = rawText(hit.text || hit.excerpt || hit.snippet || '', '');
          const focusedSnippet = rawText(hit.snippet || '', '');
          const canExpand = Boolean(
            (focusedSnippet && fullText && focusedSnippet !== fullText)
            || (!focusedSnippet && fullText.length > 320),
          );
          const isExpanded = Boolean(expandedHits[hitKey]);
          const shownText = isExpanded
            ? fullText
            : (focusedSnippet || (fullText.length > 320 ? `${fullText.slice(0, 320)}…` : fullText));
          const source = locator.file || locator.sourceReference || hit.source || hit.path || hit.citation || hit.url;
          const hitChannelList = Array.isArray(hit.channels) && hit.channels.length
            ? [...new Set(hit.channels)].map(channelDisplayName).join(' / ')
            : (hit.channel ? channelDisplayName(hit.channel) : (hit.modality ? channelDisplayName(hit.modality) : (hit.kind ? channelDisplayName(hit.kind) : null)));
          const hitTitle = rawText(hit.title || hit.name || locator.file || locator.sourceReference, `命中 ${index + 1}`);
          const locParts = [];
          if (locator.page) locParts.push(`第 ${locator.page} 页`);
          if (locator.heading) locParts.push(`章节：${locator.heading}`);
          if (locator.symbol) locParts.push(`符号：${locator.symbol}`);
          if (locator.cell !== undefined && locator.cell !== null) locParts.push(`单元格 #${locator.cell}${locator.cellType ? ` (${locator.cellType})` : ''}`);
          if (locator.lineStart) locParts.push(`行号 ${locator.lineStart}–${locator.lineEnd ?? locator.lineStart}`);

          return h('article', { key: hitKey, className: compact ? 'bioeyes-card-subtle' : 'bioeyes-card' },
            h('div', { className: 'bioeyes-row-between' },
              h('strong', {}, hitTitle),
              h('div', { className: 'bioeyes-row' },
                hitChannelList && h(Badge, { tone: 'neutral' }, hitChannelList),
                Number.isFinite(hit.score) && h('span', { className: 'bioeyes-muted bioeyes-mono' }, hit.score.toFixed(3)),
                canSendToChat && onSendToChat && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: requestBusy,
                  onClick: () => onSendToChat({
                    kind: 'retrieval-hit',
                    title: `检索资料：${hitTitle}`,
                    summary: [source, ...locParts].filter(Boolean).join(' · ') || '检索命中资料',
                    content: clipUtf8([
                      `标题：${hitTitle}`,
                      source ? `来源：${source}` : '',
                      locParts.length ? `定位：${locParts.join(' · ')}` : '',
                      hit.publishedAt ? `发布时间：${hit.publishedAt}` : '',
                      '',
                      fullText,
                    ].filter(Boolean).join('\n'), 10000),
                    prompt: '请参考以下检索命中的文献/资料片段，结合当前研究任务给出解读或应用建议。',
                  }),
                }, '发给当前会话分析'))),
            shownText && h('pre', { className: 'bioeyes-pre' }, highlightTerms(shownText, activeQuery)),
            canExpand && h('div', { className: 'bioeyes-row', style: { marginTop: '4px' } },
              h('button', {
                type: 'button',
                className: 'bioeyes-btn-compact',
                onClick: () => setExpandedHits(prev => ({ ...prev, [hitKey]: !prev[hitKey] })),
              }, isExpanded ? '收起全文' : '展开全文')),
            source && h(Line, { label: '来源', raw: true, value: source }),
            hit.publishedAt && h(Line, { label: '发布时间', raw: true, value: hit.publishedAt }),
            locParts.length > 0 && h(Line, { label: '定位', raw: true, value: locParts.join(' · ') }));
        })));
}

// ---------- Zero-Tab Right Sidebar Surface (「实验驾驶舱」) ----------

function stepPillMeta(step) {
  const st = step?.status || 'unknown';
  if (st === 'completed') return { glyph: '✓', cls: 'bioeyes-step-pill bioeyes-step-pill-ok' };
  if (['running', 'submitting', 'queued'].includes(st)) return { glyph: '●', cls: 'bioeyes-step-pill bioeyes-step-pill-info' };
  if (['failed', 'cancelled', 'canceled'].includes(st)) return { glyph: '✕', cls: 'bioeyes-step-pill bioeyes-step-pill-error' };
  if (['blocked', 'paused', 'unknown', 'needs-reconcile', 'partial'].includes(st)) return { glyph: '!', cls: 'bioeyes-step-pill bioeyes-step-pill-warn' };
  return { glyph: '○', cls: 'bioeyes-step-pill' };
}

function collectBatchArtifacts(batch, remoteFilesList) {
  const seen = new Set();
  const out = [];
  const pushFile = (filePath, step) => {
    const clean = typeof filePath === 'string' ? filePath.trim() : '';
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push({ path: clean, step: step || '' });
  };
  if (Array.isArray(remoteFilesList)) {
    for (const item of remoteFilesList) {
      pushFile(item?.path || item?.name, item?.step);
    }
  }
  const steps = Array.isArray(batch?.steps) ? batch.steps : [];
  for (const step of steps) {
    const scope = Array.isArray(step?.plan?.outputScope) ? step.plan.outputScope : [];
    for (const relPath of scope) {
      pushFile(relPath, step?.id || step?.title || '');
    }
  }
  return out;
}

function pickCockpitWorkflow(workflows) {
  if (!Array.isArray(workflows) || workflows.length === 0) return null;
  const pending = workflows.find(wf => wf && !wf.adopted && wf.status !== 'active' && wf.status !== 'revoked');
  if (pending) return pending;
  const active = workflows.find(wf => wf && (wf.adopted || wf.status === 'active'));
  if (active) return active;
  return workflows[0];
}

export function ResearchSidebar({ sessionId, onOpenWorkbench }) {
  useResearchStyle();
  const mountedRef = useMountedRef();
  const shared = useResearchStoreSelector(state => ({
    selectedBatchId: state.selectedBatchId,
    selectedSshSessionId: state.selectedSshSessionId,
    overviewRev: selectTopicRevision(state, ['bridge', 'ssh', 'batches', 'workflows', 'review', 'task', 'session']),
    filesRev: selectTopicRevision(state, ['batches', 'files']),
  }), shallowResearchStateEqual);
  const [overview, setOverview] = useState(null);
  const [overviewError, setOverviewError] = useState('');
  const [manualRefresh, setManualRefresh] = useState(0);

  // Card 1: optional collapsible remote command composer
  const [cmdOpen, setCmdOpen] = useState(false);
  const [terminalCommand, setTerminalCommand] = useState('');

  // Card 3: active batch output files & inline compact preview
  const [filesListState, setFilesListState] = useState({ batchId: '', sessionId: '', files: [], loading: false, error: '' });
  const [previewPath, setPreviewPath] = useState('');
  const [previewState, setPreviewState] = useState({ batchId: '', path: '', preview: null, loading: false, error: '' });

  // Actions, context requests, confirmations & toast
  const [requestState, setRequestState] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const requestController = useRef(null);
  const actionControllerRef = useRef(null);
  const liveSessionRef = useRef({ sessionId: '', projectId: '' });

  const overviewData = overview?.sessionId === sessionId ? overview.data : null;
  const status = overviewData?.status || {};
  const enabled = status.enabled === true;
  const canQueryBatchFiles = Boolean(enabled && status.task && !status.task.needsResume);
  const batches = batchRows(overviewData);

  const selectedBatchId = (shared.selectedBatchId && batches.some(b => (b.batchId || b.id) === shared.selectedBatchId))
    ? shared.selectedBatchId
    : (status.task?.selectedBatchId && batches.some(b => (b.batchId || b.id) === status.task.selectedBatchId))
      ? status.task.selectedBatchId
      : (batches[0]?.batchId || batches[0]?.id || '');
  const selectedBatch = batches.find(b => (b.batchId || b.id) === selectedBatchId) || null;
  const approvals = useResearchApprovals(sessionId, selectedBatchId);

  // Topic-scoped revisions so unrelated SSE events don't trigger redundant refetches.
  const { overviewRev, filesRev } = shared;

  useEffect(() => researchStore.retainLiveSync(), []);

  useEffect(() => {
    actionControllerRef.current?.abort();
    actionControllerRef.current = null;
    setCmdOpen(false);
    setTerminalCommand('');
    setPreviewPath('');
    setPreviewState({ batchId: '', path: '', preview: null, loading: false, error: '' });
    setFilesListState({ batchId: '', sessionId: '', files: [], loading: false, error: '' });
    setRequestState(null);
    setToast(null);
    setConfirmState(null);
    setActionError('');
    setActionBusy(false);
  }, [sessionId]);

  useEffect(() => {
    setPreviewPath('');
    setPreviewState({ batchId: '', path: '', preview: null, loading: false, error: '' });
  }, [selectedBatchId]);

  // Abort in-flight agent/context request AND clear stuck 'sending' state on switch!
  useEffect(() => () => {
    requestController.current?.abort();
    requestController.current = null;
    if (mountedRef.current) setRequestState(prev => (prev?.status === 'sending' ? null : prev));
  }, [sessionId, selectedBatchId]);

  useEffect(() => () => {
    actionControllerRef.current?.abort();
    actionControllerRef.current = null;
  }, []);

  // Session overview fetch
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    getJson('overview', { sessionId }, controller.signal).then(data => {
      if (!active) return;
      setOverview({ sessionId, data });
      setOverviewError('');
    }).catch(error => {
      if (active && !controller.signal.aborted) setOverviewError(errText(error));
    });
    return () => { active = false; controller.abort(); };
  }, [sessionId, overviewRev, manualRefresh]);

  // Card 3: batch output file listing (only when session has an active bound task & batch)
  useEffect(() => {
    if (!canQueryBatchFiles || !selectedBatchId) {
      setFilesListState({ batchId: '', sessionId: '', files: [], loading: false, error: '' });
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    setFilesListState(prev => ({
      batchId: selectedBatchId,
      sessionId,
      files: prev.batchId === selectedBatchId && prev.sessionId === sessionId ? prev.files : [],
      loading: true,
      error: '',
    }));
    getJson('files', { sessionId, batchId: selectedBatchId }, controller.signal).then(data => {
      if (!active) return;
      setFilesListState({
        batchId: selectedBatchId,
        sessionId,
        files: Array.isArray(data?.files) ? data.files : [],
        loading: false,
        error: '',
      });
    }).catch(error => {
      if (active && !controller.signal.aborted) {
        setFilesListState(prev => ({
          batchId: selectedBatchId,
          sessionId,
          files: prev.batchId === selectedBatchId && prev.sessionId === sessionId ? prev.files : [],
          loading: false,
          error: errText(error),
        }));
      }
    });
    return () => { active = false; controller.abort(); };
  }, [sessionId, canQueryBatchFiles, selectedBatchId, filesRev, manualRefresh]);

  // Card 3: on-demand inline preview for the clicked artifact chip
  useEffect(() => {
    if (!canQueryBatchFiles || !selectedBatchId || !previewPath) {
      setPreviewState({ batchId: '', path: '', preview: null, loading: false, error: '' });
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    setPreviewState({ batchId: selectedBatchId, path: previewPath, preview: null, loading: true, error: '' });
    getJson('files', { sessionId, batchId: selectedBatchId, path: previewPath }, controller.signal).then(data => {
      if (!active) return;
      setPreviewState({
        batchId: selectedBatchId,
        path: previewPath,
        preview: data?.preview || null,
        loading: false,
        error: data?.preview ? '' : '该文件暂不支持内联预览。',
      });
    }).catch(error => {
      if (active && !controller.signal.aborted) {
        setPreviewState({
          batchId: selectedBatchId,
          path: previewPath,
          preview: null,
          loading: false,
          error: errText(error),
        });
      }
    });
    return () => { active = false; controller.abort(); };
  }, [sessionId, canQueryBatchFiles, selectedBatchId, previewPath, manualRefresh]);

  const refresh = () => setManualRefresh(n => n + 1);

  const jumpToWorkbench = (targetTab = 'experiments', options = null) => {
    researchStore.openWorkbenchTab(targetTab, options ?? (targetTab === 'experiments' ? { batchId: '', sessionId: '' } : null));
    onOpenWorkbench?.(targetTab);
  };

  const submitAgentRequest = async input => {
    setToast(null);
    if (await approvals.submit(input) && input.action === 'exec') {
      if (!mountedRef.current) return;
      setTerminalCommand(previous => previous.trim() === input.command ? '' : previous);
    }
  };

  const handleSendToChat = async payload => {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const context = { sessionId, batchId: selectedBatchId || '' };
    setRequestState({ ...context, status: 'sending' });
    setToast(null);
    try {
      await postResearchContext(sessionId, payload, controller.signal);
      if (mountedRef.current && !controller.signal.aborted && requestController.current === controller) {
        setRequestState(null);
        setToast({ tone: 'ok', message: `已将「${payload.title || '选中上下文'}」发送到当前会话，主 Agent 将在下一轮处理。` });
      }
    } catch (error) {
      if (mountedRef.current && !controller.signal.aborted && requestController.current === controller) {
        setRequestState(null);
        setToast({ tone: 'error', message: `发送到当前会话失败：${errText(error)}` });
      }
    }
  };

  const runConfirmedLocalAction = async () => {
    if (!confirmState?.payload) return;
    const live = liveSessionRef.current;
    if (
      (confirmState.boundSessionId && confirmState.boundSessionId !== live.sessionId)
      || (confirmState.boundProjectId && (
        !live.sessionId
        || live.projectId !== confirmState.boundProjectId
      ))
    ) {
      setConfirmState(null);
      setToast({ tone: 'error', message: '当前会话或项目已切换，已取消旧目标的待确认操作，请在当前会话重新确认。' });
      return;
    }
    actionControllerRef.current?.abort();
    const controller = new AbortController();
    actionControllerRef.current = controller;
    setActionBusy(true);
    setActionError('');
    setToast(null);
    try {
      await postLocalAction({ ...confirmState.payload, confirm: true }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      setToast({ tone: 'ok', message: confirmState.successMessage || '操作已完成。' });
      setConfirmState(null);
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setToast({ tone: 'error', message: `操作失败：${errText(error)}` });
      setActionError(errText(error));
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setActionBusy(false);
    }
  };

  const visibleRequest = requestState?.sessionId === sessionId
    && (!requestState.batchId || requestState.batchId === selectedBatchId)
    ? requestState
    : null;
  const requestBusy = visibleRequest?.status === 'sending';

  const sshSessions = Array.isArray(overviewData?.ssh?.sessions) ? overviewData.ssh.sessions : [];
  const connectedSshSessions = sshSessions.filter(item => item && (!item.state || item.state === 'connected'));
  const connectedSshCount = Array.isArray(overviewData?.ssh?.sessions)
    ? countConnectedSsh(overviewData.ssh.sessions)
    : (overviewData?.ssh?.connectedCount ?? 0);
  const primaryCluster = connectedSshSessions.find(s => s.sessionId === shared.selectedSshSessionId) || connectedSshSessions[0] || null;
  const bridgeInfo = backendStatusInfo(overviewData?.bridge);
  const effectiveTaskId = selectedBatch?.taskId || status.task?.taskId || '';
  const effectiveProjectId = selectedBatch?.projectId || status.task?.projectId || '';
  liveSessionRef.current = { sessionId, projectId: effectiveProjectId };
  useEffect(() => {
    setConfirmState(null);
    setActionError('');
  }, [sessionId, selectedBatchId, effectiveProjectId]);
  const rawComparisons = Array.isArray(overviewData?.comparisons) ? overviewData.comparisons : [];
  const comparisons = effectiveTaskId
    ? rawComparisons.filter(cmp => (
      cmp
      && (!cmp.sessionId || cmp.sessionId === sessionId)
      && typeof cmp.taskId === 'string'
      && cmp.taskId === effectiveTaskId
    ))
    : [];
  const rawWorkflows = Array.isArray(overviewData?.workflows) ? overviewData.workflows : [];
  const workflows = effectiveProjectId
    ? rawWorkflows.filter(wf => wf && typeof wf.projectId === 'string' && wf.projectId === effectiveProjectId)
    : [];
  const featuredWorkflow = pickCockpitWorkflow(workflows);
  const rawReviews = Array.isArray(overviewData?.reviews) ? overviewData.reviews : [];
  const activeReview = (effectiveTaskId
    && rawReviews.find(item => item && item.sessionId === sessionId && item.taskId === effectiveTaskId))
    || (status.review
      && (!effectiveTaskId
        || (status.review.taskId ? status.review.taskId === effectiveTaskId : status.task?.taskId === effectiveTaskId))
      ? status.review
      : null);

  const steps = Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : [];
  const completedStepsCount = steps.filter(s => s?.status === 'completed').length;
  const activeJobSteps = steps.filter(s => s?.jobId && ['running', 'unknown', 'needs-reconcile'].includes(s.status));
  const canResumeBatch = Boolean(
    selectedBatch?.batchId
    && selectedBatch.status !== 'prepared'
    && steps.some(s => ['needs-reconcile', 'paused', 'prepared', 'queued', 'unknown'].includes(s.status)),
  );

  const liveFiles = filesListState.batchId === selectedBatchId && filesListState.sessionId === sessionId
    ? filesListState.files
    : [];
  const artifacts = collectBatchArtifacts(selectedBatch, liveFiles);
  const activePreview = previewState.batchId === selectedBatchId && previewState.path === previewPath
    ? previewState
    : null;

  const renderClusterLink = () => {
    const label = connectedSshCount > 0
      ? (primaryCluster?.host
        ? (connectedSshCount > 1 ? `${text(primaryCluster.host)} +${connectedSshCount - 1}` : text(primaryCluster.host))
        : `已连接 ${connectedSshCount} 个集群`)
      : (bridgeInfo.phase === 'failed' ? '集群连接服务异常' : '未连接集群');
    const dotClass = connectedSshCount > 0
      ? 'bioeyes-dot bioeyes-dot-ok'
      : bridgeInfo.phase === 'failed'
        ? 'bioeyes-dot bioeyes-dot-error'
        : 'bioeyes-dot';
    return h('button', {
      type: 'button',
      className: 'bioeyes-link-btn',
      title: '前往「集群与文件」管理连接与文件',
      onClick: () => jumpToWorkbench('files', primaryCluster?.sessionId ? { sshSessionId: primaryCluster.sessionId } : null),
    },
    h('span', { className: dotClass, 'aria-hidden': true }),
    h('span', { className: 'bioeyes-truncate' }, label));
  };

  const renderUnavailableSession = () => h('article', {
    className: 'bioeyes-cockpit-card',
    'data-cockpit-card': 'unavailable-guidance',
  },
  h('div', { className: 'bioeyes-cockpit-card-head' },
    h('h3', { className: 'bioeyes-cockpit-card-title' }, '当前会话暂不可用科研工作台'),
    h(Badge, { tone: 'neutral' }, '科研工具未就绪')),
  h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
    '当前官方会话尚未报告科研工具可用状态。可在主工作台浏览科研资料与管理集群文件。'),
  h('div', { className: 'bioeyes-row-between', style: { paddingTop: '4px', borderTop: '1px solid var(--research-border)' } },
    renderClusterLink(),
    onOpenWorkbench && h('button', {
      type: 'button',
      className: 'bioeyes-research-primary bioeyes-btn-compact',
      onClick: () => jumpToWorkbench('experiments'),
    }, '打开科研工作台 →')));

  const projectNotice = researchProjectDirectoryNotice(status);
  const renderProgressCard = () => h('article', {
    className: 'bioeyes-cockpit-card',
    'aria-label': '当前进度',
    'data-cockpit-card': 'progress',
  },
  h('div', { className: 'bioeyes-cockpit-card-head' },
    h('h3', { className: 'bioeyes-cockpit-card-title' }, '1. 当前进度'),
    renderClusterLink()),

  h('div', { className: 'bioeyes-row-between' },
    h('div', { className: 'bioeyes-row' },
      h(Badge, { tone: statusTone(status.task?.executionStatus) },
        EXECUTION_LABELS[status.task?.executionStatus] || (status.task ? '状态未知' : '尚未绑定任务')),
      status.task?.taskId && h('span', { className: 'bioeyes-mono bioeyes-muted bioeyes-truncate' }, text(status.task.taskId))),
    selectedBatch && onOpenWorkbench && h('button', {
      type: 'button',
      className: 'bioeyes-link-btn',
      onClick: () => jumpToWorkbench('experiments', { batchId: selectedBatchId, sessionId }),
    }, '查看 DAG')),

  status.error && h('p', { role: 'alert', style: { margin: 0 } }, text(status.error)),

  projectNotice && h('p', { role: 'status', className: 'bioeyes-notice' }, projectNotice),

  !status.task && !projectNotice && h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
    '在当前会话发送「请使用科研工作台完成……」，并说明研究目标。新建会话时可选择「科研」Agent 预设。'),

  status.task?.needsResume && h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
    h('span', { className: 'bioeyes-muted' }, '检测到已持久化的科研任务，恢复后可继续推进（不自动重提作业，不重置审查轮次）。'),
    h('div', { className: 'bioeyes-row' },
      h('button', {
        type: 'button',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: Boolean(projectNotice) || requestBusy || approvals.isPending({ action: 'resumeTask', taskId: status.task.taskId }),
        onClick: () => submitAgentRequest({ action: 'resumeTask', taskId: status.task.taskId }),
      }, '恢复任务'))),

  batches.length > 1 && h('select', {
    value: selectedBatchId,
    'aria-label': '选择实验批次',
    onChange: event => {
      const id = event.target.value;
      researchStore.setSelectedBatch(id, sessionId);
    },
  }, ...batches.map((batch, index) => h('option', {
    key: batch.batchId || batch.id || index,
    value: batch.batchId || batch.id || '',
  }, safeBatchLabel(batch, index)))),

  selectedBatch && h('div', { className: 'bioeyes-stack' },
    h('div', { className: 'bioeyes-row-between' },
      h('span', { className: 'bioeyes-muted' },
        steps.length > 0 ? `共 ${steps.length} 步 · 已完成 ${completedStepsCount}/${steps.length}` : '当前实验批次'),
      h(Badge, { tone: statusTone(selectedBatch.status) }, normalizedStatus(selectedBatch.status))),

    steps.length > 0 && h('div', { className: 'bioeyes-step-pills', 'aria-label': '批次步骤进度' },
      ...steps.map((step, index) => {
        const meta = stepPillMeta(step);
        const stepName = rawText(step.title || step.label || step.plan?.title || step.id, `步骤 ${index + 1}`);
        const tooltip = `${stepName} · ${normalizedStatus(step.status)}${step.jobId ? ` · 作业 #${step.jobId}` : ''}${step.error ? ` · ${step.error}` : ''}`;
        return h('div', {
          key: step.id || index,
          className: meta.cls,
          title: tooltip,
          'data-step-status': step.status || 'unknown',
        },
        h('span', { className: 'bioeyes-step-glyph', 'aria-hidden': true }, meta.glyph),
        h('span', { className: 'bioeyes-truncate' }, stepName));
      })),

    h('div', { className: 'bioeyes-row' },
      selectedBatch.batchId && h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        disabled: actionBusy,
        onClick: () => setConfirmState({
          title: '确认同步作业状态',
          boundSessionId: sessionId,
          boundProjectId: effectiveProjectId,
          description: '立即查询远程调度器并同步当前实验各步骤的最新作业状态（本地查询，不消耗模型轮次）。',
          details: `目标集群：${selectedBatch.target?.host || '当前集群'} · 计划哈希 ${shortHash(selectedBatch.planHash)}`,
          confirmLabel: '确认同步',
          payload: { action: 'reconcileBatch', batchId: selectedBatch.batchId, sessionId },
          successMessage: '已同步最新作业状态。',
        }),
      }, '同步作业状态'),
      selectedBatch.status === 'prepared' && selectedBatch.batchId && h('button', {
        type: 'button',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: requestBusy || approvals.isPending({ action: 'executeBatch', batchId: selectedBatch.batchId }),
        onClick: () => submitAgentRequest({ action: 'executeBatch', batchId: selectedBatch.batchId }),
      }, '请求执行'),
      canResumeBatch && h('button', {
        type: 'button',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: requestBusy || approvals.isPending({ action: 'resumeBatch', batchId: selectedBatch.batchId }),
        onClick: () => submitAgentRequest({ action: 'resumeBatch', batchId: selectedBatch.batchId }),
      }, '继续'),
      ...activeJobSteps.map(step => h('button', {
        key: `cancel-${step.jobId}`,
        type: 'button',
        className: 'bioeyes-btn-danger bioeyes-btn-compact',
        disabled: requestBusy || approvals.isPending({ action: 'cancelJob', batchId: selectedBatch.batchId, jobId: step.jobId }),
        onClick: () => submitAgentRequest({ action: 'cancelJob', batchId: selectedBatch.batchId, jobId: step.jobId }),
      }, `取消作业 ${step.jobId}`)),
      selectedBatch.batchId && h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        'aria-expanded': cmdOpen,
        onClick: () => setCmdOpen(prev => !prev),
      }, cmdOpen ? '收起命令' : '发送远端命令')),

    cmdOpen && selectedBatch.batchId && h('form', {
      className: 'bioeyes-card-subtle bioeyes-stack',
      onSubmit: event => {
        event.preventDefault();
        const cmd = terminalCommand.trim();
        if (cmd) void submitAgentRequest({ action: 'exec', batchId: selectedBatch.batchId, command: cmd });
      },
    },
    h('span', { className: 'bioeyes-muted' }, '向主 Agent 发送远端命令（将经左侧 DSH 原生工具审批后执行）'),
    h('textarea', {
      style: { minHeight: '54px', resize: 'vertical' },
      value: terminalCommand,
      onChange: event => setTerminalCommand(event.target.value),
      placeholder: '输入要在集群执行的只读排查或实验命令…',
      'aria-label': '向主 Agent 发送远端命令',
    }),
    h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end' } },
      h('button', {
        type: 'submit',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: !terminalCommand.trim() || requestBusy
          || approvals.isPending({ action: 'exec', batchId: selectedBatch.batchId, command: terminalCommand.trim() }),
      }, '提交审批执行')))));

  const renderReviewCard = () => {
    const revTone = activeReview?.verdict === 'ready'
      ? 'ok'
      : activeReview?.verdict === 'needs_revision' || activeReview?.status === 'interrupted'
        ? 'warn'
        : activeReview?.status === 'failed'
          ? 'error'
          : activeReview?.status === 'running'
            ? 'info'
            : 'neutral';
    const wfIsActive = Boolean(featuredWorkflow && (featuredWorkflow.adopted || featuredWorkflow.status === 'active'));
    return h('article', {
      className: 'bioeyes-cockpit-card',
      'aria-label': '审查与对比',
      'data-cockpit-card': 'review',
    },
    h('div', { className: 'bioeyes-cockpit-card-head' },
      h('h3', { className: 'bioeyes-cockpit-card-title' }, '2. 审查与对比'),
      h(Badge, { tone: revTone }, reviewStatus(activeReview))),

    h(ReviewCard, {
      review: activeReview,
      compact: true,
      embedded: true,
      canSendToChat: Boolean(sessionId),
      requestBusy,
      onSendToChat: handleSendToChat,
    }),

    comparisons.length > 0 && h('div', {
      className: 'bioeyes-stack',
      style: { paddingTop: '6px', borderTop: '1px solid var(--research-border)' },
    },
    h('div', { className: 'bioeyes-row-between' },
      h('span', { className: 'bioeyes-muted' }, '基线与候选对比'),
      onOpenWorkbench && h('button', {
        type: 'button',
        className: 'bioeyes-link-btn',
        onClick: () => jumpToWorkbench('experiments', selectedBatchId ? { batchId: selectedBatchId, sessionId } : null),
      }, '完整对比')),
    h(ComparisonTable, { comparisons, compact: true })),

    featuredWorkflow && h('div', {
      className: 'bioeyes-card-subtle bioeyes-row-between',
      style: { marginTop: '2px' },
    },
    h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
      h('div', { className: 'bioeyes-row' },
        h('strong', { className: 'bioeyes-truncate' }, text(featuredWorkflow.name, '候选工作流')),
        h(Badge, { tone: wfIsActive ? 'ok' : statusTone(featuredWorkflow.status) },
          WORKFLOW_LABELS[featuredWorkflow.status] || (wfIsActive ? '已采用' : '待采用方案'))),
      h('span', { className: 'bioeyes-muted bioeyes-mono' }, `版本 ${shortHash(featuredWorkflow.hash)}`)),
    wfIsActive
      ? h('button', {
        type: 'button',
        className: 'bioeyes-btn-danger bioeyes-btn-compact',
        disabled: actionBusy,
        onClick: () => {
          if (!effectiveProjectId || featuredWorkflow.projectId !== effectiveProjectId) return;
          setConfirmState({
            title: '确认撤回已采用工作流',
            boundSessionId: sessionId,
            boundProjectId: effectiveProjectId,
            description: '撤回后该版本将不再作为项目活跃工作流，历史实验运行快照保持完整只读。',
            details: [
              `项目标识：${rawText(featuredWorkflow.projectId)}`,
              `工作流：${text(featuredWorkflow.name, '项目工作流')}`,
              `版本哈希：${rawText(featuredWorkflow.hash)}`,
            ].join('\n'),
            confirmLabel: '确认撤回',
            danger: true,
            payload: {
              action: 'revokeWorkflow',
              workflowHash: featuredWorkflow.hash,
              projectId: featuredWorkflow.projectId,
              ...(selectedBatchId ? { batchId: selectedBatchId } : {}),
              sessionId,
            },
            successMessage: '已撤回该工作流版本。',
          });
        },
      }, '撤回')
      : h('button', {
        type: 'button',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: actionBusy,
        onClick: () => {
          if (!effectiveProjectId || featuredWorkflow.projectId !== effectiveProjectId) return;
          setConfirmState({
            title: '确认采用此工作流方案',
            boundSessionId: sessionId,
            boundProjectId: effectiveProjectId,
            description: '将该候选工作流设为当前项目活跃版本（已有实验运行记录保留不动）。',
            details: [
              `项目标识：${rawText(featuredWorkflow.projectId)}`,
              `工作流：${text(featuredWorkflow.name, '待采用方案')}`,
              `版本哈希：${rawText(featuredWorkflow.hash)}`,
            ].join('\n'),
            confirmLabel: '确认采用',
            payload: {
              action: 'adoptWorkflow',
              workflowHash: featuredWorkflow.hash,
              projectId: featuredWorkflow.projectId,
              ...(selectedBatchId ? { batchId: selectedBatchId } : {}),
              sessionId,
            },
            successMessage: '已采用为当前项目活跃工作流。',
          });
        },
      }, '采用工作流')));
  };

  const renderArtifactsCard = () => h('article', {
    className: 'bioeyes-cockpit-card',
    'aria-label': '关键产物',
    'data-cockpit-card': 'artifacts',
  },
  h('div', { className: 'bioeyes-cockpit-card-head' },
    h('h3', { className: 'bioeyes-cockpit-card-title' }, '3. 关键产物'),
    onOpenWorkbench && h('button', {
      type: 'button',
      className: 'bioeyes-link-btn',
      onClick: () => {
        researchStore.openBatchOutputs({ batchId: selectedBatchId, sessionId });
        onOpenWorkbench('files');
      },
    }, '全部文件')),

  !selectedBatchId
    ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '实验批次产生图表、指标或日志后，将在此提供一键预览。')
    : h('div', { className: 'bioeyes-stack' },
      filesListState.error && h('p', { role: 'alert', style: { margin: 0 } }, filesListState.error),
      filesListState.loading && artifacts.length === 0 && h('p', { role: 'status', className: 'bioeyes-muted', style: { margin: 0 } }, '正在读取关键产物列表…'),
      artifacts.length === 0 && !filesListState.loading
        ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '当前实验批次暂无可预览的输出文件。')
        : h('div', { className: 'bioeyes-stack', style: { gap: '5px' } },
          ...artifacts.map((file, idx) => {
            const isSelected = previewPath === file.path;
            return h('button', {
              key: file.path || idx,
              type: 'button',
              className: isSelected ? 'bioeyes-artifact-chip bioeyes-artifact-chip-active' : 'bioeyes-artifact-chip',
              'aria-pressed': isSelected,
              onClick: () => setPreviewPath(prev => (prev === file.path ? '' : file.path)),
            },
            h('span', { className: 'bioeyes-mono bioeyes-truncate', title: file.path }, rawText(file.path)),
            h('span', { className: 'bioeyes-muted', style: { flex: 'none' } }, isSelected ? '收起' : '预览'));
          })),

      previewPath && h('div', { className: 'bioeyes-stack', style: { marginTop: '4px' } },
        activePreview?.loading && h('p', { role: 'status', className: 'bioeyes-muted', style: { margin: 0 } }, '正在安全预览文件…'),
        activePreview?.error && h('p', { role: 'alert', style: { margin: 0 } }, activePreview.error),
        activePreview?.preview && h(RichFilePreview, {
          preview: activePreview.preview,
          fallbackTitle: previewPath,
          canSendToChat: Boolean(sessionId),
          requestBusy,
          onSendToChat: handleSendToChat,
          onOpenInWorkbench: onOpenWorkbench
            ? () => jumpToWorkbench('files', {
              batchId: selectedBatchId,
              sessionId,
              filesMode: 'batch',
              preview: { source: 'batch', path: previewPath, batchId: selectedBatchId },
            })
            : undefined,
        }))));

  return h('section', { className: 'bioeyes-research bioeyes-cockpit', 'aria-label': '实验驾驶舱' },
    h('header', { className: 'bioeyes-cockpit-header' },
      h('div', { className: 'bioeyes-sidebar-title' },
        h('span', {}, '实验驾驶舱'),
        overviewData && h(Badge, { tone: status.task?.needsResume ? 'warn' : enabled ? 'ok' : 'neutral' },
          enabled ? (status.task?.needsResume ? '科研任务待恢复' : status.task ? '科研任务已绑定' : '科研工具可用') : '科研工具未就绪')),
      h('div', { className: 'bioeyes-sidebar-actions' },
        onOpenWorkbench && h('button', {
          type: 'button',
          className: 'bioeyes-link-btn',
          onClick: () => jumpToWorkbench('experiments'),
        }, '打开主工作台 →'),
        h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: refresh }, '刷新'))),

    h('div', { className: 'bioeyes-cockpit-body' },
      toast && h(ToastBanner, { toast, onDismiss: () => setToast(null) }),
      overviewError && h('p', { role: 'alert', style: { margin: 0 } }, overviewError),
      !overviewData && !overviewError && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在同步当前会话状态…'),
      overviewData && !enabled && renderUnavailableSession(),
      overviewData && enabled && h(React.Fragment, {},
        renderProgressCard(),
        renderReviewCard(),
        renderArtifactsCard()),
      visibleRequest?.status === 'sending' && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在发送参考资料…'),
      h(ResearchApprovalFeedback, { approvals: approvals.visible, onAcknowledge: approvals.acknowledge })),

    h(ConfirmModal, {
      open: Boolean(confirmState),
      title: confirmState?.title,
      description: confirmState?.description,
      details: confirmState?.details,
      error: actionError,
      confirmLabel: confirmState?.confirmLabel,
      danger: confirmState?.danger,
      busy: actionBusy,
      onConfirm: runConfirmedLocalAction,
      onCancel: () => { setConfirmState(null); setActionError(''); },
    }));
}

export const ResearchPanel = ResearchSidebar;

export function applyResearchClient(ctx) {
  ctx.effect(() => retainResearchStyle(), 'hpclaw: research styles');

  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: '@bioeyes/dsh-hpclaw-research',
    kind: RESEARCH_TAB_ID,
    title: () => '科研',
    guide: [{
      id: 'open',
      order: 70,
      title: () => '科研',
      description: () => '打开零页签实验驾驶舱：实时进度、R0–R3 审查对比与关键产物预览',
    }],
  }), 'hpclaw: research sidebar tab');

  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: '@bioeyes/dsh-hpclaw-research',
    inject: sessionId => {
      if (typeof sessionId !== 'string' || sessionId.length === 0) {
        throw new Error('科研页签需要明确的官方会话 ID');
      }
      const props = { sessionId };
      if (typeof ctx.layout?.selectPanel === 'function') {
        props.onOpenWorkbench = targetTab => {
          if (typeof targetTab === 'string' && targetTab) {
            researchStore.openWorkbenchTab(targetTab);
          }
          ctx.layout.selectPanel('hpclaw');
        };
      }
      return props;
    },
  }, ResearchSidebar)), 'hpclaw: research sidebar content');
}
