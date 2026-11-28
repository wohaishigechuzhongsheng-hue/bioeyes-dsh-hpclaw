import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Badge,
  ConfirmModal,
  ResearchApprovalFeedback,
  ToastBanner,
  applyResearchClient,
  backendStatusInfo,
  batchRows,
  countConnectedSsh,
  ensureBackendSilently,
  errText,
  getJson,
  humanizeReason,
  modelName,
  normalizedStatus,
  postBackendStart,
  postJson,
  postLocalAction,
  postRawJson,
  postResearchContext,
  rawText,
  researchProjectDirectoryNotice,
  statusTone,
  text,
  useResearchApprovals,
  useResearchStyle,
} from './research-client.mjs';
import { normalizeWorkbenchTab, researchStore, selectTopicRevision } from './research-client-store.mjs';
import { ExperimentsPage } from './research-page-experiments.mjs';
import { FilesPage } from './research-page-files.mjs';
import { LibraryPage } from './research-page-library.mjs';
import { ResearchIcon } from './research-icons.mjs';

export const name = 'hpclaw';
export const inject = ['slots', 'sidebarRightTabs', 'layout', 'uiSession'];
const h = React.createElement;
const WORKBENCH_NAME = 'TRACE 科研工作台';

const WORKBENCH_PAGES = [
  ['experiments', '① 实验台', 'experiments'],
  ['files', '② 集群与文件', 'files'],
  ['library', '③ 科研资料库', 'library'],
];

function Icon({ size = 18 } = {}) {
  return h(ResearchIcon, {
    kind: 'workbench',
    size,
    className: 'bioeyes-research-icon',
    'data-dsh-panel-entry': 'hpclaw',
  });
}

