import { defineTool } from '@deepseek-ai/dsh-tools';
import { publicResourceSearch } from './research-retrieval.mjs';
import { compareResearchCandidates } from './research-comparison.mjs';
import { sanitizeResearchValue } from './research-runtime.mjs';

const output = { schema: { type: 'object', additionalProperties: true }, render(_args, value) { return [{ type: 'text', text: JSON.stringify(value) }]; } };
const string = (description, required = false) => ({ type: 'string', description, ...(required ? { required: true } : {}) });
const object = description => ({ type: 'object', additionalProperties: true, description });
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;

export function deriveRemoteTargetId(session) {
  const explicit = typeof session?.targetId === 'string' && ID_PATTERN.test(session.targetId) ? session.targetId
    : typeof session?.id === 'string' && ID_PATTERN.test(session.id) ? session.id : '';
  if (explicit) return explicit;
  const host = String(session?.host || '').trim();
  const user = String(session?.username || '').trim();
  const port = Number(session?.port);
  const raw = host && user
    ? `${user}-${host}${Number.isInteger(port) && port > 0 && port !== 22 ? `-${port}` : ''}`
    : String(session?.sessionId || '');
  const slug = raw.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[^A-Za-z0-9]+/, '').replace(/-+$/, '').slice(0, 96);
  return ID_PATTERN.test(slug) ? slug : 'ssh-target';
}

