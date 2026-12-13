import React, { useEffect, useRef, useState } from 'react';
import {
  Badge,
  ConfirmModal,
  Line,
  RichFilePreview,
  TerminalEntriesList,
  ToastBanner,
  backendStatusInfo,
  batchRows,
  clipUtf8,
  ensureBackendSilently,
  errText,
  formatBytes,
  formatDateTime,
  formatSpeed,
  getJson,
  humanizeJobStatus,
  humanizeSshState,
  humanizeTransferState,
  postJson,
  postRawJson,
  rawText,
  safeBatchLabel,
  shortHash,
  statusTone,
  text,
  useMountedRef,
} from './research-client.mjs';
import { researchStore } from './research-client-store.mjs';

const h = React.createElement;
const LIST_PAGE_SIZE = 200;

function renderListMore(total, limit, onMore) {
  if (total <= limit) return null;
  return h('button', {
    type: 'button',
    className: 'bioeyes-btn-compact',
    onClick: onMore,
  }, `显示更多（${total - limit}）`);
}

const EMPTY_PROFILE_FORM = {
  profileId: '',
  name: '',
  group: '',
  host: '',
  port: '22',
  username: '',
  password: '',
  verificationCode: '',
  totpSecret: '',
  defaultRemotePath: '',
  saveProfile: true,
};

function parentRemotePath(remotePath) {
  if (!remotePath || remotePath === '/') return '/';
  const trimmed = String(remotePath).replace(/\/+$/, '');
  const idx = trimmed.lastIndexOf('/');
  return idx <= 0 ? '/' : trimmed.slice(0, idx);
}

function joinRemotePath(dir, itemName) {
  const base = String(dir || '/').replace(/\/+$/, '');
  return `${base || ''}/${String(itemName || '').replace(/^\/+/, '')}`.replace(/\/{2,}/g, '/');
}

function parentLocalPath(localDir) {
  const trimmed = String(localDir || '').replace(/[\\/]+$/, '');
  if (!trimmed || /^[A-Za-z]:$/.test(trimmed)) return trimmed ? `${trimmed}\\` : '';
  const idx = Math.max(trimmed.lastIndexOf('\\'), trimmed.lastIndexOf('/'));
  if (idx < 0) return trimmed;
  if (idx === 0) return '/';
  const parent = trimmed.slice(0, idx);
  return /^[A-Za-z]:$/.test(parent) ? `${parent}\\` : parent;
}

function joinLocalPath(dir, itemName) {
  const base = String(dir || '').replace(/[\\/]+$/, '');
  const sep = base.includes('\\') || /^[A-Za-z]:/.test(base) ? '\\' : '/';
  return base ? `${base}${sep}${itemName}` : itemName;
}

function sortFileEntries(entries) {
  return [...entries].sort((a, b) => {
    const aDir = a?.kind === 'directory' || a?.type === 'directory';
    const bDir = b?.kind === 'directory' || b?.type === 'directory';
    if (aDir && !bDir) return -1;
    if (!aDir && bDir) return 1;
    return String(a?.name || '').localeCompare(String(b?.name || ''), 'zh-CN', { numeric: true, sensitivity: 'base' });
  });
}

// 传输冲突识别（防御式）：后端队列在不同版本里可能给出 state==='conflict'、
// conflict / pendingConflict 字段、conflictOutcome==='skipped'、preservedExisting，
// 或仅用 error 文本说明目标已存在。识别不到任何信号就不展示冲突操作，避免臆造接口。
const TRANSFER_CONFLICT_STATES = ['conflict', 'conflicted', 'pending-conflict', 'pending_conflict', 'awaiting-conflict'];
const TRANSFER_CONFLICT_ERROR_PATTERN = /TRANSFER_TARGET_EXISTS|EEXIST|already exists|目标文件已存在|同名文件|文件已存在|冲突/i;

function transferConflictInfo(task) {
  if (!task || typeof task !== 'object') return null;
  const state = typeof task.state === 'string' ? task.state : '';
  const stateHit = TRANSFER_CONFLICT_STATES.includes(state);
  const rawFlag = task.conflict ?? task.pendingConflict ?? task.hasConflict ?? task.pending_conflict;
  const flagHit = rawFlag === true
    || (rawFlag && typeof rawFlag === 'object')
    || (typeof rawFlag === 'string' && rawFlag.trim() !== ''
      && !['none', 'false', '0', 'resolved'].includes(rawFlag.trim().toLowerCase()));
  const outcome = typeof task.conflictOutcome === 'string' ? task.conflictOutcome : '';
  const outcomeHit = outcome === 'skipped' || task.preservedExisting === true;
  const message = String(
    task.error
    || task.message
    || (rawFlag && typeof rawFlag === 'object' ? rawFlag.message : '')
    || '',
  );
  const messageHit = TRANSFER_CONFLICT_ERROR_PATTERN.test(message);
  if (!stateHit && !flagHit && !outcomeHit && !messageHit) return null;
  const detail = typeof rawFlag === 'string'
    ? rawFlag
    : (rawFlag?.message || rawFlag?.detail || rawFlag?.reason
      || task.conflictReason || task.conflictMessage || '');
  return {
    state: stateHit ? state : '',
    outcome,
    preserved: task.preservedExisting === true,
    summary: String(detail || message || '目标位置已存在同名文件，本次传输未覆盖原文件。'),
  };
}

// 覆盖只在「可重新发起的上传/下载」上可用：远端复制等方向没有对应重发接口，直接隐藏按钮。
function canOverwriteTransferConflict(task) {
  if (!task || typeof task !== 'object') return false;
  const direction = task.direction === 'upload' || task.direction === 'download' ? task.direction : '';
  return Boolean(direction && task.localPath && task.remotePath);
}

function isFailedJobStatus(status) {
  return ['EXIT', 'F', 'TO', 'CA', 'failed', 'error', 'cancelled'].includes(String(status || ''));
}

function isRunningJobStatus(status) {
  const value = String(status || '').trim().toUpperCase();
  return value === 'RUN' || value === 'R' || value === 'RUNNING';
}

