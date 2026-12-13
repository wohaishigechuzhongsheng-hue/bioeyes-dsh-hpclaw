import React, { useEffect, useRef, useState } from 'react';
import {
  Badge,
  ComparisonTable,
  EXECUTION_LABELS,
  Line,
  ReviewCard,
  WORKFLOW_LABELS,
  batchRows,
  clipUtf8,
  comparisonVerdict,
  errText,
  formatDateTime,
  getJson,
  normalizedStatus,
  rawText,
  researchProjectDirectoryNotice,
  reviewStatus,
  safeBatchLabel,
  shortHash,
  statusTone,
  text,
} from './research-client.mjs';
import { BatchDagView } from './research-dag.mjs';
import { researchStore } from './research-client-store.mjs';

const h = React.createElement;

function workflowsForBatch(workflows, batch) {
  if (!Array.isArray(workflows) || !batch?.projectId) return [];
  return workflows.filter(wf => wf && typeof wf.projectId === 'string' && wf.projectId === batch.projectId);
}

function comparisonsForBatch(comparisons, batch) {
  if (!Array.isArray(comparisons) || !batch?.sessionId || !batch?.taskId) return [];
  return comparisons.filter(cmp => (
    cmp
    && typeof cmp.sessionId === 'string'
    && cmp.sessionId === batch.sessionId
    && typeof cmp.taskId === 'string'
    && cmp.taskId === batch.taskId
  ));
}

function reviewForBatch(reviews, batch, activeSessionId, activeSessionStatus) {
  if (!batch?.sessionId || !batch?.taskId) return null;
  if (Array.isArray(reviews)) {
    const matched = reviews.find(item => (
      item
      && typeof item.sessionId === 'string'
      && item.sessionId === batch.sessionId
      && typeof item.taskId === 'string'
      && item.taskId === batch.taskId
    ));
    if (matched) return matched;
  }
  const activeReview = activeSessionStatus?.review || null;
  if (!activeReview || !activeSessionId || batch.sessionId !== activeSessionId) return null;
  if (activeReview.sessionId && activeReview.sessionId !== batch.sessionId) return null;
  const activeReviewTaskId = activeReview.taskId || activeSessionStatus?.task?.taskId || '';
  if (!activeReviewTaskId || activeReviewTaskId !== batch.taskId) return null;
  return activeReview;
}

function isPendingDecisionBatch(batch, workflows, comparisons, reviews, activeSessionId, activeSessionStatus) {
  if (!batch) return false;
  if (['prepared', 'partial', 'paused', 'needs-reconcile', 'unknown'].includes(batch.status)) {
    return true;
  }
  const hasCandidateWf = workflowsForBatch(workflows, batch).some(wf => (
    !wf.adopted
    && wf.status !== 'active'
    && wf.status !== 'revoked'
  ));
  if (hasCandidateWf) return true;
  const hasPendingComparison = comparisonsForBatch(comparisons, batch).some(cmp => (
    cmp.requiresUserAdoption && !cmp.adopted
  ));
  if (hasPendingComparison) return true;
  const batchReview = reviewForBatch(reviews, batch, activeSessionId, activeSessionStatus);
  if (batchReview && (batchReview.verdict === 'ready' || batchReview.verdict === 'needs_revision')) {
    return true;
  }
  return false;
}

function selectPrimaryWorkflow(workflows, batch) {
  const scoped = workflowsForBatch(workflows, batch);
  if (scoped.length === 0) return null;
  return (
    scoped.find(wf => wf && !wf.adopted && wf.status !== 'active' && wf.status !== 'revoked')
    || scoped.find(wf => wf && (wf.adopted || wf.status === 'active'))
    || scoped[0]
    || null
  );
}