export function Workbench({ current, returnToConversation }) {
  useResearchStyle();
  const sessionId = useSyncExternalStore(
    listener => (current?.subscribe ? current.subscribe(listener) : () => {}),
    () => current?.getSnapshot?.()?.key || '',
  );
  const shared = useSyncExternalStore(researchStore.subscribe, researchStore.getSnapshot);
  const activeTab = normalizeWorkbenchTab(shared.activeWorkbenchTab);

  const [manualRefresh, setManualRefresh] = useState(0);
  const [overview, setOverview] = useState(null);
  const [overviewError, setOverviewError] = useState('');
  const [retryingBackend, setRetryingBackend] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);

  // Shared confirmations, dismissible toast banners, and DSH Agent request feedback
  const [confirmState, setConfirmState] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [agentRequestState, setAgentRequestState] = useState(null);
  const agentRequestController = useRef(null);

  const refresh = () => setManualRefresh(n => n + 1);

  // Topic-filtered SSE revisions so unrelated events never refetch unrelated views
  const overviewRev = selectTopicRevision(shared, ['bridge', 'ssh', 'batches', 'workflows', 'resources', 'retrieval', 'review', 'task', 'session']);
  const clusterRev = selectTopicRevision(shared, ['bridge', 'ssh']);
  const batchesRev = selectTopicRevision(shared, ['batches', 'workflows', 'review']);
  const filesRev = selectTopicRevision(shared, ['batches', 'files']);
  const transfersRev = selectTopicRevision(shared, ['transfers']);
  const resourcesRev = selectTopicRevision(shared, ['resources']);

  useEffect(() => researchStore.retainLiveSync(), []);

  // Abort in-flight request AND reset stuck 'sending' state on tab/session switch
  useEffect(() => () => {
    agentRequestController.current?.abort();
    agentRequestController.current = null;
    setAgentRequestState(prev => (prev?.status === 'sending' ? null : prev));
  }, [sessionId, activeTab]);

  // Escape-to-close Top-Right Status Popover Drawer
  useEffect(() => {
    if (!shared.statusDrawerOpen || confirmState) return undefined;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => {
      if (event?.key === 'Escape') {
        event.preventDefault?.();
        researchStore.setStatusDrawerOpen(false);
      }
    };
    target.addEventListener('keydown', onKeyDown);
    return () => { target.removeEventListener?.('keydown', onKeyDown); };
  }, [shared.statusDrawerOpen, confirmState]);

  // Global overview (works even with NO active session)
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    getJson('global/overview', sessionId ? { sessionId } : {}, controller.signal).then(data => {
      if (!active) return;
      setOverview(data);
      setOverviewError('');
    }).catch(error => {
      if (active && !controller.signal.aborted) setOverviewError(errText(error));
    });
    return () => { active = false; controller.abort(); };
  }, [sessionId, overviewRev, manualRefresh]);

  const activeSessionStatus = overview?.activeSession?.sessionId === sessionId
    ? overview.activeSession.status
    : null;
  const activeResearchEnabled = activeSessionStatus?.enabled === true;
  const activeProjectId = activeSessionStatus?.task?.projectId || '';
  const activeSessionCwd = activeSessionStatus?.task?.cwd || activeSessionStatus?.sessionCwd || '';
  const liveSessionRef = useRef({ sessionId: '', activeProjectId: '', overviewSessionId: '' });
  liveSessionRef.current = {
    sessionId: sessionId || '',
    activeProjectId: activeProjectId || '',
    overviewSessionId: overview?.activeSession?.sessionId || '',
  };

  // Close stale session- or project-bound confirmation modals when active target changes
  useEffect(() => {
    setConfirmState(prev => {
      if (!prev) return prev;
      if (prev.boundSessionId && prev.boundSessionId !== sessionId) return null;
      if (prev.boundProjectId && activeProjectId && prev.boundProjectId !== activeProjectId) return null;
      if (prev.boundProjectId && (!sessionId || (overview?.activeSession?.sessionId === sessionId && prev.boundProjectId !== activeProjectId))) return null;
      return prev;
    });
  }, [sessionId, activeProjectId, overview?.activeSession?.sessionId]);

  const bridge = overview?.bridge || null;
  const bridgeInfo = backendStatusInfo(bridge);
  const allBatches = batchRows(overview);
  const allSshSessions = Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
  const connectedSessions = allSshSessions.filter(item => item && (!item.state || item.state === 'connected'));
  const sshConnectedCount = Array.isArray(overview?.ssh?.sessions)
    ? countConnectedSsh(overview.ssh.sessions)
    : (Number.isInteger(overview?.ssh?.connectedCount) ? overview.ssh.connectedCount : 0);
  const sshProfileCount = overview?.ssh?.profileCount ?? (Array.isArray(overview?.ssh?.profiles) ? overview.ssh.profiles.length : 0);

  const effectiveSshSessionId = (shared.selectedSshSessionId && allSshSessions.some(s => s.sessionId === shared.selectedSshSessionId))
    ? shared.selectedSshSessionId
    : (allSshSessions[0]?.sessionId || '');
  const primaryCluster = connectedSessions.find(s => s.sessionId === effectiveSshSessionId) || connectedSessions[0] || null;

  const effectiveBatchId = (shared.selectedBatchId && (!overview || allBatches.some(b => (b.batchId || b.id) === shared.selectedBatchId)))
    ? shared.selectedBatchId
    : (activeSessionStatus?.task?.selectedBatchId && allBatches.some(b => (b.batchId || b.id) === activeSessionStatus.task.selectedBatchId))
      ? activeSessionStatus.task.selectedBatchId
      : (allBatches[0]?.batchId || allBatches[0]?.id || '');
  const approvals = useResearchApprovals(sessionId, activeTab === 'files' ? effectiveBatchId : shared.selectedBatchId, activeTab);

  const sources = Array.isArray(overview?.sources) ? overview.sources : [];
  const retrievalStatus = overview?.retrieval || activeSessionStatus?.retrieval || null;
  const embeddingStatus = overview?.embedding || activeSessionStatus?.embedding || null;
  const resSummary = overview?.resources || {};

  // ---------- Shared Action Handlers ----------

  function showToast(tone, message, { showReturn = false } = {}) {
    setToast({ tone, message, showReturn });
  }

  function handleBridgeUpdated(nextBridge) {
    if (!nextBridge) return;
    setOverview(prev => (prev ? { ...prev, bridge: nextBridge } : prev));
  }

  async function handleRetryBackend() {
    setRetryingBackend(true);
    setToast(null);
    try {
      const result = await postBackendStart();
      if (result?.bridge) handleBridgeUpdated(result.bridge);
      showToast('ok', '集群连接服务已恢复就绪。');
      refresh();
    } catch (error) {
      showToast('error', `启动集群连接服务失败：${errText(error)}`);
    } finally {
      setRetryingBackend(false);
    }
  }

  async function runConfirmedAction() {
    if (!confirmState) return;
    const live = liveSessionRef.current;
    if (
      (confirmState.boundSessionId && confirmState.boundSessionId !== live.sessionId)
      || (confirmState.boundProjectId && (
        !live.sessionId
        || live.overviewSessionId !== live.sessionId
        || confirmState.boundProjectId !== live.activeProjectId
      ))
    ) {
      setConfirmState(null);
      showToast('error', '当前会话或项目已切换，已取消旧目标的待确认操作，请在当前会话重新确认。');
      return;
    }
    const onSuccess = confirmState.onSuccess;
    setActionBusy(true);
    setToast(null);
    try {
      if (confirmState.kind === 'ssh-delete') {
        const res = await postRawJson('global/ssh', { action: 'delete-profile', profileId: confirmState.profileId });
        if (!res.ok) throw new Error(res.data?.error || '删除配置失败');
        showToast('ok', '已删除集群配置。');
        researchStore.bumpRevision({ topic: 'ssh' });
      } else if (confirmState.kind === 'local-trash') {
        await postJson('global/local-files', { action: 'trash', targetPath: confirmState.targetPath, confirm: true });
        showToast('ok', confirmState.successMessage || '已移入本地回收站。');
        researchStore.bumpRevision({ topic: 'files' });
      } else if (confirmState.kind === 'remote-remove') {
        await postJson('global/remote-files', {
          action: 'remove',
          sshSessionId: confirmState.sshSessionId,
          path: confirmState.path,
          recursive: Boolean(confirmState.recursive),
          confirm: true,
        });
        showToast('ok', confirmState.successMessage || '已删除远端条目。');
        researchStore.bumpRevision({ topic: 'files' });
      } else if (confirmState.kind === 'local-action') {
        await postLocalAction({ ...confirmState.payload, confirm: true });
        showToast('ok', confirmState.successMessage || '操作已完成。');
      }
      onSuccess?.();
      setConfirmState(null);
      refresh();
    } catch (error) {
      showToast('error', `操作失败：${errText(error)}`);
      setConfirmState(null);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSendToChat(payload) {
    if (!sessionId) {
      showToast('error', '请先打开一个 DSH 会话后再发送分析上下文。');
      return;
    }
    agentRequestController.current?.abort();
    const controller = new AbortController();
    agentRequestController.current = controller;
    setAgentRequestState({ status: 'sending', message: '' });
    setToast(null);
    try {
      await postResearchContext(sessionId, payload, controller.signal);
      if (!controller.signal.aborted && agentRequestController.current === controller) {
        setAgentRequestState(null);
        showToast('ok', `已将「${payload.title || '选中上下文'}」发送到当前会话，主 Agent 将在下一轮分析处理。`, { showReturn: true });
      }
    } catch (error) {
      if (!controller.signal.aborted && agentRequestController.current === controller) {
        setAgentRequestState(null);
        showToast('error', `发送到当前会话失败：${errText(error)}`);
      }
    }
  }

  async function fetchJobLog({ jobId, mode = 'tail', sshSessionId: targetSshId = '', batchId, signal } = {}) {
    const sid = targetSshId || effectiveSshSessionId;
    if (!sid) throw new Error('请先连接集群后再查看调度日志。');
    if (bridgeInfo.phase !== 'ready') {
      const started = await ensureBackendSilently(bridge);
      if (started?.bridge) handleBridgeUpdated(started.bridge);
    }
    return getJson('global/ssh/job-log', { sshSessionId: sid, jobId, mode, batchId }, signal);
  }

  function handleOpenBatchOutputFile(batch, relPath = '') {
    const batchId = batch?.batchId || batch?.id || effectiveBatchId;
    const batchSessionId = batch?.sessionId || '';
    if (!relPath) {
      researchStore.openBatchOutputs({ batchId, sessionId: batchSessionId });
      return;
    }
    researchStore.openWorkbenchTab('files', {
      batchId,
      sessionId: batchSessionId,
      filesMode: 'batch',
      preview: { source: 'batch', path: relPath, batchId },
    });
  }

  // ---------- Status Capsule Summary & Popover Drawer ----------

  const hasError = bridgeInfo.phase === 'failed' || Boolean(overviewError);
  const isDegraded = !hasError && (bridgeInfo.phase === 'starting' || Boolean(retrievalStatus?.paused));
  const capsuleClass = hasError
    ? 'bioeyes-status-capsule bioeyes-status-capsule-error'
    : isDegraded
      ? 'bioeyes-status-capsule bioeyes-status-capsule-warn'
      : 'bioeyes-status-capsule';
  const dotClass = hasError
    ? 'bioeyes-dot bioeyes-dot-error'
    : isDegraded
      ? 'bioeyes-dot bioeyes-dot-warn'
      : 'bioeyes-dot bioeyes-dot-ok bioeyes-dot-pulse';
  const capsuleLabel = hasError
    ? '服务异常'
    : sshConnectedCount > 0
      ? `${text(primaryCluster?.host, '集群')}${sshConnectedCount > 1 ? ` +${sshConnectedCount - 1}` : ''} · 已连接`
      : retrievalStatus?.paused
        ? '索引已暂停'
        : bridgeInfo.phase === 'ready'
          ? '系统就绪'
          : '本地就绪';

  function renderStatusDrawer() {
    if (!shared.statusDrawerOpen) return null;
    const jobs = Array.isArray(retrievalStatus?.jobs) ? retrievalStatus.jobs : [];
    const boundTask = activeResearchEnabled ? activeSessionStatus?.task : null;
    const needsResume = Boolean(boundTask?.needsResume);
    const projectNotice = researchProjectDirectoryNotice(activeSessionStatus);
    const localReady = Boolean(boundTask?.taskId && activeSessionCwd && !needsResume && !projectNotice);
    const localStatus = localReady ? '本地任务已就绪'
      : projectNotice ? '请检查项目目录' : needsResume ? '任务待恢复'
        : activeResearchEnabled ? '等待绑定任务' : sessionId ? '科研工具未就绪' : '请打开官方会话';

    return h(React.Fragment, {},
      h('div', {
        className: 'bioeyes-status-drawer-backdrop',
        role: 'presentation',
        onClick: () => researchStore.setStatusDrawerOpen(false),
      }),
      h('aside', {
        className: 'bioeyes-status-drawer',
        role: 'dialog',
        'aria-label': '环境与后台状态',
      },
      h('div', { className: 'bioeyes-status-drawer-header' },
        h('div', { className: 'bioeyes-row' },
          h('span', {}, '环境与后台状态'),
          h(Badge, { tone: shared.sseStatus === 'connected' ? 'ok' : 'neutral' },
            shared.sseStatus === 'connected' ? '实时同步' : '定时同步')),
        h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
          h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: refresh }, '刷新'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            'aria-label': '关闭状态抽屉',
            onClick: () => researchStore.setStatusDrawerOpen(false),
          }, '✕'))),

      // (a) Cluster Connection Service Status
      h('div', { className: 'bioeyes-stack', style: { gap: '6px' } },
        h('div', { className: 'bioeyes-status-row' },
          h('span', {}, '集群连接服务'),
          h(Badge, { tone: bridgeInfo.tone },
            bridgeInfo.phase === 'ready'
              ? `已就绪 (v${text(bridge?.upstreamVersion || '0.4.51')})`
              : bridgeInfo.phase === 'stopped'
                ? '按需自动启动'
                : bridgeInfo.label)),
        h('div', { className: 'bioeyes-status-row' },
          h('span', {}, '已连接集群'),
          h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
            h('span', { className: 'bioeyes-muted' }, `${sshConnectedCount} 已连接 · ${sshProfileCount} 已保存`),
            h('button', {
              type: 'button',
              className: 'bioeyes-link-btn',
              onClick: () => researchStore.openWorkbenchTab('files', { statusDrawerOpen: false, sshModalOpen: true }),
            }, '管理集群'))),
        (bridgeInfo.phase === 'failed' || bridge?.error) && h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
          h('p', { role: 'alert', style: { margin: 0 } }, text(bridge?.error || '集群连接服务启动异常')),
          h('div', { className: 'bioeyes-row' },
            h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: retryingBackend,
              onClick: () => handleRetryBackend(),
            }, retryingBackend ? '正在重试…' : '重试启动')))),

      // (b) Local Retrieval, PDF Parsing & Indexing Queue
      h('div', { className: 'bioeyes-status-section' },
        h('div', { className: 'bioeyes-status-row' },
          h('span', {}, '本地检索与 PDF 解析'),
          h(Badge, { tone: retrievalStatus?.pdfExtractorAvailable ? 'ok' : 'neutral' },
            retrievalStatus?.pdfExtractorAvailable ? 'PyMuPDF 就绪' : '仅文本/代码')),
        !retrievalStatus?.pdfExtractorAvailable && retrievalStatus?.pdfCapability?.message &&
          h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, text(retrievalStatus.pdfCapability.message)),
        h('div', { className: 'bioeyes-status-row' },
          h('span', {}, '向量语义通道'),
          h('span', { className: 'bioeyes-muted' },
            embeddingStatus?.available
              ? `已就绪 (${rawText(modelName(embeddingStatus.model))})`
              : text(embeddingStatus?.setupMessage, '未启用（词法检索可用）'))),
        h('div', { className: 'bioeyes-status-row' },
          h('span', {}, '索引任务队列'),
          h('span', { className: 'bioeyes-muted' },
            retrievalStatus
              ? `${retrievalStatus.paused ? '已暂停' : '空闲/运行'} · 活跃 ${retrievalStatus.active ?? 0} · 排队 ${retrievalStatus.queued ?? 0}`
              : '未加载')),
        retrievalStatus && h('div', { className: 'bioeyes-row' },
          !retrievalStatus.paused
            ? h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              disabled: actionBusy,
              onClick: () => setConfirmState({
                kind: 'local-action',
                title: '确认暂停索引队列',
                description: '暂停后台语料索引任务，当前已索引内容仍可正常检索。',
                confirmLabel: '确认暂停',
                payload: { action: 'pauseRetrieval', ...(activeResearchEnabled ? { sessionId } : {}) },
                successMessage: '索引队列已暂停。',
              }),
            }, '暂停索引')
            : h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: actionBusy,
              onClick: () => setConfirmState({
                kind: 'local-action',
                title: '确认恢复索引队列',
                description: '恢复被暂停或中断的后台语料索引任务。',
                confirmLabel: '确认恢复',
                payload: { action: 'resumeRetrieval', ...(activeResearchEnabled ? { sessionId } : {}) },
                successMessage: '索引队列已恢复。',
              }),
            }, '恢复索引'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-danger bioeyes-btn-compact',
            disabled: actionBusy,
            onClick: () => setConfirmState({
              kind: 'local-action',
              title: '确认取消索引队列',
              description: '取消当前正在运行和排队中的语料导入任务（不删除已建立的索引）。',
              confirmLabel: '确认取消队列',
              danger: true,
              payload: { action: 'cancelRetrieval', ...(activeResearchEnabled ? { sessionId } : {}) },
              successMessage: '索引队列已取消。',
            }),
          }, '取消队列')),

        jobs.length > 0 && h('div', { className: 'bioeyes-stack', style: { gap: '4px' } },
          h('span', { className: 'bioeyes-muted' }, `近期索引任务（${jobs.length}）`),
          ...jobs.slice(0, 4).map((job, idx) => {
            const skippedItems = Array.isArray(job.skipped) ? job.skipped : [];
            const skippedCount = Array.isArray(job.skipped)
              ? skippedItems.length
              : (Number.isFinite(job.skipped) ? job.skipped : 0);
            const skipReasons = [...new Set(
              skippedItems
                .map(item => (typeof item === 'string' ? item : item?.reason || item?.code || ''))
                .filter(Boolean)
                .map(r => humanizeReason(r)),
            )].slice(0, 2);
            return h('div', { key: job.id || idx, className: 'bioeyes-file-row' },
              h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                h('span', {}, `${job.nextIndex ?? 0}/${job.total ?? 0} 文件${skippedCount > 0 ? ` · 跳过 ${skippedCount}` : ''}`),
                skipReasons.length > 0 && h('span', { className: 'bioeyes-muted' }, skipReasons.join('；'))),
              h(Badge, { tone: statusTone(job.status) }, normalizedStatus(job.status)));
          }))),

      // (c) The local task is ready independently of optional capabilities.
      h('div', { className: 'bioeyes-status-section', 'aria-label': '首日就绪清单' },
        h('div', { className: 'bioeyes-status-row' },
          h('strong', {}, '首日就绪清单'),
          h(Badge, { tone: localReady ? 'ok' : needsResume ? 'warn' : 'neutral' }, localStatus),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            'aria-expanded': checklistOpen,
            onClick: () => setChecklistOpen(open => !open),
          }, checklistOpen ? '收起' : '展开')),
        checklistOpen && h('div', { className: 'bioeyes-checklist' },
          projectNotice && h('p', { role: 'status', className: 'bioeyes-notice' }, projectNotice),
          h('div', { className: `bioeyes-check-item ${localReady ? 'bioeyes-check-item-done' : ''}` },
            h('span', {}, '在项目目录启动科研任务'),
            h('button', {
              type: 'button',
              className: 'bioeyes-link-btn',
              onClick: () => {
                researchStore.openWorkbenchTab('experiments', { batchId: '', sessionId: '', statusDrawerOpen: false });
              },
            }, needsResume ? '查看待恢复任务' : '查看当前任务')),
          h('strong', {}, '按需配置'),
          h('div', { className: 'bioeyes-check-item' },
            h('span', {}, sshConnectedCount > 0 ? `HPC 集群（已连接 ${sshConnectedCount} 个）` : 'HPC 集群'),
            h('button', {
              type: 'button',
              className: 'bioeyes-link-btn',
              onClick: () => researchStore.openWorkbenchTab('files', { statusDrawerOpen: false, sshModalOpen: true }),
            }, sshConnectedCount > 0 ? '查看集群' : '配置集群')),
          h('div', { className: 'bioeyes-check-item' },
            h('span', {}, `本地文献与代码库（${sources.length}）`),
            h('button', {
              type: 'button',
              className: 'bioeyes-link-btn',
              onClick: () => researchStore.openWorkbenchTab('library', { statusDrawerOpen: false, libraryCategory: 'corpus' }),
            }, '添加目录')),
          h('div', { className: 'bioeyes-check-item' },
            h('span', {}, `科研技能（已采用 ${resSummary.activeSkillCount ?? 0} 项）`),
            h('button', {
              type: 'button',
              className: 'bioeyes-link-btn',
              onClick: () => researchStore.openWorkbenchTab('library', { statusDrawerOpen: false, libraryCategory: 'starter' }),
            }, '起步推荐')),
          h('div', { className: 'bioeyes-check-item' },
            h('span', {}, '本地向量检索'),
            h('span', { className: 'bioeyes-muted' }, embeddingStatus?.available ? '已就绪' : '未启用'))))));
  }

  // ---------- Main Shell Render ----------

  return h('div', { className: 'bioeyes-research bioeyes-workbench', 'data-dsh-hpclaw-view': '' },
    h('header', { className: 'bioeyes-workbench-header' },
      h('div', { className: 'bioeyes-workbench-title' },
        h(Icon),
        h('h1', {}, WORKBENCH_NAME),
        h('nav', { className: 'bioeyes-seg-nav', 'aria-label': WORKBENCH_NAME + '专页' },
          ...WORKBENCH_PAGES.map(([id, label, kind]) => h('button', {
            key: id,
            type: 'button',
            'aria-current': activeTab === id ? 'page' : undefined,
            onClick: () => {
              if (id === 'experiments' && sessionId) {
                researchStore.openWorkbenchTab(id, { batchId: '', sessionId: '' });
              } else {
                researchStore.setActiveWorkbenchTab(id);
              }
            },
          }, h(ResearchIcon, { kind, size: 14 }), h('span', {}, label))))),

      h('div', { className: 'bioeyes-workbench-actions' },
        h('button', {
          type: 'button',
          className: capsuleClass,
          'aria-expanded': Boolean(shared.statusDrawerOpen),
          'aria-haspopup': 'dialog',
          'aria-label': `环境与后台状态：${capsuleLabel}`,
          onClick: () => researchStore.toggleStatusDrawer(),
        },
        h('span', { className: dotClass, 'aria-hidden': true }),
        h('span', {}, capsuleLabel)),
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: returnToConversation,
        }, '← 返回会话'))),

    // Shared Toast & Agent Request Feedback Bar
    (toast || agentRequestState || overviewError || approvals.visible.length > 0) && h('div', { className: 'bioeyes-workbench-toast-wrap bioeyes-stack' },
      overviewError && h('p', { role: 'alert', style: { margin: 0 } }, overviewError),
      toast && h(ToastBanner, {
        toast,
        onDismiss: () => setToast(null),
        actionLabel: toast.showReturn ? '返回会话查看' : undefined,
        onAction: toast.showReturn ? returnToConversation : undefined,
      }),
      agentRequestState?.status === 'sending' && h('p', { role: 'status', className: 'bioeyes-notice', style: { margin: 0 } },
        '正在将参考资料发送到当前会话…'),
      h(ResearchApprovalFeedback, { approvals: approvals.visible, onOpenConversation: returnToConversation, onAcknowledge: approvals.acknowledge })),

    h('main', { className: 'bioeyes-workbench-body' },
      activeTab === 'experiments'
        ? h(ExperimentsPage, {
          sessionId,
          overview,
          activeSessionStatus,
          activeResearchEnabled,
          activeSessionCwd,
          selectedBatchId: shared.selectedBatchId,
          selectedBatchSessionId: shared.selectedBatchSessionId,
          effectiveSshSessionId,
          batchesRev,
          manualRefresh,
          actionBusy,
          requestBusy: agentRequestState?.status === 'sending',
          isApprovalPending: approvals.isPending,
          onRequestConfirm: setConfirmState,
          onSubmitAgentRequest: approvals.submit,
          onSendToChat: handleSendToChat,
          onFetchJobLog: fetchJobLog,
          onOpenBatchOutputFile: handleOpenBatchOutputFile,
          onReturnToConversation: returnToConversation,
        })
        : activeTab === 'files'
          ? h(FilesPage, {
            sessionId,
            overview,
            bridge,
            activeResearchEnabled,
            shared,
            effectiveBatchId,
            effectiveSshSessionId,
            clusterRev,
            filesRev,
            transfersRev,
            manualRefresh,
            requestBusy: agentRequestState?.status === 'sending',
            onBridgeUpdated: handleBridgeUpdated,
            onRefresh: refresh,
            onShowToast: showToast,
            onRequestConfirm: setConfirmState,
            onSubmitAgentRequest: approvals.submit,
            onSendToChat: handleSendToChat,
            onFetchJobLog: fetchJobLog,
          })
          : h(LibraryPage, {
            sessionId,
            overview,
            bridge,
            activeResearchEnabled,
            activeProjectId,
            activeSessionCwd,
            shared,
            resourcesRev,
            manualRefresh,
            actionBusy,
            requestBusy: agentRequestState?.status === 'sending',
            onBridgeUpdated: handleBridgeUpdated,
            onRefresh: refresh,
            onShowToast: showToast,
            onRequestConfirm: setConfirmState,
            onSendToChat: handleSendToChat,
          })),

    renderStatusDrawer(),

    h(ConfirmModal, {
      open: Boolean(confirmState),
      title: confirmState?.title,
      description: confirmState?.description,
      details: confirmState?.details,
      confirmLabel: confirmState?.confirmLabel,
      danger: confirmState?.danger,
      busy: actionBusy,
      onConfirm: runConfirmedAction,
      onCancel: () => setConfirmState(null),
    }));
}

export function apply(ctx) {
  applyResearchClient(ctx);
  ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'hpclaw',
    order: 24,
    label: () => WORKBENCH_NAME,
  }, Icon)), 'hpclaw: workbench entry');
  ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'hpclaw',
    inject: () => ({
      current: ctx.uiSession.adapter.current,
      returnToConversation: () => ctx.layout.selectPanel(null),
    }),
  }, Workbench)), 'hpclaw: workbench page');
}
