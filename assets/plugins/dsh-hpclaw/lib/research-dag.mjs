import React, { useEffect, useRef, useState } from 'react';
import {
  Badge,
  Line,
  clipUtf8,
  formatDateTime,
  normalizedStatus,
  rawText,
  shortHash,
  statusTone,
  text,
} from './research-client.mjs';

const h = React.createElement;

const NODE_W = 204;
const NODE_H = 76;
const COL_GAP = 56;
const ROW_GAP = 18;
const PAD_X = 16;
const PAD_Y = 16;

const TONE_STYLES = {
  ok: {
    stroke: 'var(--research-ok, #1f883d)',
    fill: 'color-mix(in srgb, var(--research-ok, #1f883d) 12%, var(--research-surface, #ffffff))',
    text: 'var(--research-ok, #1f883d)',
    edge: 'var(--research-ok, #1f883d)',
  },
  info: {
    stroke: 'var(--research-info, #0969da)',
    fill: 'color-mix(in srgb, var(--research-info, #0969da) 12%, var(--research-surface, #ffffff))',
    text: 'var(--research-info, #0969da)',
    edge: 'var(--research-info, #0969da)',
  },
  warn: {
    stroke: 'var(--research-warn, #b26b00)',
    fill: 'color-mix(in srgb, var(--research-warn, #b26b00) 13%, var(--research-surface, #ffffff))',
    text: 'var(--research-warn, #b26b00)',
    edge: 'var(--research-warn, #b26b00)',
  },
  error: {
    stroke: 'var(--research-error, #cf222e)',
    fill: 'color-mix(in srgb, var(--research-error, #cf222e) 12%, var(--research-surface, #ffffff))',
    text: 'var(--research-error, #cf222e)',
    edge: 'var(--research-error, #cf222e)',
  },
  neutral: {
    stroke: 'var(--research-border-strong, #8c959f)',
    fill: 'var(--research-surface, #ffffff)',
    text: 'var(--research-muted, #57606a)',
    edge: 'var(--research-border-strong, #8c959f)',
  },
};

function stepDependencies(step) {
  const raw = step?.dependencies || step?.plan?.dependencies || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map(dep => (typeof dep === 'string' ? dep : dep?.id || ''))
    .filter(Boolean);
}

function stepValidation(step) {
  return step?.result?.validation || step?.validation || null;
}

function qcSummary(step) {
  const val = stepValidation(step);
  if (val && typeof val === 'object') {
    if (val.passed === true) return { label: 'QC 通过', tone: 'ok' };
    if (val.passed === false) return { label: 'QC 失败', tone: 'error' };
  }
  if (step?.plan?.validation) {
    return { label: 'QC 待验', tone: 'neutral' };
  }
  return null;
}