export function FilesPage({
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
  requestBusy,
  onBridgeUpdated,
  onRefresh,
  onShowToast,
  onRequestConfirm,
  onSubmitAgentRequest,
  onSendToChat,
  onFetchJobLog,
}) {
  const mountedRef = useMountedRef();
  const bridgeInfo = backendStatusInfo(bridge);
  const allBatches = batchRows(overview);

  // Silent backend auto-ensure state (NO manual "启动后端" gate!)
  const [ensuringBackend, setEnsuringBackend] = useState(false);
  const [ensureError, setEnsureError] = useState('');
  const ensureAttemptedRef = useRef(false);

  // Cluster & SSH + Session-Stamped Live Jobs state
  const [sshData, setSshData] = useState(null);
  const [sshLoading, setSshLoading] = useState(false);
  const [sshError, setSshError] = useState('');
  const [sshBusy, setSshBusy] = useState(false);
  const [sshNotice, setSshNotice] = useState(null);
  const schedulerRequestRef = useRef(0);
  const [jobsDrawerOpen, setJobsDrawerOpen] = useState(false);
  const [clusterJobsState, setClusterJobsState] = useState({
    sshSessionId: '',
    jobs: [],
    processes: [],
    scheduler: null,
    jobsError: '',
    loaded: false,
  });
  const [clusterJobLog, setClusterJobLog] = useState({
    sshSessionId: '',
    jobId: '',
    jobName: '',
    mode: 'tail',
    loading: false,
    error: '',
    data: null,
  });

  // On-demand SSH Modal form + Host-Key fingerprint prompt
  const [showAddForm, setShowAddForm] = useState(false);
  const [profileForm, setProfileForm] = useState(EMPTY_PROFILE_FORM);
  const [profileConnectCodes, setProfileConnectCodes] = useState({});
  const [profileConnectPasswords, setProfileConnectPasswords] = useState({});
  const [hostKeyPrompt, setHostKeyPrompt] = useState(null);

  // Dual-Pane Local Workspace state
  const [localViewMode, setLocalViewMode] = useState('list'); // 'list' | 'trash'
  const [localDir, setLocalDir] = useState('');
  const [localDirDraft, setLocalDirDraft] = useState('');
  const [localData, setLocalData] = useState(null);
  const [localTrashData, setLocalTrashData] = useState(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [localBusy, setLocalBusy] = useState(false);
  const [selectedLocalEntry, setSelectedLocalEntry] = useState(null);
  const [localPreview, setLocalPreview] = useState(null);
  const [localInlineOp, setLocalInlineOp] = useState(null);
  const [localFileSearch, setLocalFileSearch] = useState('');

  // Center Pane Remote / Batch Files state
  const [filesMode, setFilesMode] = useState(() => (
    shared.selectedPreviewFile?.source === 'batch' || shared.filesModeRequest?.mode === 'batch'
      ? 'batch'
      : 'remote'
  ));
  const [batchFileDraft, setBatchFileDraft] = useState('');
  const [batchFilePath, setBatchFilePath] = useState('');
  const [batchListing, setBatchListing] = useState(null);
  const [remotePathDraft, setRemotePathDraft] = useState('');
  const [remotePath, setRemotePath] = useState('');
  const [remotePreviewPath, setRemotePreviewPath] = useState('');
  const [remoteListing, setRemoteListing] = useState(null);
  const [selectedRemoteEntry, setSelectedRemoteEntry] = useState(null);
  const [remoteInlineOp, setRemoteInlineOp] = useState(null);
  const [remoteFileSearch, setRemoteFileSearch] = useState('');
  const [filesData, setFilesData] = useState(null);
  const [filesError, setFilesError] = useState('');
  const [filesLoading, setFilesLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const trustedTestHost = useRef(null);
  const [previewSource, setPreviewSource] = useState('remote'); // 'local' | 'remote'

  // Collapsible Terminal & Approved Command panel inside preview pane (batch-stamped!)
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalState, setTerminalState] = useState({ batchId: '', sessionId: '', entries: [], receipt: null });
  const [terminalError, setTerminalError] = useState('');
  const [terminalCommand, setTerminalCommand] = useState('');

  // Bottom Transfer Queue Strip state (session-stamped!) + Safe Transfer Confirmation Modal
  const [transfersExpanded, setTransfersExpanded] = useState(false);
  const [transfersState, setTransfersState] = useState({ sshSessionId: '', items: [], loaded: false, error: '' });
  const [transfersLoading, setTransfersLoading] = useState(false);
  const [transfersError, setTransfersError] = useState('');
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferConfirmModal, setTransferConfirmModal] = useState(null);
  const [transferBatchLabel, setTransferBatchLabel] = useState('');
  const [batchCancelConfirm, setBatchCancelConfirm] = useState(false);
  const [listLimit, setListLimit] = useState(LIST_PAGE_SIZE);

  const lastConsumedPreviewSeq = useRef(0);
  const lastConsumedModeSeq = useRef(0);
  const prevSshIdRef = useRef('');
  const prevBatchIdRef = useRef('');
  const latestSshIdRef = useRef('');
  const latestBatchIdRef = useRef('');
  const jobLogReqSeqRef = useRef(0);
  const jobLogAbortRef = useRef(null);
  const preflightSeqRef = useRef(0);
  const sshActionControllerRef = useRef(null);
  const localPreviewControllerRef = useRef(null);
  const preflightControllerRef = useRef(null);
  const transferActionControllerRef = useRef(null);

  function switchFilesMode(nextMode) {
    if (nextMode === filesMode) return;
    setFilesMode(nextMode);
    setFilesData(null);
    setFilesError('');
    setRemotePreviewPath('');
    setSelectedRemoteEntry(null);
    setRemoteInlineOp(null);
  }

  const allSshSessions = Array.isArray(sshData?.sessions)
    ? sshData.sessions
    : Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
  const sshProfiles = Array.isArray(sshData?.profiles)
    ? sshData.profiles
    : Array.isArray(overview?.ssh?.profiles) ? overview.ssh.profiles : [];
  const connectedSshSessions = allSshSessions.filter(s => !s.state || s.state === 'connected');
  const resolvedSshId = [effectiveSshSessionId, sshData?.selectedSessionId, connectedSshSessions[0]?.sessionId]
    .find(id => id && connectedSshSessions.some(s => s.sessionId === id)) || '';
  const selectedSession = allSshSessions.find(s => s.sessionId === resolvedSshId) || null;
  const selectedBatch = allBatches.find(b => (b.batchId || b.id) === effectiveBatchId) || null;
  const batchBelongsToCurrentResearch = Boolean(
    activeResearchEnabled && selectedBatch && selectedBatch.sessionId === sessionId,
  );
  latestSshIdRef.current = resolvedSshId;
  latestBatchIdRef.current = effectiveBatchId;

  // Silent auto-ensure backend whenever entering ② 集群与文件 if bridge is not ready
  async function ensureBackendNow() {
    if (bridgeInfo.phase === 'ready') return true;
    setEnsuringBackend(true);
    setEnsureError('');
    try {
      const result = await ensureBackendSilently(bridge);
      if (!mountedRef.current) return false;
      if (result?.bridge) onBridgeUpdated?.(result.bridge);
      return true;
    } catch (error) {
      if (!mountedRef.current) return false;
      setEnsureError(errText(error));
      return false;
    } finally {
      if (mountedRef.current) setEnsuringBackend(false);
    }
  }

  useEffect(() => {
    if (bridgeInfo.phase === 'ready') {
      ensureAttemptedRef.current = false;
      setEnsureError('');
      return;
    }
    if (ensureAttemptedRef.current) return;
    ensureAttemptedRef.current = true;
    void ensureBackendNow();
  }, [bridgeInfo.phase]);

  // Consume shared filesModeRequest navigation intent (from Right Sidebar「全部文件」OR ① 实验台「查看全部产物」)
  useEffect(() => {
    const req = shared.filesModeRequest;
    if (!req || req.seq === lastConsumedModeSeq.current) return;
    lastConsumedModeSeq.current = req.seq;
    if (req.mode === 'batch' || req.mode === 'remote') {
      setFilesMode(req.mode);
      setFilesError('');
      setTerminalOpen(false);
      if (req.mode === 'batch' && (req.clearPreview || !shared.selectedPreviewFile)) {
        setBatchFileDraft('');
        setBatchFilePath('');
        setRemotePreviewPath('');
        setLocalPreview(null);
        setPreviewSource('remote');
        setSelectedRemoteEntry(null);
        setFilesData(null);
        setBatchListing(null);
      }
    }
  }, [shared.filesModeRequest, shared.selectedPreviewFile]);

  // Consume cross-surface preview jump requests (from ① 实验台 DAG or Right Cockpit 关键产物)
  useEffect(() => {
    const req = shared.selectedPreviewFile;
    if (!req || req.seq === lastConsumedPreviewSeq.current) return;
    lastConsumedPreviewSeq.current = req.seq;
    setTerminalOpen(false);
    if (req.source === 'batch') {
      setFilesMode('batch');
      setLocalPreview(null);
      setPreviewSource('remote');
      setBatchFileDraft(req.path || '');
      setBatchFilePath(req.path || '');
    } else if (req.source === 'remote') {
      setFilesMode('remote');
      setLocalPreview(null);
      setPreviewSource('remote');
      setRemotePreviewPath(req.path || '');
    } else if (req.source === 'local' && req.path) {
      void handleLocalPreview({ path: req.path });
    }
  }, [shared.selectedPreviewFile]);

  // Reset stale remote, jobs, job-log, transfers & pending transfer modal IMMEDIATELY on SSH session switch
  useEffect(() => {
    const prev = prevSshIdRef.current;
    prevSshIdRef.current = resolvedSshId;
    if (prev !== resolvedSshId) {
      jobLogAbortRef.current?.abort();
      jobLogAbortRef.current = null;
      jobLogReqSeqRef.current += 1;
      preflightSeqRef.current += 1;
      setClusterJobsState({
        sshSessionId: resolvedSshId,
        jobs: [],
        processes: [],
        scheduler: null,
        jobsError: '',
        loaded: false,
      });
      setClusterJobLog({
        sshSessionId: '',
        jobId: '',
        jobName: '',
        mode: 'tail',
        loading: false,
        error: '',
        data: null,
      });
      setTransfersState({ sshSessionId: resolvedSshId, items: [], loaded: false, error: '' });
      setTransfersError('');
      setTransferConfirmModal(null);
      setTransferBatchLabel('');
      setBatchCancelConfirm(false);
    }
    if (prev && prev !== resolvedSshId) {
      const nextHome = selectedSession?.home || '';
      setRemotePath(nextHome);
      setRemotePathDraft(nextHome);
      setRemoteListing(null);
      setRemotePreviewPath('');
      setSelectedRemoteEntry(null);
      setRemoteInlineOp(null);
      if (filesMode === 'remote') setFilesData(null);
    }
  }, [resolvedSshId]);

  // Cleanup any in-flight job log request on unmount
  useEffect(() => () => {
    jobLogAbortRef.current?.abort();
    jobLogAbortRef.current = null;
    sshActionControllerRef.current?.abort();
    localPreviewControllerRef.current?.abort();
    preflightControllerRef.current?.abort();
    transferActionControllerRef.current?.abort();
  }, []);

  // Auto-expand the add-cluster form when the SSH modal opens with 0 saved profiles
  useEffect(() => {
    if (shared.sshModalOpen && sshProfiles.length === 0) {
      setShowAddForm(true);
    }
  }, [shared.sshModalOpen, sshProfiles.length]);

  // Reset stale batch listing & preview when switching from one batch to another
  useEffect(() => {
    const prev = prevBatchIdRef.current;
    prevBatchIdRef.current = effectiveBatchId;
    if (prev && prev !== effectiveBatchId) {
      setBatchListing(null);
      const previewTargetsNewBatch = Boolean(
        shared.selectedPreviewFile?.source === 'batch' && shared.selectedPreviewFile.batchId === effectiveBatchId,
      );
      if (!previewTargetsNewBatch) {
        setBatchFilePath('');
        setBatchFileDraft('');
        if (filesMode === 'batch') setFilesData(null);
      }
    }
  }, [effectiveBatchId]);

  // Escape-to-close Transfer Confirmation Modal
  useEffect(() => {
    if (!transferConfirmModal) return undefined;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => {
      if (event?.key === 'Escape' && !transferConfirmModal.busy) {
        event.preventDefault?.();
        setTransferConfirmModal(null);
      }
    };
    target.addEventListener('keydown', onKeyDown);
    return () => { target.removeEventListener?.('keydown', onKeyDown); };
  }, [transferConfirmModal]);

  // Escape-to-close on-demand SSH Modal (when Host-Key or Transfer ConfirmModal is not open)
  useEffect(() => {
    if (!shared.sshModalOpen || hostKeyPrompt || transferConfirmModal) return undefined;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => {
      if (event?.key === 'Escape' && !sshBusy) {
        event.preventDefault?.();
        researchStore.setSshModalOpen(false);
      }
    };
    target.addEventListener('keydown', onKeyDown);
    return () => { target.removeEventListener?.('keydown', onKeyDown); };
  }, [shared.sshModalOpen, hostKeyPrompt, transferConfirmModal, sshBusy]);

  // Fetch SSH sessions, profiles & live jobs (strictly stamped with originating sshSessionId)
  useEffect(() => {
    if (bridgeInfo.phase !== 'ready') return undefined;
    let active = true;
    const controller = new AbortController();
    const reqSshId = resolvedSshId;
    const schedulerRequest = schedulerRequestRef.current;
    setSshLoading(true);
    setSshError('');
    setClusterJobsState(prev => (
      prev.sshSessionId === reqSshId
        ? prev
        : { sshSessionId: reqSshId, jobs: [], processes: [], scheduler: null, jobsError: '', loaded: false }
    ));
    getJson('global/ssh', reqSshId ? { sshSessionId: reqSshId } : {}, controller.signal).then(data => {
      if (!active || latestSshIdRef.current !== reqSshId || schedulerRequestRef.current !== schedulerRequest) return;
      setSshData(data);
      const respSshId = data?.sshSessionId ?? data?.selectedSessionId ?? reqSshId;
      if (!reqSshId || !respSshId || respSshId === reqSshId) {
        setClusterJobsState({
          sshSessionId: reqSshId,
          jobs: Array.isArray(data?.jobs) ? data.jobs : [],
          processes: Array.isArray(data?.processes) ? data.processes : [],
          scheduler: data?.scheduler || null,
          jobsError: data?.jobsError ? text(data.jobsError) : '',
          loaded: Boolean(reqSshId),
        });
      }
      setSshLoading(false);
    }).catch(error => {
      if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId && schedulerRequestRef.current === schedulerRequest) {
        const msg = errText(error);
        setSshError(msg);
        setClusterJobsState({
          sshSessionId: reqSshId,
          jobs: [],
          processes: [],
          scheduler: null,
          jobsError: msg,
          loaded: false,
        });
        setSshLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, [bridgeInfo.phase, resolvedSshId, clusterRev, manualRefresh]);

  // Fetch Local Workspace entries or trash (automatically once backend is ready)
  useEffect(() => {
    if (bridgeInfo.phase !== 'ready') return undefined;
    let active = true;
    const controller = new AbortController();
    setLocalLoading(true);
    setLocalError('');
    const query = localViewMode === 'trash'
      ? { mode: 'trash' }
      : { mode: 'list', dir: localDir || undefined };
    getJson('global/local-files', query, controller.signal).then(data => {
      if (!active) return;
      if (localViewMode === 'trash') {
        setLocalTrashData(data);
      } else {
        setLocalData(data);
        if (data?.dir && !localDir) {
          setLocalDir(data.dir);
          setLocalDirDraft(data.dir);
        }
      }
      setLocalLoading(false);
    }).catch(error => {
      if (active && !controller.signal.aborted) {
        setLocalError(errText(error));
        setLocalLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, [bridgeInfo.phase, localViewMode, localDir, filesRev, manualRefresh]);

  // Fetch Center Pane: Remote SSH Directory or Batch Output Scope
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setFilesError('');
    setFilesLoading(false);
    if (filesMode === 'batch') {
      if (!effectiveBatchId) {
        return () => { active = false; controller.abort(); };
      }
      const reqBatchId = effectiveBatchId;
      setFilesLoading(true);
      getJson('global/files', { batchId: reqBatchId }, controller.signal).then(data => {
        if (!active || latestBatchIdRef.current !== reqBatchId) return;
        setBatchListing({ batchId: reqBatchId, files: data?.files || [] });
        setFilesLoading(false);
      }).catch(error => {
        if (active && !controller.signal.aborted && latestBatchIdRef.current === reqBatchId) {
          setFilesError(errText(error));
          setFilesLoading(false);
        }
      });
    } else {
      if (bridgeInfo.phase !== 'ready' || !resolvedSshId) {
        setRemoteListing(null);
        return () => { active = false; controller.abort(); };
      }
      const reqSshId = resolvedSshId;
      const reqPath = remotePath || '';
      setFilesLoading(true);
      getJson('global/files', {
        sshSessionId: reqSshId,
        path: reqPath || undefined,
        preview: '0',
      }, controller.signal).then(data => {
        if (!active || latestSshIdRef.current !== reqSshId) return;
        const stamped = { ...data, mode: 'remote', sshSessionId: reqSshId, requestedPath: reqPath };
        setRemoteListing(stamped);
        if (data?.path && !remotePath) {
          setRemotePath(data.path);
          setRemotePathDraft(data.path);
        }
        setFilesLoading(false);
      }).catch(error => {
        if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId) {
          setFilesError(errText(error));
          setFilesLoading(false);
        }
      });
    }
    return () => { active = false; controller.abort(); };
  }, [bridgeInfo.phase, filesMode, effectiveBatchId, resolvedSshId, remotePath, filesRev, manualRefresh]);

  useEffect(() => {
    setPreviewError('');
    setFilesData(null);
    const batchMode = filesMode === 'batch';
    const requestedPath = batchMode ? batchFilePath : remotePreviewPath;
    const batchId = batchMode ? effectiveBatchId : '';
    const sshSessionId = batchMode ? '' : resolvedSshId;
    if (!requestedPath || (batchMode ? !batchId : !sshSessionId || bridgeInfo.phase !== 'ready')) return undefined;
    const controller = new AbortController();
    const params = batchMode ? { batchId, path: requestedPath } : { sshSessionId, path: requestedPath, preview: '1' };
    getJson('global/files', params, controller.signal).then(data => {
      if (!controller.signal.aborted) setFilesData({ ...data, mode: filesMode, batchId, sshSessionId, requestedPath });
    }).catch(error => {
      if (!controller.signal.aborted) setPreviewError(errText(error));
    });
    return () => controller.abort();
  }, [bridgeInfo.phase, filesMode, effectiveBatchId, resolvedSshId, batchFilePath, remotePreviewPath, filesRev, manualRefresh]);

  // Fetch Transfer Queue when backend ready + active SSH session (strictly stamped with sshSessionId)
  useEffect(() => {
    if (bridgeInfo.phase !== 'ready' || !resolvedSshId) {
      setTransfersState({ sshSessionId: '', items: [], loaded: false, error: '' });
      setTransfersLoading(false);
      setTransfersError('');
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    const reqSshId = resolvedSshId;
    setTransfersLoading(true);
    setTransfersError('');
    setTransfersState(prev => (
      prev.sshSessionId === reqSshId
        ? prev
        : { sshSessionId: reqSshId, items: [], loaded: false, error: '' }
    ));
    getJson('global/transfers', { sshSessionId: reqSshId }, controller.signal).then(data => {
      if (!active || latestSshIdRef.current !== reqSshId) return;
      if (data?.sshSessionId && data.sshSessionId !== reqSshId) return;
      const items = Array.isArray(data?.transfers)
        ? data.transfers.filter(item => item && (!item.sessionId || item.sessionId === reqSshId))
        : [];
      setTransfersState({ sshSessionId: reqSshId, items, loaded: true, error: '' });
      setTransfersLoading(false);
    }).catch(error => {
      if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId) {
        const msg = errText(error);
        setTransfersError(msg);
        setTransfersState({ sshSessionId: reqSshId, items: [], loaded: false, error: msg });
        setTransfersLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, [bridgeInfo.phase, resolvedSshId, transfersRev, manualRefresh]);

  // Fetch Batch Terminal records when terminal drawer is expanded (strictly stamped with batchId)
  useEffect(() => {
    const reqBatchId = effectiveBatchId;
    const reqSessionId = selectedBatch?.sessionId || '';
    setTerminalState({ batchId: reqBatchId, sessionId: reqSessionId, entries: [], receipt: null });
    if (!terminalOpen || !reqBatchId) {
      setTerminalError('');
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    setTerminalError('');
    getJson('global/terminal', { batchId: reqBatchId }, controller.signal).then(data => {
      if (!active || latestBatchIdRef.current !== reqBatchId) return;
      if (data?.batchId && data.batchId !== reqBatchId) return;
      setTerminalState({
        batchId: reqBatchId,
        sessionId: reqSessionId,
        entries: Array.isArray(data?.entries) ? data.entries : [],
        receipt: data?.receipt ?? null,
      });
    }).catch(error => {
      if (active && !controller.signal.aborted && latestBatchIdRef.current === reqBatchId) {
        setTerminalState({ batchId: reqBatchId, sessionId: reqSessionId, entries: [], receipt: null });
        setTerminalError(errText(error));
      }
    });
    return () => { active = false; controller.abort(); };
  }, [terminalOpen, effectiveBatchId, selectedBatch?.sessionId, filesRev, manualRefresh]);

  // ---------- SSH Action Handlers ----------

  async function runSshAction(payload, { successText = '', closeModalOnSuccess = false } = {}) {
    const actionOwnerSshId = payload.sshSessionId ? null : latestSshIdRef.current;
    const schedulerChange = ['set-scheduler', 'redetect-scheduler'].includes(payload.action);
    if (schedulerChange) {
      schedulerRequestRef.current++;
      if (latestSshIdRef.current === payload.sshSessionId) {
        setClusterJobsState(previous => ({ ...previous, jobs: [], processes: [], loaded: false, jobsError: '' }));
        jobLogAbortRef.current?.abort();
        jobLogReqSeqRef.current++;
        setClusterJobLog(previous => ({ ...previous, sshSessionId: '', data: null, loading: false }));
      }
    }
    setSshBusy(true);
    setSshNotice(null);
    setSshError('');
    sshActionControllerRef.current?.abort();
    const controller = new AbortController();
    sshActionControllerRef.current = controller;
    try {
      const { ok, status, data } = await postRawJson('global/ssh', payload, controller.signal);
      if (controller.signal.aborted || !mountedRef.current || (actionOwnerSshId !== null && latestSshIdRef.current !== actionOwnerSshId)) return null;
      if ((status === 428 && data?.code === 'HOST_FINGERPRINT_REQUIRED')
        || (status === 409 && data?.code === 'HOST_FINGERPRINT_MISMATCH')) {
        setHostKeyPrompt({
          mismatch: data.code === 'HOST_FINGERPRINT_MISMATCH',
          fingerprint: data.actual || data.fingerprint || '',
          expected: data.expected || '',
          error: data.error || '需要确认 SSH 主机指纹。',
          payload,
        });
        return null;
      }
      if (!ok) throw new Error(data?.error || 'SSH 操作失败');
      if (schedulerChange) {
        schedulerRequestRef.current++;
        if (Array.isArray(data.sessions)) setSshData(previous => ({ ...previous, sessions: data.sessions }));
      }
      if (data?.session?.sessionId) {
        researchStore.setSelectedSshSession(data.session.sessionId);
        if (data.session.home) {
          setRemotePath(data.session.home);
          setRemotePathDraft(data.session.home);
        }
      }
      if (data?.disconnected && shared.selectedSshSessionId === data.disconnected) {
        researchStore.setSelectedSshSession('');
      }
      const msg = successText || 'SSH 操作已完成。';
      setSshNotice({ tone: 'ok', message: msg });
      onShowToast('ok', msg);
      if (closeModalOnSuccess) researchStore.setSshModalOpen(false);
      researchStore.bumpRevision({ topic: 'ssh' });
      return data;
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current || (actionOwnerSshId !== null && latestSshIdRef.current !== actionOwnerSshId)) return null;
      const msg = errText(error);
      if (schedulerChange) {
        schedulerRequestRef.current++;
        researchStore.bumpRevision({ topic: 'ssh' });
      }
      setSshError(msg);
      if (schedulerChange || !shared.sshModalOpen) onShowToast('error', msg);
      return null;
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setSshBusy(false);
    }
  }

  async function handleAcceptHostKey() {
    if (!hostKeyPrompt) return;
    const orig = hostKeyPrompt.payload || {};
    const acceptPayload = {
      action: 'accept-host-key',
      fingerprint: hostKeyPrompt.fingerprint,
      ...(orig.profileId ? { profileId: orig.profileId } : {}),
      ...(orig.host ? { host: orig.host } : {}),
      ...(orig.port ? { port: Number(orig.port) || 22 } : {}),
      ...(orig.username ? { username: orig.username } : {}),
      ...(orig.password ? { password: orig.password } : {}),
      ...(orig.verificationCode ? { verificationCode: orig.verificationCode } : {}),
      ...(orig.totpSecret ? { totpSecret: orig.totpSecret } : {}),
      ...(orig.saveProfile !== undefined ? { saveProfile: orig.saveProfile } : {}),
      ...(orig.name ? { name: orig.name } : {}),
      ...(orig.group ? { group: orig.group } : {}),
      ...(orig.defaultRemotePath ? { defaultRemotePath: orig.defaultRemotePath } : {}),
      connect: orig.action !== 'test',
    };
    setHostKeyPrompt(null);
    const result = await runSshAction(acceptPayload, {
      successText: orig.action === 'test' ? '已验证主机指纹，连接测试通过。' : '主机指纹已信任并建立集群连接。',
      closeModalOnSuccess: orig.action !== 'test',
    });
    if (result?.accepted && orig.action === 'test' && !orig.profileId) {
      trustedTestHost.current = {
        host: String(orig.host).toLowerCase(), port: Number(orig.port) || 22,
        username: orig.username, fingerprint: hostKeyPrompt.fingerprint,
      };
    }
  }

  function buildAdhocPayload(action) {
    const host = profileForm.host.trim();
    const username = profileForm.username.trim();
    const portNum = Number(profileForm.port) || 22;
    const trimmedName = profileForm.name.trim();
    const trimmedGroup = profileForm.group.trim();
    const trimmedDir = profileForm.defaultRemotePath.trim();
    if (action === 'save-profile') {
      return {
        action: 'save-profile',
        profile: {
          ...(profileForm.profileId ? { id: profileForm.profileId } : {}),
          name: trimmedName || `${username}@${host}`,
          group: trimmedGroup || undefined,
          host,
          port: portNum,
          username,
          ...(profileForm.password ? { password: profileForm.password } : {}),
          ...(profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {}),
          ...(trimmedDir ? { defaultRemotePath: trimmedDir } : {}),
        },
      };
    }
    const canonicalProfileId = `${host.toLowerCase()}:${portNum}:${username}`;
    const savedMatch = profileForm.profileId
      ? sshProfiles.find(item => item.id === profileForm.profileId)
      : null;
    const reuseSavedProfile = Boolean(
      profileForm.profileId && (
        profileForm.profileId === canonicalProfileId
        || (savedMatch
          && String(savedMatch.host || '').toLowerCase() === host.toLowerCase()
          && (Number(savedMatch.port) || 22) === portNum
          && savedMatch.username === username)
      ),
    );
    if (reuseSavedProfile) {
      return {
        action,
        profileId: profileForm.profileId,
        ...(trimmedName ? { name: trimmedName } : {}),
        ...(trimmedGroup ? { group: trimmedGroup } : {}),
        ...(trimmedDir ? { defaultRemotePath: trimmedDir } : {}),
        ...(profileForm.password ? { password: profileForm.password } : {}),
        ...(profileForm.verificationCode.trim() ? { verificationCode: profileForm.verificationCode.trim() } : {}),
        ...(profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {}),
      };
    }
    const trusted = trustedTestHost.current;
    return {
      action,
      host,
      port: portNum,
      username,
      password: profileForm.password,
      ...(trusted && trusted.host === host.toLowerCase() && trusted.port === portNum && trusted.username === username
        ? { expectedFingerprint: trusted.fingerprint } : {}),
      ...(profileForm.verificationCode.trim() ? { verificationCode: profileForm.verificationCode.trim() } : {}),
      ...(profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {}),
      ...(action === 'connect' && profileForm.saveProfile ? {
        saveProfile: true,
        name: trimmedName || undefined,
        group: trimmedGroup || undefined,
        ...(trimmedDir ? { defaultRemotePath: trimmedDir } : {}),
      } : {}),
    };
  }

  async function handleClusterDropdownChange(value) {
    if (!value) return;
    if (value.startsWith('session:')) {
      const sid = value.slice('session:'.length);
      const sess = allSshSessions.find(s => s.sessionId === sid);
      researchStore.setSelectedSshSession(sid);
      setFilesMode('remote');
      if (sess?.home) {
        setRemotePath(sess.home);
        setRemotePathDraft(sess.home);
      }
      return;
    }
    if (value.startsWith('profile:')) {
      const pid = value.slice('profile:'.length);
      const profile = sshProfiles.find(p => p.id === pid);
      if (!profile) return;
      if (!profile.hasSavedPassword) {
        setProfileForm({
          ...EMPTY_PROFILE_FORM,
          profileId: profile.id,
          name: profile.name || '',
          group: profile.group || '',
          host: profile.host || '',
          port: String(profile.port || 22),
          username: profile.username || '',
          defaultRemotePath: profile.defaultRemotePath || '',
        });
        setShowAddForm(true);
        researchStore.setSshModalOpen(true);
        return;
      }
      const ready = await ensureBackendNow();
      if (!ready) return;
      const result = await runSshAction(
        { action: 'connect', profileId: profile.id },
        { successText: `已连接到 ${profile.name || profile.host}` },
      );
      if (result) setFilesMode('remote');
    }
  }

  async function handleInspectClusterJobLog(job, mode = 'tail') {
    const jobId = String(job?.jobId || '');
    const reqSshId = resolvedSshId;
    if (
      !jobId
      || !reqSshId
      || !jobsReadyForSession
      || clusterJobsState.sshSessionId !== reqSshId
      || latestSshIdRef.current !== reqSshId
    ) {
      return;
    }
    const jobBelongsToCurrentSession = jobs.some(item => String(item?.jobId || '') === jobId)
      || (activeClusterJobLog && activeClusterJobLog.sshSessionId === reqSshId && activeClusterJobLog.jobId === jobId);
    if (!jobBelongsToCurrentSession) return;

    jobLogAbortRef.current?.abort();
    const controller = new AbortController();
    jobLogAbortRef.current = controller;
    const reqSeq = ++jobLogReqSeqRef.current;
    setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || '', mode, loading: true, error: '', data: null });
    try {
      const data = await onFetchJobLog({ jobId, mode, sshSessionId: reqSshId, signal: controller.signal });
      if (
        jobLogReqSeqRef.current !== reqSeq
        || controller.signal.aborted
        || latestSshIdRef.current !== reqSshId
      ) {
        return;
      }
      if ((data?.sshSessionId && data.sshSessionId !== reqSshId) || (data?.jobId && String(data.jobId) !== jobId)) {
        return;
      }
      setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || '', mode, loading: false, error: '', data });
    } catch (error) {
      if (
        jobLogReqSeqRef.current !== reqSeq
        || controller.signal.aborted
        || latestSshIdRef.current !== reqSshId
      ) {
        return;
      }
      setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || '', mode, loading: false, error: errText(error), data: null });
    }
  }

  // ---------- Local / Remote / Transfer Handlers ----------

  async function handlePickLocalDirectory() {
    setLocalBusy(true);
    setLocalError('');
    try {
      const res = await postJson('global/local-files', { action: 'pickDirectory' });
      if (!mountedRef.current) return;
      if (!res?.cancelled && res?.path) {
        setLocalViewMode('list');
        setLocalDir(res.path);
        setLocalDirDraft(res.path);
        setSelectedLocalEntry(null);
        researchStore.bumpRevision({ topic: 'files' });
        onShowToast('ok', `已授权并打开本地目录：${res.path}`);
      }
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast('error', `选择本地目录失败：${errText(error)}`);
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }

  async function handleLocalPreview(entry) {
    if (!entry?.path) return;
    localPreviewControllerRef.current?.abort();
    const controller = new AbortController();
    localPreviewControllerRef.current = controller;
    setLocalBusy(true);
    setLocalError('');
    try {
      const data = await getJson('global/local-files', { mode: 'preview', path: entry.path, ensure: 'true' }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      setLocalPreview(data?.preview || null);
      setPreviewSource('local');
      setTerminalOpen(false);
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setLocalError(errText(error));
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setLocalBusy(false);
    }
  }

  async function handleLocalInlineSubmit(event) {
    event.preventDefault();
    if (!localInlineOp) return;
    const nameVal = localInlineOp.draft.trim();
    if (!nameVal) return;
    setLocalBusy(true);
    setLocalError('');
    try {
      const currentDir = localData?.dir || localDir || '';
      if (localInlineOp.kind === 'mkdir') {
        await postJson('global/local-files', { action: 'mkdir', parentDir: currentDir, name: nameVal });
        if (!mountedRef.current) return;
        onShowToast('ok', `已创建本地目录：${nameVal}`);
      } else if (localInlineOp.kind === 'rename' && localInlineOp.targetPath) {
        const parent = parentLocalPath(localInlineOp.targetPath);
        const to = joinLocalPath(parent, nameVal);
        await postJson('global/local-files', { action: 'rename', from: localInlineOp.targetPath, to });
        if (!mountedRef.current) return;
        onShowToast('ok', `已重命名为：${nameVal}`);
      }
      if (!mountedRef.current) return;
      setLocalInlineOp(null);
      researchStore.bumpRevision({ topic: 'files' });
    } catch (error) {
      if (!mountedRef.current) return;
      setLocalError(errText(error));
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }

  async function handleRestoreTrash(id) {
    setLocalBusy(true);
    setLocalError('');
    try {
      const res = await postJson('global/local-files', { action: 'restoreTrash', id });
      if (!mountedRef.current) return;
      onShowToast('ok', `已还原到本地路径：${res?.path || '原位置'}`);
      researchStore.bumpRevision({ topic: 'files' });
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast('error', `还原失败：${errText(error)}`);
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }

  async function handleRemoteInlineSubmit(event) {
    event.preventDefault();
    if (!remoteInlineOp || !resolvedSshId) return;
    const nameVal = remoteInlineOp.draft.trim();
    if (!nameVal) return;
    setFilesError('');
    try {
      const currentRemote = remoteListing?.path || filesData?.path || remotePath || '/';
      if (remoteInlineOp.kind === 'mkdir') {
        await postJson('global/remote-files', { action: 'mkdir', sshSessionId: resolvedSshId, parentPath: currentRemote, name: nameVal });
        if (!mountedRef.current) return;
        onShowToast('ok', `已创建远端目录：${nameVal}`);
      } else if (remoteInlineOp.kind === 'rename' && remoteInlineOp.targetPath) {
        const parent = parentRemotePath(remoteInlineOp.targetPath);
        const to = joinRemotePath(parent, nameVal);
        await postJson('global/remote-files', { action: 'rename', sshSessionId: resolvedSshId, from: remoteInlineOp.targetPath, to });
        if (!mountedRef.current) return;
        onShowToast('ok', `已将远端条目重命名为：${nameVal}`);
      }
      if (!mountedRef.current) return;
      setRemoteInlineOp(null);
      researchStore.bumpRevision({ topic: 'files' });
    } catch (error) {
      if (!mountedRef.current) return;
      setFilesError(errText(error));
    }
  }

  async function requestTransferWithPreflight({ direction, localPath, remotePath, fileName, totalBytes }) {
    const reqSshId = resolvedSshId;
    if (!reqSshId || !localPath || !remotePath) return;
    const reqSeq = ++preflightSeqRef.current;
    const fallbackCluster = {
      sshSessionId: reqSshId,
      host: selectedSession?.host || '',
      port: Number(selectedSession?.port) || 22,
      username: selectedSession?.username || '',
      hostKeyFingerprint: selectedSession?.hostKeyFingerprint || '',
    };
    preflightControllerRef.current?.abort();
    const controller = new AbortController();
    preflightControllerRef.current = controller;
    setTransferBusy(true);
    setTransfersError('');
    try {
      const preflight = await postJson('global/transfers', {
        action: 'preflight',
        direction,
        sshSessionId: reqSshId,
        localPath,
        remotePath,
      }, controller.signal);
      if (preflightSeqRef.current !== reqSeq || latestSshIdRef.current !== reqSshId) return;
      if (controller.signal.aborted || !mountedRef.current) return;
      setTransferConfirmModal({
        direction,
        sshSessionId: preflight?.sshSessionId || reqSshId,
        profileId: selectedSession?.profileId || '',
        localPath: preflight?.localPath || localPath,
        remotePath: preflight?.remotePath || remotePath,
        totalBytes,
        fileName,
        cluster: {
          ...fallbackCluster,
          ...(preflight?.cluster && typeof preflight.cluster === 'object' ? preflight.cluster : {}),
        },
        exists: Boolean(preflight?.exists),
        existingEntry: preflight?.existingEntry || null,
        suggestedRenamePath: preflight?.suggestedRenamePath || null,
        conflictPolicy: 'skip', // ALWAYS default to preserve existing target!
        busy: false,
      });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && preflightSeqRef.current === reqSeq && latestSshIdRef.current === reqSshId) {
        onShowToast('error', `传输预检失败：${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted && preflightSeqRef.current === reqSeq) {
        setTransferBusy(false);
      }
    }
  }

  async function handleEnqueueUpload() {
    if (!resolvedSshId || !selectedLocalEntry?.path) return;
    const targetDir = remoteListing?.path || filesData?.path || remotePath || selectedSession?.home || '/';
    const fileName = selectedLocalEntry.name || selectedLocalEntry.path.split(/[\\/]/).at(-1);
    const remoteTarget = joinRemotePath(targetDir, fileName);
    await requestTransferWithPreflight({
      direction: 'upload',
      localPath: selectedLocalEntry.path,
      remotePath: remoteTarget,
      fileName,
      totalBytes: Number.isFinite(selectedLocalEntry.size) ? selectedLocalEntry.size : undefined,
    });
  }

  async function listLocalDirEntries(dirPath) {
    const data = await getJson('global/local-files', { mode: 'list', dir: dirPath });
    return Array.isArray(data?.entries) ? data.entries : [];
  }

  async function handleEnqueueUploadFolder() {
    const reqSshId = resolvedSshId;
    const startDir = localData?.dir || localDir;
    if (!reqSshId || !startDir) { onShowToast('error', '请先在左侧选择要上传的本地文件夹。'); return; }
    const targetDir = remoteListing?.path || filesData?.path || remotePath || selectedSession?.home || '/';
    const baseName = String(startDir).split(/[\\/]/).filter(Boolean).at(-1) || 'folder';
    const remoteBase = joinRemotePath(targetDir, baseName);
    const MAX_FILES = 500;
    const MAX_DEPTH = 8;
    let enqueued = 0;
    let failed = 0;
    let seen = 0;
    setTransferBusy(true);
    setTransfersError('');
    const walk = async (dirPath, rel, depth) => {
      if (depth > MAX_DEPTH) return;
      const entries = await listLocalDirEntries(dirPath);
      for (const entry of entries) {
        if (seen >= MAX_FILES) return;
        const isDir = entry?.kind === 'directory' || entry?.type === 'directory';
        const name = entry?.name || String(entry?.path || '').split(/[\\/]/).at(-1);
        if (!name) continue;
        const childRel = rel ? rel + '/' + name : name;
        if (isDir) {
          await walk(entry.path, childRel, depth + 1);
        } else {
          seen += 1;
          try {
            await postJson('global/transfers', {
              action: 'upload',
              sshSessionId: reqSshId,
              ...(selectedSession?.profileId ? { profileId: selectedSession.profileId } : {}),
              localPath: entry.path,
              remotePath: joinRemotePath(remoteBase, childRel),
              conflictPolicy: 'skip',
              ...(Number.isFinite(entry.size) ? { totalBytes: entry.size } : {}),
            });
            enqueued += 1;
          } catch {
            failed += 1;
          }
          if (mountedRef.current && seen % 10 === 0) onShowToast('ok', `文件夹上传：已入队 ${enqueued}/${seen}`);
        }
      }
    };
    try {
      await walk(startDir, '', 0);
    } catch (error) {
      if (mountedRef.current) setTransfersError(errText(error));
    } finally {
      if (mountedRef.current) {
        setTransferBusy(false);
        researchStore.bumpRevision({ topic: 'transfers' });
        if (failed > 0) onShowToast('error', `文件夹上传：入队 ${enqueued} 个，失败 ${failed} 个（上限 ${MAX_FILES}）`);
        else onShowToast('ok', `文件夹上传：已入队 ${enqueued} 个文件 → ${remoteBase}`);
      }
    }
  }

  async function handleEnqueueDownload() {
    if (!resolvedSshId || !selectedRemoteEntry?.path) return;
    const targetLocalDir = localData?.dir || localDir || localData?.defaultRoot || '';
    if (!targetLocalDir) {
      onShowToast('error', '请先在左侧本地工作区选择目标目录。');
      return;
    }
    const fileName = selectedRemoteEntry.name || selectedRemoteEntry.path.split('/').at(-1);
    const localTarget = joinLocalPath(targetLocalDir, fileName);
    await requestTransferWithPreflight({
      direction: 'download',
      localPath: localTarget,
      remotePath: selectedRemoteEntry.path,
      fileName,
      totalBytes: Number.isFinite(selectedRemoteEntry.size) ? selectedRemoteEntry.size : undefined,
    });
  }

  async function handleConfirmTransfer() {
    const modal = transferConfirmModal;
    if (!modal || modal.busy) return;
    if (!modal.sshSessionId || latestSshIdRef.current !== modal.sshSessionId) {
      setTransferConfirmModal(null);
      return;
    }
    const policy = ['skip', 'rename', 'overwrite'].includes(modal.conflictPolicy)
      ? modal.conflictPolicy
      : 'skip';
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferConfirmModal(prev => (prev ? { ...prev, busy: true } : null));
    setTransferBusy(true);
    setTransfersError('');
    try {
      const res = await postJson('global/transfers', {
        action: modal.direction,
        sshSessionId: modal.sshSessionId,
        ...(modal.profileId ? { profileId: modal.profileId } : {}),
        localPath: modal.localPath,
        remotePath: modal.remotePath,
        conflictPolicy: policy,
        ...(policy === 'overwrite' ? { confirmOverwrite: true } : {}),
        ...(Number.isFinite(modal.totalBytes) ? { totalBytes: modal.totalBytes } : {}),
      }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      const finalTarget = modal.direction === 'upload'
        ? (res?.transfer?.remotePath || modal.remotePath)
        : (res?.transfer?.localPath || modal.localPath);
      const verb = modal.direction === 'upload' ? '上传' : '下载';
      setTransferConfirmModal(null);
      onShowToast('ok', `已加入${verb}队列：${modal.fileName} → ${finalTarget}`);
      researchStore.bumpRevision({ topic: 'transfers' });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current) {
        setTransferConfirmModal(prev => (prev ? { ...prev, busy: false } : null));
        onShowToast('error', `发起${modal.direction === 'upload' ? '上传' : '下载'}失败：${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }

  async function handleTransferControl(action, taskOrId = null) {
    const reqSshId = resolvedSshId;
    if (
      !reqSshId
      || !transfersReadyForSession
      || transfersState.sshSessionId !== reqSshId
      || latestSshIdRef.current !== reqSshId
    ) {
      return;
    }
    let payload;
    if (action === 'clearCompleted') {
      const completedIds = transfers
        .filter(item => item && ['completed', 'cancelled'].includes(item.state) && (!item.sessionId || item.sessionId === reqSshId))
        .map(item => item.id)
        .filter(Boolean);
      if (completedIds.length === 0) return;
      payload = {
        action: 'clearCompleted',
        sshSessionId: reqSshId,
        transferIds: completedIds,
      };
    } else {
      const targetId = typeof taskOrId === 'string' ? taskOrId : taskOrId?.id;
      if (!targetId) return;
      const ownedTask = transfers.find(item => item && item.id === targetId);
      if (!ownedTask || (ownedTask.sessionId && ownedTask.sessionId !== reqSshId)) return;
      payload = {
        action,
        sshSessionId: reqSshId,
        transferId: ownedTask.id,
      };
    }
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    try {
      await postJson('global/transfers', payload, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      if (latestSshIdRef.current !== reqSshId) return;
      researchStore.bumpRevision({ topic: 'transfers' });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && latestSshIdRef.current === reqSshId) {
        onShowToast('error', `传输操作失败：${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }

  // 批量操作：全部重试 / 全部取消。复用单任务接口，逐条顺序调用，完成后统一刷新队列。
  async function handleTransferBatch(batchAction) {
    const reqSshId = resolvedSshId;
    if (
      !reqSshId
      || !transfersReadyForSession
      || transferBusy
      || transferBatchLabel
      || transfersState.sshSessionId !== reqSshId
      || latestSshIdRef.current !== reqSshId
    ) {
      return;
    }
    if (batchAction === 'clearCompleted') {
      await handleTransferControl('clearCompleted');
      return;
    }
    const action = batchAction === 'retryAll' ? 'retry' : 'cancel';
    const targets = transfers.filter(task => task && task.id
      && (!task.sessionId || task.sessionId === reqSshId)
      && (action === 'retry'
        ? ['failed', 'cancelled'].includes(task.state)
        : ['queued', 'running', 'paused', 'retrying'].includes(task.state)));
    if (targets.length === 0) return;
    const label = action === 'retry' ? '全部重试' : '全部取消';
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    setTransferBatchLabel(`${label} 0/${targets.length}`);
    setTransfersError('');
    let done = 0;
    let failed = 0;
    let firstError = '';
    try {
      for (let index = 0; index < targets.length; index += 1) {
        if (controller.signal.aborted || !mountedRef.current) break;
        if (latestSshIdRef.current !== reqSshId) break;
        try {
          await postJson('global/transfers', {
            action,
            sshSessionId: reqSshId,
            transferId: targets[index].id,
          }, controller.signal);
          done += 1;
        } catch (error) {
          failed += 1;
          if (!firstError) firstError = errText(error);
        }
        if (mountedRef.current && !controller.signal.aborted) {
          setTransferBatchLabel(`${label} ${index + 1}/${targets.length}`);
        }
      }
    } finally {
      if (mountedRef.current) {
        setTransferBusy(false);
        setTransferBatchLabel('');
      }
    }
    if (!mountedRef.current || controller.signal.aborted) return;
    if (done > 0) researchStore.bumpRevision({ topic: 'transfers' });
    if (failed > 0) {
      onShowToast('error', `${label}：成功 ${done} 项，失败 ${failed} 项${firstError ? `（${firstError}）` : ''}`);
    } else {
      onShowToast('ok', `${label}：已处理 ${done} 项传输任务。`);
    }
  }

  // 冲突处理：跳过=保留目标原文件（进行中则取消，终态则清理记录）；
  // 覆盖=按现有上传/下载接口以 conflictPolicy:'overwrite' + confirmOverwrite:true 重新发起。
  async function handleTransferConflictResolve(task, resolution) {
    const reqSshId = resolvedSshId;
    if (!task || !task.id || !reqSshId || !transfersReadyForSession || transferBusy) return;
    if (transfersState.sshSessionId !== reqSshId || latestSshIdRef.current !== reqSshId) return;
    if (task.sessionId && task.sessionId !== reqSshId) return;
    const active = ['queued', 'running', 'paused', 'retrying'].includes(task.state);
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    setTransfersError('');
    try {
      if (resolution === 'skip') {
        if (active) {
          await postJson('global/transfers', {
            action: 'cancel',
            sshSessionId: reqSshId,
            transferId: task.id,
          }, controller.signal);
          if (controller.signal.aborted || !mountedRef.current) return;
          researchStore.bumpRevision({ topic: 'transfers' });
          onShowToast('ok', '已跳过该传输：目标位置的原文件保持不变。');
        } else if (['failed', 'cancelled'].includes(task.state)) {
          await postJson('global/transfers', {
            action: 'remove',
            sshSessionId: reqSshId,
            transferId: task.id,
          }, controller.signal);
          if (controller.signal.aborted || !mountedRef.current) return;
          researchStore.bumpRevision({ topic: 'transfers' });
          onShowToast('ok', '已保留目标位置的原文件，并清理这条冲突任务记录。');
        } else {
          onShowToast('ok', '已保留目标位置的原文件，未覆盖任何内容。');
        }
        return;
      }
      const direction = task.direction === 'upload' ? 'upload' : task.direction === 'download' ? 'download' : '';
      if (!direction || !task.localPath || !task.remotePath) {
        onShowToast('error', '该任务缺少可重新发起的路径信息，无法执行覆盖；请先移除记录后重新发起传输。');
        return;
      }
      if (active) {
        try {
          await postJson('global/transfers', {
            action: 'cancel',
            sshSessionId: reqSshId,
            transferId: task.id,
          }, controller.signal);
        } catch {
          // 旧任务取消失败不阻塞按覆盖策略重新发起。
        }
      }
      const totalBytes = Number(task.totalBytes);
      await postJson('global/transfers', {
        action: direction,
        sshSessionId: reqSshId,
        localPath: task.localPath,
        remotePath: task.remotePath,
        conflictPolicy: 'overwrite',
        confirmOverwrite: true,
        ...(Number.isFinite(totalBytes) && totalBytes > 0 ? { totalBytes } : {}),
      }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      researchStore.bumpRevision({ topic: 'transfers' });
      const nameHint = String(direction === 'upload' ? task.localPath : task.remotePath || '')
        .split(/[\\/]/).at(-1) || task.id;
      onShowToast('ok', `已按「覆盖」策略重新发起${direction === 'upload' ? '上传' : '下载'}：${nameHint}`);
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && latestSshIdRef.current === reqSshId) {
        onShowToast('error', `冲突处理失败：${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }

  // ---------- Derived Data (strictly session- and batch-scoped) ----------

  const jobsReadyForSession = Boolean(
    resolvedSshId
    && !sshLoading
    && clusterJobsState.loaded
    && clusterJobsState.sshSessionId === resolvedSshId,
  );
  const jobs = jobsReadyForSession ? clusterJobsState.jobs : [];
  const processes = jobsReadyForSession ? clusterJobsState.processes : [];
  const jobsError = (resolvedSshId && clusterJobsState.sshSessionId === resolvedSshId)
    ? clusterJobsState.jobsError
    : '';
  const activeClusterJobLog = (
    resolvedSshId
    && clusterJobLog.jobId
    && clusterJobLog.sshSessionId === resolvedSshId
  ) ? clusterJobLog : null;
  const jobLogText = activeClusterJobLog?.data?.output || activeClusterJobLog?.data?.log || '';
  const connectedKeys = new Set(
    allSshSessions.map(s => `${String(s.host || '').toLowerCase()}:${Number(s.port) || 22}:${s.username}`),
  );
  const unconnectedProfiles = sshProfiles.filter(
    p => !connectedKeys.has(`${String(p.host || '').toLowerCase()}:${Number(p.port) || 22}:${p.username}`),
  );

  const drives = Array.isArray(localData?.drives)
    ? localData.drives
    : Array.isArray(localTrashData?.drives) ? localTrashData.drives : [];
  const localEntries = sortFileEntries(Array.isArray(localData?.entries) ? localData.entries : []);
  const localFileQuery = localFileSearch.trim().toLowerCase();
  const visibleLocalEntries = localFileQuery
    ? localEntries.filter(entry => (
      String(entry?.name || '').toLowerCase().includes(localFileQuery)
      || String(entry?.path || '').toLowerCase().includes(localFileQuery)
    ))
    : localEntries;
  const trashEntries = Array.isArray(localTrashData?.trash) ? localTrashData.trash : [];
  const currentLocalDir = localData?.dir || localDir || localData?.defaultRoot || '';

  const fallbackBatchScopeFiles = (Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : [])
    .flatMap(step => (Array.isArray(step?.plan?.outputScope) ? step.plan.outputScope : []).map(file => ({ path: file, step: step.id || '' })));
  const batchFiles = batchListing?.batchId === effectiveBatchId && batchListing.files.length
    ? batchListing.files : fallbackBatchScopeFiles;
  const currentListing = remoteListing?.sshSessionId === resolvedSshId ? remoteListing : null;
  const remoteEntries = sortFileEntries(Array.isArray(currentListing?.entries) ? currentListing.entries : []);
  const remoteFileQuery = remoteFileSearch.trim().toLowerCase();
  const visibleRemoteEntries = remoteFileQuery
    ? remoteEntries.filter(entry => (
      String(entry?.name || '').toLowerCase().includes(remoteFileQuery)
      || String(entry?.path || '').toLowerCase().includes(remoteFileQuery)
    ))
    : remoteEntries;
  const currentRemoteDir = currentListing?.path || remotePath || '/';
  useEffect(() => setListLimit(LIST_PAGE_SIZE), [resolvedSshId, currentLocalDir, currentRemoteDir, filesMode, effectiveBatchId]);
  const remoteHome = currentListing?.home || selectedSession?.home || '/';

  const remoteOrBatchPreview = filesMode === 'batch'
    ? (batchFilePath && filesData?.mode === 'batch' && filesData.batchId === effectiveBatchId && filesData.requestedPath === batchFilePath ? filesData.preview || null : null)
    : (remotePreviewPath && filesData?.mode === 'remote' && filesData.sshSessionId === resolvedSshId && filesData.requestedPath === remotePreviewPath ? filesData.preview || null : null);
  const showLocalPreview = previewSource === 'local' && Boolean(localPreview);
  const activePreview = showLocalPreview ? localPreview : (remoteOrBatchPreview || localPreview);
  const activePreviewTitle = showLocalPreview
    ? (localPreview?.path || '本地文件预览')
    : (remoteOrBatchPreview
      ? (filesMode === 'batch' ? batchFilePath : remotePreviewPath)
      : (localPreview?.path || '文件预览'));

  const verifiedTerminalEntries = (
    effectiveBatchId
    && terminalState.batchId === effectiveBatchId
  ) ? terminalState.entries : [];
  const verifiedTerminalReceipt = (
    effectiveBatchId
    && terminalState.batchId === effectiveBatchId
  ) ? terminalState.receipt : null;

  const transfersReadyForSession = Boolean(
    resolvedSshId
    && !transfersLoading
    && !transfersError
    && transfersState.loaded
    && transfersState.sshSessionId === resolvedSshId,
  );
  const transfers = transfersReadyForSession
    ? transfersState.items.filter(t => t && (!t.sessionId || t.sessionId === resolvedSshId))
    : [];
  const activeTransfers = transfers.filter(t => ['queued', 'running', 'retrying'].includes(t.state));
  const pausedTransfers = transfers.filter(t => t.state === 'paused');
  const retryableTransfers = transfers.filter(t => ['failed', 'cancelled'].includes(t.state));
  const cancellableTransfers = transfers.filter(t => ['queued', 'running', 'paused', 'retrying'].includes(t.state));
  const completedTransfers = transfers.filter(t => ['completed', 'cancelled'].includes(t.state));
  const leadTransfer = activeTransfers[0] || pausedTransfers[0] || transfers[0] || null;
  const hasCompletedTransfers = transfersReadyForSession && transfers.some(t => ['completed', 'cancelled'].includes(t.state));
  const transferBatchBusy = transferBusy || Boolean(transferBatchLabel);

  // ---------- Render Sections ----------

  const renderClusterStrip = () => h('div', { className: 'bioeyes-cluster-strip', 'aria-label': '集群快捷栏' },
    h('div', { className: 'bioeyes-row' },
      h('span', { className: 'bioeyes-muted' }, '当前集群'),
      h('select', {
        value: resolvedSshId ? `session:${resolvedSshId}` : '',
        'aria-label': '选择集群',
        disabled: sshBusy || ensuringBackend,
        onChange: e => handleClusterDropdownChange(e.target.value),
      },
      !resolvedSshId && h('option', { value: '' },
        allSshSessions.length === 0 && unconnectedProfiles.length === 0
          ? '未连接集群（点击右侧添加）'
          : '选择要切换或连接的集群…'),
      ...allSshSessions.map(sess => h('option', {
        key: `s-${sess.sessionId}`,
        value: `session:${sess.sessionId}`,
      }, `● ${text(sess.username)}@${text(sess.host)}:${sess.port || 22}${sess.scheduler ? ` (${String(sess.scheduler).toUpperCase()})` : ''} · 已连接`)),
      ...unconnectedProfiles.map(prof => h('option', {
        key: `p-${prof.id}`,
        value: `profile:${prof.id}`,
      }, `○ ${text(prof.name || `${prof.username}@${prof.host}`)} (${text(prof.host)} · 未连接)`))),
      selectedSession?.hostKeyFingerprint && h('span', {
        className: 'bioeyes-badge bioeyes-mono',
        title: selectedSession.hostKeyFingerprint,
      }, `指纹 ${shortHash(selectedSession.hostKeyFingerprint, 14)}…`),
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        onClick: () => {
          setSshNotice(null);
          setSshError('');
          setShowAddForm(sshProfiles.length === 0);
          researchStore.setSshModalOpen(true);
        },
      }, '+ 添加/管理集群'),
      (ensuringBackend || sshLoading) && h('span', { className: 'bioeyes-row bioeyes-muted', role: 'status' },
        h('span', { className: 'bioeyes-spinner', 'aria-hidden': true }),
        ensuringBackend ? '正在按需启动集群连接服务…' : '正在同步集群状态…')),

    h('div', { className: 'bioeyes-row' },
      h('button', {
        type: 'button',
        className: jobsDrawerOpen ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
        'aria-expanded': jobsDrawerOpen,
        onClick: () => setJobsDrawerOpen(open => !open),
      }, `运行中作业 (${jobs.length})`),
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        onClick: onRefresh,
      }, '刷新'),
      jobs.length > listLimit && h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        onClick: () => setListLimit(value => value + LIST_PAGE_SIZE),
      }, `显示更多作业（${jobs.length - listLimit}）`)));

  const renderJobsMonitorBar = () => {
    const totalCount = jobs.length;
    const runningCount = jobs.filter(job => isRunningJobStatus(job?.status)).length;
    const recentJob = jobs[0] || null;
    const hasJobs = totalCount > 0;
    const summary = hasJobs
      ? `运行中 ${runningCount} / 共 ${totalCount}${recentJob ? ` · 最近：${rawText(recentJob.name || recentJob.jobId)} · ${humanizeJobStatus(recentJob.status)}` : ''}`
      : '暂无作业';
    return h('div', {
      className: 'bioeyes-cluster-strip',
      role: 'button',
      tabIndex: 0,
      'aria-label': '作业常驻监控条',
      'aria-expanded': jobsDrawerOpen,
      style: { cursor: 'pointer' },
      title: '点击打开作业抽屉',
      onClick: () => setJobsDrawerOpen(true),
      onKeyDown: event => {
        if (event?.key === 'Enter' || event?.key === ' ') {
          event.preventDefault();
          setJobsDrawerOpen(true);
        }
      },
    },
    h('div', { className: 'bioeyes-row', style: { gap: '8px' } },
      h('span', { className: 'bioeyes-muted' }, '作业监控'),
      jobsError
        ? h('span', { role: 'alert' }, text(jobsError))
        : h('span', {}, summary)),
    h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
      hasJobs && h(Badge, { tone: runningCount > 0 ? 'info' : 'neutral' }, `运行中 ${runningCount}`),
      hasJobs && h(Badge, { tone: 'neutral' }, `共 ${totalCount}`),
      h('span', { className: 'bioeyes-muted' }, jobsDrawerOpen ? '抽屉已展开' : '点击查看作业')));
  };

  const renderJobsDrawer = () => {
    if (!jobsDrawerOpen) return null;
    const activeScheduler = (jobsReadyForSession ? clusterJobsState.scheduler : null) || selectedSession?.scheduler || null;
    return h('div', { className: 'bioeyes-inline-drawer', 'aria-label': '集群运行中作业' },
      h('div', { className: 'bioeyes-row-between' },
        h('div', { className: 'bioeyes-row' },
          h('strong', {}, '运行中作业'),
          selectedSession && h('span', { className: 'bioeyes-muted' }, `${text(selectedSession.username)}@${text(selectedSession.host)}`),
          activeScheduler && h(Badge, { tone: 'info' }, String(activeScheduler).toUpperCase())),
        h('div', { className: 'bioeyes-row' },
          selectedSession && h('select', {
            'aria-label': '调度器选择',
            value: selectedSession.schedulerMode || 'auto',
            disabled: sshBusy || !jobsReadyForSession,
            onChange: event => {
              if (latestSshIdRef.current !== selectedSession.sessionId) return;
              const mode = event.target.value;
              void runSshAction({ action: mode === 'auto' ? 'redetect-scheduler' : 'set-scheduler',
                sshSessionId: selectedSession.sessionId, mode }, { successText: '已更新当前集群账号的调度器选择。' });
            },
          }, h('option', { value: 'auto' }, '自动检测'), h('option', { value: 'lsf' }, 'LSF'),
          h('option', { value: 'slurm' }, 'Slurm'), h('option', { value: 'pbs' }, 'PBS')),
          selectedSession && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: sshBusy || !jobsReadyForSession,
            onClick: () => runSshAction({ action: 'redetect-scheduler', sshSessionId: selectedSession.sessionId }, { successText: '已重新检测调度器。' }),
          }, '重检调度器'),
          h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: onRefresh }, '刷新作业'),
          h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setJobsDrawerOpen(false) }, '收起'))),

      !resolvedSshId && h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '连接并选择一个集群会话后，即可查看调度器实时作业队列。'),
      resolvedSshId && sshLoading && !jobsReadyForSession && h('p', { role: 'status', className: 'bioeyes-muted', style: { margin: 0 } }, '正在同步当前集群的调度器作业…'),
      resolvedSshId && jobsError && h('p', { role: 'alert', style: { margin: 0 } }, text(jobsError)),
      resolvedSshId && jobsReadyForSession && !jobsError && (jobs.length === 0
        ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '当前调度队列中没有活动作业。')
        : h('div', { className: 'bioeyes-table-wrap' },
          h('table', { className: 'bioeyes-table', 'aria-label': '集群作业列表' },
            h('thead', {}, h('tr', {}, h('th', {}, '作业 ID'), h('th', {}, '名称'), h('th', {}, '状态'), h('th', {}, '队列'), h('th', {}, '操作'))),
            h('tbody', {}, ...jobs.slice(0, listLimit).map((job, idx) => {
              const failed = isFailedJobStatus(job.status);
              return h('tr', { key: job.jobId || idx },
                h('td', { className: 'bioeyes-mono' }, rawText(job.jobId)),
                h('td', {}, rawText(job.name)),
                h('td', {}, h(Badge, { tone: statusTone(job.status) }, humanizeJobStatus(job.status))),
                h('td', {}, rawText(job.queue)),
                h('td', {}, h('div', { className: 'bioeyes-row' },
                  h('button', {
                    type: 'button',
                    className: 'bioeyes-btn-compact',
                    disabled: !jobsReadyForSession || (activeClusterJobLog?.loading && activeClusterJobLog.jobId === String(job.jobId)),
                    onClick: () => handleInspectClusterJobLog(job, 'tail'),
                  }, '查看日志'),
                  sessionId && h('button', {
                    type: 'button',
                    className: failed ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
                    disabled: requestBusy || !jobsReadyForSession,
                    onClick: () => {
                      if (!jobsReadyForSession || latestSshIdRef.current !== resolvedSshId) return;
                      return onSendToChat({
                        kind: 'cluster-job',
                        title: `集群作业 ${rawText(job.jobId)}（${humanizeJobStatus(job.status)}）`,
                        summary: `作业 ${rawText(job.name)} · 队列 ${rawText(job.queue)} · 状态 ${humanizeJobStatus(job.status)}`,
                        content: clipUtf8([
                          `集群：${selectedSession ? `${selectedSession.username}@${selectedSession.host}` : '当前集群'}`,
                          `调度器：${activeScheduler || '未知'}`,
                          `作业 ID：${rawText(job.jobId)}`,
                          `作业名：${rawText(job.name)}`,
                          `状态：${humanizeJobStatus(job.status)}`,
                          `队列：${rawText(job.queue)}`,
                          activeClusterJobLog?.jobId === String(job.jobId) && jobLogText ? `\n--- 作业日志 ---\n${jobLogText}` : '',
                        ].filter(Boolean).join('\n'), 10000),
                        prompt: failed
                          ? `集群作业 ${rawText(job.jobId)}（${rawText(job.name)}）异常，请协助排查失败原因与资源配置问题。`
                          : `请查看集群作业 ${rawText(job.jobId)}（${rawText(job.name)}）的运行状态与日志。`,
                      });
                    },
                  }, failed ? '发给当前会话排查' : '发给当前会话分析'))));
            }))))),

      activeClusterJobLog && h('div', { className: 'bioeyes-card-subtle bioeyes-stack', 'aria-label': '作业日志查看器' },
        h('div', { className: 'bioeyes-row-between' },
          h('div', { className: 'bioeyes-row' },
            h('strong', {}, `集群作业日志：${rawText(activeClusterJobLog.jobId)}${activeClusterJobLog.jobName ? `（${rawText(activeClusterJobLog.jobName)}）` : ''}`),
            activeClusterJobLog.data?.scheduler && h(Badge, { tone: 'info' }, String(activeClusterJobLog.data.scheduler).toUpperCase()),
            activeClusterJobLog.data?.truncated && h(Badge, { tone: 'warn' }, '已截断')),
          h('div', { className: 'bioeyes-row' },
            h('button', {
              type: 'button',
              className: activeClusterJobLog.mode === 'tail' ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
              disabled: activeClusterJobLog.loading || !jobsReadyForSession,
              onClick: () => handleInspectClusterJobLog({ jobId: activeClusterJobLog.jobId, name: activeClusterJobLog.jobName }, 'tail'),
            }, '尾部输出'),
            h('button', {
              type: 'button',
              className: activeClusterJobLog.mode === 'detail' ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
              disabled: activeClusterJobLog.loading || !jobsReadyForSession,
              onClick: () => handleInspectClusterJobLog({ jobId: activeClusterJobLog.jobId, name: activeClusterJobLog.jobName }, 'detail'),
            }, '调度器详情'),
            sessionId && jobLogText && h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              disabled: requestBusy || !jobsReadyForSession,
              onClick: () => {
                if (!activeClusterJobLog || latestSshIdRef.current !== activeClusterJobLog.sshSessionId) return;
                return onSendToChat({
                  kind: 'cluster-job',
                  title: `作业日志 ${activeClusterJobLog.jobId}`,
                  summary: `${activeClusterJobLog.data?.scheduler || '集群'} ${activeClusterJobLog.mode === 'detail' ? '作业详情' : '尾部输出'}`,
                  content: clipUtf8(jobLogText, 10000),
                  prompt: `请分析集群作业 ${activeClusterJobLog.jobId} 的日志输出，排查报错或资源瓶颈。`,
                });
              },
            }, '发送日志给当前会话'),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              onClick: () => setClusterJobLog({ sshSessionId: '', jobId: '', jobName: '', mode: 'tail', loading: false, error: '', data: null }),
            }, '关闭'))),
        activeClusterJobLog.data?.command && h('div', { className: 'bioeyes-muted bioeyes-mono' }, `查询命令：${rawText(activeClusterJobLog.data.command)}`),
        (activeClusterJobLog.error || activeClusterJobLog.data?.error) && h('p', { role: 'alert', style: { margin: 0 } }, rawText(activeClusterJobLog.error || activeClusterJobLog.data?.error)),
        activeClusterJobLog.loading && h('p', { role: 'status', style: { margin: 0 } }, '正在读取集群作业日志…'),
        jobLogText && h('pre', { className: 'bioeyes-pre' }, rawText(jobLogText))),

      processes.length > 0 && h('div', { className: 'bioeyes-stack' },
        h('strong', {}, `远端活动进程（${processes.length}）`),
        h('div', { className: 'bioeyes-table-wrap' },
          h('table', { className: 'bioeyes-table', 'aria-label': '远端进程列表' },
            h('thead', {}, h('tr', {}, h('th', {}, 'PID'), h('th', {}, '状态'), h('th', {}, '时长'), h('th', {}, 'CPU/MEM'), h('th', {}, '命令'))),
            h('tbody', {}, ...processes.slice(0, listLimit).map((proc, idx) => h('tr', { key: proc.pid || idx },
              h('td', { className: 'bioeyes-mono' }, rawText(proc.pid)),
              h('td', {}, rawText(proc.stat)),
              h('td', {}, rawText(proc.etime)),
              h('td', { className: 'bioeyes-mono' }, `${rawText(proc.cpu)} / ${rawText(proc.mem)}`),
              h('td', { className: 'bioeyes-mono' }, rawText(proc.command)))))))));
  };

  const renderLocalPane = () => h('section', { className: 'bioeyes-files-pane', 'aria-label': '本地工作区' },
    h('div', { className: 'bioeyes-row-between' },
      h('strong', {}, '本地工作区'),
      h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          disabled: localBusy || ensuringBackend,
          onClick: () => handlePickLocalDirectory(),
        }, '选目录'),
        h('button', {
          type: 'button',
          className: localViewMode === 'trash' ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
          onClick: () => setLocalViewMode(m => (m === 'trash' ? 'list' : 'trash')),
        }, localViewMode === 'trash' ? '返回目录' : `回收站${trashEntries.length > 0 ? `(${trashEntries.length})` : ''}`))),

    localViewMode === 'trash'
      ? h('div', { className: 'bioeyes-files-pane-list' },
        localError && h('p', { role: 'alert', style: { margin: 0 } }, localError),
        localLoading && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在读取本地回收站…'),
        !localLoading && trashEntries.length === 0
          ? h('p', { className: 'bioeyes-muted' }, '本地回收站为空。')
          : trashEntries.map(item => h('div', { key: item.id, className: 'bioeyes-file-row' },
            h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
              h('strong', { className: 'bioeyes-mono' }, rawText(item.name)),
              h('span', { className: 'bioeyes-muted bioeyes-mono' }, rawText(item.originalPath)),
              item.trashedAt && h('span', { className: 'bioeyes-muted' }, formatDateTime(item.trashedAt))),
            h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: localBusy,
              onClick: () => handleRestoreTrash(item.id),
            }, '一键还原'))))
      : h(React.Fragment, {},
        drives.length > 0 && h('select', {
          value: drives.find(d => currentLocalDir.startsWith(d)) || drives[0] || '',
          'aria-label': '本地已授权根目录',
          onChange: e => {
            setLocalDir(e.target.value);
            setLocalDirDraft(e.target.value);
            setSelectedLocalEntry(null);
          },
        }, ...drives.map(rootPath => h('option', { key: rootPath, value: rootPath }, rootPath))),

        h('form', {
          className: 'bioeyes-row',
          style: { gap: '4px' },
          onSubmit: event => {
            event.preventDefault();
            const targetDir = localDirDraft.trim() || currentLocalDir;
            if (targetDir) {
              setLocalDir(targetDir);
              setLocalDirDraft(targetDir);
              setSelectedLocalEntry(null);
            }
          },
        },
        h('input', {
          className: 'bioeyes-grow bioeyes-mono',
          value: localDirDraft,
          onChange: e => setLocalDirDraft(e.target.value),
          placeholder: currentLocalDir || '本地工作区目录',
          'aria-label': '本地目录路径',
        }),
        h('button', { type: 'submit', className: 'bioeyes-btn-compact' }, '前往'),
        localData?.parentDir && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => {
            setLocalDir(localData.parentDir);
            setLocalDirDraft(localData.parentDir);
            setSelectedLocalEntry(null);
          },
        }, '上级'),
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          disabled: ensuringBackend || bridgeInfo.phase !== 'ready',
          onClick: () => setLocalInlineOp({ kind: 'mkdir', draft: '' }),
        }, '新建目录')),

        localInlineOp && h('form', { className: 'bioeyes-row bioeyes-card-subtle', onSubmit: handleLocalInlineSubmit },
          h('input', {
            className: 'bioeyes-grow',
            value: localInlineOp.draft,
            onChange: e => setLocalInlineOp(prev => (prev ? { ...prev, draft: e.target.value } : null)),
            placeholder: localInlineOp.kind === 'mkdir' ? '新本地文件夹名称' : '新名称',
            'aria-label': localInlineOp.kind === 'mkdir' ? '新本地文件夹名称' : '重命名本地条目',
          }),
          h('button', { type: 'submit', className: 'bioeyes-research-primary bioeyes-btn-compact', disabled: localBusy || !localInlineOp.draft.trim() },
            localInlineOp.kind === 'mkdir' ? '创建' : '确认'),
          h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setLocalInlineOp(null) }, '取消')),

        h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
          h('input', {
            className: 'bioeyes-grow bioeyes-mono',
            type: 'search',
            value: localFileSearch,
            onChange: e => setLocalFileSearch(e.target.value),
            placeholder: '搜索本地文件名/路径',
            'aria-label': '搜索本地文件',
          }),
          localFileSearch && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            onClick: () => setLocalFileSearch(''),
          }, '清除')),

        localError && h('p', { role: 'alert', style: { margin: 0 } }, localError),

        h('div', { className: 'bioeyes-files-pane-list' },
          (ensuringBackend || localLoading) && visibleLocalEntries.length === 0 && h('p', { role: 'status', className: 'bioeyes-muted' },
            ensuringBackend ? '正在初始化本地工作区…' : '正在读取本地目录…'),
          !ensuringBackend && !localLoading && visibleLocalEntries.length === 0 && h('p', { className: 'bioeyes-muted' },
            localEntries.length > 0 ? '没有匹配的本地文件。' : (bridgeInfo.phase === 'ready' ? '当前本地目录为空。' : '点击上方「选目录」授权本地项目目录。')),
          ...visibleLocalEntries.slice(0, listLimit).map((entry, idx) => {
            const isDir = entry.kind === 'directory' || entry.type === 'directory';
            const isSelected = selectedLocalEntry?.path === entry.path;
            return h('div', {
              key: entry.path || idx,
              className: `bioeyes-file-row ${isSelected ? 'bioeyes-file-row-selected' : ''}`,
            },
            h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
              h(Badge, { tone: isDir ? 'info' : 'neutral' }, isDir ? '目录' : '文件'),
              h('span', { className: 'bioeyes-mono' }, rawText(entry.name || entry.path)),
              !isDir && Number.isFinite(entry.size) && h('span', { className: 'bioeyes-muted' }, formatBytes(entry.size))),
            h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
              !isDir && h('button', {
                type: 'button',
                className: isSelected ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
                onClick: () => setSelectedLocalEntry(isSelected ? null : entry),
              }, isSelected ? '已选中' : '选中'),
              isDir
                ? h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  onClick: () => {
                    setLocalDir(entry.path);
                    setLocalDirDraft(entry.path);
                    setSelectedLocalEntry(null);
                  },
                }, '进入')
                : h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: localBusy,
                  onClick: () => handleLocalPreview(entry),
                }, '本地预览'),
              h('button', {
                type: 'button',
                className: 'bioeyes-btn-compact',
                onClick: () => setLocalInlineOp({ kind: 'rename', targetPath: entry.path, draft: entry.name || '' }),
              }, '重命名'),
              h('button', {
                type: 'button',
                className: 'bioeyes-btn-danger bioeyes-btn-compact',
                onClick: () => onRequestConfirm({
                  kind: 'local-trash',
                  targetPath: entry.path,
                  title: '确认移入本地回收站',
                  description: '文件将移入本地工作区回收站，可随时在「回收站」视图中一键防覆盖还原。',
                  details: entry.path,
                  confirmLabel: '确认移入回收站',
                  danger: true,
                  successMessage: `已将 ${entry.name} 移入本地回收站。`,
                  onSuccess: () => {
                    if (selectedLocalEntry?.path === entry.path) setSelectedLocalEntry(null);
                    if (localPreview?.path === entry.path) setLocalPreview(null);
                  },
                }),
              }, '移入回收站')));
          }), renderListMore(visibleLocalEntries.length, listLimit, () => setListLimit(value => value + LIST_PAGE_SIZE))),

        h('div', { className: 'bioeyes-files-pane-footer' },
          h('span', { className: 'bioeyes-muted' }, selectedLocalEntry ? `已选：${rawText(selectedLocalEntry.name)}` : '勾选文件后可上传'),
          h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: transferBusy || !selectedLocalEntry || !resolvedSshId,
            onClick: () => handleEnqueueUpload(),
          }, '上传选中文件 → 集群'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: transferBusy || !resolvedSshId || !(localData?.dir || localDir),
            onClick: () => { void handleEnqueueUploadFolder(); },
          }, '上传当前文件夹（递归）'))));

  const renderRemotePane = () => h('section', { className: 'bioeyes-files-pane', 'aria-label': '远端集群文件' },
    h('div', { className: 'bioeyes-row-between' },
      h('strong', {}, '远端集群文件'),
      h('div', { className: 'bioeyes-seg-pill', role: 'group', 'aria-label': '远端浏览模式' },
        h('button', {
          type: 'button',
          'aria-pressed': filesMode === 'remote',
          onClick: () => switchFilesMode('remote'),
        }, '全目录'),
        h('button', {
          type: 'button',
          'aria-pressed': filesMode === 'batch',
          onClick: () => switchFilesMode('batch'),
        }, '仅批次输出'))),

    filesMode === 'batch'
      ? h(React.Fragment, {},
        h('select', {
          value: effectiveBatchId,
          'aria-label': '选择批次文件范围',
          onChange: e => {
            const nextId = e.target.value;
            const targetBatch = allBatches.find(b => (b.batchId || b.id) === nextId);
            researchStore.setSelectedBatch(nextId, targetBatch?.sessionId || '');
            setBatchFileDraft('');
            setBatchFilePath('');
          },
        },
        h('option', { value: '' }, '选择实验批次…'),
        ...allBatches.map((b, i) => h('option', { key: b.batchId || i, value: b.batchId || b.id || '' }, safeBatchLabel(b, i)))),

        effectiveBatchId && h('form', {
          className: 'bioeyes-row',
          style: { gap: '4px' },
          onSubmit: event => {
            event.preventDefault();
            const p = batchFileDraft.trim();
            setLocalPreview(null);
            setPreviewSource('remote');
            setTerminalOpen(false);
            if (p === batchFilePath) onRefresh();
            else setBatchFilePath(p);
          },
        },
        h('input', {
          className: 'bioeyes-grow bioeyes-mono',
          value: batchFileDraft,
          onChange: e => setBatchFileDraft(e.target.value),
          placeholder: '输出相对路径（留空列出全部）',
          'aria-label': '输出文件相对路径',
        }),
        h('button', { type: 'submit', className: 'bioeyes-btn-compact' }, batchFileDraft.trim() ? '预览' : '列出')),

        filesError && h('p', { role: 'alert', style: { margin: 0 } }, filesError),
        h('div', { className: 'bioeyes-files-pane-list' },
          !effectiveBatchId && h('p', { className: 'bioeyes-muted' }, '选择一个实验批次以查看其受审批输出范围的文件。'),
          filesLoading && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在读取批次输出文件…'),
          effectiveBatchId && !filesLoading && batchFiles.length === 0 && h('p', { className: 'bioeyes-muted' }, '当前批次暂无可列出的输出文件。'),
          ...batchFiles.slice(0, listLimit).map((file, idx) => {
            const p = file.path || file.name || '';
            const isSelected = batchFilePath === p && previewSource === 'remote';
            return h('div', {
              key: p || idx,
              className: `bioeyes-file-row ${isSelected ? 'bioeyes-file-row-selected' : ''}`,
            },
            h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
              h('span', { className: 'bioeyes-mono' }, rawText(p)),
              file.step && h(Badge, { tone: 'neutral' }, rawText(file.step))),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              onClick: () => {
                setLocalPreview(null);
                setPreviewSource('remote');
                setTerminalOpen(false);
                setBatchFileDraft(p);
                if (p === batchFilePath) onRefresh();
                else setBatchFilePath(p);
              },
            }, '预览'));
          }), renderListMore(batchFiles.length, listLimit, () => setListLimit(value => value + LIST_PAGE_SIZE))))
      : !resolvedSshId
        ? h('div', { className: 'bioeyes-files-pane-list' },
          h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
            h('strong', {}, '尚未连接远端集群'),
            h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
              '在顶部下拉框选择已保存集群一键连接，或点击下方按钮添加新的 SSH 集群配置。'),
            h('div', { className: 'bioeyes-row' },
              h('button', {
                type: 'button',
                className: 'bioeyes-research-primary bioeyes-btn-compact',
                onClick: () => {
                  setShowAddForm(sshProfiles.length === 0);
                  researchStore.setSshModalOpen(true);
                },
              }, '+ 添加/管理集群'))))
        : h(React.Fragment, {},
          h('form', {
            className: 'bioeyes-row',
            style: { gap: '4px' },
            onSubmit: event => {
              event.preventDefault();
              setRemotePreviewPath('');
              setSelectedRemoteEntry(null);
              setRemotePath(remotePathDraft.trim() || remoteHome);
            },
          },
          h('input', {
            className: 'bioeyes-grow bioeyes-mono',
            value: remotePathDraft,
            onChange: e => setRemotePathDraft(e.target.value),
            placeholder: remoteHome,
            'aria-label': '远程目录路径',
          }),
          h('button', { type: 'submit', className: 'bioeyes-btn-compact' }, '前往'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            onClick: () => {
              const up = parentRemotePath(currentRemoteDir);
              setRemotePreviewPath('');
              setSelectedRemoteEntry(null);
              setRemotePath(up);
              setRemotePathDraft(up);
            },
          }, '上级'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            onClick: () => {
              setRemotePreviewPath('');
              setSelectedRemoteEntry(null);
              setRemotePath(remoteHome);
              setRemotePathDraft(remoteHome);
            },
          }, '主目录'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            onClick: () => setRemoteInlineOp({ kind: 'mkdir', draft: '' }),
          }, '新建目录')),

          remoteInlineOp && h('form', { className: 'bioeyes-row bioeyes-card-subtle', onSubmit: handleRemoteInlineSubmit },
            h('input', {
              className: 'bioeyes-grow',
              value: remoteInlineOp.draft,
              onChange: e => setRemoteInlineOp(prev => (prev ? { ...prev, draft: e.target.value } : null)),
              placeholder: remoteInlineOp.kind === 'mkdir' ? '新远端目录名称' : '新远端名称',
              'aria-label': remoteInlineOp.kind === 'mkdir' ? '新远端目录名称' : '重命名远端条目',
            }),
            h('button', { type: 'submit', className: 'bioeyes-research-primary bioeyes-btn-compact', disabled: !remoteInlineOp.draft.trim() },
              remoteInlineOp.kind === 'mkdir' ? '创建' : '确认'),
            h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setRemoteInlineOp(null) }, '取消')),

          h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
            h('input', {
              className: 'bioeyes-grow bioeyes-mono',
              type: 'search',
              value: remoteFileSearch,
              onChange: e => setRemoteFileSearch(e.target.value),
              placeholder: '搜索远端文件名/路径',
              'aria-label': '搜索远端文件',
            }),
            remoteFileSearch && h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              onClick: () => setRemoteFileSearch(''),
            }, '清除')),

          filesError && h('p', { role: 'alert', style: { margin: 0 } }, filesError),

          h('div', { className: 'bioeyes-files-pane-list' },
            filesLoading && visibleRemoteEntries.length === 0 && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在读取远端目录…'),
            !filesLoading && visibleRemoteEntries.length === 0 && h('p', { className: 'bioeyes-muted' }, remoteEntries.length > 0 ? '没有匹配的远端文件。' : '当前远端目录为空。'),
            ...visibleRemoteEntries.slice(0, listLimit).map((entry, idx) => {
              const isDir = entry.kind === 'directory' || entry.type === 'directory';
              const isSelected = selectedRemoteEntry?.path === entry.path;
              return h('div', {
                key: entry.path || idx,
                className: `bioeyes-file-row ${isSelected ? 'bioeyes-file-row-selected' : ''}`,
              },
              h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
                h(Badge, { tone: isDir ? 'info' : 'neutral' }, isDir ? '目录' : '文件'),
                h('span', { className: 'bioeyes-mono' }, rawText(entry.name || entry.path)),
                !isDir && Number.isFinite(entry.size) && h('span', { className: 'bioeyes-muted' }, formatBytes(entry.size))),
              h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
                !isDir && h('button', {
                  type: 'button',
                  className: isSelected ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
                  onClick: () => setSelectedRemoteEntry(isSelected ? null : entry),
                }, isSelected ? '已选中' : '选中'),
                isDir
                  ? h('button', {
                    type: 'button',
                    className: 'bioeyes-btn-compact',
                    onClick: () => {
                      setRemotePreviewPath('');
                      setSelectedRemoteEntry(null);
                      setRemotePath(entry.path);
                      setRemotePathDraft(entry.path);
                    },
                  }, '进入')
                  : h('button', {
                    type: 'button',
                    className: 'bioeyes-btn-compact',
                    onClick: () => {
                      setLocalPreview(null);
                      setPreviewSource('remote');
                      setTerminalOpen(false);
                      setRemotePreviewPath(entry.path);
                    },
                  }, '预览'),
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  onClick: () => setRemoteInlineOp({ kind: 'rename', targetPath: entry.path, draft: entry.name || '' }),
                }, '重命名'),
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-danger bioeyes-btn-compact',
                  onClick: () => onRequestConfirm({
                    kind: 'remote-remove',
                    sshSessionId: resolvedSshId,
                    path: entry.path,
                    recursive: isDir,
                    title: isDir ? '确认删除远端目录' : '确认删除远端文件',
                    description: '删除远端集群上的文件或目录不可撤销，请仔细核对路径（系统目录与用户主目录已自动受保护）。',
                    details: entry.path,
                    confirmLabel: '确认删除远端条目',
                    danger: true,
                    successMessage: `已删除远端条目 ${entry.name || entry.path}。`,
                    onSuccess: () => {
                      if (selectedRemoteEntry?.path === entry.path) setSelectedRemoteEntry(null);
                      if (remotePreviewPath === entry.path) setRemotePreviewPath('');
                    },
                  }),
                }, '删除')));
            }), renderListMore(visibleRemoteEntries.length, listLimit, () => setListLimit(value => value + LIST_PAGE_SIZE))),

          h('div', { className: 'bioeyes-files-pane-footer' },
            h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: transferBusy || !selectedRemoteEntry,
              onClick: () => handleEnqueueDownload(),
            }, '← 下载到本地'),
            h('span', { className: 'bioeyes-muted' }, selectedRemoteEntry ? rawText(selectedRemoteEntry.name) : '选中文件可下载'))));

  const renderPreviewPane = () => h('section', { className: 'bioeyes-files-pane', 'aria-label': '侧边安全预览区' },
    h('div', { className: 'bioeyes-row-between' },
      h('strong', {}, terminalOpen ? '终端记录与命令审批' : '安全预览'),
      h('div', { className: 'bioeyes-row', style: { gap: '4px' } },
        activePreview && !terminalOpen && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => {
            setLocalPreview(null);
            setRemotePreviewPath('');
            if (filesMode === 'batch') setBatchFilePath('');
          },
        }, '清空'),
        h('button', {
          type: 'button',
          className: terminalOpen ? 'bioeyes-research-primary bioeyes-btn-compact' : 'bioeyes-btn-compact',
          'aria-expanded': terminalOpen,
          onClick: () => setTerminalOpen(open => !open),
        }, terminalOpen ? '返回文件预览' : '终端记录与命令审批'))),

    h('div', { className: 'bioeyes-files-pane-list' },
      terminalOpen
        ? h('div', { className: 'bioeyes-stack' },
          h('form', {
            className: 'bioeyes-card-subtle bioeyes-stack',
            onSubmit: event => {
              event.preventDefault();
              const cmd = terminalCommand.trim();
              if (batchBelongsToCurrentResearch && effectiveBatchId && cmd) {
                void onSubmitAgentRequest({ action: 'exec', batchId: effectiveBatchId, command: cmd });
                setTerminalCommand('');
              }
            },
          },
          h('label', { htmlFor: 'bioeyes-files-cmd', className: 'bioeyes-muted' }, '向当前科研会话主 Agent 提交待审批远端命令'),
          h('textarea', {
            id: 'bioeyes-files-cmd',
            style: { minHeight: '64px', resize: 'vertical' },
            value: terminalCommand,
            onChange: e => setTerminalCommand(e.target.value),
            placeholder: batchBelongsToCurrentResearch
              ? '输入要在该批次远端工作目录中经 DSH 原生审批执行的命令…'
              : '需打开该批次所属的科研会话后方可提交主 Agent 命令审批',
            'aria-label': '交给主 Agent 的任务请求',
            disabled: !batchBelongsToCurrentResearch,
          }),
          h('div', { className: 'bioeyes-row-between' },
            !batchBelongsToCurrentResearch && h('span', { className: 'bioeyes-muted' },
              effectiveBatchId ? '当前批次不属于活动科研会话。' : '请先在「仅批次输出」或「实验台」选择批次。'),
            h('button', {
              type: 'submit',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: !batchBelongsToCurrentResearch || !terminalCommand.trim() || requestBusy,
            }, '提交审批执行'))),
          terminalError && h('p', { role: 'alert', style: { margin: 0 } }, terminalError),
          effectiveBatchId
            ? h(TerminalEntriesList, {
              entries: verifiedTerminalEntries,
              receipt: verifiedTerminalReceipt,
              canSendToChat: Boolean(sessionId),
              requestBusy,
              onSendToChat,
            })
            : h('p', { className: 'bioeyes-muted' }, '选择实验批次以查看对应的标准输出、错误日志与命令回执。'))
        : previewError && previewSource !== 'local'
          ? h('p', { role: 'alert', style: { margin: 0 } }, previewError)
          : activePreview
          ? h(RichFilePreview, {
            preview: activePreview,
            fallbackTitle: activePreviewTitle,
            canSendToChat: Boolean(sessionId),
            requestBusy,
            onSendToChat,
          })
          : h('div', { className: 'bioeyes-card-subtle bioeyes-stack' },
            h('strong', {}, '点击任意文件即可安全预览'),
            h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
              '支持文本、Markdown、JSON、CSV/TSV 表格与 PNG/JPEG/WebP/安全 SVG 图像；文本上限 256 KiB，自动防符号链接穿越。'),
            h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
              '预览后可一键「发给当前会话分析」，让主 Agent 直接解读图表、指标或日志。'))));

  const renderTransferBatchBar = () => {
    if (!transfersReadyForSession) return null;
    const disabled = transferBatchBusy;
    return h('div', {
      className: 'bioeyes-row',
      style: { gap: '6px', flexWrap: 'wrap' },
      role: 'toolbar',
      'aria-label': '传输队列批量操作',
    },
    h('button', {
      type: 'button',
      className: 'bioeyes-btn-compact',
      disabled: disabled || retryableTransfers.length === 0,
      title: retryableTransfers.length === 0
        ? '当前没有失败或已取消的传输任务'
        : `依次重试 ${retryableTransfers.length} 项失败/已取消任务`,
      onClick: () => { void handleTransferBatch('retryAll'); },
    }, `全部重试${retryableTransfers.length > 0 ? ` (${retryableTransfers.length})` : ''}`),
    h('button', {
      type: 'button',
      className: 'bioeyes-btn-danger bioeyes-btn-compact',
      disabled: disabled || cancellableTransfers.length === 0,
      title: cancellableTransfers.length === 0
        ? '当前没有排队、传输中、重试中或已暂停的任务'
        : `依次取消 ${cancellableTransfers.length} 项进行中的任务`,
      onClick: () => setBatchCancelConfirm(true),
    }, `全部取消${cancellableTransfers.length > 0 ? ` (${cancellableTransfers.length})` : ''}`),
    h('button', {
      type: 'button',
      className: 'bioeyes-btn-compact',
      disabled: disabled || completedTransfers.length === 0,
      title: completedTransfers.length === 0
        ? '当前没有已完成或已取消的记录'
        : `从队列中移除 ${completedTransfers.length} 项已完成/已取消记录`,
      onClick: () => { void handleTransferBatch('clearCompleted'); },
    }, `清空已完成${completedTransfers.length > 0 ? ` (${completedTransfers.length})` : ''}`),
    transferBatchLabel && h('span', { className: 'bioeyes-muted', role: 'status' }, `${transferBatchLabel}…`));
  };

  const renderTransferStrip = () => {
    const leadTotal = Number(leadTransfer?.totalBytes) || 0;
    const leadDone = Number(leadTransfer?.transferredBytes) || 0;
    const leadPct = leadTransfer?.state === 'completed'
      ? 100
      : leadTotal > 0 ? Math.min(100, Math.round((leadDone / leadTotal) * 100)) : 0;
    const leadName = leadTransfer
      ? String(leadTransfer.direction === 'download' ? leadTransfer.remotePath : leadTransfer.localPath || '').split(/[\\/]/).at(-1)
      : '';
    const leadSpeed = leadTransfer ? formatSpeed(leadTransfer.bytesPerSecond) : '';

    return h('div', { className: 'bioeyes-transfer-strip', 'aria-label': '文件传输队列' },
      h('div', { className: 'bioeyes-transfer-summary' },
        h('div', { className: 'bioeyes-row' },
          h('strong', {}, '传输队列'),
          transfers.length > 0 && h(Badge, { tone: activeTransfers.length > 0 ? 'info' : 'neutral' },
            activeTransfers.length > 0 ? `进行中 ${activeTransfers.length}` : `共 ${transfers.length}`),
          leadTransfer
            ? h(React.Fragment, {},
              h('span', { className: 'bioeyes-muted bioeyes-mono' },
                `${rawText(leadName)} ${leadTransfer.direction === 'download' ? '下载' : '上传'}${humanizeTransferState(leadTransfer.state)} ${leadPct}%${leadSpeed ? ` · ${leadSpeed}` : ''}`),
              h('div', { className: 'bioeyes-progress-bar', style: { width: '120px' } },
                h('div', {
                  className: `bioeyes-progress-fill ${leadTransfer.state === 'completed' ? 'bioeyes-progress-fill-ok' : leadTransfer.state === 'failed' ? 'bioeyes-progress-fill-error' : leadTransfer.state === 'paused' ? 'bioeyes-progress-fill-warn' : ''}`,
                  style: { width: `${leadPct}%` },
                })))
            : h('span', { className: 'bioeyes-muted' },
              !resolvedSshId
                ? '连接集群后支持本地↔远端断点续传'
                : transfersLoading && !transfersReadyForSession
                  ? '正在同步当前集群传输队列…'
                  : transfersError && !transfersReadyForSession
                    ? '当前集群传输队列暂不可用'
                    : '空闲 · 选中本地或远端文件即可上传/下载（支持断点续传）')),

        h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
          transfersReadyForSession && leadTransfer && ['running', 'queued'].includes(leadTransfer.state) && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl('pause', leadTransfer),
          }, '暂停'),
          transfersReadyForSession && leadTransfer && leadTransfer.state === 'paused' && h('button', {
            type: 'button',
            className: 'bioeyes-research-primary bioeyes-btn-compact',
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl('resume', leadTransfer),
          }, '继续'),
          resolvedSshId && transfersReadyForSession && hasCompletedTransfers && h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl('clearCompleted'),
          }, '清空已完成'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            'aria-expanded': transfersExpanded,
            onClick: () => setTransfersExpanded(open => !open),
          }, transfersExpanded ? '收起队列' : `展开队列 (${transfers.length})`))),

      transfersExpanded && h('div', { className: 'bioeyes-stack' },
        transfersError && h('p', { role: 'alert', style: { margin: 0 } }, transfersError),
        (transfersLoading && !transfersReadyForSession) && h('p', { role: 'status', className: 'bioeyes-muted', style: { margin: 0 } }, '正在同步当前集群传输队列…'),
        transfersReadyForSession && transfers.length === 0 && h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '当前没有传输记录。'),
        renderTransferBatchBar(),
        ...transfers.slice(0, listLimit).map(task => {
          const total = Number(task.totalBytes) || 0;
          const done = Number(task.transferredBytes) || 0;
          const pct = task.state === 'completed'
            ? 100
            : total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
          const fillClass = task.state === 'completed'
            ? 'bioeyes-progress-fill-ok'
            : task.state === 'failed'
              ? 'bioeyes-progress-fill-error'
              : task.state === 'paused'
                ? 'bioeyes-progress-fill-warn'
                : '';
          const speedStr = formatSpeed(task.bytesPerSecond);
          const dirLabel = task.direction === 'download' ? '下载' : task.direction === 'remote-copy' ? '远端复制' : '上传';
          const conflict = transferConflictInfo(task);
          return h('div', { key: task.id, className: 'bioeyes-card-subtle bioeyes-stack' },
            h('div', { className: 'bioeyes-row-between' },
              h('div', { className: 'bioeyes-row' },
                h(Badge, { tone: 'info' }, dirLabel),
                h(Badge, { tone: statusTone(task.state) }, humanizeTransferState(task.state)),
                conflict && h(Badge, { tone: 'warn' }, '冲突'),
                h('span', { className: 'bioeyes-mono' }, rawText(task.direction === 'download' ? task.remotePath : task.localPath))),
              h('div', { className: 'bioeyes-row' },
                h('span', { className: 'bioeyes-muted bioeyes-mono' }, `${formatBytes(done)} / ${total > 0 ? formatBytes(total) : '—'} (${pct}%)${speedStr ? ` · ${speedStr}` : ''}`),
                ['running', 'queued'].includes(task.state) && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl('pause', task),
                }, '暂停'),
                task.state === 'paused' && h('button', {
                  type: 'button',
                  className: 'bioeyes-research-primary bioeyes-btn-compact',
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl('resume', task),
                }, '继续'),
                ['failed', 'cancelled'].includes(task.state) && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl('retry', task),
                }, '重试'),
                ['queued', 'running', 'paused', 'retrying'].includes(task.state) && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-danger bioeyes-btn-compact',
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl('cancel', task),
                }, '取消'),
                ['completed', 'failed', 'cancelled'].includes(task.state) && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl('remove', task),
                }, '移除'))),
            h('div', { className: 'bioeyes-progress-bar' },
              h('div', { className: `bioeyes-progress-fill ${fillClass}`, style: { width: `${pct}%` } })),
            h('div', { className: 'bioeyes-muted bioeyes-mono' }, `${rawText(task.localPath)} ↔ ${rawText(task.remotePath)}`),
            conflict && h('div', { className: 'bioeyes-notice bioeyes-stack', style: { gap: '4px' } },
              h('strong', {}, '同名文件冲突：目标位置已存在文件'),
              h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, rawText(conflict.summary)),
              h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: transferBatchBusy,
                  title: '保留目标位置的原文件，放弃这条传输',
                  onClick: () => { void handleTransferConflictResolve(task, 'skip'); },
                }, '跳过'),
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-danger bioeyes-btn-compact',
                  disabled: transferBatchBusy || !canOverwriteTransferConflict(task),
                  title: canOverwriteTransferConflict(task)
                    ? '用本次传输覆盖目标位置的同名文件（不可撤销）'
                    : '仅上传/下载任务可重新发起覆盖；请移除记录后重新发起',
                  onClick: () => { void handleTransferConflictResolve(task, 'overwrite'); },
                }, '覆盖'))),
            task.error && h('p', { role: 'alert', style: { margin: 0 } }, rawText(task.error)));
        }), renderListMore(transfers.length, listLimit, () => setListLimit(value => value + LIST_PAGE_SIZE))));
  };

  const renderSshModal = () => {
    if (!shared.sshModalOpen) return null;
    return h('div', {
      className: 'bioeyes-modal-backdrop',
      role: 'presentation',
      onClick: event => {
        if (event.target === event.currentTarget && !sshBusy) {
          researchStore.setSshModalOpen(false);
        }
      },
    },
    h('div', {
      className: 'bioeyes-modal bioeyes-modal-lg',
      role: 'dialog',
      'aria-modal': true,
      'aria-label': '添加与管理 SSH 集群',
    },
    h('div', { className: 'bioeyes-modal-header' },
      h('div', { className: 'bioeyes-row' },
        h('strong', {}, '添加 / 管理 HPC 集群'),
        h(Badge, { tone: 'neutral' }, 'DPAPI 加密保管库')),
      h('div', { className: 'bioeyes-row' },
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => {
            setProfileForm(EMPTY_PROFILE_FORM);
            setShowAddForm(v => !v);
          },
        }, showAddForm ? '收起新建表单' : '+ 新增集群配置'),
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          'aria-label': '关闭集群管理弹窗',
          onClick: () => researchStore.setSshModalOpen(false),
        }, '✕'))),

    h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
      '密码与 TOTP 仅通过本机受认证接口保存至 Windows DPAPI 加密库，绝不写入浏览器存储；首次连接需人工核对主机指纹。'),

    sshNotice && h(ToastBanner, { toast: sshNotice, onDismiss: () => setSshNotice(null) }),
    (sshError || sshData?.error) && h('p', { role: 'alert', style: { margin: 0 } }, sshError || text(sshData?.error)),

    showAddForm && h('form', {
      className: 'bioeyes-card-subtle bioeyes-stack',
      'aria-label': 'SSH 配置与连接表单',
      onSubmit: event => {
        event.preventDefault();
        void runSshAction(buildAdhocPayload('connect'), {
          successText: '集群 SSH 连接已建立。',
          closeModalOnSuccess: true,
        });
      },
    },
    h('strong', {}, profileForm.profileId ? '编辑加密集群配置' : '添加 / 连接 SSH 集群'),
    h('div', { className: 'bioeyes-form-grid' },
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-name' }, '集群名称'),
        h('input', {
          id: 'bioeyes-ssh-name',
          value: profileForm.name,
          onChange: e => setProfileForm(f => ({ ...f, name: e.target.value })),
          placeholder: '例如：HPC-GPU01',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-group' }, '分组'),
        h('input', {
          id: 'bioeyes-ssh-group',
          value: profileForm.group,
          onChange: e => setProfileForm(f => ({ ...f, group: e.target.value })),
          placeholder: '可选分组名',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-host' }, '主机地址 *'),
        h('input', {
          id: 'bioeyes-ssh-host',
          required: true,
          value: profileForm.host,
          onChange: e => setProfileForm(f => ({ ...f, host: e.target.value })),
          placeholder: 'login.cluster.edu',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-port' }, '端口'),
        h('input', {
          id: 'bioeyes-ssh-port',
          value: profileForm.port,
          onChange: e => setProfileForm(f => ({ ...f, port: e.target.value })),
          placeholder: '22',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-user' }, '用户名 *'),
        h('input', {
          id: 'bioeyes-ssh-user',
          required: true,
          value: profileForm.username,
          onChange: e => setProfileForm(f => ({ ...f, username: e.target.value })),
          placeholder: 'researcher',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-pass' }, '密码（留空沿用已存凭据）'),
        h('input', {
          id: 'bioeyes-ssh-pass',
          type: 'password',
          autoComplete: 'off',
          value: profileForm.password,
          onChange: e => setProfileForm(f => ({ ...f, password: e.target.value })),
          placeholder: '密码或留空',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-code' }, '一次性动态验证码（可选）'),
        h('input', {
          id: 'bioeyes-ssh-code',
          autoComplete: 'off',
          value: profileForm.verificationCode,
          onChange: e => setProfileForm(f => ({ ...f, verificationCode: e.target.value })),
          placeholder: '6 位 OTP',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-totp' }, 'TOTP 密钥（加密保存，可选）'),
        h('input', {
          id: 'bioeyes-ssh-totp',
          type: 'password',
          autoComplete: 'off',
          value: profileForm.totpSecret,
          onChange: e => setProfileForm(f => ({ ...f, totpSecret: e.target.value })),
          placeholder: 'Base32 TOTP 密钥',
        })),
      h('div', { className: 'bioeyes-field' },
        h('label', { htmlFor: 'bioeyes-ssh-dir' }, '默认远端目录'),
        h('input', {
          id: 'bioeyes-ssh-dir',
          value: profileForm.defaultRemotePath,
          onChange: e => setProfileForm(f => ({ ...f, defaultRemotePath: e.target.value })),
          placeholder: '/gpfs/work',
        }))),
    h('label', { className: 'bioeyes-row bioeyes-muted' },
      h('input', {
        type: 'checkbox',
        checked: profileForm.saveProfile,
        onChange: e => setProfileForm(f => ({ ...f, saveProfile: e.target.checked })),
        style: { minHeight: 'auto', width: 'auto' },
      }),
      '直连成功时保存到加密集群档案'),
    h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end' } },
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim(),
        onClick: () => runSshAction(buildAdhocPayload('save-profile'), { successText: '集群配置已加密保存。' })
          .then(ok => { if (ok) { setProfileForm(EMPTY_PROFILE_FORM); setShowAddForm(false); } }),
      }, '保存配置'),
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim(),
        onClick: () => runSshAction(buildAdhocPayload('test'), { successText: '连接测试通过。' }),
      }, '测试连接'),
      h('button', {
        type: 'submit',
        className: 'bioeyes-research-primary bioeyes-btn-compact',
        disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim(),
      }, sshBusy ? '处理中…' : '立即连接'))),

    // Saved DPAPI Profiles
    h('div', { className: 'bioeyes-stack' },
      h('strong', {}, `已保存集群配置（${sshProfiles.length}）`),
      sshProfiles.length === 0
        ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '尚无已保存集群配置，请使用上方表单新增。')
        : sshProfiles.map(profile => h('div', { key: profile.id, className: 'bioeyes-card-subtle bioeyes-stack' },
          h('div', { className: 'bioeyes-row-between' },
            h('div', { className: 'bioeyes-row' },
              h('strong', {}, text(profile.name || `${profile.username}@${profile.host}`)),
              profile.group && h(Badge, { tone: 'neutral' }, text(profile.group))),
            h('div', { className: 'bioeyes-row' },
              profile.hasSavedPassword && h(Badge, { tone: 'ok' }, '已存密码'),
              profile.hasSavedTotp && h(Badge, { tone: 'info' }, '已存 TOTP'),
              profile.fingerprint && h(Badge, { tone: 'neutral', title: profile.fingerprint }, '已绑定指纹'))),
          h('div', { className: 'bioeyes-mono bioeyes-muted' }, `${text(profile.username)}@${text(profile.host)}:${profile.port || 22}`),
          h('div', { className: 'bioeyes-row' },
            !profile.hasSavedPassword && h('input', {
              type: 'password',
              autoComplete: 'off',
              style: { width: '112px' },
              value: profileConnectPasswords[profile.id] || '',
              onChange: e => setProfileConnectPasswords(prev => ({ ...prev, [profile.id]: e.target.value })),
              placeholder: '临时密码',
              'aria-label': `${profile.name || profile.host} 临时密码`,
            }),
            h('input', {
              style: { width: '112px' },
              value: profileConnectCodes[profile.id] || '',
              onChange: e => setProfileConnectCodes(prev => ({ ...prev, [profile.id]: e.target.value })),
              placeholder: '动态码(可选)',
              'aria-label': `${profile.name || profile.host} 动态验证码`,
            }),
            h('button', {
              type: 'button',
              className: 'bioeyes-research-primary bioeyes-btn-compact',
              disabled: sshBusy,
              onClick: () => {
                const tempPassword = profileConnectPasswords[profile.id] || '';
                const tempCode = profileConnectCodes[profile.id]?.trim() || '';
                setProfileConnectPasswords(prev => ({ ...prev, [profile.id]: '' }));
                return runSshAction({
                  action: 'connect',
                  profileId: profile.id,
                  ...(tempPassword ? { password: tempPassword } : {}),
                  ...(tempCode ? { verificationCode: tempCode } : {}),
                }, { successText: `已连接到 ${profile.host}`, closeModalOnSuccess: true });
              },
            }, '连接'),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              disabled: sshBusy,
              onClick: () => runSshAction({ action: 'test', profileId: profile.id }, { successText: `${profile.host} 连接测试通过。` }),
            }, '测试'),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              onClick: () => {
                setProfileForm({
                  ...EMPTY_PROFILE_FORM,
                  profileId: profile.id,
                  name: profile.name || '',
                  group: profile.group || '',
                  host: profile.host || '',
                  port: String(profile.port || 22),
                  username: profile.username || '',
                  defaultRemotePath: profile.defaultRemotePath || '',
                });
                setShowAddForm(true);
              },
            }, '编辑'),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-danger bioeyes-btn-compact',
              disabled: sshBusy,
              onClick: () => onRequestConfirm({
                kind: 'ssh-delete',
                profileId: profile.id,
                title: '确认删除集群配置',
                description: '删除后将移除该集群的已保存配置与加密凭据，不影响远端服务器文件。',
                details: `${profile.username}@${profile.host}:${profile.port || 22}`,
                confirmLabel: '确认删除',
                danger: true,
                onSuccess: () => setSshNotice({ tone: 'ok', message: '已删除集群配置。' }),
              }),
            }, '删除'))))),

    // Active SSH Sessions
    allSshSessions.length > 0 && h('div', { className: 'bioeyes-status-section' },
      h('strong', {}, `活动集群连接（${allSshSessions.length}）`),
      ...allSshSessions.map(sess => {
        const isSelected = sess.sessionId === resolvedSshId;
        return h('div', {
          key: sess.sessionId,
          className: 'bioeyes-card-subtle bioeyes-stack',
          style: isSelected ? { borderColor: 'var(--research-accent)' } : undefined,
        },
        h('div', { className: 'bioeyes-row-between' },
          h('strong', {}, `${text(sess.username)}@${text(sess.host)}:${sess.port || 22}`),
          h('div', { className: 'bioeyes-row' },
            sess.scheduler && h(Badge, { tone: 'info' }, String(sess.scheduler).toUpperCase()),
            h(Badge, { tone: statusTone(sess.state || 'connected') }, humanizeSshState(sess.state)))),
        sess.home && h(Line, { label: '主目录', raw: true, value: sess.home }),
        sess.hostKeyFingerprint && h('span', { className: 'bioeyes-mono bioeyes-muted', title: sess.hostKeyFingerprint },
          `指纹：${shortHash(sess.hostKeyFingerprint, 20)}…`),
        h('div', { className: 'bioeyes-row' },
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            onClick: () => {
              researchStore.setSelectedSshSession(sess.sessionId);
              setFilesMode('remote');
              if (sess.home) { setRemotePath(sess.home); setRemotePathDraft(sess.home); }
              researchStore.setSshModalOpen(false);
            },
          }, isSelected ? '当前浏览中' : '切换浏览'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: sshBusy,
            onClick: () => runSshAction({ action: 'redetect-scheduler', sshSessionId: sess.sessionId }, { successText: '已重新检测调度器。' }),
          }, '重检调度器'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-compact',
            disabled: sshBusy,
            onClick: () => runSshAction({ action: 'reconnect', sshSessionId: sess.sessionId }, { successText: '已发起重连。' }),
          }, '重连'),
          h('button', {
            type: 'button',
            className: 'bioeyes-btn-danger bioeyes-btn-compact',
            disabled: sshBusy,
            onClick: () => runSshAction({ action: 'disconnect', sshSessionId: sess.sessionId }, { successText: '已断开 SSH 连接。' }),
          }, '断开')));
      }))));
  };

  const renderTransferConfirmModal = () => {
    if (!transferConfirmModal) return null;
    const modal = transferConfirmModal;
    const isUpload = modal.direction === 'upload';
    const clusterHost = modal.cluster?.host || '当前集群';
    const clusterPort = modal.cluster?.port || 22;
    const clusterUser = modal.cluster?.username || '';
    const clusterEndpoint = clusterUser ? `${clusterUser}@${clusterHost}:${clusterPort}` : `${clusterHost}:${clusterPort}`;
    const fingerprintText = modal.cluster?.hostKeyFingerprint || '未记录主机指纹';
    const policyOptions = [
      {
        value: 'skip',
        label: '保留原文件（不覆盖，默认）',
        hint: '目标位置存在同名文件时保留原始字节不变，不执行覆盖。',
      },
      {
        value: 'rename',
        label: '自动改名保存',
        hint: modal.suggestedRenamePath
          ? `若存在同名文件，将改名保存为 ${modal.suggestedRenamePath}，同时保留原文件。`
          : '若存在同名文件，自动生成新文件名保存，同时保留原文件。',
      },
      {
        value: 'overwrite',
        label: '显式覆盖目标文件',
        hint: '仅在您主动选择并确认后替换目标位置的同名文件（不可撤销）。',
      },
    ];

    return h('div', {
      className: 'bioeyes-modal-backdrop',
      role: 'presentation',
      onClick: event => {
        if (event.target === event.currentTarget && !modal.busy) {
          setTransferConfirmModal(null);
        }
      },
    },
    h('div', {
      className: 'bioeyes-modal',
      role: 'dialog',
      'aria-modal': true,
      'aria-label': isUpload ? '确认上传文件与冲突策略' : '确认下载文件与冲突策略',
    },
    h('h3', {}, isUpload ? '确认上传文件到集群' : '确认下载文件到本地'),
    h('p', {}, isUpload
      ? '请核对本地路径、目标集群身份与远端路径，并选择遇到同名目标文件时的处理方式。'
      : '请核对远端路径、来源集群身份与本地保存路径，并选择遇到同名目标文件时的处理方式。'),
    h('div', { className: 'bioeyes-card-subtle bioeyes-mono bioeyes-modal-details' }, [
      `本地路径：${rawText(modal.localPath)}`,
      `集群身份：${rawText(clusterEndpoint)}`,
      `主机指纹：${rawText(fingerprintText)}`,
      `远端路径：${rawText(modal.remotePath)}`,
    ].join('\n')),
    modal.exists
      ? h('div', { className: 'bioeyes-notice', role: 'status' },
        h('strong', {}, '检测到目标位置已存在同名文件'),
        modal.existingEntry && h('div', { className: 'bioeyes-muted bioeyes-mono', style: { marginTop: '4px' } },
          [
            modal.existingEntry.path ? `已有目标：${rawText(modal.existingEntry.path)}` : '',
            Number.isFinite(modal.existingEntry.size) ? `大小：${formatBytes(modal.existingEntry.size)}` : '',
            (modal.existingEntry.modifiedAt || modal.existingEntry.mtime)
              ? `修改时间：${formatDateTime(modal.existingEntry.modifiedAt || modal.existingEntry.mtime)}`
              : '',
          ].filter(Boolean).join(' · ')))
      : h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
        '预检未发现同名目标；若正式写入前出现同名文件，也将严格按以下策略处理。'),
    h('fieldset', {
      className: 'bioeyes-transfer-policy-group',
      'aria-label': '同名文件处理策略',
    },
    h('legend', { className: 'bioeyes-muted' }, '同名文件处理策略'),
    ...policyOptions.map(opt => h('label', {
      key: opt.value,
      className: `bioeyes-transfer-policy-option ${modal.conflictPolicy === opt.value ? 'bioeyes-transfer-policy-option-active' : ''}`,
    },
    h('input', {
      type: 'radio',
      name: 'bioeyes-transfer-conflict-policy',
      value: opt.value,
      checked: modal.conflictPolicy === opt.value,
      disabled: modal.busy,
      onChange: () => setTransferConfirmModal(prev => (prev ? { ...prev, conflictPolicy: opt.value } : null)),
      style: { minHeight: 'auto', width: 'auto' },
    }),
    h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
      h('strong', {}, opt.label),
      h('span', { className: 'bioeyes-muted' }, opt.hint))))),
    h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end', marginTop: '4px' } },
      h('button', {
        type: 'button',
        disabled: modal.busy,
        onClick: () => setTransferConfirmModal(null),
      }, '取消'),
      h('button', {
        type: 'button',
        className: modal.conflictPolicy === 'overwrite' ? 'bioeyes-btn-danger' : 'bioeyes-research-primary',
        disabled: modal.busy,
        onClick: () => handleConfirmTransfer(),
      }, modal.busy
        ? '正在加入队列…'
        : modal.conflictPolicy === 'overwrite'
          ? (isUpload ? '确认覆盖并上传' : '确认覆盖并下载')
          : (isUpload ? '确认上传' : '确认下载')))));
  };

  return h('section', {
    className: 'bioeyes-workbench-page',
    'aria-label': '集群与文件',
    'data-workbench-page': 'files',
  },
  renderClusterStrip(),
  renderJobsMonitorBar(),
  ensureError && h('div', { className: 'bioeyes-inline-drawer' },
    h('div', { className: 'bioeyes-row-between' },
      h('span', { role: 'alert' }, `集群连接服务启动异常：${ensureError}`),
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        disabled: ensuringBackend,
        onClick: () => { ensureAttemptedRef.current = true; return ensureBackendNow(); },
      }, ensuringBackend ? '重试中…' : '重试连接'))),
  renderJobsDrawer(),
  h('div', { className: 'bioeyes-files-grid' },
    renderLocalPane(),
    renderRemotePane(),
    renderPreviewPane()),
  renderTransferStrip(),
  renderSshModal(),
  renderTransferConfirmModal(),
  h(ConfirmModal, {
    open: batchCancelConfirm,
    title: '确认取消全部进行中的传输？',
    description: '将逐条取消当前集群队列中排队、传输中、重试中与已暂停的任务；已传输的字节会保留在临时文件里，但不会继续传输。',
    details: `${cancellableTransfers.length} 项任务待取消`,
    confirmLabel: '全部取消',
    danger: true,
    busy: transferBatchBusy,
    onConfirm: () => {
      setBatchCancelConfirm(false);
      void handleTransferBatch('cancelAll');
    },
    onCancel: () => {
      if (!transferBatchBusy) setBatchCancelConfirm(false);
    },
  }),
  h(ConfirmModal, {
    open: Boolean(hostKeyPrompt),
    title: hostKeyPrompt?.mismatch ? '警告：SSH 主机指纹发生变化' : '首次连接：请核对 SSH 主机指纹',
    description: hostKeyPrompt?.error || '请与集群管理员核对以下 SHA-256 主机指纹后再确认信任。',
    details: hostKeyPrompt?.mismatch
      ? `原记录指纹：${hostKeyPrompt.expected}\n当前服务器指纹：${hostKeyPrompt.fingerprint}`
      : `服务器指纹：${hostKeyPrompt?.fingerprint || ''}`,
    confirmLabel: '信任指纹并继续',
    danger: Boolean(hostKeyPrompt?.mismatch),
    busy: sshBusy,
    onConfirm: handleAcceptHostKey,
    onCancel: () => setHostKeyPrompt(null),
  }));
}
