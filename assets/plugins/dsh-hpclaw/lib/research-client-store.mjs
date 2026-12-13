// Shared client state & live-sync store for BioEyes DSH native GUI surfaces
// (Left Main Page "科研工作台" 3-page shell + Right Sidebar Zero-Tab "实验驾驶舱").
// Pure ES module with zero React import so it works with React.useSyncExternalStore
// in both DSH browser bundles and isolated Node unit tests.

export const WORKBENCH_TABS = Object.freeze([
  'experiments',
  'files',
  'library',
]);

export const WORKBENCH_TAB_ALIASES = Object.freeze({
  experiments: 'experiments',
  overview: 'experiments',
  batches: 'experiments',
  files: 'files',
  cluster: 'files',
  library: 'library',
  resources: 'library',
  api: 'api',
  mcp: 'api',
  webapis: 'api',
  viz: 'viz',
  visualization: 'viz',
});

export function normalizeWorkbenchTab(tab) {
  if (typeof tab !== 'string') return 'experiments';
  const key = tab.trim().toLowerCase();
  return WORKBENCH_TAB_ALIASES[key] || 'experiments';
}

export const DEFAULT_POLL_MS = 5000;
export const DEFAULT_EVENTS_URL = 'api/dsh-hpclaw/research/events';
export const SSE_RECONNECT_DELAYS_MS = Object.freeze([5000, 15000, 30000, 60000]);

const ACTION_TOPICS = Object.freeze({
  reconcileBatch: ['batches'],
  stageWorkflow: ['workflows', 'batches'],
  adoptWorkflow: ['workflows'],
  revokeWorkflow: ['workflows'],
  stageSkill: ['resources'],
  adoptSkill: ['resources'],
  revokeSkill: ['resources'],
  pauseRetrieval: ['retrieval'],
  resumeRetrieval: ['retrieval'],
  cancelRetrieval: ['retrieval'],
  registerCorpus: ['retrieval'],
  importCorpus: ['retrieval'],
});

const WILDCARD_TOPICS = new Set(['', 'all', 'poll', 'visibility', 'update', 'research', 'tick']);

const INITIAL_STATE = Object.freeze({
  selectedBatchId: '',
  selectedBatchSessionId: '',
  selectedSshSessionId: '',
  activeWorkbenchTab: 'experiments',
  selectedPreviewFile: null,
  filesModeRequest: null,
  statusDrawerOpen: false,
  sshModalOpen: false,
  libraryCategory: '',
  revision: 0,
  topicRevisions: Object.freeze({}),
  sseStatus: 'idle', // 'idle' | 'connecting' | 'connected' | 'fallback'
  reconnectAttempts: 0,
  lastEvent: null,
});

function isDocumentHidden() {
  return typeof globalThis.document !== 'undefined'
    && globalThis.document !== null
    && globalThis.document.visibilityState === 'hidden';
}

function parseEventData(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return { raw };
  }
}

function topicsForEvent(event) {
  if (!event || typeof event !== 'object') return ['all'];
  const rawTopic = typeof event.topic === 'string' && event.topic.trim()
    ? event.topic.trim().toLowerCase()
    : (typeof event.type === 'string' ? event.type.trim().toLowerCase() : '');
  if (rawTopic === 'action') {
    const mapped = event.action ? ACTION_TOPICS[event.action] : null;
    return mapped ? [...mapped, 'action'] : ['all'];
  }
  if (WILDCARD_TOPICS.has(rawTopic)) return ['all'];
  return [rawTopic];
}

function normalizePreviewRequest(request, seq) {
  if (!request || typeof request !== 'object') return null;
  const targetPath = typeof request.path === 'string' ? request.path.trim() : '';
  if (!targetPath) return null;
  const batchId = typeof request.batchId === 'string' ? request.batchId.trim() : '';
  const sshSessionId = typeof request.sshSessionId === 'string' ? request.sshSessionId.trim() : '';
  const rawSource = typeof request.source === 'string' ? request.source.trim().toLowerCase() : '';
  const source = ['batch', 'remote', 'local'].includes(rawSource)
    ? rawSource
    : (batchId ? 'batch' : (sshSessionId ? 'remote' : 'local'));
  return Object.freeze({
    source,
    path: targetPath,
    batchId,
    sshSessionId,
    seq,
  });
}

