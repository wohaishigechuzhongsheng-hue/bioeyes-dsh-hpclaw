import React, { useEffect, useRef, useState } from 'react';
import {
  Badge,
  Line,
  MarkdownPreview,
  RESOURCE_LABELS,
  adoptionLabel,
  backendStatusInfo,
  clipUtf8,
  ensureBackendSilently,
  errText,
  getJson,
  highlightTerms,
  humanizeReason,
  isRetrievalDegraded,
  modelName,
  postJson,
  postLocalAction,
  rawText,
  resourceTitle,
  retrievalChannelsList,
  retrievalDegradedReasons,
  safeJson,
  sourceLabel,
  statusTone,
  text,
  useMountedRef,
} from './research-client.mjs';
import { researchStore } from './research-client-store.mjs';
import { researchLocatorParts } from './research-locator.mjs';
import { ResearchIcon } from './research-icons.mjs';

const h = React.createElement;

const SKILL_STATUSES = [
  ['', '全部状态'], ['active', '已添加'], ['inactive', '未添加'],
];

function buildSearchScopeKey({ sessionId, projectId, query, scope, includePublic, includeWeb }) {
  return JSON.stringify([
    String(sessionId || ''),
    String(projectId || ''),
    String(query || ''),
    String(scope || ''),
    Boolean(includePublic),
    Boolean(includeWeb),
  ]);
}