function truncateLabel(value, maxLen = 22) {
  const s = String(value || '');
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

/**
 * Deterministic Kahn-layered DAG layout for batch steps.
 * Safely breaks any unexpected cycles so rendering is always finite and pure.
 */
export function computeDagLayout(steps = []) {
  if (!Array.isArray(steps) || steps.length === 0) {
    return { nodes: [], edges: [], width: 0, height: 0, layerCount: 0 };
  }

  const normalized = steps.map((step, index) => ({
    id: String(step?.id || `step-${index + 1}`),
    index,
    step,
  }));
  const idSet = new Set(normalized.map(item => item.id));
  const orderMap = new Map(normalized.map((item, idx) => [item.id, idx]));

  const depsMap = new Map();
  const dependentsMap = new Map();
  const inDegree = new Map();

  for (const item of normalized) {
    const validDeps = [...new Set(stepDependencies(item.step).filter(dep => dep !== item.id && idSet.has(dep)))];
    depsMap.set(item.id, validDeps);
    inDegree.set(item.id, validDeps.length);
    if (!dependentsMap.has(item.id)) dependentsMap.set(item.id, []);
  }
  for (const [id, deps] of depsMap.entries()) {
    for (const dep of deps) {
      dependentsMap.get(dep).push(id);
    }
  }

  // Kahn topological queue + longest-path layering
  const layerMap = new Map();
  const queue = normalized
    .filter(item => inDegree.get(item.id) === 0)
    .map(item => item.id);
  for (const id of queue) layerMap.set(id, 0);

  let head = 0;
  const visited = new Set();
  while (head < queue.length) {
    const current = queue[head++];
    visited.add(current);
    const curLayer = layerMap.get(current) || 0;
    for (const nextId of dependentsMap.get(current) || []) {
      layerMap.set(nextId, Math.max(layerMap.get(nextId) || 0, curLayer + 1));
      const rem = inDegree.get(nextId) - 1;
      inDegree.set(nextId, rem);
      if (rem === 0) queue.push(nextId);
    }
  }

  // Cycle safety: place any unvisited nodes after the deepest resolved layer
  let maxLayer = 0;
  for (const val of layerMap.values()) {
    if (val > maxLayer) maxLayer = val;
  }
  for (const item of normalized) {
    if (!visited.has(item.id)) {
      layerMap.set(item.id, maxLayer + 1);
    }
  }

  const columns = new Map();
  for (const item of normalized) {
    const col = layerMap.get(item.id) || 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col).push(item);
  }

  const sortedCols = [...columns.keys()].sort((a, b) => a - b);
  let maxRows = 1;
  for (const col of sortedCols) {
    const list = columns.get(col);
    list.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
    if (list.length > maxRows) maxRows = list.length;
  }

  const totalContentHeight = maxRows * NODE_H + Math.max(0, maxRows - 1) * ROW_GAP;
  const width = PAD_X * 2 + sortedCols.length * NODE_W + Math.max(0, sortedCols.length - 1) * COL_GAP;
  const height = PAD_Y * 2 + totalContentHeight;

  const nodeById = new Map();
  const nodes = [];

  sortedCols.forEach((col, colIndex) => {
    const list = columns.get(col);
    const colHeight = list.length * NODE_H + Math.max(0, list.length - 1) * ROW_GAP;
    const offsetY = PAD_Y + Math.round((totalContentHeight - colHeight) / 2);
    const x = PAD_X + colIndex * (NODE_W + COL_GAP);

    list.forEach((item, rowIndex) => {
      const y = offsetY + rowIndex * (NODE_H + ROW_GAP);
      const tone = statusTone(item.step?.status);
      const node = {
        id: item.id,
        step: item.step,
        layer: col,
        row: rowIndex,
        x,
        y,
        width: NODE_W,
        height: NODE_H,
        tone,
        qc: qcSummary(item.step),
      };
      nodes.push(node);
      nodeById.set(item.id, node);
    });
  });

  const edges = [];
  for (const node of nodes) {
    for (const depId of depsMap.get(node.id) || []) {
      const source = nodeById.get(depId);
      if (!source) continue;
      const x1 = source.x + source.width;
      const y1 = source.y + source.height / 2;
      const x2 = node.x;
      const y2 = node.y + node.height / 2;
      const dx = Math.max(24, (x2 - x1) * 0.5);
      const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2 - 2} ${y2}`;
      const edgeTone = ['failed', 'blocked', 'cancelled'].includes(source.step?.status)
        ? 'error'
        : source.step?.status === 'completed'
          ? 'ok'
          : 'neutral';
      edges.push({
        id: `${depId}->${node.id}`,
        from: depId,
        to: node.id,
        path,
        tone: edgeTone,
      });
    }
  }

  return { nodes, edges, width, height, layerCount: sortedCols.length };
}

function defaultSelectedStepId(steps) {
  if (!Array.isArray(steps) || steps.length === 0) return '';
  const urgent = steps.find(s => ['failed', 'blocked', 'unknown', 'needs-reconcile', 'running'].includes(s?.status));
  return urgent?.id || steps[0]?.id || '';
}

function buildStepContextContent(batch, step, matchedEntries, jobLogText) {
  const lines = [
    `步骤 ID：${step.id}`,
    `状态：${normalizedStatus(step.status)} (${step.status || 'unknown'})`,
  ];
  if (batch?.target?.host) lines.push(`目标主机：${batch.target.host}${batch.target.workdir ? ` (${batch.target.workdir})` : ''}`);
  if (step.jobId) lines.push(`作业 ID：${step.jobId}`);
  const schedState = step.result?.schedulerState || step.schedulerState;
  if (schedState) lines.push(`调度器状态：${schedState}`);
  if (step.plan?.resourceGroup) lines.push(`资源组：${step.plan.resourceGroup}`);
  if (step.error) lines.push(`错误信息：${step.error}`);
  if (step.reason) lines.push(`原因：${step.reason}`);
  if (step.note) lines.push(`备注：${step.note}`);
  const val = stepValidation(step);
  if (val) lines.push(`QC 验证：${JSON.stringify(val)}`);
  if (step.plan?.script) lines.push(`\n--- 冻结脚本 ---\n${step.plan.script}`);
  const stdout = step.result?.stdout || step.result?.output;
  const stderr = step.result?.stderr;
  if (stderr) lines.push(`\n--- 错误输出 ---\n${stderr}`);
  if (stdout) lines.push(`\n--- 标准输出 ---\n${stdout}`);
  if (matchedEntries.length) {
    lines.push('\n--- 终端回执记录 ---');
    for (const entry of matchedEntries.slice(0, 3)) {
      if (entry.command) lines.push(`命令：${entry.command}`);
      const eErr = entry.stderr || entry.result?.stderr || entry.result?.error || entry.error;
      const eOut = entry.stdout || entry.result?.stdout || entry.result?.output;
      if (eErr) lines.push(`stderr: ${eErr}`);
      if (eOut) lines.push(`stdout: ${eOut}`);
    }
  }
  if (jobLogText) lines.push(`\n--- 实时作业日志 ---\n${jobLogText}`);
  return clipUtf8(lines.join('\n'), 10000);
}

export function BatchDagView({
  batch,
  steps = [],
  terminalEntries = [],
  terminalBatchId = '',
  terminalSessionId = '',
  canCancel = false,
  requestBusy = false,
  onCancelJob,
  onOpenOutputFile,
  onFetchJobLog,
  onSendToChat,
  canSendToChat = false,
  sshSessionId = '',
}) {
  const [selectedId, setSelectedId] = useState(() => defaultSelectedStepId(steps));
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [jobLogState, setJobLogState] = useState({
    batchId: '',
    sshSessionId: '',
    stepId: '',
    jobId: '',
    mode: 'tail',
    loading: false,
    error: '',
    data: null,
  });

  const batchKey = batch?.batchId || batch?.id || '';
  const batchSessionId = batch?.sessionId || '';
  const effectiveLogSshId = batch?.target?.sessionId || sshSessionId || '';
  const logRequestSeqRef = useRef(0);
  const mountedRef = useRef(true);
  const latestOwnerRef = useRef({ batchId: batchKey, sessionId: batchSessionId, sshSessionId: effectiveLogSshId });
  latestOwnerRef.current = { batchId: batchKey, sessionId: batchSessionId, sshSessionId: effectiveLogSshId };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      logRequestSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    logRequestSeqRef.current += 1;
    setSelectedId(defaultSelectedStepId(steps));
    setJobLogState({
      batchId: '',
      sshSessionId: '',
      stepId: '',
      jobId: '',
      mode: 'tail',
      loading: false,
      error: '',
      data: null,
    });
  }, [batchKey, effectiveLogSshId]);

  const effectiveSelectedId = steps.some(s => s?.id === selectedId)
    ? selectedId
    : defaultSelectedStepId(steps);
  const selectedStep = steps.find(s => s?.id === effectiveSelectedId) || null;

  if (!Array.isArray(steps) || steps.length === 0) {
    return h('p', { className: 'bioeyes-muted' }, '该批次没有步骤记录。');
  }

  const layout = computeDagLayout(steps);
  const activeJobLog = (
    selectedStep
    && jobLogState.batchId === batchKey
    && jobLogState.sshSessionId === effectiveLogSshId
    && jobLogState.stepId === selectedStep.id
    && jobLogState.jobId === String(selectedStep.jobId || '')
  )
    ? jobLogState
    : null;

  async function loadJobLog(step, mode = 'tail') {
    const reqJobId = String(step?.jobId || '');
    const reqSshId = effectiveLogSshId;
    const reqBatchId = batchKey;
    if (!onFetchJobLog || !reqJobId || !reqSshId) return;
    if (latestOwnerRef.current.batchId !== reqBatchId || latestOwnerRef.current.sshSessionId !== reqSshId) return;
    const reqSeq = ++logRequestSeqRef.current;
    setJobLogState({
      batchId: reqBatchId,
      sshSessionId: reqSshId,
      stepId: step.id,
      jobId: reqJobId,
      mode,
      loading: true,
      error: '',
      data: null,
    });
    try {
      const data = await onFetchJobLog({ jobId: reqJobId, mode, sshSessionId: reqSshId, batchId: reqBatchId });
      if (
        logRequestSeqRef.current !== reqSeq
        || !mountedRef.current
        || latestOwnerRef.current.batchId !== reqBatchId
        || latestOwnerRef.current.sshSessionId !== reqSshId
      ) {
        return;
      }
      if (
        (data?.sshSessionId && data.sshSessionId !== reqSshId)
        || (data?.jobId && String(data.jobId) !== reqJobId)
      ) {
        return;
      }
      setJobLogState({
        batchId: reqBatchId,
        sshSessionId: reqSshId,
        stepId: step.id,
        jobId: reqJobId,
        mode,
        loading: false,
        error: '',
        data,
      });
    } catch (error) {
      if (
        logRequestSeqRef.current !== reqSeq
        || !mountedRef.current
        || latestOwnerRef.current.batchId !== reqBatchId
        || latestOwnerRef.current.sshSessionId !== reqSshId
      ) {
        return;
      }
      setJobLogState({
        batchId: reqBatchId,
        sshSessionId: reqSshId,
        stepId: step.id,
        jobId: reqJobId,
        mode,
        loading: false,
        error: error?.message || '读取集群作业日志失败',
        data: null,
      });
    }
  }

  const terminalOwnerMatches = (
    (!terminalBatchId || !batchKey || terminalBatchId === batchKey)
    && (!terminalSessionId || !batchSessionId || terminalSessionId === batchSessionId)
  );
  const matchedTerminalEntries = selectedStep && terminalOwnerMatches
    ? (Array.isArray(terminalEntries)
      ? terminalEntries.filter(entry => (
        entry
        && (!entry.batchId || !batchKey || entry.batchId === batchKey)
        && (!entry.sessionId || !batchSessionId || entry.sessionId === batchSessionId)
        && (entry.step === selectedStep.id || entry.stepId === selectedStep.id || entry.title === selectedStep.id)
      ))
      : [])
    : [];

  const renderInspector = () => {
    if (!selectedStep || !inspectorOpen) return null;
    const plan = selectedStep.plan || {};
    const deps = stepDependencies(selectedStep);
    const params = plan.parameters && typeof plan.parameters === 'object' ? Object.entries(plan.parameters) : [];
    const inputFiles = Array.isArray(plan.input?.files) ? plan.input.files : [];
    const outputScope = Array.isArray(plan.outputScope) ? plan.outputScope : [];
    const validation = stepValidation(selectedStep);
    const schedulerState = selectedStep.result?.schedulerState || selectedStep.schedulerState || '';
    const activeJob = Boolean(selectedStep.jobId && ['running', 'unknown', 'needs-reconcile', 'queued', 'submitting'].includes(selectedStep.status));
    const hasLogTarget = Boolean(selectedStep.jobId && onFetchJobLog && (sshSessionId || batch?.target?.sessionId));
    const stepStdout = selectedStep.result?.stdout || selectedStep.result?.output || '';
    const stepStderr = selectedStep.result?.stderr || '';
    const jobLogText = activeJobLog?.data?.output || activeJobLog?.data?.log || activeJobLog?.data?.text || '';
    const isUrgent = ['failed', 'blocked', 'unknown', 'needs-reconcile'].includes(selectedStep.status);

    return h('div', {
      className: 'bioeyes-dag-inspector bioeyes-card-subtle',
      'aria-label': `步骤诊断详情：${selectedStep.id}`,
      'data-dag-inspector-step': selectedStep.id,
    },
    h('div', { className: 'bioeyes-row-between' },
      h('div', { className: 'bioeyes-row' },
        h('strong', { className: 'bioeyes-mono' }, rawText(selectedStep.title || selectedStep.label || selectedStep.id)),
        h(Badge, { tone: statusTone(selectedStep.status) }, normalizedStatus(selectedStep.status)),
        plan.resourceGroup && h(Badge, { tone: 'neutral' }, `资源组：${rawText(plan.resourceGroup)}`),
        Number.isInteger(plan.concurrency) && h(Badge, { tone: 'neutral' }, `并发 ${plan.concurrency}`),
        schedulerState && h(Badge, { tone: 'info' }, `调度态：${rawText(schedulerState)}`)),
      h('div', { className: 'bioeyes-row' },
        outputScope.length > 0 && onOpenOutputFile && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => onOpenOutputFile(outputScope[0]),
        }, '查看输出文件'),
        hasLogTarget && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          disabled: activeJobLog?.loading,
          onClick: () => loadJobLog(selectedStep, activeJobLog?.mode || 'tail'),
        }, activeJobLog?.loading ? '读取日志中…' : '查看调度日志'),
        canSendToChat && onSendToChat && h('button', {
          type: 'button',
          className: isUrgent ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
          disabled: requestBusy,
          onClick: () => {
            if (latestOwnerRef.current.batchId !== batchKey) return;
            return onSendToChat({
              kind: 'batch-step',
              title: `步骤诊断：${selectedStep.id}（${normalizedStatus(selectedStep.status)}）`,
              summary: selectedStep.error || selectedStep.reason || `批次步骤 ${selectedStep.id} 状态为 ${normalizedStatus(selectedStep.status)}`,
              content: buildStepContextContent(batch, selectedStep, matchedTerminalEntries, jobLogText),
              prompt: isUrgent
                ? `请结合以下批次步骤 ${selectedStep.id} 的失败/异常信息、冻结脚本与输出，定位根因并给出修复建议。`
                : `请分析批次步骤 ${selectedStep.id} 的脚本、参数、输入哈希与验证结果。`,
            });
          },
        }, isUrgent ? '发给当前会话排查' : '发给当前会话分析'),
        canCancel && activeJob && onCancelJob && h('button', {
          type: 'button',
          className: 'bioeyes-btn-danger bioeyes-btn-compact',
          disabled: requestBusy,
          onClick: () => onCancelJob(selectedStep.jobId),
        }, `取消作业 ${selectedStep.jobId}`),
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => setInspectorOpen(false),
        }, '收起详情'))),

    h('div', { className: 'bioeyes-grid-2', style: { marginTop: '8px' } },
      h('div', { className: 'bioeyes-stack' },
        deps.length > 0 && h(Line, { label: '前置依赖', value: deps.join('、') }),
        selectedStep.jobId && h(Line, { label: '作业编号', value: rawText(selectedStep.jobId) }),
        selectedStep.updatedAt && h(Line, { label: '更新时间', value: formatDateTime(selectedStep.updatedAt) }),
        plan.scriptHash && h('div', { className: 'bioeyes-muted bioeyes-mono', title: plan.scriptHash }, `脚本哈希：${shortHash(plan.scriptHash, 16)}`),
        selectedStep.error && h('p', { role: 'alert', style: { margin: '4px 0' } }, rawText(selectedStep.error)),
        selectedStep.reason && h('p', { className: 'bioeyes-muted' }, `阻塞/暂停原因：${rawText(selectedStep.reason)}`),
        selectedStep.note && h('p', { className: 'bioeyes-muted' }, `说明：${rawText(selectedStep.note)}`)),

      h('div', { className: 'bioeyes-stack' },
        h('strong', {}, 'QC 与结果验证'),
        validation
          ? h('div', { className: 'bioeyes-card-subtle' },
            h('div', { className: 'bioeyes-row' },
              h(Badge, { tone: validation.passed === true ? 'ok' : validation.passed === false ? 'error' : 'neutral' },
                validation.passed === true ? '验证通过' : validation.passed === false ? '验证未通过' : '状态未知'),
              validation.path && h('span', { className: 'bioeyes-mono bioeyes-muted' }, rawText(validation.path))),
            validation.field && h(Line, { label: '校验字段', value: rawText(validation.field) }),
            validation.observed !== undefined && h(Line, { label: '实测值', value: rawText(typeof validation.observed === 'object' ? JSON.stringify(validation.observed) : String(validation.observed)) }),
            validation.sourceHash && h('div', { className: 'bioeyes-muted bioeyes-mono', title: validation.sourceHash }, `验证文件哈希：${shortHash(validation.sourceHash, 16)}`),
            validation.reason && h('p', { role: validation.passed === false ? 'alert' : undefined, style: { margin: '4px 0 0' } }, rawText(validation.reason)))
          : plan.validation
            ? h('p', { className: 'bioeyes-muted' }, `已配置规则：${rawText(plan.validation.path)} -> 字段 ${rawText(plan.validation.passedField)}（等待步骤完成后校验）`)
            : h('p', { className: 'bioeyes-muted' }, '此步骤未声明自动 QC 校验规则。'))),

    outputScope.length > 0 && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('strong', {}, `受审批输出范围（${outputScope.length}）`),
      h('div', { className: 'bioeyes-row' },
        ...outputScope.map((relPath, idx) => h('button', {
          key: relPath || idx,
          type: 'button',
          className: 'bioeyes-btn-compact bioeyes-mono',
          onClick: () => onOpenOutputFile?.(relPath),
          title: '点击预览输出文件',
        }, `预览 ${rawText(relPath)}`)))),

    params.length > 0 && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('strong', {}, `冻结环境变量（${params.length}）`),
      h('div', { className: 'bioeyes-table-wrap' },
        h('table', { className: 'bioeyes-table' },
          h('thead', {}, h('tr', {}, h('th', {}, '变量名'), h('th', {}, '参数值'))),
          h('tbody', {}, ...params.map(([k, v]) => h('tr', { key: k },
            h('td', { className: 'bioeyes-mono' }, k),
            h('td', { className: 'bioeyes-mono' }, rawText(String(v))))))))),

    inputFiles.length > 0 && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('strong', {}, `冻结输入文件校验（${inputFiles.length}）`),
      h('div', { className: 'bioeyes-table-wrap' },
        h('table', { className: 'bioeyes-table' },
          h('thead', {}, h('tr', {}, h('th', {}, '相对路径'), h('th', {}, 'SHA-256'))),
          h('tbody', {}, ...inputFiles.map((file, idx) => h('tr', { key: file.path || idx },
            h('td', { className: 'bioeyes-mono' }, rawText(file.path)),
            h('td', { className: 'bioeyes-mono', title: file.sha256 }, rawText(file.sha256)))))))),

    plan.script && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('strong', {}, '冻结执行脚本'),
      h('pre', { className: 'bioeyes-pre' }, rawText(plan.script))),

    (stepStdout || stepStderr) && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      stepStdout && h(React.Fragment, {},
        h('strong', {}, '步骤标准输出'),
        h('pre', { className: 'bioeyes-pre' }, rawText(stepStdout))),
      stepStderr && h(React.Fragment, {},
        h('strong', {}, '步骤错误输出'),
        h('pre', { className: 'bioeyes-pre' }, rawText(stepStderr)))),

    matchedTerminalEntries.length > 0 && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('strong', {}, `匹配终端与作业日志（${matchedTerminalEntries.length}）`),
      ...matchedTerminalEntries.map((entry, idx) => h('div', { key: idx, className: 'bioeyes-card-subtle' },
        entry.command && h('pre', { className: 'bioeyes-pre' }, rawText(entry.command)),
        (entry.stdout || entry.result?.stdout || entry.result?.output) && h('pre', { className: 'bioeyes-pre' }, rawText(entry.stdout || entry.result?.stdout || entry.result?.output)),
        (entry.stderr || entry.result?.stderr || entry.result?.error || entry.error) && h('pre', { className: 'bioeyes-pre' }, rawText(entry.stderr || entry.result?.stderr || entry.result?.error || entry.error))))),

    activeJobLog && h('div', { className: 'bioeyes-stack', style: { marginTop: '8px' } },
      h('div', { className: 'bioeyes-row-between' },
        h('div', { className: 'bioeyes-row' },
          h('strong', {}, `实时集群作业日志（作业 ${rawText(selectedStep.jobId)}）`),
          activeJobLog.data?.scheduler && h(Badge, { tone: 'info' }, String(activeJobLog.data.scheduler).toUpperCase()),
          activeJobLog.data?.truncated && h(Badge, { tone: 'warn' }, '已截断')),
        h('div', { className: 'bioeyes-row' },
          h('button', {
            type: 'button',
            className: activeJobLog.mode === 'tail' ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
            disabled: activeJobLog.loading,
            onClick: () => void loadJobLog(selectedStep, 'tail'),
          }, '尾部输出'),
          h('button', {
            type: 'button',
            className: activeJobLog.mode === 'detail' ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
            disabled: activeJobLog.loading,
            onClick: () => void loadJobLog(selectedStep, 'detail'),
          }, '调度器详情'))),
      activeJobLog.data?.command && h('div', { className: 'bioeyes-muted bioeyes-mono' }, `查询命令：${rawText(activeJobLog.data.command)}`),
      (activeJobLog.error || activeJobLog.data?.error) && h('p', { role: 'alert' }, rawText(activeJobLog.error || activeJobLog.data?.error)),
      activeJobLog.loading && h('p', { role: 'status' }, '正在查询集群作业日志…'),
      jobLogText && h('pre', { className: 'bioeyes-pre' }, rawText(jobLogText))));
  };

  return h('div', { className: 'bioeyes-stack' },
    h('div', { className: 'bioeyes-row-between' },
      h('div', { className: 'bioeyes-row' },
        h('span', { className: 'bioeyes-muted' }, `共 ${steps.length} 个步骤 · ${layout.layerCount} 个依赖层级（点击节点查看脚本与诊断）`)),
      h('div', { className: 'bioeyes-row' },
        h(Badge, { tone: 'ok' }, '已完成'),
        h(Badge, { tone: 'info' }, '运行/排队'),
        h(Badge, { tone: 'warn' }, '阻塞/待同步'),
        h(Badge, { tone: 'error' }, '失败/取消'),
        !inspectorOpen && selectedStep && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => setInspectorOpen(true),
        }, '展开步骤详情'))),

    h('div', { className: 'bioeyes-dag-scroll' },
      h('svg', {
        className: 'bioeyes-dag-svg',
        role: 'img',
        'aria-label': `批次步骤依赖图，共 ${steps.length} 个步骤`,
        width: layout.width,
        height: layout.height,
        viewBox: `0 0 ${layout.width} ${layout.height}`,
      },
      h('defs', {},
        ...['ok', 'error', 'neutral'].map(tone => h('marker', {
          key: tone,
          id: `bioeyes-dag-arrow-${tone}`,
          viewBox: '0 0 10 10',
          refX: 8,
          refY: 5,
          markerWidth: 6,
          markerHeight: 6,
          orient: 'auto-start-reverse',
        },
        h('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: TONE_STYLES[tone].edge })))),

      h('g', { className: 'bioeyes-dag-edges' },
        ...layout.edges.map(edge => h('path', {
          key: edge.id,
          d: edge.path,
          fill: 'none',
          stroke: TONE_STYLES[edge.tone].edge,
          strokeWidth: 1.75,
          markerEnd: `url(#bioeyes-dag-arrow-${edge.tone})`,
        }))),

      h('g', { className: 'bioeyes-dag-nodes' },
        ...layout.nodes.map(node => {
          const isSelected = node.id === effectiveSelectedId;
          const palette = TONE_STYLES[node.tone] || TONE_STYLES.neutral;
          const title = node.step?.title || node.step?.label || node.step?.plan?.title || node.id;
          const statusLabel = normalizedStatus(node.step?.status);
          const groupLabel = node.step?.plan?.resourceGroup || '';
          const metaParts = [statusLabel];
          if (groupLabel) metaParts.push(groupLabel);
          if (node.qc) metaParts.push(node.qc.label);
          const subLine = node.step?.jobId ? `作业 #${node.step.jobId}` : (node.step?.plan?.outputScope?.length ? `${node.step.plan.outputScope.length} 项输出` : `层级 L${node.layer + 1}`);
          const selectNode = () => {
            setSelectedId(node.id);
            setInspectorOpen(true);
          };

          return h('g', {
            key: node.id,
            className: isSelected ? 'bioeyes-dag-node bioeyes-dag-node-selected' : 'bioeyes-dag-node',
            role: 'button',
            tabIndex: 0,
            'aria-label': `步骤 ${title}，状态 ${statusLabel}`,
            'aria-pressed': isSelected,
            'data-dag-node': node.id,
            'data-step-status': node.step?.status || 'unknown',
            transform: `translate(${node.x}, ${node.y})`,
            onClick: selectNode,
            onKeyDown: event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectNode();
              }
            },
          },
          h('rect', {
            x: 0,
            y: 0,
            width: node.width,
            height: node.height,
            rx: 8,
            ry: 8,
            fill: palette.fill,
            stroke: isSelected ? 'var(--research-accent, #0969da)' : palette.stroke,
            strokeWidth: isSelected ? 2.5 : 1.4,
          }),
          h('text', {
            x: 11,
            y: 22,
            fontSize: 12.5,
            fontWeight: 600,
            fill: 'var(--research-text, #1f2328)',
          }, truncateLabel(text(title, node.id), 22)),
          h('text', {
            x: 11,
            y: 42,
            fontSize: 11,
            fill: palette.text,
          }, truncateLabel(metaParts.join(' · '), 28)),
          h('text', {
            x: 11,
            y: 60,
            fontSize: 10.5,
            fill: 'var(--research-muted, #57606a)',
          }, truncateLabel(subLine, 28)));
        })))),

    renderInspector());
}