export function selectTopicRevision(snapshot, topics = []) {
  const map = snapshot?.topicRevisions;
  if (!map || typeof map !== 'object') return snapshot?.revision || 0;
  let total = map.all || 0;
  for (const topic of topics) {
    total += map[topic] || 0;
  }
  return total;
}

export function createResearchClientStore() {
  let state = { ...INITIAL_STATE };
  const listeners = new Set();
  let previewSeq = 0;
  let filesModeSeq = 0;

  // Live-sync (SSE with exponential backoff reconnect + visibility-aware polling fallback)
  // ref-counted singleton per store.
  let syncRefs = 0;
  let syncConfig = {
    url: DEFAULT_EVENTS_URL,
    pollMs: DEFAULT_POLL_MS,
    reconnectDelays: SSE_RECONNECT_DELAYS_MS,
    eventNames: ['research', 'update', 'tick'],
  };
  let eventSource = null;
  let pollTimer = null;
  let reconnectTimer = null;
  let reconnectAttempts = 0;
  let visibilityAttached = false;
  let pausedWhileHidden = false;

  function emit() {
    for (const listener of [...listeners]) {
      try { listener(); } catch { /* isolate UI subscribers */ }
    }
  }

  function update(patch) {
    let changed = false;
    const next = { ...state };
    for (const [key, value] of Object.entries(patch)) {
      if (!Object.is(next[key], value)) {
        next[key] = value;
        changed = true;
      }
    }
    if (!changed) return state;
    state = Object.freeze(next);
    emit();
    return state;
  }

  function clearPollTimer() {
    if (pollTimer !== null) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
  }

  function clearReconnectTimer() {
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

  function closeEventSource() {
    if (eventSource) {
      try { eventSource.close?.(); } catch { /* ignore close failure */ }
      eventSource = null;
    }
  }

  function detachVisibility() {
    if (visibilityAttached && typeof globalThis.document?.removeEventListener === 'function') {
      globalThis.document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    visibilityAttached = false;
    pausedWhileHidden = false;
  }

  function attachVisibility() {
    if (!visibilityAttached && typeof globalThis.document?.addEventListener === 'function') {
      globalThis.document.addEventListener('visibilitychange', handleVisibilityChange);
      visibilityAttached = true;
    }
  }

  function bumpRevision(event = null) {
    const nextTopics = { ...(state.topicRevisions || {}) };
    for (const topic of topicsForEvent(event)) {
      nextTopics[topic] = (nextTopics[topic] || 0) + 1;
    }
    return update({
      revision: state.revision + 1,
      topicRevisions: Object.freeze(nextTopics),
      ...(event ? { lastEvent: Object.freeze({ ...event, at: event.at || Date.now() }) } : {}),
    });
  }

  function schedulePoll() {
    clearPollTimer();
    if (syncRefs <= 0) return;
    if (eventSource && state.sseStatus === 'connected') return;
    if (isDocumentHidden()) {
      pausedWhileHidden = true;
      return;
    }
    pausedWhileHidden = false;
    pollTimer = setTimeout(() => {
      pollTimer = null;
      if (syncRefs <= 0) return;
      if (isDocumentHidden()) {
        pausedWhileHidden = true;
        return;
      }
      bumpRevision({ topic: 'poll' });
      schedulePoll();
    }, syncConfig.pollMs);
  }

  function scheduleReconnect() {
    clearReconnectTimer();
    if (syncRefs <= 0) return;
    if (typeof globalThis.EventSource !== 'function') return;
    if (isDocumentHidden()) {
      pausedWhileHidden = true;
      return;
    }
    const delays = Array.isArray(syncConfig.reconnectDelays) && syncConfig.reconnectDelays.length
      ? syncConfig.reconnectDelays
      : SSE_RECONNECT_DELAYS_MS;
    const delayMs = delays[Math.min(reconnectAttempts, delays.length - 1)];
    reconnectAttempts += 1;
    update({ reconnectAttempts });
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (syncRefs <= 0 || isDocumentHidden()) return;
      startSync({ preserveBackoff: true });
    }, delayMs);
  }

  function handleVisibilityChange() {
    if (syncRefs <= 0) return;
    if (isDocumentHidden()) {
      clearPollTimer();
      clearReconnectTimer();
      pausedWhileHidden = true;
      return;
    }
    if (pausedWhileHidden) {
      pausedWhileHidden = false;
      bumpRevision({ topic: 'visibility' });
      if (!eventSource || state.sseStatus !== 'connected') {
        if (typeof globalThis.EventSource === 'function') {
          reconnectAttempts = 0;
          update({ reconnectAttempts: 0 });
          startSync({ preserveBackoff: false });
        } else {
          schedulePoll();
        }
      }
    }
  }

  function startFallbackPolling({ allowReconnect = true } = {}) {
    closeEventSource();
    update({ sseStatus: 'fallback' });
    schedulePoll();
    if (allowReconnect) {
      scheduleReconnect();
    }
  }

  function startSync({ preserveBackoff = false } = {}) {
    attachVisibility();
    clearReconnectTimer();
    if (!preserveBackoff) {
      reconnectAttempts = 0;
    }
    const EventSourceCtor = globalThis.EventSource;
    if (typeof EventSourceCtor === 'function') {
      try {
        closeEventSource();
        clearPollTimer();
        update({ sseStatus: 'connecting', reconnectAttempts });
        const source = new EventSourceCtor(syncConfig.url);
        eventSource = source;

        const onOpen = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          reconnectAttempts = 0;
          clearPollTimer();
          clearReconnectTimer();
          update({ sseStatus: 'connected', reconnectAttempts: 0 });
        };

        const onReady = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          reconnectAttempts = 0;
          clearPollTimer();
          clearReconnectTimer();
          update({ sseStatus: 'connected', reconnectAttempts: 0 });
        };

        const onEvent = event => {
          if (eventSource !== source || syncRefs <= 0) return;
          const payload = parseEventData(event?.data);
          bumpRevision({
            seq: payload?.seq ?? null,
            topic: payload?.topic || payload?.type || event?.type || 'update',
            sessionId: payload?.sessionId || null,
            at: payload?.at || Date.now(),
            payload,
          });
        };

        const onError = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          startFallbackPolling({ allowReconnect: true });
        };

        if (typeof source.addEventListener === 'function') {
          source.addEventListener('open', onOpen);
          source.addEventListener('ready', onReady);
          source.addEventListener('message', onEvent);
          source.addEventListener('error', onError);
          for (const eventName of syncConfig.eventNames || []) {
            source.addEventListener(eventName, onEvent);
          }
        } else {
          source.onopen = onOpen;
          source.onmessage = onEvent;
          source.onerror = onError;
        }
        return;
      } catch {
        // Fall back to visibility-aware polling with reconnect backoff if EventSource fails.
        startFallbackPolling({ allowReconnect: true });
        return;
      }
    }
    startFallbackPolling({ allowReconnect: false });
  }

  function stopSync() {
    closeEventSource();
    clearPollTimer();
    clearReconnectTimer();
    reconnectAttempts = 0;
    detachVisibility();
    update({ sseStatus: 'idle', reconnectAttempts: 0 });
  }

  function retainLiveSync(options = {}) {
    const nextUrl = options.url || syncConfig.url || DEFAULT_EVENTS_URL;
    const nextPollMs = Number.isInteger(options.pollMs) && options.pollMs > 0
      ? options.pollMs
      : syncConfig.pollMs || DEFAULT_POLL_MS;
    const nextEventNames = Array.isArray(options.eventNames) ? options.eventNames : syncConfig.eventNames;
    const nextDelays = Array.isArray(options.reconnectDelays) && options.reconnectDelays.length
      ? options.reconnectDelays
      : syncConfig.reconnectDelays;
    const urlChanged = syncRefs > 0 && nextUrl !== syncConfig.url;

    syncConfig = {
      url: nextUrl,
      pollMs: nextPollMs,
      reconnectDelays: nextDelays,
      eventNames: nextEventNames,
    };
    syncRefs += 1;
    if (syncRefs === 1 || urlChanged) {
      startSync();
    }

    let released = false;
    return () => {
      if (released) return;
      released = true;
      syncRefs = Math.max(0, syncRefs - 1);
      if (syncRefs === 0) {
        stopSync();
      }
    };
  }

  function setActiveWorkbenchTab(tab) {
    return update({ activeWorkbenchTab: normalizeWorkbenchTab(tab) });
  }

  function setPreviewRequest(request) {
    if (!request) {
      return update({ selectedPreviewFile: null });
    }
    const normalized = normalizePreviewRequest(request, ++previewSeq);
    if (!normalized) {
      return update({ selectedPreviewFile: null });
    }
    const patch = { selectedPreviewFile: normalized };
    if (normalized.batchId) patch.selectedBatchId = normalized.batchId;
    if (normalized.sshSessionId) patch.selectedSshSessionId = normalized.sshSessionId;
    return update(patch);
  }

  function openBatchOutputs(options = {}) {
    const batchId = typeof options?.batchId === 'string' ? options.batchId.trim() : '';
    const sessionId = batchId && typeof options?.sessionId === 'string' ? options.sessionId.trim() : '';
    const patch = {
      activeWorkbenchTab: 'files',
      selectedPreviewFile: null,
      filesModeRequest: Object.freeze({
        mode: 'batch',
        batchId,
        sessionId,
        clearPreview: true,
        seq: ++filesModeSeq,
      }),
    };
    if (batchId) {
      patch.selectedBatchId = batchId;
      patch.selectedBatchSessionId = sessionId;
    }
    return update(patch);
  }

  function openWorkbenchTab(tab, options = null) {
    const patch = { activeWorkbenchTab: normalizeWorkbenchTab(tab) };
    if (options && typeof options === 'object') {
      if (typeof options.batchId === 'string') {
        patch.selectedBatchId = options.batchId;
        if (typeof options.sessionId === 'string') {
          patch.selectedBatchSessionId = options.batchId ? options.sessionId : '';
        }
      }
      if (typeof options.sshSessionId === 'string') {
        patch.selectedSshSessionId = options.sshSessionId;
      }
      if ('preview' in options) {
        patch.selectedPreviewFile = options.preview
          ? normalizePreviewRequest(options.preview, ++previewSeq)
          : null;
      }
      if (options.filesMode === 'batch' || options.filesMode === 'remote') {
        const reqBatchId = typeof options.batchId === 'string'
          ? options.batchId.trim()
          : (typeof state.selectedBatchId === 'string' ? state.selectedBatchId : '');
        const reqSessionId = reqBatchId && typeof options.sessionId === 'string'
          ? options.sessionId.trim()
          : (reqBatchId && typeof state.selectedBatchSessionId === 'string' ? state.selectedBatchSessionId : '');
        patch.filesModeRequest = Object.freeze({
          mode: options.filesMode,
          batchId: reqBatchId,
          sessionId: reqSessionId,
          clearPreview: 'preview' in options ? !options.preview : false,
          seq: ++filesModeSeq,
        });
      }
      if (typeof options.statusDrawerOpen === 'boolean') {
        patch.statusDrawerOpen = options.statusDrawerOpen;
      }
      if (typeof options.sshModalOpen === 'boolean') {
        patch.sshModalOpen = options.sshModalOpen;
      }
      if (typeof options.libraryCategory === 'string') {
        patch.libraryCategory = options.libraryCategory;
      }
    }
    return update(patch);
  }

  return Object.freeze({
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    getSnapshot() {
      return state;
    },
    setSelectedBatch(batchId, sessionId = '') {
      return update({
        selectedBatchId: typeof batchId === 'string' ? batchId : '',
        selectedBatchSessionId: typeof batchId === 'string' && batchId && typeof sessionId === 'string' ? sessionId : '',
      });
    },
    setSelectedSshSession(sshSessionId) {
      return update({
        selectedSshSessionId: typeof sshSessionId === 'string' ? sshSessionId : '',
      });
    },
    setActiveWorkbenchTab,
    openWorkbenchTab,
    openBatchOutputs,
    setPreviewRequest,
    clearPreviewRequest() {
      return update({ selectedPreviewFile: null });
    },
    setStatusDrawerOpen(open) {
      return update({ statusDrawerOpen: Boolean(open) });
    },
    toggleStatusDrawer() {
      return update({ statusDrawerOpen: !state.statusDrawerOpen });
    },
    setSshModalOpen(open) {
      return update({ sshModalOpen: Boolean(open) });
    },
    setLibraryCategory(category) {
      return update({ libraryCategory: typeof category === 'string' ? category.trim() : '' });
    },
    bumpRevision,
    retainLiveSync,
    reset() {
      syncRefs = 0;
      previewSeq = 0;
      filesModeSeq = 0;
      stopSync();
      state = { ...INITIAL_STATE };
      emit();
    },
  });
}

export const researchStore = createResearchClientStore();