async function resolveBatchTarget({ target, remote, projectId, signal }) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return { projectId };
  const resolvedId = target.id || target.targetId;
  const needsEnrich = !resolvedId || !target.host || target.port === undefined || !target.username
    || !target.home || !target.scheduler || !target.hostKeyFingerprint;
  if (!needsEnrich || typeof target.sessionId !== 'string' || !target.sessionId.trim()
    || typeof target.workdir !== 'string' || !target.workdir.trim() || !remote?.request) {
    return { ...target, ...(resolvedId ? { id: resolvedId } : {}), projectId };
  }
  const listed = await remote.request('/api/team/sessions', { signal });
  const sessions = Array.isArray(listed?.sessions) ? listed.sessions : [];
  const live = sessions.find(item => item?.sessionId === target.sessionId && item?.state === 'connected');
  if (!live) {
    throw new Error(`Selected SSH session "${target.sessionId}" is not connected; list connected sessions with research_remote(action="sessions") and supply an explicit connected sessionId`);
  }
  if (target.host !== undefined && String(target.host) !== String(live.host || '')) {
    throw new Error('Target host does not match the selected connected SSH session');
  }
  if (target.port !== undefined && Number(target.port) !== Number(live.port)) {
    throw new Error('Target port does not match the selected connected SSH session');
  }
  if (target.username !== undefined && String(target.username) !== String(live.username || '')) {
    throw new Error('Target username does not match the selected connected SSH session');
  }
  if (target.home !== undefined && String(target.home) !== String(live.home || '')) {
    throw new Error('Target home does not match the selected connected SSH session');
  }
  if (target.scheduler !== undefined && target.scheduler !== live.scheduler) {
    throw new Error('Target scheduler does not match the selected connected SSH session');
  }
  if (target.hostKeyFingerprint !== undefined && String(target.hostKeyFingerprint).toLowerCase() !== String(live.hostKeyFingerprint || '').toLowerCase()) {
    throw new Error('Target hostKeyFingerprint does not match the selected connected SSH session');
  }
  return {
    ...target,
    id: resolvedId || deriveRemoteTargetId(live),
    host: target.host ?? live.host,
    port: target.port ?? live.port,
    username: target.username ?? live.username,
    home: target.home ?? live.home,
    scheduler: target.scheduler ?? live.scheduler,
    hostKeyFingerprint: target.hostKeyFingerprint ?? live.hostKeyFingerprint,
    projectId,
  };
}
export function researchPreToolDecision(exec) {
  const action = exec?.arguments?.action;
  if (exec?.name === 'research_resume_task'
    || exec?.name === 'research_remote' && exec?.arguments?.action === 'exec'
    || exec?.name === 'research_workflow_candidate'
    || exec?.name === 'research_resources' && ['adopt', 'revoke'].includes(action)
    || exec?.name === 'research_retrieve' && ['register', 'import'].includes(action)
    || exec?.name === 'research_batch' && ['execute', 'resume', 'cancel'].includes(action)) {
    return { kind: 'ask', reason: 'Approve this explicit research scope and immutable action; no additional experiment or resource scope is included.' };
  }
}
export function registerResearchDomainTools(ctx, runtime = ctx.get?.('bioeyesResearch') || ctx.bioeyesResearch) {
  const receipt = (exec, extra = {}) => {
    if (!exec.callId) throw new Error('A native approved tool-call identity is required');
    return { approved: true, toolCallId: exec.callId, sessionId: exec.agent.id, ...extra };
  };
  const definitions = [
    { name: 'research_skill_knowledge', description: 'Ask the pinned HPClaw skill knowledge pack for a bounded source-linked explanation. This reference query does not change active Skills.',
      parameters: { query: string('Specific skill or bioinformatics question.', true), tokenBudget: { type: 'integer', description: 'Bounded answer budget from 100 to 4000.' } },
      async execute(args, exec) {
        const remote = runtime.services.remote;
        if (!remote) throw new Error('Research knowledge service is unavailable');
        if (typeof args.query !== 'string' || !args.query.trim() || args.query.length > 4000) throw new Error('A bounded skill knowledge query is required');
        const requested = Number.isInteger(args.tokenBudget) ? args.tokenBudget : 2000;
        const tokenBudget = Math.max(100, Math.min(4000, requested));
        return sanitizeResearchValue(await remote.request('/api/team/knowledge', { method: 'POST', body: { query: args.query.trim(), tokenBudget }, signal: exec.signal }), runtime.redactError);
      } },
    { name: 'research_web_api', description: 'Inspect the pinned HPClaw public bioinformatics and literature API catalog, inspect one service, invoke an explicit read endpoint, or run a bounded health probe.',
      parameters: {
        action: { type: 'string', required: true, enum: ['catalog', 'detail', 'invoke', 'probe'] },
        service: string('Exact service ID from the catalog.'),
        endpoint: string('Exact endpoint ID from the selected service.'),
        params: object('Endpoint parameters declared by the service catalog.'),
        force: { type: 'boolean', description: 'Force a fresh health probe instead of using its cache.' },
      },
      async execute(args, exec) {
        const remote = runtime.services.remote;
        if (!remote) throw new Error('Research Web API service is unavailable');
        if (args.action === 'catalog') return sanitizeResearchValue(await remote.request('/api/webapis', { signal: exec.signal }), runtime.redactError);
        if (typeof args.service !== 'string' || !args.service.trim() || !/^[A-Za-z0-9._-]{1,120}$/.test(args.service)) throw new Error('An exact Web API service ID is required');
        const service = args.service.trim();
        if (args.action === 'detail') return sanitizeResearchValue(await remote.request('/api/webapis/' + encodeURIComponent(service), { signal: exec.signal }), runtime.redactError);
        if (args.action === 'probe') return sanitizeResearchValue(await remote.request('/api/webapis/probe', { method: 'POST', body: { service, force: args.force === true }, signal: exec.signal }), runtime.redactError);
        if (args.action === 'invoke') {
          if (typeof args.endpoint !== 'string' || !args.endpoint.trim() || !/^[A-Za-z0-9._-]{1,120}$/.test(args.endpoint)) throw new Error('An exact Web API endpoint ID is required');
          const params = args.params && typeof args.params === 'object' && !Array.isArray(args.params) ? args.params : {};
          return sanitizeResearchValue(await remote.request('/api/webapis/invoke', { method: 'POST', body: { service, endpoint: args.endpoint.trim(), params }, signal: exec.signal }), runtime.redactError);
        }
        throw new Error('Unknown research_web_api action');
      } },
    { name: 'research_paper_sources', description: 'Find literature through the pinned Europe PMC service by DOI or query and optionally fetch an open full-text XML source. Feed returned source metadata and locators to research_evidence_table.',
      parameters: {
        query: string('Europe PMC query, used when DOI is absent.'),
        doi: string('DOI to resolve through Europe PMC.'),
        pmcid: string('Exact PMCID for an open full-text fetch.'),
        includeFullText: { type: 'boolean', description: 'Fetch the open full-text XML when a PMCID is available.' },
      },
      async execute(args, exec) {
        const remote = runtime.services.remote;
        if (!remote) throw new Error('Research paper source service is unavailable');
        const doi = typeof args.doi === 'string' ? args.doi.trim() : '';
        const query = typeof args.query === 'string' ? args.query.trim() : '';
        const pmcid = typeof args.pmcid === 'string' ? args.pmcid.trim() : '';
        if (!doi && !query && !pmcid) throw new Error('请提供 DOI、PMCID 或文献检索词。');
        let result = null;
        if (pmcid) {
          result = await remote.request('/api/webapis/invoke', { method: 'POST', body: { service: 'europepmc', endpoint: 'fulltext', params: { pmcid } }, signal: exec.signal });
        } else {
          result = await remote.request('/api/webapis/invoke', { method: 'POST', body: { service: 'europepmc', endpoint: 'search', params: { query: doi ? `DOI:${doi}` : query, format: 'json', pageSize: '10' } }, signal: exec.signal });
          const rows = result?.resultList?.result;
          const first = Array.isArray(rows) ? rows.find(row => row?.pmcid) : undefined;
          if (args.includeFullText === true && first?.pmcid) {
            const fullText = await remote.request('/api/webapis/invoke', { method: 'POST', body: { service: 'europepmc', endpoint: 'fulltext', params: { pmcid: first.pmcid } }, signal: exec.signal });
            result = { search: result, fullText, selectedPmcid: first.pmcid };
          }
        }
        return sanitizeResearchValue(result, runtime.redactError);
      } },
    { name: 'research_remote', description: 'List explicit connected SSH sessions, read jobs, or run an individually approved command on this session\'s selected immutable batch target. Never selects a recent cluster.',
      timeoutMs: 180000,
      parameters: { action: { type: 'string', required: true, enum: ['sessions', 'jobs', 'exec'] }, batchId: string('Owned batch whose frozen SSH target is used.'), command: string('Exact command presented for native approval.') },
      async execute(args, exec) {
        const binding = runtime.binding(exec.agent), remote = runtime.services.remote;
        if (!remote) throw new Error('Remote workbench bridge is unavailable');
        if (args.action === 'sessions') {
          const raw = await remote.request('/api/team/sessions', { signal: exec.signal });
          const enriched = raw && typeof raw === 'object' && Array.isArray(raw.sessions)
            ? { ...raw, sessions: raw.sessions.map(session => session && typeof session === 'object' ? { ...session, targetId: deriveRemoteTargetId(session) } : session) }
            : raw;
          return sanitizeResearchValue(enriched, runtime.redactError);
        }
        const batch = await runtime.services.batch.get({ batchId: args.batchId || binding.selectedBatchId, sessionId: binding.sessionId });
        await remote.verifyTarget(batch.target, exec.signal);
        if (args.action === 'jobs') return sanitizeResearchValue(await remote.request('/api/jobs', { sessionId: batch.target.sessionId, signal: exec.signal }), runtime.redactError);
        receipt(exec);
        if (typeof args.command !== 'string' || !args.command.trim() || args.command.length > 8192 || args.command.includes('\u0000')) throw new Error('A bounded explicit command is required');
        const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
        const response = sanitizeResearchValue(await remote.request('/api/team/remote/exec', { method: 'POST', sessionId: batch.target.sessionId, signal: exec.signal, body: { command: 'cd -- ' + quote(batch.target.workdir) + ' && ' + args.command, timeoutMs: 30000, confirmed: true } }), runtime.redactError);
        const record = { sessionId: binding.sessionId, batchId: batch.batchId, command: runtime.redactError(args.command), result: response, at: new Date().toISOString() };
        runtime.services.store.put('research-terminal', JSON.stringify([binding.sessionId, batch.batchId, exec.callId]), record);
        runtime.notify?.('files', binding.sessionId);
        runtime.notify?.('batches', binding.sessionId);
        return response;
      } },
    { name: 'research_workflow_candidate', description: 'Stage a versioned project workflow Skill from an owned batch, explicitly adopt it into this project\'s active root, revoke or list. Never executes an experiment.',
      parameters: { action: { type: 'string', required: true, enum: ['stage', 'adopt', 'revoke', 'list'] }, batchId: string('Owned source batch.'), workflowHash: string('Exact candidate workflow hash.'), parentHash: string('Parent workflow hash for a revision.') },
      async execute(args, exec) {
        const binding = runtime.binding(exec.agent), workflow = runtime.services.workflows;
        if (!workflow) throw new Error('Workflow versions are unavailable');
        if (args.action === 'list') return { workflows: workflow.list(binding) };
        const options = { ...binding, ...args, approval: receipt(exec) };
        if (args.action === 'stage') options.batch = await runtime.services.batch.get({ batchId: args.batchId, sessionId: binding.sessionId });
        const result = await workflow[args.action](options);
        runtime.notify?.('workflows', binding.sessionId);
        return result;
      } },
    { name: 'research_compare_candidates', description: 'Compare actual baseline and candidate evaluation JSON under fixed case IDs, rule hash, parent workflow and metric tolerances. Records a candidate report without adopting it.',
      parameters: { baselineFile: string('Baseline evaluation JSON relative to task directory.', true), candidateFile: string('Candidate evaluation JSON relative to task directory.', true), rulesFile: string('Frozen evaluation rule JSON relative to task directory.', true) },
      execute(args, exec) {
        const binding = runtime.binding(exec.agent);
        const report = compareResearchCandidates({ ...args, ...binding, store: runtime.services.store });
        runtime.notify?.('workflows', binding.sessionId);
        return report;
      } },
    { name: 'research_resume_task', description: 'Explicitly recover this session\'s persisted task without submitting jobs, resetting review rounds or starting review automatically.',
      parameters: { taskId: string('Original stable task ID.', true) },
      execute(args, exec) { receipt(exec); return runtime.resumeTask({ ...args, agent: exec.agent }); } },
    { name: 'research_resources', description: 'Inspect pinned HPClaw research resources and stage/adopt/revoke native Skills. Adoption and revocation require native user approval.',
      parameters: {
        action: { type: 'string', required: true, enum: ['inventory', 'search', 'detail', 'stage', 'adopt', 'revoke'] },
        query: string('Resource search terms.'),
        kind: { type: 'string', enum: ['skill', 'asset', 'all'], description: 'Optional filter by resource kind.' },
        status: { type: 'string', enum: ['active', 'candidate', 'staged', 'revoked', 'reference', 'excluded', 'all'], description: 'Optional filter by resource status.' },
        category: string('Optional filter by category (e.g. starter, skills, bioSkills, lsf_skills, or a bioSkills subcategory).'),
        recommended: { type: 'boolean', description: 'When true, return only curated starter skills.' },
        id: string('Exact resource ID returned by inventory.'),
        cursor: { type: 'integer', description: 'Page offset, initially zero.' },
      },
      execute(args, exec) {
        const catalog = runtime.services.catalog; if (!catalog) throw new Error('Research resource catalog is unavailable');
        if (args.action === 'detail') return { resource: catalog.detail({ id: args.id }) };
        if (['stage', 'adopt', 'revoke'].includes(args.action)) {
          const result = catalog[args.action]({ id: args.id, approval: receipt(exec) });
          runtime.notify?.('resources', exec.agent.id);
          return result;
        }
        const hasFilters = Boolean(args.kind || args.status || args.category || args.recommended === true);
        const items = (args.action === 'search' || hasFilters)
          ? catalog.search({ query: args.query || '', kind: args.kind, status: args.status, category: args.category, recommended: args.recommended })
          : catalog.inventory();
        const cursor = args.cursor ?? 0; if (!Number.isInteger(cursor) || cursor < 0) throw new Error('Invalid catalog cursor');
        return { total: items.length, resources: items.slice(cursor, cursor + 32), nextCursor: cursor + 32 < items.length ? cursor + 32 : null };
      } },
    { name: 'research_retrieve', description: 'Register explicit corpus scope, import sources, or perform project/public lexical and vector retrieval. Media import is explicit; unavailable channels are reported.',
      timeoutMs: 180000,
      parameters: { action: { type: 'string', required: true, enum: ['register', 'import', 'search', 'status', 'pause', 'resume', 'cancel', 'sources'] }, root: string('Explicit absolute source directory for native approval.'), scope: { type: 'string', enum: ['public', 'project'] }, sourceId: string('Registered source ID.'), query: string('Search query.'), mediaExplicit: { type: 'boolean' }, api: { type: 'boolean', description: 'Include the fixed public database/API channel; default true.' }, files: { type: 'array', items: { type: 'string' } }, modalities: { type: 'array', items: { type: 'string' } } },
      async execute(args, exec) {
        const binding = runtime.binding(exec.agent), retrieval = runtime.services.retrieval;
        if (!retrieval) throw new Error('Research retrieval is unavailable');
        const projectId = binding.projectId;
        if (args.action === 'register') {
          receipt(exec);
          const result = await retrieval.registerSource({ root: args.root, projectId, scope: args.scope || 'project' });
          runtime.notify?.('retrieval', binding.sessionId);
          return result;
        }
        if (args.action === 'import') {
          receipt(exec);
          const result = await retrieval.importSource({ sourceId: args.sourceId, projectId, files: args.files, mediaExplicit: args.mediaExplicit === true, signal: exec.signal });
          runtime.notify?.('retrieval', binding.sessionId);
          return result;
        }
        if (args.action === 'search') return retrieval.search({ query: args.query, projectId, scope: args.scope, modalities: args.modalities, signal: exec.signal, api: args.api !== false });
        if (args.action === 'sources') return { sources: retrieval.listSources({ projectId }) };
        const result = await retrieval[args.action]();
        if (['pause', 'resume', 'cancel'].includes(args.action)) runtime.notify?.('retrieval', binding.sessionId);
        return result;
      } },
    { name: 'research_public_search', description: 'Query unauthenticated public NCBI, Crossref, GitHub and Wikipedia adapters in parallel, retaining each source and failure status.',
      parameters: { query: string('Research query.', true) }, execute(args, exec) { return publicResourceSearch({ query: args.query, signal: exec.signal }); } },
    { name: 'research_batch', description: 'Prepare an immutable research DAG, approve/execute one explicit batch, reconcile uncertain submissions, resume or cancel an exact job. Uses the native main Agent and deterministic HPClaw backend.',
      timeoutMs: 180000,
      parameters: { action: { type: 'string', required: true, enum: ['prepare', 'execute', 'get', 'list', 'reconcile', 'wait', 'resume', 'cancel'] }, batchId: string('Exact batch ID.'), jobId: string('Exact scheduler job ID to cancel.'), waitMs: { type: 'integer', description: 'One read-only wait interval, 1 to 120000 ms; default 120000. This is not a task or model-step budget.' }, target: object('Explicit connected SSH sessionId and canonical remote workdir; host/port/username/home/scheduler/hostKeyFingerprint/id can be passed explicitly or auto-verified and enriched from the explicitly selected connected SSH session.'), plan: object('Frozen scripts, input/parameter hashes, dependencies, resources, output and validation scope.') },
      async execute(args, exec) {
        const binding = runtime.binding(exec.agent), batch = runtime.services.batch;
        if (!batch) throw new Error('Research batch execution is unavailable');
        if (args.action === 'prepare') {
          const resolvedTarget = await resolveBatchTarget({ target: args.target, remote: runtime.services.remote, projectId: binding.projectId, signal: exec.signal });
          return batch.prepare({ taskId: binding.taskId, sessionId: binding.sessionId, projectId: binding.projectId, target: resolvedTarget, plan: args.plan });
        }
        if (args.action === 'list') return { batches: await batch.list({ sessionId: binding.sessionId }) };
        const base = { batchId: args.batchId, sessionId: binding.sessionId, signal: exec.signal };
        if (args.action === 'wait') {
          const waitMs = args.waitMs ?? 120000;
          if (!Number.isInteger(waitMs) || waitMs < 1 || waitMs > 120000) throw new Error('Invalid bounded batch wait interval');
          const initial = await batch.get(base), states = value => JSON.stringify(value.steps.map(step => [step.id, step.status]));
          const deadline = Date.now() + waitMs;
          let value = initial;
          do {
            exec.signal.throwIfAborted(); value = await batch.reconcile(base);
            if (states(value) !== states(initial) || !value.steps.some(step => ['running', 'unknown', 'needs-reconcile'].includes(step.status))) break;
            await new Promise((resolve, reject) => {
              const aborted = () => { clearTimeout(timer); reject(new Error('Batch wait cancelled')); };
              const timer = setTimeout(() => { exec.signal.removeEventListener('abort', aborted); resolve(); }, Math.min(5000, Math.max(1, deadline - Date.now())));
              exec.signal.addEventListener('abort', aborted, { once: true });
              if (exec.signal.aborted) aborted();
            });
          } while (Date.now() < deadline);
          return { batch: value, timedOut: Date.now() >= deadline, automaticSubmission: false };
        }
        if (['execute', 'resume', 'cancel'].includes(args.action)) {
          const frozen = await batch.get(base);
          return batch[args.action]({ ...base, jobId: args.jobId, approval: receipt(exec, { batchId: frozen.batchId, planHash: frozen.planHash }) });
        }
        return batch[args.action](base);
      } },
  ];
  return definitions.map(definition => ctx.tools.register(defineTool({ ...definition, output,
    async execute(args, exec) { runtime.requireResearch(exec.agent); try { return await runtime.runOperation(exec.signal, signal => definition.execute(args, { ...exec, signal })); } catch (error) { throw new Error(runtime.redactError(error)); } },
  })));
}