export function LibraryPage({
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
  requestBusy,
  onBridgeUpdated,
  onRefresh,
  onShowToast,
  onRequestConfirm,
  onSendToChat,
}) {
  const mountedRef = useMountedRef();
  const bridgeInfo = backendStatusInfo(bridge);
  const sources = Array.isArray(overview?.sources) ? overview.sources : [];
  const resSummary = overview?.resources || {};
  const retrievalStatus = overview?.retrieval || null;

  // Left tree category: 'starter' | 'skills' | 'templates' | 'corpus'
  const [category, setCategory] = useState(() => (
    ['starter', 'skills', 'templates', 'corpus'].includes(shared.libraryCategory)
      ? shared.libraryCategory
      : 'starter'
  ));
  const [skillCategory, setSkillCategory] = useState('');
  const [skillSubcategory, setSkillSubcategory] = useState('');
  const [skillStatus, setSkillStatus] = useState('');

  // Unified search bar state (explicit submit ONLY — NEVER triggers on SSE/5s poll!)
  const [searchDrafts, setSearchDrafts] = useState({ skills: '', templates: '', corpus: '' });
  const searchSection = category === 'starter' ? 'skills' : category;
  const searchDraft = searchDrafts[searchSection];
  const setSearchDraft = value => setSearchDrafts(prev => ({ ...prev, [searchSection]: value }));
  const [includePublicApi, setIncludePublicApi] = useState(false);
  const [officialWebSearch, setOfficialWebSearch] = useState(false);
  const [corpusScopeFilter, setCorpusScopeFilter] = useState('');

  // Skills catalog state
  const [resourceQuery, setResourceQuery] = useState('');
  const [catalogPage, setCatalogPage] = useState(null);
  const [catalogFacets, setCatalogFacets] = useState(null);
  const catalogRequest = useRef(null);
  const pendingSkillJumpRef = useRef('');
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [resourcesError, setResourcesError] = useState('');
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [resourceDetail, setResourceDetail] = useState(null);
  const [detailViewMode, setDetailViewMode] = useState('zh'); // 'zh' | 'en' | 'raw'

  // Builtin HPClaw templates state (silently ensures backend when entered!)
  const [templatesQuery, setTemplatesQuery] = useState('');
  const [templatesCategory, setTemplatesCategory] = useState('');
  const [templatesData, setTemplatesData] = useState(null);
  const [templatesStage, setTemplatesStage] = useState('');
  const [templatesError, setTemplatesError] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [templateViewMode, setTemplateViewMode] = useState('zh');
  const templatesBackendReady = bridgeInfo.phase === 'ready';
  // 「运行工作流」区块状态：按模板 id 保存参数草稿，操作状态单模板保留（切换模板互不干扰）
  const [wfRunParams, setWfRunParams] = useState({}); // { [templateId]: { name: value } }
  const [wfRunJson, setWfRunJson] = useState({}); // { [templateId]: jsonText }
  const [wfRunOp, setWfRunOp] = useState({ templateId: '', busy: '', error: '', preflightText: '', run: null, status: null, statusError: '', log: null });

  // Retrieval search state (strictly decoupled from shared.revision / SSE!)
  // Stamped with { scopeKey, projectId, sessionId, query, scope, includePublic, includeWeb, data }
  // so stale hits from previous projects/sessions/queries/scopes are NEVER shown or sent.
  const [retrievalSearch, setRetrievalSearch] = useState({ query: '', official: false, scope: '', api: false });
  const [retrievalRefresh, setRetrievalRefresh] = useState(0);
  const [retrievalState, setRetrievalState] = useState(null);
  const [retrievalLoading, setRetrievalLoading] = useState(false);
  const [retrievalError, setRetrievalError] = useState('');
  const [selectedHitKey, setSelectedHitKey] = useState('');
  const resultPreviewRef = useRef(null);

  const overviewAwaitingSession = Boolean(
    sessionId && overview?.activeSession && overview.activeSession.sessionId !== sessionId,
  );
  const hasProjectScope = Boolean(activeResearchEnabled && sessionId && activeProjectId && !overviewAwaitingSession);
  const submittedScope = {
    sessionId: sessionId || '',
    projectId: activeProjectId || '',
    query: retrievalSearch.query,
    scope: retrievalSearch.scope,
    includePublic: retrievalSearch.api,
    includeWeb: retrievalSearch.official,
  };
  const currentSearchScopeKey = buildSearchScopeKey(submittedScope);
  const latestSearchContextRef = useRef(null);
  latestSearchContextRef.current = { ...submittedScope, scopeKey: currentSearchScopeKey };
  const filtersChanged = Boolean(retrievalSearch.query && (
    retrievalSearch.official !== officialWebSearch || (!officialWebSearch
      && (retrievalSearch.scope !== corpusScopeFilter || retrievalSearch.api !== includePublicApi))
  ));

  // Corpus self-service add directory form + explicit multimedia import modal
  const [addCorpusOpen, setAddCorpusOpen] = useState(false);
  const [corpusSourcesExpanded, setCorpusSourcesExpanded] = useState(false);
  const [corpusRootDraft, setCorpusRootDraft] = useState('');
  const [corpusScopeDraft, setCorpusScopeDraft] = useState(() => (hasProjectScope ? 'project' : 'public'));
  const [pickingDir, setPickingDir] = useState(false);
  const [mediaImportModal, setMediaImportModal] = useState(null); // { source, checked, busy }

  useEffect(() => {
    if (sources.length > 0) setCorpusSourcesExpanded(true);
  }, [sources.length]);

  // Sync cross-surface category jump from store (e.g., Status Drawer readiness checklist)
  useEffect(() => {
    if (shared.libraryCategory && ['starter', 'skills', 'templates', 'corpus'].includes(shared.libraryCategory)) {
      setCategory(shared.libraryCategory);
      researchStore.setLibraryCategory('');
    }
  }, [shared.libraryCategory]);

  useEffect(() => {
    setCorpusRootDraft('');
  }, [sessionId]);

  useEffect(() => {
    if (overviewAwaitingSession) return;
    if (hasProjectScope && activeSessionCwd && !corpusRootDraft) {
      setCorpusScopeDraft('project');
    } else if (!hasProjectScope) {
      setCorpusScopeDraft('public');
      setCorpusScopeFilter(previous => previous === 'project' ? '' : previous);
    }
  }, [hasProjectScope, activeSessionCwd, overviewAwaitingSession]);

  // Close stale project-bound multimedia import confirmation modal on session/project switch
  useEffect(() => {
    setMediaImportModal(prev => {
      if (!prev) return prev;
      if (prev.boundSessionId && prev.boundSessionId !== sessionId) return null;
      if (prev.boundProjectId && (!sessionId || (overview?.activeSession?.sessionId === sessionId && prev.boundProjectId !== activeProjectId))) {
        return null;
      }
      return prev;
    });
  }, [sessionId, activeProjectId, overview?.activeSession?.sessionId]);

  // Escape dismiss for explicit multimedia import modal
  useEffect(() => {
    if (!mediaImportModal) return undefined;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => {
      if (event?.key === 'Escape' && !mediaImportModal.busy) {
        event.preventDefault?.();
        setMediaImportModal(null);
      }
    };
    target.addEventListener('keydown', onKeyDown);
    return () => { target.removeEventListener?.('keydown', onKeyDown); };
  }, [mediaImportModal]);

  const skillSection = category === 'starter' || category === 'skills';
  const recommended = category === 'starter';
  const catalogScope = JSON.stringify([category, resourceQuery, skillCategory, skillSubcategory, skillStatus]);
  const liveCatalogScope = useRef(catalogScope);
  liveCatalogScope.current = catalogScope;
  const catalogQuery = {
    q: resourceQuery || undefined,
    kind: 'skill',
    category: skillCategory || undefined,
    subcategory: skillSubcategory || undefined,
    status: skillStatus || undefined,
    recommended: recommended ? 'true' : undefined,
    limit: 32,
  };

  // Fetch Skills catalog when in 'starter' or 'skills'
  useEffect(() => {
    if (!skillSection) return undefined;
    const controller = new AbortController();
    const request = { scope: catalogScope, next: null };
    catalogRequest.current = request;
    const isCurrent = () => catalogRequest.current === request && liveCatalogScope.current === request.scope;
    setResourcesLoading(true);
    setLoadingMore(false);
    setResourcesError('');
    getJson('global/resources', { ...catalogQuery, cursor: 0 }, controller.signal).then(data => {
      if (!isCurrent()) return;
      const items = Array.isArray(data?.resources) ? data.resources : [];
      setCatalogPage({ scope: request.scope, data: { ...data, resources: items } });
      if (data.summary) setCatalogFacets({ category: skillCategory, recommended, data: data.summary });
      const pendingId = pendingSkillJumpRef.current;
      if (pendingId && items.some(i => i.id === pendingId)) {
        pendingSkillJumpRef.current = '';
        setSelectedResourceId(pendingId);
      } else {
        setSelectedResourceId(prev => (prev && items.some(i => i.id === prev) ? prev : (items[0]?.id || '')));
      }
      setResourcesLoading(false);
    }).catch(error => {
      if (isCurrent() && !controller.signal.aborted) {
        setResourcesError(errText(error));
        setResourcesLoading(false);
      }
    });
    return () => {
      if (catalogRequest.current === request) catalogRequest.current = null;
      controller.abort();
      request.next?.abort();
    };
  }, [skillSection, catalogScope, resourcesRev, manualRefresh]);

  useEffect(() => { setDetailViewMode('zh'); }, [selectedResourceId]);

  // Fetch selected Skill SKILL.md detail
  useEffect(() => {
    if ((category !== 'starter' && category !== 'skills') || !selectedResourceId) {
      setResourceDetail(null);
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    getJson('global/resources', { id: selectedResourceId }, controller.signal).then(data => {
      if (active) setResourceDetail(data?.resource || null);
    }).catch(() => {
      if (active) setResourceDetail(null);
    });
    return () => { active = false; controller.abort(); };
  }, [category, selectedResourceId, resourcesRev]);

  // Searches share startup, but only the latest view request can update the list.
  useEffect(() => {
    if (category !== 'templates') return undefined;
    let active = true;
    const controller = new AbortController();

    async function loadTemplates() {
      setTemplatesError('');
      setTemplatesStage(templatesBackendReady ? 'templates' : 'backend');
      try {
        if (!templatesBackendReady) {
          const started = await ensureBackendSilently(bridge);
          if (!active) return;
          if (started?.bridge) onBridgeUpdated?.(started.bridge);
          setTemplatesStage('templates');
        }
        const data = await getJson('global/templates', {
          q: templatesQuery || undefined,
          category: templatesCategory || undefined,
        }, controller.signal);
        if (!active) return;
        if (data?.bridgeReady === false) throw new Error('内置模板服务尚未就绪，请重试加载。');
        const list = Array.isArray(data?.templates) ? data.templates : [];
        setTemplatesData(data);
        setSelectedTemplateId(prev => (prev && list.some(t => t.id === prev) ? prev : (list[0]?.id || '')));
      } catch (error) {
        if (active) setTemplatesError(errText(error));
      } finally {
        if (active) setTemplatesStage('');
      }
    }

    void loadTemplates();
    return () => { active = false; controller.abort(); };
  }, [category, templatesQuery, templatesCategory, templatesBackendReady, manualRefresh]);

  // Retrieval search effect: strictly explicit submit ONLY — NEVER depends on shared.revision / SSE!
  // Immediately clears/invalidates previous hits on session/project/query/scope switch or failure,
  // and discards late responses whose scopeKey no longer matches current context.
  useEffect(() => {
    setRetrievalState(null);
    setSelectedHitKey('');
    if (!retrievalSearch.query) {
      setRetrievalError('');
      setRetrievalLoading(false);
      return undefined;
    }
    if ((retrievalSearch.official || retrievalSearch.api)
      && (retrievalSearch.sessionId !== sessionId || retrievalSearch.projectId !== activeProjectId)) {
      setRetrievalError('');
      setRetrievalLoading(false);
      return undefined;
    }
    if (overviewAwaitingSession) {
      setRetrievalError('');
      setRetrievalLoading(true);
      return undefined;
    }
    if (!retrievalSearch.official && retrievalSearch.scope === 'project' && !hasProjectScope) {
      setRetrievalError('在当前会话绑定科研任务后，即可检索项目库。');
      setRetrievalLoading(false);
      return undefined;
    }
    let active = true;
    const controller = new AbortController();
    const requestScope = {
      sessionId: sessionId || '',
      projectId: activeProjectId || '',
      query: retrievalSearch.query,
      scope: retrievalSearch.scope || '',
      includePublic: Boolean(retrievalSearch.api),
      includeWeb: Boolean(retrievalSearch.official),
    };
    const requestScopeKey = buildSearchScopeKey(requestScope);
    setRetrievalLoading(true);
    setRetrievalError('');
    const route = retrievalSearch.official ? 'global/web-search' : 'global/search';
    const params = retrievalSearch.official
      ? { q: retrievalSearch.query }
      : {
        q: retrievalSearch.query,
        scope: retrievalSearch.scope || undefined,
        projectId: activeProjectId || undefined,
        api: retrievalSearch.api ? 'true' : 'false',
      };
    getJson(route, params, controller.signal).then(data => {
      if (!active || latestSearchContextRef.current.scopeKey !== requestScopeKey) return;
      const hits = Array.isArray(data?.hits) ? data.hits : [];
      setRetrievalState({
        scopeKey: requestScopeKey,
        projectId: requestScope.projectId,
        sessionId: requestScope.sessionId,
        query: requestScope.query,
        scope: requestScope.scope,
        includePublic: requestScope.includePublic,
        includeWeb: requestScope.includeWeb,
        data,
      });
      setSelectedHitKey(hits[0] ? (hits[0].id || 'hit-0') : '');
      setRetrievalLoading(false);
    }).catch(error => {
      if (active && !controller.signal.aborted && latestSearchContextRef.current.scopeKey === requestScopeKey) {
        setRetrievalState(null);
        setSelectedHitKey('');
        setRetrievalError(errText(error));
        setRetrievalLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, [retrievalSearch, sessionId, activeProjectId, overviewAwaitingSession, hasProjectScope, retrievalRefresh]);

  // ---------- Handlers ----------

  function triggerRetrievalSearch(qText) {
    const clean = String(qText || '').trim();
    const next = {
      query: clean,
      official: officialWebSearch,
      scope: corpusScopeFilter,
      api: includePublicApi,
      sessionId,
      projectId: activeProjectId,
    };
    setCategory('corpus');
    if (
      next.query === retrievalSearch.query
      && next.official === retrievalSearch.official
      && next.scope === retrievalSearch.scope
      && next.api === retrievalSearch.api
      && next.sessionId === retrievalSearch.sessionId
      && next.projectId === retrievalSearch.projectId
    ) {
      setRetrievalRefresh(n => n + 1);
    } else {
      setRetrievalSearch(next);
    }
  }

  function handleUnifiedSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchDraft.trim();
    if (category === 'corpus') {
      if (!trimmed && officialWebSearch) {
        onShowToast('error', '请输入要进行官方联网检索的关键词。');
        return;
      }
      triggerRetrievalSearch(trimmed);
      return;
    }
    if (category === 'templates') {
      setTemplatesQuery(trimmed);
      return;
    }
    setResourceQuery(trimmed);
  }

  function clearSearch() {
    setSearchDraft('');
    if (category === 'corpus') triggerRetrievalSearch('');
    else if (category === 'templates') setTemplatesQuery('');
    else setResourceQuery('');
  }

  function copyPromptText(promptText, label = '示例指令') {
    const clean = String(promptText || '').trim();
    if (!clean) return;
    try {
      const writeText = globalThis.navigator?.clipboard?.writeText;
      if (typeof writeText === 'function') {
        void Promise.resolve(writeText.call(globalThis.navigator.clipboard, clean)).catch(() => {});
      }
    } catch { /* Ignore clipboard denial in restricted environments. */ }
    onShowToast?.('ok', `已复制${label}，可直接粘贴到 DSH 会话使用。`);
  }

  function handleJumpRelatedSkill(rel) {
    if (!rel?.id) return;
    setDetailViewMode('zh');
    if (resourceItems.some(item => item.id === rel.id)) {
      setSelectedResourceId(rel.id);
      return;
    }
    const queryText = String(rel.query || rel.ref || '').trim();
    pendingSkillJumpRef.current = rel.id;
    setCategory('skills');
    setSkillCategory('');
    setSkillSubcategory('');
    setSkillStatus('');
    setSearchDrafts(prev => ({ ...prev, skills: queryText }));
    setResourceQuery(queryText);
  }

  async function handleLoadMoreSkills() {
    const request = catalogRequest.current;
    if (!request || request.scope !== catalogScope || request.next || resourcesLoading || resourcesData?.nextCursor == null) return;
    const controller = new AbortController();
    request.next = controller;
    const isCurrent = () => catalogRequest.current === request && liveCatalogScope.current === request.scope;
    setLoadingMore(true);
    setResourcesError('');
    try {
      const data = await getJson('global/resources', { ...catalogQuery, cursor: resourcesData.nextCursor }, controller.signal);
      if (!isCurrent() || !mountedRef.current) return;
      const appended = Array.isArray(data?.resources) ? data.resources : [];
      setCatalogPage(prev => {
        if (prev?.scope !== request.scope) return prev;
        const seen = new Set(prev.data.resources.map(i => i.id));
        const resources = [...prev.data.resources, ...appended.filter(i => !seen.has(i.id))];
        return { ...prev, data: { ...prev.data, ...data, resources } };
      });
    } catch (error) {
      if (isCurrent() && mountedRef.current) setResourcesError(errText(error));
    } finally {
      if (isCurrent() && mountedRef.current) {
        request.next = null;
        setLoadingMore(false);
      }
    }
  }

  async function handlePickCorpusFolder() {
    setPickingDir(true);
    try {
      if (bridgeInfo.phase !== 'ready') {
        const started = await ensureBackendSilently(bridge);
        if (!mountedRef.current) return;
        if (started?.bridge) onBridgeUpdated?.(started.bridge);
      }
      const res = await postJson('global/local-files', { action: 'pickDirectory' });
      if (!mountedRef.current) return;
      if (!res?.cancelled && res?.path) {
        setCorpusRootDraft(res.path);
      }
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast('error', `选择目录失败：${errText(error)}`);
    } finally {
      if (mountedRef.current) setPickingDir(false);
    }
  }

  async function handleConfirmMediaImport() {
    if (!mediaImportModal?.source?.id || !mediaImportModal.checked) return;
    const liveCtx = latestSearchContextRef.current;
    if (
      (mediaImportModal.boundSessionId && mediaImportModal.boundSessionId !== liveCtx.sessionId)
      || (mediaImportModal.boundProjectId && (
        !liveCtx.sessionId
        || mediaImportModal.boundProjectId !== liveCtx.projectId
      ))
    ) {
      setMediaImportModal(null);
      onShowToast('error', '当前会话或项目已切换，已取消旧目标的多媒体批量导入确认，请重新操作。');
      return;
    }
    const src = mediaImportModal.source;
    setMediaImportModal(prev => (prev ? { ...prev, busy: true } : null));
    try {
      await postLocalAction({
        action: 'importCorpus',
        sourceId: src.id,
        mediaExplicit: true,
        confirm: true,
        ...(src.scope === 'project' && activeResearchEnabled && (!src.projectId || src.projectId === activeProjectId) ? { sessionId } : {}),
      });
      if (!mountedRef.current) return;
      onShowToast('ok', `已触发「${sourceLabel(src)}」显式批量多媒体入库。`);
      setMediaImportModal(null);
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast('error', `批量导入多媒体失败：${errText(error)}`);
      setMediaImportModal(null);
    }
  }

  // ---------- Derived View Data ----------

  const resourcesData = catalogPage?.scope === catalogScope ? catalogPage.data : null;
  const resourceItems = resourcesData?.resources || [];
  const selectedSkill = resourceItems.some(item => item.id === selectedResourceId) && resourceDetail?.id === selectedResourceId
    ? resourceDetail
    : resourceItems.find(item => item.id === selectedResourceId) || null;
  const skillCategories = catalogFacets?.data?.categories || [];
  const skillSubcategories = catalogFacets?.category === skillCategory && catalogFacets?.recommended === recommended
    ? [...new Map((catalogFacets.data.subcategories || []).map(item => [item.id, item])).values()] : [];
  const hasMoreSkills = resourcesData?.nextCursor !== null && resourcesData?.nextCursor !== undefined;
  const skillDetailIsMarkdown = Boolean(selectedSkill?.content && /\.(?:md|markdown)$/i.test(String(selectedSkill.path || '')));

  const templatesList = Array.isArray(templatesData?.templates) ? templatesData.templates : [];
  const templateCategories = Array.isArray(templatesData?.categories) ? templatesData.categories : [];
  const templateCategoryLabels = templatesData?.categoryLabelsZh || {};
  const selectedTemplate = templatesList.find(t => t.id === selectedTemplateId) || templatesList[0] || null;
  const templateOriginal = templateViewMode === 'source';

  const retrievalScopeMatches = Boolean(
    retrievalState
    && !retrievalLoading
    && !retrievalError
    && !overviewAwaitingSession
    && retrievalState.scopeKey === currentSearchScopeKey
    && retrievalState.sessionId === (sessionId || '')
    && retrievalState.projectId === (activeProjectId || '')
    && retrievalState.query === retrievalSearch.query
    && retrievalState.scope === retrievalSearch.scope
    && retrievalState.includePublic === retrievalSearch.api
    && retrievalState.includeWeb === retrievalSearch.official,
  );
  const retrievalData = retrievalScopeMatches ? retrievalState.data : null;
  const hits = retrievalScopeMatches && Array.isArray(retrievalData?.hits) ? retrievalData.hits : [];
  const selectedHit = retrievalScopeMatches
    ? (hits.find((hit, idx) => (hit.id || `hit-${idx}`) === selectedHitKey) || hits[0] || null)
    : null;
  const degraded = isRetrievalDegraded(retrievalData);
  const degradedReasons = retrievalDegradedReasons(retrievalData);
  const channels = retrievalChannelsList(retrievalData);

  // ---------- Left Category Tree ----------

  const renderLeftTree = () => h('aside', { className: 'bioeyes-master-rail bioeyes-library-nav', 'aria-label': '资料库分类导航' },
    h('div', { className: 'bioeyes-stack', style: { gap: '4px' } },
      h('span', { className: 'bioeyes-muted', style: { fontWeight: 600, padding: '2px 6px' } }, '技能与方法'),
      h('button', {
        type: 'button',
        className: category === 'starter' ? 'bioeyes-nav-item bioeyes-nav-item-active' : 'bioeyes-nav-item',
        'aria-current': category === 'starter' ? 'true' : undefined,
        onClick: () => setCategory('starter'),
      },
      h('span', { className: 'bioeyes-nav-label' }, h(ResearchIcon, { kind: 'starter', size: 15 }), h('span', {}, '起步推荐')),
      h('span', {}, String(resSummary.recommendedSkills?.length || 12))),

      h('button', {
        type: 'button',
        className: category === 'skills' ? 'bioeyes-nav-item bioeyes-nav-item-active' : 'bioeyes-nav-item',
        'aria-current': category === 'skills' ? 'true' : undefined,
        onClick: () => setCategory('skills'),
      },
      h('span', { className: 'bioeyes-nav-label' }, h(ResearchIcon, { kind: 'skills', size: 15 }), h('span', {}, '全部科研技能')),
      (resSummary.skillCount ?? catalogFacets?.data?.skills) != null
        && h('span', {}, String(resSummary.skillCount ?? catalogFacets.data.skills))),

      h('button', {
        type: 'button',
        className: category === 'templates' ? 'bioeyes-nav-item bioeyes-nav-item-active' : 'bioeyes-nav-item',
        'aria-current': category === 'templates' ? 'true' : undefined,
        onClick: () => setCategory('templates'),
      },
      h('span', { className: 'bioeyes-nav-label' }, h(ResearchIcon, { kind: 'templates', size: 15 }), h('span', {}, '内置工作流模板')),
      h('span', {}, String(templatesData?.allTotal ?? 59)))),

    h('div', { className: 'bioeyes-status-section', style: { gap: '4px' } },
      h('span', { className: 'bioeyes-muted', style: { fontWeight: 600, padding: '2px 6px' } }, '本地文献与代码库'),
      h('button', {
        type: 'button',
        className: category === 'corpus' ? 'bioeyes-nav-item bioeyes-nav-item-active' : 'bioeyes-nav-item',
        'aria-current': category === 'corpus' ? 'true' : undefined,
        onClick: () => setCategory('corpus'),
      },
      h('span', { className: 'bioeyes-nav-label' }, h(ResearchIcon, { kind: 'corpus', size: 15 }), h('span', {}, '本地文献与代码库')),
      h('span', {}, String(sources.length))),

      h('button', {
        type: 'button',
        className: 'bioeyes-dashed-btn bioeyes-btn-compact',
        onClick: () => {
          setCategory('corpus');
          setAddCorpusOpen(open => !open);
        },
      }, '+ 添加文献/代码目录')));

  // ---------- Library Search and Filters ----------

  const renderSearchBar = () => h('form', {
    className: 'bioeyes-library-search',
    onSubmit: handleUnifiedSearchSubmit,
  },
  h('input', {
    className: 'bioeyes-grow',
    value: searchDraft,
    onChange: e => setSearchDraft(e.target.value),
    placeholder: skillSection ? '搜索技能名称、工具或关键词' : category === 'templates' ? '搜索模板名称或关键词' : '搜索本地文献与代码',
    'aria-label': '搜索科研资料库',
  }),
  h('button', { type: 'submit', className: 'bioeyes-research-primary bioeyes-btn-compact' }, '检索'),
  Boolean(searchDraft || (skillSection ? resourceQuery : category === 'templates' ? templatesQuery : retrievalSearch.query))
    && h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: clearSearch }, '清除'));

  const selectFilter = (label, ariaLabel, value, onChange, options, disabled = false) =>
    h('label', { className: 'bioeyes-library-filter' }, h('span', {}, label),
      h('select', { value, 'aria-label': ariaLabel, disabled, onChange: event => onChange(event.target.value) },
        ...options.map(([id, name, disabledOption]) => h('option', { key: id, value: id, disabled: disabledOption }, name))));

  const renderFilters = () => h('div', { className: 'bioeyes-library-filters' }, skillSection
    ? h(React.Fragment, {},
      selectFilter('大类', '技能大类', skillCategory, value => { setSkillCategory(value); setSkillSubcategory(''); },
        [['', '全部大类'], ...skillCategories.map(item => [item.id, item.label || item.id])]),
      selectFilter('领域', '按细分领域筛选', skillSubcategory, setSkillSubcategory,
        [['', '全部领域'], ...skillSubcategories.map(item => [item.id, item.label || item.id])], !skillSubcategories.length),
      selectFilter('状态', '技能状态', skillStatus, setSkillStatus, SKILL_STATUSES))
    : category === 'templates'
      ? selectFilter('分类', '模板分类', templatesCategory, setTemplatesCategory,
        [['', '全部模板分类'], ...templateCategories.map(cat => [cat, templateCategoryLabels[cat] || cat])])
      : h(React.Fragment, {},
        !officialWebSearch && selectFilter('范围', '语料范围', corpusScopeFilter, setCorpusScopeFilter,
          [['', '全部范围'], ['public', '共享公共库'],
            ['project', hasProjectScope ? '当前项目库' : '当前项目库（需绑定科研任务）', !hasProjectScope]]),
        h('label', { className: 'bioeyes-row bioeyes-muted' },
          h('input', {
            type: 'checkbox',
            checked: includePublicApi,
            disabled: officialWebSearch,
            onChange: e => setIncludePublicApi(e.target.checked),
            style: { minHeight: 'auto', width: 'auto' },
          }), '含公开学术库'),
        h('label', { className: 'bioeyes-row bioeyes-muted' },
          h('input', {
            type: 'checkbox',
            checked: officialWebSearch,
            onChange: e => setOfficialWebSearch(e.target.checked),
            style: { minHeight: 'auto', width: 'auto' },
          }), '官方联网检索')));

  // ---------- Skills Split View ----------

  const renderSkillsContent = () => h(React.Fragment, {},
    resourcesData && h('p', { className: 'bioeyes-muted', role: 'status', style: { margin: 0 } },
      `显示 ${resourceItems.length} / 共 ${resourcesData.total ?? resourceItems.length} 项`, resourceQuery && ` · ${resourceQuery}`),

    resourcesError && h('p', { role: 'alert', style: { margin: 0 } }, resourcesError),

    h('div', { className: 'bioeyes-library-split bioeyes-library-skill-split' },
      // Left independently scrollable list
      h('div', { className: 'bioeyes-library-list', role: 'region', tabIndex: 0, 'aria-label': '科研技能列表' },
        resourcesLoading && resourceItems.length === 0 && h('p', { role: 'status', className: 'bioeyes-muted' }, '正在加载科研技能…'),
        !resourcesLoading && resourceItems.length === 0 && !resourcesError
          && h('p', { className: 'bioeyes-muted' }, '当前条件下没有匹配的科研技能。'),
        ...resourceItems.map((item, idx) => {
          const isSelected = item.id === selectedResourceId;
          const technicalTitle = resourceTitle(item, idx);
          const zhTitle = item.displayZh?.title || technicalTitle;
          const cardSummary = item.displayZh?.summary || rawText(item.description, '');
          const subLabel = item.displayZh?.subcategoryLabel || (item.subcategory ? rawText(item.subcategory) : '');
          return h('button', {
            key: item.id || idx,
            type: 'button',
            className: isSelected ? 'bioeyes-list-item bioeyes-list-item-active' : 'bioeyes-list-item',
            'aria-pressed': isSelected,
            onClick: () => setSelectedResourceId(item.id),
          },
          h('div', { className: 'bioeyes-row-between' },
            h('strong', { className: 'bioeyes-truncate', title: zhTitle }, zhTitle),
            h(Badge, { tone: statusTone(item.status) }, item.active ? '已添加' : RESOURCE_LABELS[item.status] || text(item.status))),
          zhTitle !== technicalTitle && h('span', { className: 'bioeyes-mono bioeyes-muted bioeyes-truncate' }, technicalTitle),
          h('div', { className: 'bioeyes-row', style: { gap: '5px' } },
            item.recommended && h(Badge, { tone: 'info' }, '起步推荐'),
            subLabel && h(Badge, { tone: 'neutral' }, subLabel),
            item.displayZh?.primaryTool && h(Badge, { tone: 'neutral' }, rawText(item.displayZh.primaryTool)),
            item.license?.selected && h('span', { className: 'bioeyes-muted' }, rawText(item.license.selected))),
          cardSummary && h('span', { className: 'bioeyes-muted bioeyes-clamp-2' }, rawText(cardSummary)));
        }),
        hasMoreSkills && h('button', {
          type: 'button',
          disabled: loadingMore,
          onClick: () => handleLoadMoreSkills(),
        }, loadingMore ? '正在加载更多…' : `加载更多（剩余 ${Math.max(0, (resourcesData.total ?? 0) - resourceItems.length)} 项）`)),

      // Right fixed-height inspector with internal scroll body + pinned action footer
      h('article', { key: selectedSkill?.id, className: 'bioeyes-card bioeyes-library-inspector bioeyes-library-skill-inspector', 'aria-label': '技能详情预览' },
        !selectedSkill
          ? h('p', { className: 'bioeyes-muted' }, '在左侧选择一项科研技能以查看中文介绍或英文原版 SKILL.md 说明并决定是否采用。')
          : (() => {
            const technicalTitle = resourceTitle(selectedSkill, 0);
            const zh = selectedSkill.displayZh || null;
            const displayTitle = zh?.title || technicalTitle;
            const hasChineseIntro = Boolean(zh?.hasChineseIntro);
            const skillContent = typeof selectedSkill.content === 'string' ? selectedSkill.content : '';
            const originalGuideLabel = /[\u4e00-\u9fff]/.test(selectedSkill.description || '') ? '原文调用说明' : '英文调用说明';
            const effectiveMode = !hasChineseIntro && detailViewMode === 'zh' ? 'en' : detailViewMode;
            const catDisplay = [zh?.categoryLabel || selectedSkill.category, zh?.subcategoryLabel || selectedSkill.subcategory].filter(Boolean).join(' / ');
            return h(React.Fragment, {},
              h('div', { className: 'bioeyes-library-inspector-head' },
                h('div', { className: 'bioeyes-row-between' },
                  h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                    h('h3', { style: { margin: 0 } }, displayTitle),
                    displayTitle !== technicalTitle && h('span', { className: 'bioeyes-mono bioeyes-muted bioeyes-truncate' }, technicalTitle)),
                  h(Badge, { tone: selectedSkill.active ? 'ok' : statusTone(selectedSkill.status) },
                    selectedSkill.active ? '已添加' : adoptionLabel(selectedSkill) || RESOURCE_LABELS[selectedSkill.status] || '候选')),
                selectedSkill.content && h('div', { className: 'bioeyes-seg-pill', role: 'group', 'aria-label': '技能详情视图切换' },
                  hasChineseIntro && h('button', {
                    type: 'button',
                    'aria-pressed': effectiveMode === 'zh',
                    onClick: () => setDetailViewMode('zh'),
                  }, '中文介绍'),
                  skillDetailIsMarkdown && h('button', {
                    type: 'button',
                    'aria-pressed': effectiveMode === 'en',
                    onClick: () => setDetailViewMode('en'),
                  }, originalGuideLabel),
                  h('button', {
                    type: 'button',
                    'aria-pressed': effectiveMode === 'raw',
                    onClick: () => setDetailViewMode('raw'),
                  }, '查看原文'))),

              h('div', { key: effectiveMode, className: 'bioeyes-library-inspector-body', role: 'region', tabIndex: 0, 'aria-label': '技能说明正文' },
                selectedSkill.contentUnavailableReason && h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, humanizeReason(selectedSkill.contentUnavailableReason)),
                effectiveMode === 'zh' && hasChineseIntro
                  ? (() => {
                    const capabilities = Array.isArray(zh.capabilities) ? zh.capabilities : [];
                    const samplePrompts = Array.isArray(zh.samplePrompts) ? zh.samplePrompts : [];
                    const outlineGroups = Array.isArray(zh.outlineGroups) ? zh.outlineGroups : [];
                    const fallbackOutline = Array.isArray(zh.outline) ? zh.outline : [];
                    const totalGroupedOutline = outlineGroups.reduce((n, g) => n + (Array.isArray(g.items) ? g.items.length : 0), 0);
                    const relatedSkills = Array.isArray(zh.relatedSkills) ? zh.relatedSkills : [];
                    const sendSkillPrompt = promptText => skillContent && onSendToChat({
                      kind: 'custom',
                      title: `科研技能参考：${technicalTitle}`,
                      summary: selectedSkill.description || selectedSkill.path,
                      content: clipUtf8([
                        `Skill: ${technicalTitle}`,
                        `Path: ${selectedSkill.path}`,
                        selectedSkill.description ? `Description: ${selectedSkill.description}` : '',
                        `\n${skillContent}`,
                      ].filter(Boolean).join('\n'), 10000),
                      prompt: promptText,
                    });
                    return h(React.Fragment, {},
                      // Compact metadata strip at top
                      h('div', { className: 'bioeyes-row bioeyes-intro-meta-bar', style: { gap: '5px' } },
                        zh.primaryTool && h(Badge, { tone: 'info' }, `工具：${rawText(zh.primaryTool)}`),
                        zh.toolTypeLabel && h(Badge, { tone: 'neutral' }, zh.toolTypeLabel),
                        catDisplay && h(Badge, { tone: 'neutral' }, catDisplay),
                        selectedSkill.license?.selected && h(Badge, { tone: 'neutral' }, `许可：${rawText(selectedSkill.license.selected)}`)),

                      // Primary value lead card
                      h('div', { className: 'bioeyes-intro-lead' },
                        h('h4', {}, '功能简介'),
                        h('p', { style: { margin: 0 } }, rawText(zh.summary || selectedSkill.description))),

                      // When to use block
                      zh.whenToUse && h('div', { className: 'bioeyes-intro-block' },
                        h('h4', {}, '适用场景'),
                        h('p', { style: { margin: 0 } }, rawText(zh.whenToUse))),

                      // Ready-to-use AI prompt starters
                      samplePrompts.length > 0 && h('div', { className: 'bioeyes-intro-block bioeyes-intro-prompts' },
                        h('div', { className: 'bioeyes-row-between' },
                          h('h4', {}, '你可以这样对 AI 说'),
                          h('span', { className: 'bioeyes-muted' }, '复制或直接发给当前会话')),
                        ...samplePrompts.map((entry, idx) => h('div', { key: idx, className: 'bioeyes-intro-prompt-card' },
                          h('div', { className: 'bioeyes-row-between', style: { gap: '6px' } },
                            entry.tag && h(Badge, { tone: 'info' }, entry.tag),
                            h('div', { className: 'bioeyes-row', style: { gap: '5px' } },
                              h('button', {
                                type: 'button',
                                className: 'bioeyes-btn-compact',
                                onClick: () => copyPromptText(entry.text, '对话示例'),
                              }, '复制'),
                              sessionId && skillContent && h('button', {
                                type: 'button',
                                className: 'bioeyes-link-btn',
                                disabled: requestBusy,
                                onClick: () => sendSkillPrompt(entry.text),
                              }, '带此句发给会话 →'))),
                          h('p', { style: { margin: 0 } }, `“${rawText(entry.text)}”`)))),

                      // Auto-extracted capability highlights
                      capabilities.length > 0 && h('div', { className: 'bioeyes-row bioeyes-intro-caps', style: { gap: '6px' } },
                        h('span', { className: 'bioeyes-muted' }, '指南自带：'),
                        ...capabilities.map(cap => h(Badge, { key: cap.id || cap.label, tone: 'ok' }, `✓ ${cap.label}`))),

                      // Grouped bilingual outline map (or legacy flat outline fallback)
                      outlineGroups.length > 0
                        ? h('details', { className: 'bioeyes-intro-details', open: totalGroupedOutline <= 8 },
                          h('summary', { className: 'bioeyes-intro-summary' },
                            h('span', {}, `指南章节导读（共 ${totalGroupedOutline} 节，已按主题分组）`),
                            skillDetailIsMarkdown && h('button', {
                              type: 'button',
                              className: 'bioeyes-link-btn',
                              onClick: event => {
                                event.preventDefault();
                                event.stopPropagation();
                                setDetailViewMode('en');
                              },
                            }, `查看${originalGuideLabel} →`)),
                          h('div', { className: 'bioeyes-intro-details-body' },
                            ...outlineGroups.map(grp => h('div', { key: grp.group, className: 'bioeyes-intro-outline-group' },
                              h('strong', { className: 'bioeyes-muted' }, grp.group),
                              h('ul', { style: { margin: '2px 0 0', paddingLeft: '18px' } },
                                ...grp.items.map((heading, idx) => h('li', { key: idx },
                                  h('span', {}, heading.zh),
                                  heading.en && h('span', { className: 'bioeyes-muted' }, ` · ${heading.en}`))))))))
                        : fallbackOutline.length > 0 && h('div', { className: 'bioeyes-intro-section' },
                          h('h4', {}, '指南章节导读'),
                          h('ul', { style: { margin: '2px 0 0', paddingLeft: '18px' } },
                            ...fallbackOutline.map((heading, idx) => h('li', { key: idx }, heading)))),

                      // Clickable related skills chain
                      relatedSkills.length > 0 && h('div', { className: 'bioeyes-intro-block bioeyes-intro-related' },
                        h('div', { className: 'bioeyes-row-between' },
                          h('h4', {}, '推荐配套技能'),
                          h('span', { className: 'bioeyes-muted' }, '点击直接查看详情')),
                        h('div', { className: 'bioeyes-row', style: { gap: '6px' } },
                          ...relatedSkills.map(rel => h('button', {
                            key: rel.id || rel.ref,
                            type: 'button',
                            className: 'bioeyes-btn-compact bioeyes-related-chip',
                            title: rel.subcategoryLabel ? `${rel.subcategoryLabel} · ${rel.ref}` : rel.ref,
                            onClick: () => handleJumpRelatedSkill(rel),
                          }, rel.titleZh || rel.ref)))),

                      // Compact collapsible technical footnote (preserves English-invocation notice clearly without visual clutter)
                      h('details', { className: 'bioeyes-intro-details bioeyes-intro-footnote' },
                        h('summary', { className: 'bioeyes-intro-summary bioeyes-muted' },
                          '中文仅用于导读，模型调用原版规范（英文技能保持英文） · 查看验证版本与路径'),
                        h('div', { className: 'bioeyes-intro-details-body bioeyes-muted' },
                          zh.versionCompatibility && h(Line, { label: '参考验证版本', raw: true, value: zh.versionCompatibility }),
                          h(Line, { label: '资源路径', raw: true, value: selectedSkill.path }),
                          selectedSkill.source?.version && h(Line, { label: '来源版本', raw: true, value: `v${selectedSkill.source.version}` }),
                          h('p', { style: { margin: 0 } }, '发送到会话时提供有长度上限的原文摘录；添加到科研模式后，如含硬编码集群路径会按需自动参数化。'))));
                  })()
                  : h(React.Fragment, {},
                    selectedSkill.content && h('div', { className: 'bioeyes-stack' },
                      selectedSkill.contentTruncated && h('div', { className: 'bioeyes-row' },
                        h(Badge, { tone: 'warn' }, '已按 32 KiB 截断')),
                      skillDetailIsMarkdown && effectiveMode === 'en'
                        ? h(MarkdownPreview, { content: String(selectedSkill.content), stripFrontmatter: true })
                        : h('pre', { className: 'bioeyes-pre' }, rawText(typeof selectedSkill.content === 'string' ? selectedSkill.content : safeJson(selectedSkill.content)))),
                    h('div', { className: 'bioeyes-stack bioeyes-library-skill-meta' },
                      h('span', { className: 'bioeyes-mono bioeyes-muted' },
                        displayTitle !== technicalTitle ? `${technicalTitle} · ${rawText(selectedSkill.path)}` : rawText(selectedSkill.path)),
                      h('div', { className: 'bioeyes-row', style: { gap: '5px' } },
                        catDisplay && h(Badge, { tone: 'neutral' }, catDisplay),
                        zh?.primaryTool && h(Badge, { tone: 'info' }, `工具：${rawText(zh.primaryTool)}`),
                        zh?.toolTypeLabel && h(Badge, { tone: 'neutral' }, zh.toolTypeLabel),
                        selectedSkill.license?.selected && h(Badge, { tone: 'neutral' }, `许可：${rawText(selectedSkill.license.selected)}`),
                        selectedSkill.source?.version && h(Badge, { tone: 'neutral' }, `版本 ${rawText(selectedSkill.source.version)}`))))),

              h('div', { className: 'bioeyes-library-inspector-footer' },
                sessionId && h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: requestBusy || !skillContent,
                  title: skillContent ? '发送技能原文摘录（有长度上限）' : '原文摘录尚不可用',
                  onClick: () => skillContent && onSendToChat({
                    kind: 'custom',
                    title: `科研技能参考：${technicalTitle}`,
                    summary: selectedSkill.description || selectedSkill.path,
                    content: clipUtf8([
                      `Skill: ${technicalTitle}`,
                      `Path: ${selectedSkill.path}`,
                      selectedSkill.description ? `Description: ${selectedSkill.description}` : '',
                      `\n${skillContent}`,
                    ].filter(Boolean).join('\n'), 10000),
                    prompt: `请参考技能「${technicalTitle}」的英文原版规范，协助设计当前研究步骤。`,
                  }),
                }, '发给当前会话'),
                selectedSkill.kind === 'skill' && selectedSkill.id && (!selectedSkill.active
                  ? h('button', {
                    type: 'button',
                    className: 'bioeyes-research-primary bioeyes-btn-compact',
                    disabled: actionBusy,
                    onClick: () => onRequestConfirm({
                      kind: 'local-action',
                       title: '添加技能到科研模式',
                      description: '添加后，该技能可供科研模式使用。调用说明保留原文，集群路径按需转换。本次操作会记录到本地审计。',
                      details: `${displayTitle} · ${technicalTitle} (${selectedSkill.path})`,
                       confirmLabel: '确认添加',
                      payload: { action: 'adoptSkill', resourceId: selectedSkill.id, ...(activeResearchEnabled ? { sessionId } : {}) },
                       successMessage: `已将「${displayTitle}」添加到科研模式。`,
                    }),
                   }, '添加到科研模式')
                  : h('button', {
                    type: 'button',
                    className: 'bioeyes-btn-danger bioeyes-btn-compact',
                    disabled: actionBusy,
                    onClick: () => onRequestConfirm({
                      kind: 'local-action',
                      title: '确认撤回启用技能',
                      description: '撤回将把该技能移出科研模式活跃目录并归档备份，写入本地审计回执。',
                      details: `${displayTitle} · ${technicalTitle} (${selectedSkill.path})`,
                      confirmLabel: '确认撤回启用',
                      danger: true,
                      payload: { action: 'revokeSkill', resourceId: selectedSkill.id, ...(activeResearchEnabled ? { sessionId } : {}) },
                      successMessage: `已撤回技能「${technicalTitle}」。`,
                    }),
                  }, '撤回启用'))));
          })())));

  // ---------- Builtin Templates Split View ----------

  const renderTemplatesContent = () => h(React.Fragment, {},
    h('div', { className: 'bioeyes-row-between' },
      h('div', { className: 'bioeyes-row' },
        templatesStage && h('span', { className: 'bioeyes-row bioeyes-muted', role: 'status' },
          h('span', { className: 'bioeyes-spinner', 'aria-hidden': true }),
          templatesStage === 'backend' ? '正在按需加载内置模板服务…' : '正在加载内置工作流模板…')),
      templatesData && h(Badge, { tone: 'neutral' }, `显示 ${templatesList.length} / 共 ${templatesData.allTotal ?? templatesList.length} 套模板`)),

    templatesError && h('div', { className: 'bioeyes-row-between bioeyes-card-subtle' },
      h('span', { role: 'alert' }, templatesError),
      h('button', {
        type: 'button',
        className: 'bioeyes-btn-compact',
        disabled: Boolean(templatesStage),
        onClick: onRefresh,
      }, '重试加载')),

    h('div', { className: 'bioeyes-library-split' },
      h('div', { className: 'bioeyes-library-list', role: 'region', tabIndex: 0, 'aria-label': '内置工作流模板列表' },
        !templatesStage && !templatesError && templatesList.length === 0
          && h('p', { className: 'bioeyes-muted' }, '未找到匹配的内置工作流模板。'),
        ...templatesList.map(tpl => {
          const isSelected = selectedTemplate?.id === tpl.id;
          const displayName = rawText(tpl.nameZh || tpl.name || tpl.id);
          return h('button', {
            key: tpl.id,
            type: 'button',
            className: isSelected ? 'bioeyes-list-item bioeyes-list-item-active' : 'bioeyes-list-item',
            'aria-pressed': isSelected,
            onClick: () => { setSelectedTemplateId(tpl.id); setTemplateViewMode('zh'); },
          },
          h('div', { className: 'bioeyes-row-between' },
            h('strong', { className: 'bioeyes-truncate', title: displayName }, displayName),
            h(Badge, { tone: 'neutral' }, `${tpl.stepsCount ?? tpl.steps?.length ?? 0} 步骤`)),
          tpl.nameZh && tpl.name && tpl.nameZh !== tpl.name && h('span', { className: 'bioeyes-mono bioeyes-muted bioeyes-truncate' }, rawText(tpl.name)),
          tpl.category && h('div', { className: 'bioeyes-row' }, h(Badge, { tone: 'info' }, rawText(tpl.categoryZh || tpl.category))),
          tpl.descriptionZh && h('span', { className: 'bioeyes-muted bioeyes-clamp-2' }, rawText(tpl.descriptionZh)));
        })),

      h('article', { key: selectedTemplate?.id, className: 'bioeyes-card bioeyes-library-inspector', 'aria-label': '内置工作流模板详情' },
        !selectedTemplate
          ? h('p', { className: 'bioeyes-muted' }, '在左侧选择一套内置工作流模板查看完整步骤，并可一键发送给主 Agent 定制。')
          : h(React.Fragment, {},
            h('div', { className: 'bioeyes-library-inspector-head' },
              h('div', { className: 'bioeyes-row-between' },
                h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                  h('h3', { style: { margin: 0 } }, rawText((!templateOriginal && selectedTemplate.nameZh) || selectedTemplate.name || selectedTemplate.id)),
                  !templateOriginal && selectedTemplate.nameZh && selectedTemplate.name && selectedTemplate.nameZh !== selectedTemplate.name
                    && h('span', { className: 'bioeyes-mono bioeyes-muted' }, rawText(selectedTemplate.name))),
                h('div', { className: 'bioeyes-row' },
                  selectedTemplate.category && h(Badge, { tone: 'info' }, rawText((!templateOriginal && selectedTemplate.categoryZh) || selectedTemplate.category)),
                  h(Badge, { tone: 'neutral' }, `${selectedTemplate.stepsCount ?? selectedTemplate.steps?.length ?? 0} 步骤`))),
              h('div', { className: 'bioeyes-seg-pill', role: 'group', 'aria-label': '模板详情视图切换' },
                h('button', { type: 'button', 'aria-pressed': !templateOriginal, onClick: () => setTemplateViewMode('zh') }, '中文介绍'),
                h('button', { type: 'button', 'aria-pressed': templateOriginal, onClick: () => setTemplateViewMode('source') }, '查看原文'))),
            h('div', { key: templateViewMode, className: 'bioeyes-library-inspector-body', role: 'region', tabIndex: 0, 'aria-label': '工作流模板说明' },
              (() => {
                const tplParams = Array.isArray(selectedTemplate.params) ? selectedTemplate.params : [];
                const tplStages = Array.isArray(selectedTemplate.stages) ? selectedTemplate.stages : [];
                const tplPrompts = Array.isArray(selectedTemplate.samplePrompts) ? selectedTemplate.samplePrompts : [];
                const stepsArr = Array.isArray(selectedTemplate.steps) ? selectedTemplate.steps : [];
                // ── 「运行工作流」区块：参数结构解析 / 参数收集 / 预检 / 运行 / 刷新状态 ──
                const runTemplateId = String(selectedTemplate.id || '');
                const rawParamSchema = (() => {
                  const p1 = selectedTemplate.parameters;
                  if (p1 && (Array.isArray(p1) || typeof p1 === 'object')) return p1;
                  const p2 = selectedTemplate.params;
                  if (p2 && (Array.isArray(p2) || typeof p2 === 'object')) return p2;
                  return null;
                })();
                const hasParamSchema = Boolean(rawParamSchema && (Array.isArray(rawParamSchema) ? rawParamSchema.length > 0 : Object.keys(rawParamSchema).length > 0));
                const runParamDefs = !hasParamSchema ? [] : (Array.isArray(rawParamSchema)
                  ? rawParamSchema.map((p, idx) => {
                      if (typeof p === 'string') return { name: p, label: p, description: '', required: true, type: 'text', defaultValue: '' };
                      const spec = p && typeof p === 'object' ? p : {};
                      return {
                        name: String(spec.name || spec.id || spec.key || `param${idx + 1}`),
                        label: String(spec.label || spec.name || `参数 ${idx + 1}`),
                        description: String(spec.description || spec.help || spec.placeholder || ''),
                        required: spec.required !== false,
                        type: spec.type ? String(spec.type) : 'text',
                        defaultValue: spec.defaultValue !== undefined && spec.defaultValue !== null ? String(spec.defaultValue) : '',
                      };
                    }).filter(p => p.name)
                  : Object.entries(rawParamSchema).map(([name, spec]) => {
                      if (spec && typeof spec === 'object' && !Array.isArray(spec)) {
                        return {
                          name,
                          label: String(spec.label || name),
                          description: String(spec.description || spec.help || spec.placeholder || ''),
                          required: spec.required !== false,
                          type: spec.type ? String(spec.type) : 'text',
                          defaultValue: spec.defaultValue !== undefined && spec.defaultValue !== null ? String(spec.defaultValue) : (spec.default !== undefined && spec.default !== null ? String(spec.default) : ''),
                        };
                      }
                      return { name, label: name, description: '', required: true, type: 'text', defaultValue: spec !== undefined && spec !== null ? String(spec) : '' };
                    }).filter(p => p.name));
                const runStoredParams = (wfRunParams && wfRunParams[runTemplateId]) || {};
                const runParamValue = def => (Object.prototype.hasOwnProperty.call(runStoredParams, def.name) ? runStoredParams[def.name] : (def.defaultValue || ''));
                const setRunParamValue = (name, value) => setWfRunParams(prev => ({ ...prev, [runTemplateId]: { ...((prev && prev[runTemplateId]) || {}), [name]: value } }));
                const runJsonDraft = (wfRunJson && wfRunJson[runTemplateId]) || '';
                const setRunJsonDraft = value => setWfRunJson(prev => ({ ...prev, [runTemplateId]: value }));
                const runOpSameTpl = wfRunOp && wfRunOp.templateId === runTemplateId;
                const runOpBusy = runOpSameTpl ? wfRunOp.busy : '';
                const runOpError = runOpSameTpl ? wfRunOp.error : '';
                const runOpPreflight = runOpSameTpl ? wfRunOp.preflightText : '';
                const runOpRun = runOpSameTpl ? wfRunOp.run : null;
                const runOpStatus = runOpSameTpl ? wfRunOp.status : null;
                const runOpStatusError = runOpSameTpl ? wfRunOp.statusError : '';
                const runOpLog = runOpSameTpl ? wfRunOp.log : null;
                const patchRunOp = patch => setWfRunOp(prev => ({
                  templateId: runTemplateId,
                  busy: '', error: '', preflightText: '', run: null, status: null, statusError: '', log: null,
                  ...(prev && prev.templateId === runTemplateId ? prev : {}),
                  ...patch,
                }));
                const resolveRunSshId = () => {
                  const sessions = Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
                  const connected = sessions.filter(s => s && (!s.state || s.state === 'connected'));
                  const preferred = shared?.selectedSshSessionId;
                  if (preferred && connected.some(s => s.sessionId === preferred)) return preferred;
                  return connected[0]?.sessionId || '';
                };
                const collectRunParams = () => {
                  if (hasParamSchema) {
                    const out = {};
                    runParamDefs.forEach(def => {
                      const value = runParamValue(def);
                      if (value !== undefined && value !== null && String(value).trim() !== '') out[def.name] = String(value);
                    });
                    return out;
                  }
                  const draft = runJsonDraft.trim();
                  if (!draft) return {};
                  let parsed;
                  try { parsed = JSON.parse(draft); }
                  catch (error) { throw new Error(`参数 JSON 解析失败：${error && error.message ? error.message : '格式不正确'}`); }
                  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('参数 JSON 必须是一个对象，例如 {"参数名": "值"}');
                  const out = {};
                  Object.entries(parsed).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) out[String(key)] = typeof value === 'string' ? value : JSON.stringify(value);
                  });
                  return out;
                };
                const submitRunPreflight = async () => {
                  const sshId = resolveRunSshId();
                  if (!sshId) { patchRunOp({ error: '请先连接并选择一个 SSH 会话，再进行预检。' }); return; }
                  let params;
                  try { params = collectRunParams(); } catch (error) { patchRunOp({ error: errText(error) }); return; }
                  patchRunOp({ busy: 'preflight', error: '', preflightText: '' });
                  try {
                    const data = await postJson('global/backend', {
                      path: `/api/workflows/${encodeURIComponent(runTemplateId)}/preflight-run`,
                      method: 'POST',
                      sessionId: sshId,
                      body: { params, reportLanguage: 'zh' },
                    });
                    if (!mountedRef.current) return;
                    const report = data && data.report !== undefined ? data.report : data;
                    patchRunOp({ busy: '', error: '', preflightText: JSON.stringify(report, null, 2) });
                  } catch (error) {
                    if (!mountedRef.current) return;
                    patchRunOp({ busy: '', error: `预检失败：${errText(error)}` });
                  }
                };
                const submitRunStart = async () => {
                  const sshId = resolveRunSshId();
                  if (!sshId) { patchRunOp({ error: '请先连接并选择一个 SSH 会话，再运行工作流。' }); return; }
                  let params;
                  try { params = collectRunParams(); } catch (error) { patchRunOp({ error: errText(error) }); return; }
                  patchRunOp({ busy: 'run', error: '' });
                  try {
                    const data = await postJson('global/backend', {
                      path: `/api/workflows/${encodeURIComponent(runTemplateId)}/runs`,
                      method: 'POST',
                      sessionId: sshId,
                      body: { params, reportLanguage: 'zh' },
                    });
                    if (!mountedRef.current) return;
                    const created = data && data.run !== undefined ? data.run : data;
                    patchRunOp({ busy: '', error: '', run: created || null, status: null, statusError: '', log: null });
                    if (created && created.runId) onShowToast?.('ok', `已创建流程运行：${rawText(created.runId)}`);
                  } catch (error) {
                    if (!mountedRef.current) return;
                    patchRunOp({ busy: '', error: `运行失败：${errText(error)}` });
                  }
                };
                const refreshRunStatus = async () => {
                  const runDir = runOpRun && runOpRun.runDir ? String(runOpRun.runDir) : '';
                  if (!runDir) { patchRunOp({ statusError: '请先运行工作流，拿到运行目录后再刷新状态。' }); return; }
                  const sshId = resolveRunSshId();
                  if (!sshId) { patchRunOp({ statusError: '请先连接并选择一个 SSH 会话，再刷新状态。' }); return; }
                  patchRunOp({ busy: 'status', statusError: '', log: null });
                  try {
                    const data = await postJson('global/backend', {
                      path: `/api/workflow-runs/item?dir=${encodeURIComponent(runDir)}`,
                      method: 'GET',
                      sessionId: sshId,
                    });
                    if (!mountedRef.current) return;
                    const fresh = data && data.run !== undefined ? data.run : data;
                    patchRunOp({ busy: '', status: fresh || null, statusError: '', log: null });
                    return;
                  } catch (itemError) {
                    // 状态接口不在受限代理白名单时，退回运行日志（仍可判断运行进度）
                    try {
                      const data = await postJson('global/backend', {
                        path: `/api/workflows/runs/log?dir=${encodeURIComponent(runDir)}&n=120`,
                        method: 'GET',
                        sessionId: sshId,
                      });
                      if (!mountedRef.current) return;
                      patchRunOp({ busy: '', statusError: '', log: {
                        itemError: errText(itemError),
                        files: Array.isArray(data?.files) ? data.files : [],
                        text: String(data?.log || ''),
                      } });
                    } catch (logError) {
                      if (!mountedRef.current) return;
                      patchRunOp({ busy: '', statusError: `刷新状态失败：${errText(logError)}` });
                    }
                  }
                };
                const sendTemplateWithPrompt = customPrompt => onSendToChat({
                  kind: 'custom',
                  title: `内置模板参考：${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                  summary: selectedTemplate.description || `${selectedTemplate.category || '科研'} 内置工作流模板`,
                  content: clipUtf8([
                    `模板名称：${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                    selectedTemplate.category ? `分类：${selectedTemplate.category}` : '',
                    selectedTemplate.description ? `说明：${selectedTemplate.description}` : '',
                    tplParams.length ? `参数：\n${tplParams.map(p => `- ${p.name}: ${p.label || p.name}${p.required === false ? ' (optional)' : ' (required)'}${p.defaultValue ? ` [default=${p.defaultValue}]` : ''}`).join('\n')}` : '',
                    stepsArr.length ? `步骤：\n${stepsArr.map((s, i) => `${i + 1}. ${s.title || s.id}${s.phase ? ` [${s.phase}]` : ''}${s.notes ? ` — ${s.notes}` : ''}`).join('\n')}` : '',
                  ].filter(Boolean).join('\n'), 10000),
                  prompt: customPrompt,
                });

                if (templateOriginal) {
                  return h(React.Fragment, {},
                    selectedTemplate.description && h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, rawText(selectedTemplate.description)),
                    tplParams.length > 0 && h('div', { className: 'bioeyes-stack' },
                      h('strong', {}, `输入参数定义（${tplParams.length}）`),
                      ...tplParams.map((p, idx) => h('div', { key: p.name || idx, className: 'bioeyes-file-row' },
                        h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                          h('span', { className: 'bioeyes-mono' }, `${rawText(p.name)} · ${rawText(p.label)}`),
                          p.help && h('span', { className: 'bioeyes-muted' }, rawText(p.help))),
                        h(Badge, { tone: p.required === false ? 'neutral' : 'warn' }, p.required === false ? 'optional' : 'required')))),
                    stepsArr.length > 0 && h('div', { className: 'bioeyes-stack' },
                      h('strong', {}, '模板步骤结构'),
                      ...stepsArr.map((st, idx) => h('div', { key: st.id || idx, className: 'bioeyes-file-row' },
                        h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                          h('span', {}, `${idx + 1}. ${rawText(st.title || st.id)}`),
                          st.notes && h('span', { className: 'bioeyes-muted' }, rawText(st.notes))),
                        h('div', { className: 'bioeyes-row' },
                          st.phase && h(Badge, { tone: 'neutral' }, rawText(st.phase)),
                          st.optional && h(Badge, { tone: 'warn' }, '可选'))))));
                }

                const useStageGroups = tplStages.length > 1 && stepsArr.length > 4;
                return h(React.Fragment, {},
                  h('div', { className: 'bioeyes-intro-lead' },
                    h('h4', {}, '流程简介'),
                    h('p', { style: { margin: 0 } },
                      selectedTemplate.descriptionZh ? rawText(selectedTemplate.descriptionZh)
                        : selectedTemplate.description ? '暂无中文简介，可切换到原文查看。'
                          : '内置标准化科研分析流程模板，发送给主 Agent 后可结合项目数据自动定制。')),

                  tplParams.length > 0 && h('div', { className: 'bioeyes-intro-block' },
                    h('div', { className: 'bioeyes-row-between' },
                      h('h4', {}, `运行前需要准备什么（${tplParams.length} 项参数）`),
                      h('span', { className: 'bioeyes-muted' }, '标「可选」的项可交由 AI 协助查找或留空')),
                    h('div', { className: 'bioeyes-param-grid' },
                      ...tplParams.map((p, idx) => {
                        const hintParts = [
                          p.helpZh || p.placeholderZh,
                          p.defaultValue ? `默认：${p.defaultValue}` : '',
                        ].filter(Boolean);
                        return h('div', { key: p.name || idx, className: 'bioeyes-param-card' },
                          h('div', { className: 'bioeyes-row-between', style: { gap: '6px' } },
                            h('strong', {}, rawText(p.labelZh || p.label || p.name)),
                            h(Badge, { tone: p.required === false ? 'neutral' : 'warn' }, p.required === false ? '可选' : '必填')),
                          hintParts.length > 0 && h('span', { className: 'bioeyes-muted' }, hintParts.join(' · ')));
                      }))),

                  h('div', { className: 'bioeyes-intro-block', 'aria-label': '运行工作流' },
                    h('div', { className: 'bioeyes-row-between' },
                      h('h4', {}, '运行工作流'),
                      h('span', { className: 'bioeyes-muted' }, '预检 → 运行 → 刷新状态')),
                    hasParamSchema
                      ? (runParamDefs.length > 0
                        ? h('div', { className: 'bioeyes-param-grid' },
                          ...runParamDefs.map((def, idx) => h('div', { key: def.name || idx, className: 'bioeyes-param-card' },
                            h('div', { className: 'bioeyes-row-between', style: { gap: '6px' } },
                              h('strong', {}, rawText(def.label || def.name)),
                              h(Badge, { tone: def.required ? 'warn' : 'neutral' }, def.required ? '必填' : '可选')),
                            def.description && h('span', { className: 'bioeyes-muted' }, rawText(def.description)),
                            h('input', {
                              className: 'bioeyes-grow bioeyes-mono',
                              type: def.type === 'number' ? 'number' : 'text',
                              value: runParamValue(def),
                              placeholder: def.defaultValue ? `默认：${def.defaultValue}` : (def.required ? '必填' : '可留空'),
                              'aria-label': `参数 ${def.label || def.name}`,
                              onChange: event => setRunParamValue(def.name, event.target.value),
                            }))))
                        : h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '该模板声明了参数容器但没有具体参数项，可直接预检或运行。'))
                      : h('div', { className: 'bioeyes-stack' },
                        h('span', { className: 'bioeyes-muted' }, '该模板未声明参数结构，请用 JSON 填写运行参数（可留空 {}）。'),
                        h('textarea', {
                          className: 'bioeyes-grow bioeyes-mono',
                          rows: 5,
                          value: runJsonDraft,
                          placeholder: '{"参数名": "值"}',
                          'aria-label': '运行参数 JSON',
                          style: { width: '100%', resize: 'vertical' },
                          onChange: event => setRunJsonDraft(event.target.value),
                        })),
                    h('div', { className: 'bioeyes-row', style: { gap: '6px', flexWrap: 'wrap' } },
                      h('button', { type: 'button', className: 'bioeyes-btn-compact', disabled: Boolean(runOpBusy), onClick: submitRunPreflight }, runOpBusy === 'preflight' ? '预检中…' : '预检'),
                      h('button', { type: 'button', className: 'bioeyes-research-primary bioeyes-btn-compact', disabled: Boolean(runOpBusy), onClick: submitRunStart }, runOpBusy === 'run' ? '运行中…' : '运行'),
                      h('button', { type: 'button', className: 'bioeyes-btn-compact', disabled: Boolean(runOpBusy) || !(runOpRun && runOpRun.runDir), onClick: refreshRunStatus }, runOpBusy === 'status' ? '刷新中…' : '刷新状态')),
                    runOpError && h('p', { role: 'alert', className: 'bioeyes-muted', style: { margin: 0 } }, runOpError),
                    runOpRun && h('div', { className: 'bioeyes-card bioeyes-stack', style: { gap: '3px' } },
                      h('div', { className: 'bioeyes-row', style: { gap: '6px', flexWrap: 'wrap' } },
                        h('strong', {}, '运行已创建'),
                        runOpRun.runId && h(Badge, { tone: 'info' }, `runId：${rawText(runOpRun.runId)}`),
                        runOpRun.status && h(Badge, { tone: runOpRun.status === 'running' ? 'info' : 'neutral' }, `状态：${rawText(runOpRun.status)}`)),
                      runOpRun.runDir && h('span', { className: 'bioeyes-muted bioeyes-mono' }, rawText(runOpRun.runDir)),
                      runOpRun.error && h('span', { className: 'bioeyes-muted' }, `运行提示：${rawText(runOpRun.error)}`)),
                    runOpStatus && h('div', { className: 'bioeyes-card bioeyes-stack', style: { gap: '3px' } },
                      h('strong', {}, '最新运行状态'),
                      h('span', {}, `状态：${rawText(runOpStatus.status || '未知')}${runOpStatus.currentStep !== undefined && runOpStatus.currentStep !== null && runOpStatus.totalSteps !== undefined && runOpStatus.totalSteps !== null ? `（步骤 ${runOpStatus.currentStep}/${runOpStatus.totalSteps}）` : ''}`),
                      Array.isArray(runOpStatus.steps) && runOpStatus.steps.length > 0 && h('span', { className: 'bioeyes-muted' }, runOpStatus.steps.map(step => `${rawText(step.title || step.n)}：${rawText(step.status)}`).join(' · ')),
                      runOpStatus.error && h('span', { className: 'bioeyes-muted' }, `提示：${rawText(runOpStatus.error)}`)),
                    runOpStatusError && h('p', { role: 'alert', className: 'bioeyes-muted', style: { margin: 0 } }, runOpStatusError),
                    runOpLog && h('div', { className: 'bioeyes-stack' },
                      h('span', { className: 'bioeyes-muted' }, `状态接口暂不可用（${rawText(runOpLog.itemError, '状态查询失败')}），以下为最新运行日志：`),
                      runOpLog.files && runOpLog.files.length > 0 && h('span', { className: 'bioeyes-muted bioeyes-mono' }, `日志文件：${runOpLog.files.join('、')}`),
                      h('pre', { className: 'bioeyes-pre' }, rawText(runOpLog.text, '（暂无日志内容）'))),
                    runOpPreflight && h('div', { className: 'bioeyes-stack' },
                      h('strong', {}, '预检结果'),
                      h('pre', { className: 'bioeyes-pre' }, runOpPreflight))),

                  tplPrompts.length > 0 && h('div', { className: 'bioeyes-intro-block bioeyes-intro-prompts' },
                    h('div', { className: 'bioeyes-row-between' },
                      h('h4', {}, '你可以这样让 AI 开工'),
                      h('span', { className: 'bioeyes-muted' }, '复制或直接发给当前会话')),
                    ...tplPrompts.map((entry, idx) => h('div', { key: idx, className: 'bioeyes-intro-prompt-card' },
                      h('div', { className: 'bioeyes-row-between', style: { gap: '6px' } },
                        entry.tag && h(Badge, { tone: 'info' }, entry.tag),
                        h('div', { className: 'bioeyes-row', style: { gap: '5px' } },
                          h('button', {
                            type: 'button',
                            className: 'bioeyes-btn-compact',
                            onClick: () => copyPromptText(entry.text, '模板启动句'),
                          }, '复制'),
                          sessionId && h('button', {
                            type: 'button',
                            className: 'bioeyes-link-btn',
                            disabled: requestBusy,
                            onClick: () => sendTemplateWithPrompt(entry.text),
                          }, '带此句发给会话 →'))),
                      h('p', { style: { margin: 0 } }, `“${rawText(entry.text)}”`)))),

                  stepsArr.length > 0 && h('div', { className: 'bioeyes-stack' },
                    h('div', { className: 'bioeyes-row-between' },
                      h('strong', {}, `模板步骤结构（共 ${stepsArr.length} 步）`),
                      useStageGroups && h('span', { className: 'bioeyes-muted' }, `已按 ${tplStages.length} 个阶段归组`)),
                    ...(useStageGroups
                      ? tplStages.map((stage, stageIdx) => h('details', {
                        key: `${stage.key}-${stageIdx}`,
                        className: 'bioeyes-intro-details bioeyes-stage-group',
                        open: stageIdx < 2,
                      },
                      h('summary', { className: 'bioeyes-intro-summary' },
                        h('span', {}, `阶段 ${stageIdx + 1}：${stage.label}`),
                        h(Badge, { tone: stage.tone || 'neutral' }, `${stage.steps.length} 步`)),
                      h('div', { className: 'bioeyes-intro-details-body' },
                        ...stage.steps.map((st, idx) => h('div', { key: st.id || idx, className: 'bioeyes-file-row' },
                          h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                            h('span', {}, `${st.index || idx + 1}. ${rawText(st.titleZh || st.title || st.id)}`),
                            st.notesZh && h('span', { className: 'bioeyes-muted' }, rawText(st.notesZh))),
                          h('div', { className: 'bioeyes-row' },
                            st.phaseZh && h(Badge, { tone: 'neutral' }, rawText(st.phaseZh)),
                            st.optional && h(Badge, { tone: 'warn' }, '可选')))))))
                      : stepsArr.map((st, idx) => h('div', { key: st.id || idx, className: 'bioeyes-file-row' },
                        h('div', { className: 'bioeyes-stack', style: { gap: '2px' } },
                          h('span', {}, `${idx + 1}. ${rawText(st.titleZh || st.title || st.id)}`),
                          st.notesZh && h('span', { className: 'bioeyes-muted' }, rawText(st.notesZh))),
                        h('div', { className: 'bioeyes-row' },
                          st.phase && h(Badge, { tone: 'neutral' }, rawText(st.phaseZh || st.phase)),
                          st.optional && h(Badge, { tone: 'warn' }, '可选')))))));
              })()),
            h('div', { className: 'bioeyes-library-inspector-footer' },
              sessionId && h('button', {
                type: 'button',
                className: 'bioeyes-research-primary bioeyes-btn-compact',
                disabled: requestBusy,
                onClick: () => {
                  const stepsArr = Array.isArray(selectedTemplate.steps) ? selectedTemplate.steps : [];
                  return onSendToChat({
                    kind: 'custom',
                    title: `内置模板参考：${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                    summary: selectedTemplate.description || `${selectedTemplate.category || '科研'} 内置工作流模板`,
                    content: clipUtf8([
                      `模板名称：${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                      selectedTemplate.category ? `分类：${selectedTemplate.category}` : '',
                      selectedTemplate.description ? `说明：${selectedTemplate.description}` : '',
                      stepsArr.length ? `步骤：\n${stepsArr.map((s, i) => `${i + 1}. ${s.title || s.id}${s.phase ? ` [${s.phase}]` : ''}${s.notes ? ` — ${s.notes}` : ''}`).join('\n')}` : '',
                    ].filter(Boolean).join('\n'), 10000),
                    prompt: `请参考内置工作流模板「${rawText(selectedTemplate.name || selectedTemplate.id)}」的步骤结构，结合当前项目数据设计可执行方案。`,
                  });
                },
              }, '发给当前会话'))))));

  // ---------- Local Corpus & Retrieval Search View ----------

  const renderCorpusContent = () => {
    const activeQuery = retrievalData?.query || retrievalSearch.query || '';
    const hitTitleOf = (hit, idx) => rawText(hit?.title || hit?.name || hit?.locator?.file || hit?.locator?.sourceReference, `命中 ${idx + 1}`);
    const hitLocParts = hit => researchLocatorParts(hit?.locator || undefined);

    return h(React.Fragment, {},
      h('div', { className: 'bioeyes-corpus-top', role: 'region', tabIndex: 0, 'aria-label': '文献与代码目录管理' },
        // Inline Add Literature / Code Directory Panel
        addCorpusOpen && h('form', {
        className: 'bioeyes-card bioeyes-stack',
        'aria-label': '添加文献与代码目录表单',
        onSubmit: event => {
          event.preventDefault();
          const root = corpusRootDraft.trim();
          if (!root) return;
          if (corpusScopeDraft === 'project' && !hasProjectScope) {
            onShowToast('error', '先在当前会话绑定科研任务，再把目录添加到项目库。');
            return;
          }
          const isProjectScope = corpusScopeDraft === 'project';
          const targetDetails = isProjectScope
            ? [
              `目录：${root}`,
              `归属：项目库（项目 ${activeProjectId} · 会话 ${sessionId}）`,
              activeSessionCwd ? `项目工作区：${activeSessionCwd}` : '',
            ].filter(Boolean).join('\n')
            : `目录：${root}\n归属：共享公共库`;
          onRequestConfirm({
            kind: 'local-action',
            title: '确认添加文献/代码目录',
            description: '添加后将把该本地目录纳入本地检索语料源（仅只读索引文本、代码、Notebook 与 PDF，不修改源文件；多媒体导入需显式批量确认）。',
            details: targetDetails,
            confirmLabel: '确认添加目录',
            ...(isProjectScope ? { boundSessionId: sessionId, boundProjectId: activeProjectId } : {}),
            payload: {
              action: 'registerCorpus',
              root,
              scope: corpusScopeDraft,
              ...(isProjectScope ? { sessionId } : {}),
            },
            successMessage: `已添加文献/代码目录：${root}`,
            onSuccess: () => {
              setCorpusRootDraft('');
              setAddCorpusOpen(false);
              setCorpusSourcesExpanded(true);
            },
          });
        },
      },
      h('div', { className: 'bioeyes-row-between' },
        h('strong', {}, '添加文献 / 代码目录'),
        h('button', { type: 'button', className: 'bioeyes-btn-compact', onClick: () => setAddCorpusOpen(false) }, '收起')),
      h('div', { className: 'bioeyes-row' },
        h('input', {
          className: 'bioeyes-grow bioeyes-mono',
          value: corpusRootDraft,
          onChange: e => setCorpusRootDraft(e.target.value),
          placeholder: '输入本地文献 PDF、笔记或项目代码目录绝对路径',
          'aria-label': '语料目录路径',
        }),
        h('select', {
          value: corpusScopeDraft,
          'aria-label': '语料库归属范围',
          onChange: e => setCorpusScopeDraft(e.target.value),
        },
        h('option', { value: 'public' }, '共享公共库'),
        h('option', { value: 'project', disabled: !hasProjectScope }, hasProjectScope ? '当前项目库' : '当前项目库（需绑定科研任务）'))),
      h('div', { className: 'bioeyes-row' },
        activeSessionCwd && h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          onClick: () => {
            setCorpusRootDraft(activeSessionCwd);
            if (hasProjectScope) setCorpusScopeDraft('project');
          },
        }, hasProjectScope ? '填入当前项目目录' : '填入会话工作目录'),
        h('button', {
          type: 'button',
          className: 'bioeyes-btn-compact',
          disabled: pickingDir,
          onClick: () => handlePickCorpusFolder(),
        }, pickingDir ? '打开目录选择器…' : '选目录'),
        h('button', {
          type: 'submit',
          className: 'bioeyes-research-primary bioeyes-btn-compact',
          disabled: actionBusy || !corpusRootDraft.trim(),
        }, '添加目录'))),

      // Registered Sources Strip
      h('article', { className: 'bioeyes-card bioeyes-stack', 'aria-label': '已添加文献与代码库' },
        h('div', { className: 'bioeyes-row-between' },
          h('div', { className: 'bioeyes-row' },
            h('strong', {}, `已添加文献与代码源（${sources.length}）`),
            retrievalStatus && sources.length === 0 && h(Badge, { tone: retrievalStatus.pdfExtractorAvailable ? 'ok' : 'neutral' },
              retrievalStatus.pdfExtractorAvailable ? 'PyMuPDF PDF 解析就绪' : 'PDF 解析未启用')),
          h('div', { className: 'bioeyes-row' },
            sources.length > 0 && h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              'aria-expanded': corpusSourcesExpanded,
              onClick: () => setCorpusSourcesExpanded(expanded => !expanded),
            }, corpusSourcesExpanded ? '收起目录' : '查看目录'),
            h('button', {
              type: 'button',
              className: 'bioeyes-btn-compact',
              onClick: () => setAddCorpusOpen(open => !open),
            }, '+ 添加文献/代码目录'))),
        sources.length === 0
          ? h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
            '尚未添加本地文献或代码目录；点击「+ 添加文献/代码目录」即可自动增量索引 Markdown、Python/R 代码、Notebook 与 PDF。')
          : corpusSourcesExpanded && h('div', { className: 'bioeyes-stack', style: { gap: '6px' } },
            retrievalStatus && h('div', { className: 'bioeyes-row' },
              h(Badge, { tone: retrievalStatus.pdfExtractorAvailable ? 'ok' : 'neutral' },
                retrievalStatus.pdfExtractorAvailable ? 'PyMuPDF PDF 解析就绪' : 'PDF 解析未启用')),
            ...sources.map((src, idx) => h('div', { key: src.id || idx, className: 'bioeyes-file-row' },
              h('div', { className: 'bioeyes-row' },
                h('span', { className: 'bioeyes-mono' }, sourceLabel(src)),
                h(Badge, { tone: 'neutral' }, src.scope === 'public' ? '共享公共库' : '项目库')),
              src.id && h('div', { className: 'bioeyes-row' },
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: actionBusy,
                  onClick: () => {
                    const isProjectSource = src.scope === 'project';
                    const targetProjectId = src.projectId || activeProjectId;
                    const bindCurrentSession = Boolean(isProjectSource && activeResearchEnabled && sessionId && (!src.projectId || src.projectId === activeProjectId));
                    onRequestConfirm({
                      kind: 'local-action',
                      title: '确认增量索引文本与代码',
                      description: '仅扫描该目录中新增或修改的文本、代码、Notebook 与 PDF 文件并增量更新检索索引。',
                      details: isProjectSource
                        ? `${sourceLabel(src)}\n归属：项目库（项目 ${targetProjectId || '当前会话'}）`
                        : `${sourceLabel(src)}\n归属：共享公共库`,
                      confirmLabel: '开始增量索引',
                      ...(bindCurrentSession ? { boundSessionId: sessionId, boundProjectId: targetProjectId } : {}),
                      payload: {
                        action: 'importCorpus',
                        sourceId: src.id,
                        mediaExplicit: false,
                        ...(bindCurrentSession ? { sessionId } : {}),
                      },
                      successMessage: `已触发「${sourceLabel(src)}」增量索引。`,
                    });
                  },
                }, '增量索引'),
                h('button', {
                  type: 'button',
                  className: 'bioeyes-btn-compact',
                  disabled: actionBusy,
                  onClick: () => {
                    const isProjectSource = src.scope === 'project';
                    const targetProjectId = src.projectId || activeProjectId;
                    const bindCurrentSession = Boolean(isProjectSource && activeResearchEnabled && sessionId && (!src.projectId || src.projectId === activeProjectId));
                    setMediaImportModal({
                      source: src,
                      checked: false,
                      busy: false,
                      boundSessionId: bindCurrentSession ? sessionId : '',
                      boundProjectId: bindCurrentSession ? targetProjectId : '',
                    });
                  },
                }, '批量导入多媒体')))))),

      // Retrieval Results Split List + Inspector
      filtersChanged && h('p', { role: 'status', className: 'bioeyes-muted' }, '筛选条件已更改，点击检索以刷新结果。'),
      retrievalError && h('p', { role: 'alert', style: { margin: 0 } }, retrievalError),
      retrievalLoading && h('p', { role: 'status', className: 'bioeyes-muted', style: { margin: 0 } }, '正在检索…'),

      retrievalData && h('div', { className: 'bioeyes-row' },
        h(Badge, { tone: degraded ? 'warn' : 'ok' }, degraded ? '降级结果' : `命中 ${hits.length} 项`),
        retrievalData.official && h(Badge, { tone: 'info' }, 'DSH 官方联网检索'),
        channels.length > 0 && h('span', { className: 'bioeyes-muted' }, `通道：${channels.join('、')}`),
        modelName(retrievalData.model) && h('span', { className: 'bioeyes-muted' }, `模型：${rawText(modelName(retrievalData.model))}`),
        degraded && degradedReasons.length > 0 && h('span', { className: 'bioeyes-muted' },
          `说明：${degradedReasons.map(r => humanizeReason(r)).join('；')}`))),

      h('div', { className: 'bioeyes-library-split bioeyes-library-corpus-split' },
        h('div', { className: 'bioeyes-library-list', role: 'region', tabIndex: 0, 'aria-label': '检索命中列表' },
          !retrievalData && !retrievalLoading && h('p', { className: 'bioeyes-muted' },
            '在上方输入关键词并点击「检索」，即可在本地 PDF/代码库、公开学术库或官方联网通道中检索（仅按需提交，不会自动轮询）。'),
          retrievalData && !retrievalLoading && hits.length === 0 && h('p', { className: 'bioeyes-muted' }, '没有匹配的检索结果，可尝试勾选「含公开学术库」或「官方联网检索」。'),
          ...hits.map((hit, idx) => {
            const key = hit.id || `hit-${idx}`;
            const isSelected = (selectedHit?.id || `hit-${hits.indexOf(selectedHit)}`) === key || selectedHitKey === key;
            const snippet = rawText(hit.snippet || hit.excerpt || hit.text || '', '');
            const shortSnippet = snippet.length > 160 ? `${snippet.slice(0, 160)}…` : snippet;
            const loc = hitLocParts(hit);
            return h('button', {
              key,
              type: 'button',
              className: isSelected ? 'bioeyes-list-item bioeyes-list-item-active' : 'bioeyes-list-item',
              'aria-pressed': isSelected,
              onClick: () => {
                setSelectedHitKey(key);
                globalThis.requestAnimationFrame?.(() => {
                  const preview = resultPreviewRef.current;
                  if (!preview?.isConnected) return;
                  const match = preview.querySelector('mark');
                  (match || preview).scrollIntoView({ block: 'nearest', inline: 'nearest' });
                });
              },
            },
            h('div', { className: 'bioeyes-row-between' },
              h('strong', { className: 'bioeyes-truncate' }, hitTitleOf(hit, idx)),
              Number.isFinite(hit.score) && h('span', { className: 'bioeyes-muted bioeyes-mono' }, hit.score.toFixed(3))),
            loc.length > 0 && h('span', { className: 'bioeyes-muted' }, loc.join(' · ')),
            shortSnippet && h('span', { className: 'bioeyes-muted bioeyes-clamp-2' }, highlightTerms(shortSnippet, activeQuery)));
          })),

        h('article', { key: selectedHitKey, className: 'bioeyes-card bioeyes-library-inspector bioeyes-library-result-inspector', 'aria-label': '检索结果详情' },
          !selectedHit
            ? h('p', { className: 'bioeyes-muted' }, '选择左侧检索命中项以查看高亮 PDF/代码片段，并一键发送到当前会话引用。')
            : h(React.Fragment, {},
              h('div', { className: 'bioeyes-library-inspector-head' },
                h('div', { className: 'bioeyes-row-between' },
                  h('h3', { style: { margin: 0 } }, hitTitleOf(selectedHit, 0)),
                  Number.isFinite(selectedHit.score) && h(Badge, { tone: 'neutral' }, `相关度 ${selectedHit.score.toFixed(3)}`))),
              h('div', { ref: resultPreviewRef, className: 'bioeyes-library-inspector-body', role: 'region', tabIndex: 0, 'aria-label': '检索结果正文' },
                h('pre', { className: 'bioeyes-pre' },
                  highlightTerms(rawText(selectedHit.text || selectedHit.excerpt || selectedHit.snippet || '', ''), activeQuery)),
                (selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url) && h(Line, {
                  label: '来源',
                  raw: true,
                  value: selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url,
                }),
                hitLocParts(selectedHit).length > 0 && h(Line, { label: '定位', raw: true, value: hitLocParts(selectedHit).join(' · ') }),
                selectedHit.publishedAt && h(Line, { label: '发布时间', raw: true, value: selectedHit.publishedAt })),
              sessionId && retrievalScopeMatches && h('div', { className: 'bioeyes-library-inspector-footer' },
                h('button', {
                  type: 'button',
                  className: 'bioeyes-research-primary bioeyes-btn-compact',
                  disabled: requestBusy || retrievalLoading || Boolean(retrievalError) || !retrievalScopeMatches,
                  onClick: () => {
                    const liveCtx = latestSearchContextRef.current;
                    if (
                      !retrievalState
                      || !retrievalScopeMatches
                      || retrievalState.scopeKey !== liveCtx.scopeKey
                      || retrievalState.sessionId !== liveCtx.sessionId
                      || retrievalState.projectId !== liveCtx.projectId
                      || retrievalState.query !== liveCtx.query
                      || retrievalState.scope !== liveCtx.scope
                      || !hits.includes(selectedHit)
                    ) {
                      return;
                    }
                    const src = selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url || '';
                    const locs = hitLocParts(selectedHit);
                    const full = rawText(selectedHit.text || selectedHit.excerpt || selectedHit.snippet || '', '');
                    return onSendToChat({
                      kind: 'retrieval-hit',
                      title: `检索资料：${hitTitleOf(selectedHit, 0)}`,
                      summary: [src, ...locs].filter(Boolean).join(' · ') || '检索命中资料',
                      content: clipUtf8([
                        `标题：${hitTitleOf(selectedHit, 0)}`,
                        src ? `来源：${src}` : '',
                        locs.length ? `定位：${locs.join(' · ')}` : '',
                        selectedHit.publishedAt ? `发布时间：${selectedHit.publishedAt}` : '',
                        '',
                        full,
                      ].filter(Boolean).join('\n'), 10000),
                      prompt: '请参考以下检索命中的文献/代码片段，结合当前研究任务给出解读或应用建议。',
                    });
                  },
                }, '发给当前会话'))))));
  };

  // Explicit Multimedia Import Confirmation Modal (with mandatory confirmation checkbox)
  const renderMediaImportModal = () => {
    if (!mediaImportModal) return null;
    const src = mediaImportModal.source;
    return h('div', {
      className: 'bioeyes-modal-backdrop',
      role: 'presentation',
      onClick: event => {
        if (event.target === event.currentTarget && !mediaImportModal.busy) {
          setMediaImportModal(null);
        }
      },
    },
    h('div', {
      className: 'bioeyes-modal',
      role: 'dialog',
      'aria-modal': true,
      'aria-label': '确认显式批量导入多媒体',
    },
    h('h3', {}, '确认显式批量导入多媒体'),
    h('p', {}, '文本与代码支持自动增量索引；图像、音频与视频等多媒体文件仅在您显式确认后批量入库，耗时与磁盘占用高于纯文本索引。'),
    h('div', { className: 'bioeyes-card-subtle bioeyes-mono bioeyes-modal-details' },
      [
        `语料源：${sourceLabel(src)}`,
        src.scope === 'project'
          ? `归属：项目库（项目 ${src.projectId || mediaImportModal.boundProjectId || activeProjectId || '当前会话'}）`
          : '归属：共享公共库',
        '模式：显式批量多媒体入库（mediaExplicit = true）',
      ].join('\n')),
    h('label', { className: 'bioeyes-row', style: { cursor: 'pointer' } },
      h('input', {
        type: 'checkbox',
        checked: Boolean(mediaImportModal.checked),
        disabled: mediaImportModal.busy,
        onChange: e => setMediaImportModal(prev => (prev ? { ...prev, checked: e.target.checked } : null)),
        style: { minHeight: 'auto', width: 'auto' },
      }),
      '我已确认对上述目录执行显式批量多媒体入库'),
    h('div', { className: 'bioeyes-row', style: { justifyContent: 'flex-end', marginTop: '4px' } },
      h('button', {
        type: 'button',
        disabled: mediaImportModal.busy,
        onClick: () => setMediaImportModal(null),
      }, '取消'),
      h('button', {
        type: 'button',
        className: 'bioeyes-research-primary',
        disabled: !mediaImportModal.checked || mediaImportModal.busy,
        onClick: () => handleConfirmMediaImport(),
      }, mediaImportModal.busy ? '正在处理…' : '确认批量导入多媒体'))));
  };

  return h('section', {
    className: 'bioeyes-workbench-page',
    'aria-label': '科研资料库',
    'data-workbench-page': 'library',
  },
  h('div', { className: 'bioeyes-master-detail bioeyes-library-layout' },
    renderLeftTree(),
    h('div', { className: category === 'corpus'
      ? 'bioeyes-detail-canvas bioeyes-library-canvas bioeyes-library-corpus-canvas'
      : 'bioeyes-detail-canvas bioeyes-library-canvas' },
       h('div', { className: 'bioeyes-library-toolbar' }, renderSearchBar(), renderFilters()),
      (category === 'starter' || category === 'skills')
        ? renderSkillsContent()
        : category === 'templates'
          ? renderTemplatesContent()
          : renderCorpusContent())),
  renderMediaImportModal());
}