function buildExperimentContextContent(batch, workflows, comparisons, review) {
  const lines = [];
  if (batch) {
    lines.push(`实验状态：${normalizedStatus(batch.status)}`);
    if (batch.target?.host) {
      lines.push(`目标集群：${batch.target.host}${batch.target.scheduler ? ` (${String(batch.target.scheduler).toUpperCase()})` : ''}`);
    }
    if (batch.target?.workdir) lines.push(`远程工作目录：${batch.target.workdir}`);
    if (batch.planHash) lines.push(`计划哈希：${shortHash(batch.planHash, 16)}`);
    const steps = Array.isArray(batch.steps) ? batch.steps : [];
    if (steps.length > 0) {
      lines.push('\n--- 执行步骤 ---');
      for (const step of steps) {
        const val = step.result?.validation || step.validation;
        const qc = val?.passed === true ? ' · QC通过' : val?.passed === false ? ' · QC未通过' : '';
        lines.push(`- ${step.id}: ${normalizedStatus(step.status)}${step.jobId ? ` (作业 #${step.jobId})` : ''}${qc}${step.error ? ` — ${step.error}` : ''}`);
      }
    }
  }
  if (Array.isArray(comparisons) && comparisons.length > 0) {
    lines.push('\n--- 定量对比 ---');
    for (const cmp of comparisons.slice(0, 3)) {
      lines.push(`评估 ${cmp.evaluationId || '对比'}：${comparisonVerdict(cmp.passed).label}`);
      for (const m of (cmp.measurements || []).slice(0, 6)) {
        lines.push(`  • ${m.metric}: 基线 ${m.baseline} → 候选 ${m.candidate} (${m.improvement >= 0 ? '+' : ''}${m.improvement})`);
      }
    }
  }
  if (review) {
    lines.push(`\n--- 独立审查（${reviewStatus(review)}）---`);
    const reviewSummary = review.result?.summary || review.summary;
    const reviewFindings = Array.isArray(review.result?.findings)
      ? review.result.findings
      : Array.isArray(review.findings)
        ? review.findings
        : [];
    if (reviewSummary) lines.push(reviewSummary);
    for (const f of reviewFindings.slice(0, 5)) {
      lines.push(`- [${f.severity || 'info'}/${f.disposition || 'open'}] ${f.id || ''}: ${f.recommendation || f.evidence || ''}`);
    }
  }
  if (Array.isArray(workflows) && workflows.length > 0) {
    lines.push('\n--- 项目工作流版本 ---');
    for (const wf of workflows.slice(0, 4)) {
      lines.push(`- ${wf.name || '工作流'} (${shortHash(wf.hash, 12)}): ${WORKFLOW_LABELS[wf.status] || wf.status}`);
    }
  }
  return clipUtf8(lines.join('\n'), 10000);
}

export function ExperimentsPage({
  sessionId,
  overview,
  overviewPending = false,
  activeSessionStatus,
  activeResearchEnabled,
  activeSessionCwd,
  selectedBatchId,
  selectedBatchSessionId,
  effectiveSshSessionId,
  batchesRev,
  manualRefresh,
  actionBusy,
  requestBusy,
  isApprovalPending = () => false,
  onRequestConfirm,
  onSubmitAgentRequest,
  onSendToChat,
  onFetchJobLog,
  onOpenBatchOutputFile,
  onReturnToConversation,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'review'
  const [batchesData, setBatchesData] = useState(null);
  const [workflowsData, setWorkflowsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [batchTerminalState, setBatchTerminalState] = useState({
    batchId: '',
    sessionId: '',
    entries: [],
    loading: false,
    error: '',
  });
  const overviewCollectionsReady = Boolean(overview)
    && Array.isArray(overview.batches)
    && Array.isArray(overview.workflows)
    && Array.isArray(overview.comparisons)
    && Array.isArray(overview.reviews);

  useEffect(() => {
    if (overviewPending || overviewCollectionsReady) {
      setBatchesData(null);
      setWorkflowsData(null);
      setLoading(false);
      setError('');
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const requests = [];
    if (!Array.isArray(overview?.batches)) requests.push(getJson('global/batches', {}, controller.signal).then(data => ({ batches: data })));
    if (!Array.isArray(overview?.workflows) || !Array.isArray(overview?.comparisons) || !Array.isArray(overview?.reviews)) {
      requests.push(getJson('global/workflows', {}, controller.signal).then(data => ({ workflows: data })));
    }
    Promise.all(requests).then(results => {
      if (!active) return;
      setBatchesData(results.find(result => result.batches)?.batches || null);
      setWorkflowsData(results.find(result => result.workflows)?.workflows || null);
      setLoading(false);
    }).catch(err => {
      if (active && !controller.signal.aborted) {
        setError(errText(err));
        setLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, [batchesRev, manualRefresh, overviewPending, overviewCollectionsReady]);

  const allBatches = batchesData ? batchRows(batchesData) : batchRows(overview);
  const workflows = Array.isArray(workflowsData?.workflows)
    ? workflowsData.workflows
    : Array.isArray(overview?.workflows) ? overview.workflows : [];
  const comparisons = Array.isArray(workflowsData?.comparisons)
    ? workflowsData.comparisons
    : Array.isArray(overview?.comparisons) ? overview.comparisons : [];
  const persistedReviews = Array.isArray(workflowsData?.reviews)
    ? workflowsData.reviews
    : Array.isArray(overview?.reviews) ? overview.reviews : [];

  const reviewBatches = allBatches.filter(batch => isPendingDecisionBatch(
    batch,
    workflows,
    comparisons,
    persistedReviews,
    sessionId,
    activeSessionStatus,
  ));
  const visibleBatches = filter === 'review' ? reviewBatches : allBatches;
  const filteredBatches = sessionId ? [
    ...visibleBatches.filter(batch => batch.sessionId === sessionId),
    ...visibleBatches.filter(batch => batch.sessionId !== sessionId),
  ] : visibleBatches;

  const requestedBatch = allBatches.find(batch => (batch.batchId || batch.id) === selectedBatchId
    && (!selectedBatchSessionId || batch.sessionId === selectedBatchSessionId));
  const selectedBatch = requestedBatch || (!sessionId ? filteredBatches[0] || allBatches[0] : null);
  const currentTask = activeResearchEnabled ? activeSessionStatus?.task : null;
  const projectNotice = researchProjectDirectoryNotice(activeSessionStatus);
  const currentTaskLabel = currentTask?.needsResume ? '待恢复'
    : EXECUTION_LABELS[currentTask?.executionStatus] || (currentTask ? '状态未知' : '等待绑定任务');
  const currentTaskTone = currentTask?.needsResume ? 'warn' : statusTone(currentTask?.executionStatus);
  const resolvedBatchId = selectedBatch?.batchId || selectedBatch?.id || '';
  const resolvedBatchSessionId = selectedBatch?.sessionId || '';
  const resolvedBatchIndex = selectedBatch
    ? Math.max(0, allBatches.findIndex(b => (b.batchId || b.id) === resolvedBatchId))
    : 0;

  const latestTerminalOwnerRef = useRef({ batchId: resolvedBatchId, sessionId: resolvedBatchSessionId });
  latestTerminalOwnerRef.current = { batchId: resolvedBatchId, sessionId: resolvedBatchSessionId };

  useEffect(() => {
    setBatchTerminalState({
      batchId: resolvedBatchId,
      sessionId: resolvedBatchSessionId,
      entries: [],
      loading: Boolean(resolvedBatchId),
      error: '',
    });
    if (!resolvedBatchId) {
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    const reqBatchId = resolvedBatchId;
    const reqSessionId = resolvedBatchSessionId;
    getJson('global/terminal', { batchId: reqBatchId }, controller.signal).then(data => {
      if (!active || latestTerminalOwnerRef.current.batchId !== reqBatchId) return;
      if (data?.batchId && data.batchId !== reqBatchId) return;
      setBatchTerminalState({
        batchId: reqBatchId,
        sessionId: reqSessionId,
        entries: Array.isArray(data?.entries) ? data.entries : [],
        loading: false,
        error: '',
      });
    }).catch(err => {
      if (active && !controller.signal.aborted && latestTerminalOwnerRef.current.batchId === reqBatchId) {
        setBatchTerminalState({
          batchId: reqBatchId,
          sessionId: reqSessionId,
          entries: [],
          loading: false,
          error: errText(err),
        });
      }
    });
    return () => { active = false; controller.abort(); };
  }, [resolvedBatchId, resolvedBatchSessionId, batchesRev, manualRefresh]);

  const batchBelongsToCurrentResearch = Boolean(
    activeResearchEnabled && selectedBatch && selectedBatch.sessionId === sessionId,
  );
  const batchSteps = Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : [];
  const canResumeBatch = Boolean(
    batchBelongsToCurrentResearch
    && selectedBatch?.batchId
    && selectedBatch.status !== 'prepared'
    && batchSteps.some(s => ['needs-reconcile', 'paused', 'prepared', 'queued', 'unknown'].includes(s.status)),
  );

  // Strictly project-scoped workflows — NEVER fall back to another project's workflows.
  const activeFallbackContext = !selectedBatch && currentTask
    ? {
      sessionId,
      projectId: currentTask.projectId || '',
      taskId: currentTask.taskId || '',
    }
    : null;
  const evidenceOwner = selectedBatch || activeFallbackContext;

  const visibleWorkflows = workflowsForBatch(workflows, evidenceOwner);
  const primaryWorkflow = selectPrimaryWorkflow(visibleWorkflows, selectedBatch);
  const primaryWfActive = Boolean(primaryWorkflow && (primaryWorkflow.adopted === true || primaryWorkflow.status === 'active'));

  // Strictly task-scoped comparisons & batch-own persisted review — single source of truth for UI, badges, and send-to-chat.
  const visibleComparisons = comparisonsForBatch(comparisons, evidenceOwner);
  const allComparisonsPassed = visibleComparisons.every(cmp => cmp.passed === true);
  const hasUnverifiedComparisons = visibleComparisons.some(cmp => cmp.passed == null);
  const selectedBatchReview = reviewForBatch(persistedReviews, evidenceOwner, sessionId, activeSessionStatus);

  const verifiedTerminalEntries = (
    resolvedBatchId
    && batchTerminalState.batchId === resolvedBatchId
    && (!resolvedBatchSessionId || !batchTerminalState.sessionId || batchTerminalState.sessionId === resolvedBatchSessionId)
  )
    ? batchTerminalState.entries.filter(entry => (
      entry
      && (!entry.batchId || entry.batchId === resolvedBatchId)
      && (!resolvedBatchSessionId || !entry.sessionId || entry.sessionId === resolvedBatchSessionId)
    ))
    : [];

  function requestAdoptWorkflow(wf) {
    const ownerProjectId = evidenceOwner?.projectId || '';
    if (!ownerProjectId || !wf?.projectId || wf.projectId !== ownerProjectId) return;
    const isRevoked = wf.status === 'revoked';
    onRequestConfirm({
      kind: 'local-action',
      title: isRevoked ? '确认重新采用工作流方案' : '确认采用此工作流方案',
      description: '采用后将把该候选工作流发布到对应项目活跃目录，并写入本地审计回执（历史运行快照保留不动，不会自动提交作业）。',
      details: [
        `项目标识：${rawText(wf.projectId)}`,
        `工作流名称：${text(wf.name, '项目工作流')}`,
        `版本哈希：${rawText(wf.hash)}`,
      ].join('\n'),
      confirmLabel: '确认采用工作流',
      payload: {
        action: 'adoptWorkflow',
        projectId: wf.projectId,
        workflowHash: wf.hash,
        ...(selectedBatch?.batchId ? { batchId: selectedBatch.batchId } : {}),
        ...(activeResearchEnabled && evidenceOwner?.sessionId === sessionId && (!wf.sessionId || wf.sessionId === sessionId) ? { sessionId } : {}),
      },
      successMessage: `已采用工作流「${text(wf.name, '项目工作流')}」。`,
    });
  }

  function requestRevokeWorkflow(wf) {
    const ownerProjectId = evidenceOwner?.projectId || '';
    if (!ownerProjectId || !wf?.projectId || wf.projectId !== ownerProjectId) return;
    onRequestConfirm({
      kind: 'local-action',
      title: '确认撤回已采用工作流',
      description: '撤回将移除该工作流在活跃目录中的发现标记，同时保留候选快照与原始脚本以便审计和重新采用。',
      details: [
        `项目标识：${rawText(wf.projectId)}`,
        `工作流名称：${text(wf.name, '项目工作流')}`,
        `版本哈希：${rawText(wf.hash)}`,
      ].join('\n'),
      confirmLabel: '确认撤回工作流',
      danger: true,
      payload: {
        action: 'revokeWorkflow',
        projectId: wf.projectId,
        workflowHash: wf.hash,
        ...(selectedBatch?.batchId ? { batchId: selectedBatch.batchId } : {}),
        ...(activeResearchEnabled && evidenceOwner?.sessionId === sessionId && (!wf.sessionId || wf.sessionId === sessionId) ? { sessionId } : {}),
      },
      successMessage: `已撤回工作流「${text(wf.name, '项目工作流')}」。`,
    });
  }

  function requestStageWorkflow(batch) {
    onRequestConfirm({
      kind: 'local-action',
      title: '确认打包工作流候选',
      description: '从当前实验批次的冻结脚本与计划打包一个项目级工作流候选版本（保持待采用状态，不会自动生效或执行）。',
      details: `目标集群：${text(batch.target?.host || batch.target?.label, '当前集群')}\n计划哈希：${shortHash(batch.planHash, 16)}`,
      confirmLabel: '确认打包候选',
      payload: {
        action: 'stageWorkflow',
        batchId: batch.batchId,
        ...(batchBelongsToCurrentResearch ? { sessionId } : {}),
      },
      successMessage: '已打包项目工作流候选版本。',
    });
  }

  function requestReconcileBatch(batch) {
    onRequestConfirm({
      kind: 'local-action',
      title: '确认同步作业状态',
      description: '立即核对远程调度器最新作业状态并刷新本地实验记录（本地确定性查询，不消耗模型轮次）。',
      details: `目标集群：${text(batch.target?.host || batch.target?.label, '当前集群')} · 计划哈希 ${shortHash(batch.planHash, 12)}`,
      confirmLabel: '确认同步',
      payload: {
        action: 'reconcileBatch',
        batchId: batch.batchId,
        ...(batchBelongsToCurrentResearch ? { sessionId } : {}),
      },
      successMessage: '已同步最新作业与 QC 状态。',
    });
  }

  const renderLeftRail = () => h('aside', {
    className: 'bioeyes-master-rail',
    'aria-label': '实验批次列表',
  },
  sessionId && h('button', {
    type: 'button',
    className: selectedBatch ? 'bioeyes-list-item' : 'bioeyes-list-item bioeyes-list-item-active',
    'aria-pressed': !selectedBatch,
    onClick: () => researchStore.setSelectedBatch(''),
  }, h('div', { className: 'bioeyes-row-between' },
    h('strong', {}, '当前任务'),
    h(Badge, { tone: currentTaskTone }, activeResearchEnabled ? currentTaskLabel : '科研工具未就绪'))),
  h('div', { className: 'bioeyes-row-between' },
    h('span', { className: 'bioeyes-muted', style: { fontWeight: 600 } }, '实验批次'),
    h('div', { className: 'bioeyes-seg-pill', role: 'group', 'aria-label': '筛选实验批次' },
      h('button', {
        type: 'button',
        'aria-pressed': filter === 'all',
        onClick: () => setFilter('all'),
      }, `全部 (${allBatches.length})`),
      h('button', {
        type: 'button',
        'aria-pressed': filter === 'review',
        onClick: () => setFilter('review'),
      }, `待拍板 (${reviewBatches.length})`))),

  loading && allBatches.length === 0 && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在读取实验批次…'),
  error && h('p', { role: 'alert', style: { margin: 0 } }, error),

  allBatches.length === 0 && !loading && h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
    h('strong', {}, '尚无实验批次'),
    h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
      '准备好的批次会汇总到此列表。')),

  allBatches.length > 0 && filteredBatches.length === 0 && h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
    h('span', { className: 'bioeyes-muted' }, '当前没有待拍板的实验批次。'),
    h('button', {
      type: 'button',
      className: 'bioeyes-btn-compact',
      onClick: () => setFilter('all'),
    }, '查看全部批次')),

  filteredBatches.length > 0 && h('div', { className: 'bioeyes-stack', style: { gap: '6px' } },
    ...filteredBatches.map((batch, idx) => {
      const id = batch.batchId || batch.id || '';
      const isSelected = batch === selectedBatch;
      const globalIdx = Math.max(0, allBatches.findIndex(b => (b.batchId || b.id) === id));
      const hasPendingWf = workflowsForBatch(workflows, batch).some(wf => (
        !wf.adopted && wf.status !== 'active' && wf.status !== 'revoked'
      ));
      const steps = Array.isArray(batch.steps) ? batch.steps : [];
      const doneSteps = steps.filter(s => s?.status === 'completed').length;
      return h('button', {
        key: id || idx,
        type: 'button',
        className: isSelected ? 'bioeyes-list-item bioeyes-list-item-active' : 'bioeyes-list-item',
        'aria-pressed': isSelected,
        onClick: () => researchStore.setSelectedBatch(id, batch.sessionId || ''),
      },
      h('div', { className: 'bioeyes-row-between' },
        h('strong', { className: 'bioeyes-truncate' }, safeBatchLabel(batch, globalIdx)),
        h(Badge, { tone: statusTone(batch.status) }, normalizedStatus(batch.status))),
      h('div', { className: 'bioeyes-row', style: { gap: '5px' } },
        batch.target?.scheduler && h(Badge, { tone: 'neutral' }, String(batch.target.scheduler).toUpperCase()),
        steps.length > 0 && h('span', { className: 'bioeyes-muted' }, `${doneSteps}/${steps.length} 步`),
        sessionId && batch.sessionId === sessionId && h(Badge, { tone: 'info' }, '当前会话'),
        hasPendingWf && h(Badge, { tone: 'warn' }, '待采用方案')));
    })));

  const renderEvidenceRow = () => h('div', { className: 'bioeyes-grid-2' },
    // Left Column: Quantitative Comparison + Project Workflow Versions
    h('article', { className: 'bioeyes-card bioeyes-stack', 'aria-label': '基线与候选定量对比' },
      h('div', { className: 'bioeyes-row-between' },
        h('h3', { style: { margin: 0 } }, '基线 vs 候选定量对比'),
        visibleComparisons.length > 0 && h(Badge, {
          tone: allComparisonsPassed ? 'ok' : 'warn',
        }, allComparisonsPassed ? '全部达标' : hasUnverifiedComparisons ? '含待核验项' : '含未达标项')),
      visibleComparisons.length === 0 && selectedBatch
        ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
          !selectedBatch.taskId
            ? '当前批次缺少任务归属标识，暂无可关联的定量对比证据。'
            : '当前任务暂无可关联的基线与候选定量对比证据。')
        : h(ComparisonTable, { comparisons: visibleComparisons, compact: false }),

      h('div', { className: 'bioeyes-status-section' },
        h('div', { className: 'bioeyes-row-between' },
          h('strong', {}, `项目工作流版本（${visibleWorkflows.length}）`),
          h('span', { className: 'bioeyes-muted' }, '本地确认生效，历史快照只读')),
        visibleWorkflows.length === 0
          ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '当前项目暂无工作流版本。')
          : h('div', { className: 'bioeyes-stack', style: { gap: '6px' } },
            ...visibleWorkflows.map((wf, idx) => {
              const isActive = wf.adopted === true || wf.status === 'active';
              const isRevoked = wf.status === 'revoked';
              return h('div', { key: wf.hash || idx, className: 'bioeyes-file-row' },
                h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                  h('div', { className: 'bioeyes-row' },
                    h('strong', {}, text(wf.name, `工作流 ${idx + 1}`)),
                    h(Badge, { tone: isActive ? 'ok' : statusTone(wf.status) },
                      WORKFLOW_LABELS[wf.status] || (isActive ? '已采用' : '待采用方案'))),
                  h('span', { className: 'bioeyes-mono bioeyes-muted' },
                    `版本 ${shortHash(wf.hash, 12)}${wf.parentHash ? ` · 基线 ${shortHash(wf.parentHash, 12)}` : ''} · ${formatDateTime(wf.adoptedAt || wf.revokedAt || wf.createdAt)}`)),
                h('div', { className: 'bioeyes-row' },
                  isActive
                    ? h('button', {
                      type: 'button',
                      className: 'bioeyes-btn-danger bioeyes-btn-compact',
                      disabled: actionBusy,
                      onClick: () => requestRevokeWorkflow(wf),
                    }, '撤回')
                    : h('button', {
                      type: 'button',
                      className: 'bioeyes-research-primary bioeyes-btn-compact',
                      disabled: actionBusy,
                      onClick: () => requestAdoptWorkflow(wf),
                    }, isRevoked ? '重新采用' : '采用此工作流')));
            })))),

    // Right Column: Independent Review (R0-R3) — strictly bound to the selected batch's (sessionId, taskId)
    h(ReviewCard, {
      review: selectedBatchReview,
      compact: false,
      canSendToChat: Boolean(sessionId),
      requestBusy,
      onSendToChat,
    }));

  const renderDetailCanvas = () => {
    if (!selectedBatch) {
      return h('div', { className: 'bioeyes-detail-canvas' },
        activeResearchEnabled
          ? h('article', { className: 'bioeyes-card bioeyes-stack' },
            h('div', { className: 'bioeyes-row-between' },
              h('div', { className: 'bioeyes-row' },
                h('h2', { style: { margin: 0 } }, '当前会话科研任务'),
                h(Badge, { tone: currentTaskTone }, currentTaskLabel)),
              onReturnToConversation && h('button', {
                type: 'button',
                className: currentTask ? 'bioeyes-btn-compact' : 'bioeyes-research-primary bioeyes-btn-compact',
                onClick: onReturnToConversation,
              }, projectNotice ? '返回会话' : currentTask ? '返回会话推进实验' : '去会话开启科研任务')),
            currentTask?.taskId && h(Line, { label: '任务标识', value: currentTask.taskId }),
            activeSessionCwd && h(Line, { label: currentTask ? '项目目录' : '会话工作目录', raw: true, value: activeSessionCwd }),
            projectNotice && h('p', { role: 'status', className: 'bioeyes-notice' }, projectNotice),
            !currentTask && !projectNotice && h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
              '将会话工作目录设为项目目录，再发送「请使用科研工作台完成……」并说明目标。新建会话时可选择「科研」Agent 预设。'),
            currentTask?.needsResume && h('div', { className: 'bioeyes-row' },
              h('button', {
                type: 'button',
                className: 'bioeyes-research-primary',
                disabled: Boolean(projectNotice) || requestBusy || isApprovalPending({ action: 'resumeTask', taskId: currentTask.taskId }),
                onClick: () => onSubmitAgentRequest({ action: 'resumeTask', taskId: currentTask.taskId }),
              }, '恢复任务')))
          : h('article', { className: 'bioeyes-card bioeyes-stack' },
            h('div', { className: 'bioeyes-row-between' },
              h('h2', { style: { margin: 0 } }, sessionId ? '当前会话暂不可用科研工具' : '科研工作台 · 实验台'),
              h(Badge, { tone: 'neutral' }, sessionId ? '科研工具未就绪' : '全局视图')),
            h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
              sessionId
                ? '当前会话的科研工具尚未就绪。你仍可浏览科研资料库和管理集群文件。'
                : '在官方 DSH 中选择项目目录并开启会话。可选择「科研」Agent 预设开始研究。'),
            h('div', { className: 'bioeyes-row', style: { marginTop: '4px' } },
              onReturnToConversation && h('button', {
                type: 'button',
                className: 'bioeyes-research-primary',
                onClick: onReturnToConversation,
              }, '← 返回会话'),
              h('button', {
                type: 'button',
                onClick: () => researchStore.openWorkbenchTab('files'),
              }, '前往集群与文件'),
              h('button', {
                type: 'button',
                onClick: () => researchStore.openWorkbenchTab('library'),
              }, '浏览科研资料库'))),
        currentTask && renderEvidenceRow());
    }

    const batchTitle = safeBatchLabel(selectedBatch, resolvedBatchIndex);
    const metaParts = [
      selectedBatch.target?.host
        ? `目标集群：${text(selectedBatch.target.host)}${selectedBatch.target.scheduler ? ` (${String(selectedBatch.target.scheduler).toUpperCase()})` : ''}`
        : '目标：本地 / 未绑定主机',
      selectedBatch.target?.workdir ? `工作目录：${rawText(selectedBatch.target.workdir)}` : '',
      batchBelongsToCurrentResearch ? '绑定会话：当前科研会话' : '绑定会话：跨会话记录',
      selectedBatch.planHash ? `计划哈希：${shortHash(selectedBatch.planHash, 12)}` : '',
    ].filter(Boolean);

    return h('div', { className: 'bioeyes-detail-canvas' },
      // Experiment Header + Key Actions
      h('div', { className: 'bioeyes-row-between', style: { alignItems: 'flex-start' } },
        h('div', { className: 'bioeyes-stack', style: { gap: '4px' } },
          h('div', { className: 'bioeyes-row' },
            h('h2', { style: { margin: 0 } }, batchTitle),
            h(Badge, { tone: statusTone(selectedBatch.status) }, normalizedStatus(selectedBatch.status)),
            selectedBatchReview?.verdict === 'ready'
              && h(Badge, { tone: 'ok' }, '可交付候选')),
          h('div', { className: 'bioeyes-muted' }, metaParts.join(' · '))),

        h('div', { className: 'bioeyes-row' },
          selectedBatch.batchId && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: actionBusy,
            onClick: () => requestReconcileBatch(selectedBatch),
          }, '同步作业状态'),
          sessionId && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: requestBusy,
            onClick: () => onSendToChat({
              kind: 'custom',
              title: `实验分析：${batchTitle}`,
              summary: `${normalizedStatus(selectedBatch.status)} · ${batchSteps.length} 步骤`,
              content: buildExperimentContextContent(selectedBatch, visibleWorkflows, visibleComparisons, selectedBatchReview),
              prompt: `请结合「${batchTitle}」的 DAG 步骤结果、定量对比与审查结论，帮我总结当前状态并给出下一步建议。`,
            }),
          }, '发给当前会话'),
          batchBelongsToCurrentResearch && selectedBatch.status === 'prepared' && h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: requestBusy || isApprovalPending({ action: 'executeBatch', batchId: selectedBatch.batchId }),
            onClick: () => onSubmitAgentRequest({ action: 'executeBatch', batchId: selectedBatch.batchId }),
          }, '请求执行批次'),
          canResumeBatch && h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: requestBusy || isApprovalPending({ action: 'resumeBatch', batchId: selectedBatch.batchId }),
            onClick: () => onSubmitAgentRequest({ action: 'resumeBatch', batchId: selectedBatch.batchId }),
          }, '继续批次'),
          primaryWorkflow && !primaryWfActive
            ? h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: actionBusy,
              onClick: () => requestAdoptWorkflow(primaryWorkflow),
            }, primaryWorkflow.status === 'revoked' ? '重新采用' : '采用此工作流')
            : primaryWorkflow && primaryWfActive
              ? h('button', {
                type: 'button',
                className: 'bioeyes-btn-danger bioeyes-btn-compact',
                disabled: actionBusy,
                onClick: () => requestRevokeWorkflow(primaryWorkflow),
              }, '撤回')
              : null,
          selectedBatch.batchId && h('button', {
            type: 'button',
            className: !primaryWorkflow ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
            disabled: actionBusy,
            onClick: () => requestStageWorkflow(selectedBatch),
          }, '打包工作流候选'))),

      // Active-session resume banner if needed
      activeResearchEnabled && activeSessionStatus?.task?.needsResume && h('div', { className: 'bioeyes-notice bioeyes-row-between' },
        h('span', {}, projectNotice || '当前科研会话有待恢复的持久化任务（恢复不会自动重提作业，不重置审查轮次）。'),
        h('button', {
          type: 'button',
          className: 'bioeyes-research-primary bioeyes-btn-compact',
          disabled: Boolean(projectNotice) || requestBusy || isApprovalPending({ action: 'resumeTask', taskId: activeSessionStatus.task.taskId }),
          onClick: () => onSubmitAgentRequest({ action: 'resumeTask', taskId: activeSessionStatus.task.taskId }),
        }, '恢复任务')),

      // Interactive SVG DAG + Step Inspector
      h('article', { className: 'bioeyes-card bioeyes-stack', 'aria-label': '实验执行脉络 DAG' },
        h('div', { className: 'bioeyes-row-between' },
          h('h3', { style: { margin: 0 } }, '执行脉络（跨资源组 DAG · 点击节点查看脚本与日志）'),
          h('button', {
            type: 'button',
            className: 'bioeyes-link-btn',
            onClick: () => onOpenBatchOutputFile(selectedBatch, ''),
          }, '在集群与文件中查看全部产物 →')),
        h(BatchDagView, {
          batch: selectedBatch,
          steps: batchSteps,
          terminalEntries: verifiedTerminalEntries,
          terminalBatchId: resolvedBatchId && batchTerminalState.batchId === resolvedBatchId ? batchTerminalState.batchId : '',
          terminalSessionId: resolvedBatchId && batchTerminalState.batchId === resolvedBatchId ? batchTerminalState.sessionId : '',
          canCancel: batchBelongsToCurrentResearch,
          requestBusy,
          onCancelJob: jobId => onSubmitAgentRequest({ action: 'cancelJob', batchId: selectedBatch.batchId, jobId }),
          onOpenOutputFile: relPath => onOpenBatchOutputFile(selectedBatch, relPath),
          onFetchJobLog,
          canSendToChat: Boolean(sessionId),
          onSendToChat,
          sshSessionId: selectedBatch.target?.sessionId || effectiveSshSessionId,
        })),

      // 2-Column Evidence Row
      renderEvidenceRow());
  };

  return h('section', {
    className: 'bioeyes-workbench-page',
    'aria-label': '实验台',
    'data-workbench-page': 'experiments',
  },
  h('div', { className: 'bioeyes-master-detail' },
    renderLeftRail(),
    renderDetailCanvas()));
}
