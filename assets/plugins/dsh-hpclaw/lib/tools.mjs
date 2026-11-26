const TOOL_TIMEOUT_MS = 150_000;
const OUTPUT_LIMIT = 32_000;
const MAX_EXEC_TIMEOUT_MS = 120_000;
const MAX_KNOWLEDGE_TOKENS = 4_000;

const objectOutput = {
  type: 'object',
  additionalProperties: true,
};

const p = (type, description, required = false, extra = {}) => ({
  type,
  description,
  ...(required ? { required: true } : {}),
  ...extra,
});

const objectParam = (description, required = false) => p('object', description, required, { additionalProperties: true });

function asRecord(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function requireString(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${label} must be a non-empty string`);
  return value.trim();
}

function requireSession(args) {
  return requireString(args.sessionId, 'sessionId');
}

function safeError(error, redact) {
  const message = error instanceof Error ? error.message : String(error);
  return redact(message);
}

function cleanValue(value, redact, depth = 0) {
  if (depth > 20) return '[truncated depth]';
  if (typeof value === 'string') return redact(value);
  if (Array.isArray(value)) return value.map(item => cleanValue(item, redact, depth + 1));
  if (!value || typeof value !== 'object') return value;
  const cleaned = {};
  for (const [key, item] of Object.entries(value)) {
    const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    if (/(^|_)(password|passphrase|private_key|ssh_key|api_key|token|secret|credential|authorization)(_|$)/.test(normalizedKey)) continue;
    if (item !== undefined) cleaned[key] = cleanValue(item, redact, depth + 1);
  }
  return cleaned;
}

function resultObject(value, redact) {
  const record = asRecord(value);
  return cleanValue(record, redact);
}

function queryPath(path, values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null) query.set(key, String(value));
  }
  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
}

function createOutput(redact) {
  return {
    schema: objectOutput,
    render(_args, value) {
      let serialized;
      try {
        serialized = JSON.stringify(cleanValue(value, redact));
      } catch {
        serialized = '{"ok":false,"error":"result could not be serialized"}';
      }
      const text = serialized.length > OUTPUT_LIMIT
        ? `${serialized.slice(0, OUTPUT_LIMIT - 24)}...[output truncated]`
        : serialized;
      const safeText = redact(text);
      return [{ type: 'text', text: safeText.length > OUTPUT_LIMIT
        ? `${safeText.slice(0, OUTPUT_LIMIT - 24)}...[output truncated]`
        : safeText }];
    },
  };
}

function tool(defineTool, redact, definition) {
  return defineTool({
    ...definition,
    timeoutMs: TOOL_TIMEOUT_MS,
    output: createOutput(redact),
  });
}

function ensurePathId(value, label) {
  const id = requireString(value, label);
  if (id === '.' || id === '..' || id.includes('/') || id.includes('\\')) throw new TypeError(`${label} is not a valid identifier`);
  return encodeURIComponent(id);
}

function normalizeWorkflowDefinition(args) {
  const definition = asRecord(args.definition);
  if (!Object.keys(definition).length) throw new TypeError('definition must be a non-empty object');
  return definition;
}

export function createHpclawTools({ bridge, defineTool, redact }) {
  if (!bridge || typeof bridge.request !== 'function' || typeof bridge.status !== 'function') {
    throw new TypeError('bridge must provide request() and status()');
  }
  if (typeof defineTool !== 'function') throw new TypeError('defineTool must be a function');
  if (typeof redact !== 'function') throw new TypeError('redact must be a function');

  const request = async (path, options = {}) => resultObject(await bridge.request(path, {
    method: options.method || 'GET',
    ...(options.body === undefined ? {} : { body: options.body }),
    ...(options.sessionId === undefined ? {} : { sessionId: options.sessionId }),
    ...(options.signal ? { signal: options.signal } : {}),
  }), redact);

  const sessionParams = {
    sessionId: p('string', 'Explicit active HPClaw SSH session ID returned by hpclaw_clusters. Never omit or substitute a latest session.', true),
  };

  const tools = [
    tool(defineTool, redact, {
      name: 'hpclaw_status',
      description: 'Check whether the local HPClaw service is ready.',
      parameters: {},
      async execute(_args, exec) {
        try { return resultObject(await bridge.status(), redact); }
        catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_search_skills',
      description: 'Search HPClaw skills, read one skill by filename, or query team knowledge with a bounded token budget.',
      parameters: {
        action: p('string', 'search, content, or knowledge', true, { enum: ['search', 'content', 'knowledge'] }),
        query: p('string', 'Search text or team knowledge question.'),
        filename: p('string', 'Skill filename for content action.'),
        tokenBudget: p('integer', `Maximum answer budget (capped at ${MAX_KNOWLEDGE_TOKENS}).`, false),
      },
      async execute(args, exec) {
        try {
          const action = args.action;
          let value;
          if (action === 'search') {
            const query = requireString(args.query, 'query');
            value = await request(queryPath('/api/skills/search', { q: query }), { signal: exec.signal });
          } else if (action === 'content') {
            const filename = requireString(args.filename, 'filename');
            value = await request(queryPath('/api/skills/content', { filename }), { signal: exec.signal });
          } else if (action === 'knowledge') {
            const query = requireString(args.query, 'query');
            const rawBudget = Number.isInteger(args.tokenBudget) ? args.tokenBudget : MAX_KNOWLEDGE_TOKENS;
            const tokenBudget = Math.max(1, Math.min(rawBudget, MAX_KNOWLEDGE_TOKENS));
            value = await request('/api/team/knowledge', { method: 'POST', body: { query, tokenBudget }, signal: exec.signal });
          } else throw new TypeError('action must be search, content, or knowledge');
          return value;
        } catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_clusters',
      description: 'List active HPClaw SSH sessions. Choose the returned sessionId explicitly for later HPC tools.',
      parameters: {},
      async execute(_args, exec) {
        try { return await request('/api/team/sessions', { signal: exec.signal }); }
        catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_jobs',
      description: 'List scheduler jobs and processes for one explicitly selected active HPClaw SSH session.',
      parameters: sessionParams,
      async execute(args, exec) {
        try { return await request('/api/jobs', { sessionId: requireSession(args), signal: exec.signal }); }
        catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_exec',
      description: 'Run one command on the explicitly selected HPClaw cluster session. User approval is required; do not run destructive commands without explicit approval.',
      parameters: {
        ...sessionParams,
        command: p('string', 'One cluster command.', true),
        timeoutMs: p('integer', `Timeout in milliseconds, capped at ${MAX_EXEC_TIMEOUT_MS}.`, false),
      },
      async execute(args, exec) {
        try {
          const sessionId = requireSession(args);
          const command = requireString(args.command, 'command');
          const requestedTimeout = Number.isInteger(args.timeoutMs) ? args.timeoutMs : 30_000;
          const timeoutMs = Math.max(1, Math.min(requestedTimeout, MAX_EXEC_TIMEOUT_MS));
          return await request('/api/team/remote/exec', {
            method: 'POST',
            sessionId,
            body: { command, timeoutMs, confirmed: true },
            signal: exec.signal,
          });
        } catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_files',
      description: 'List, read, stat, or write files on one explicitly selected HPClaw cluster session.',
      parameters: {
        ...sessionParams,
        action: p('string', 'list, read, stat, or write', true, { enum: ['list', 'read', 'stat', 'write'] }),
        path: p('string', 'Cluster-side absolute or home-relative path.', true),
        content: p('string', 'Text content for write action.'),
      },
      async execute(args, exec) {
        try {
          const sessionId = requireSession(args);
          const action = args.action;
          const remotePath = requireString(args.path, 'path');
          if (action === 'list') return await request(queryPath('/api/remote/files', { path: remotePath }), { sessionId, signal: exec.signal });
          if (action === 'stat') return await request(queryPath('/api/remote/stat', { path: remotePath }), { sessionId, signal: exec.signal });
          if (action === 'read') return await request(queryPath('/api/remote/preview', { path: remotePath }), { sessionId, signal: exec.signal });
          if (action === 'write') {
            if (typeof args.content !== 'string') throw new TypeError('content is required for write');
            return await request('/api/remote/write', { method: 'POST', sessionId, body: { path: remotePath, content: args.content }, signal: exec.signal });
          }
          throw new TypeError('action must be list, read, stat, or write');
        } catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_workflows',
      description: 'List, read, create, or update HPClaw workflow templates. Changes require user approval.',
      parameters: {
        action: p('string', 'list, read, create, or update', true, { enum: ['list', 'read', 'create', 'update'] }),
        workflowId: p('string', 'Workflow ID for read or update.'),
        definition: objectParam('Workflow definition object for create or update.'),
      },
      async execute(args, exec) {
        try {
          if (args.action === 'list') return await request('/api/workflows', { signal: exec.signal });
          if (args.action === 'read') {
            const workflowId = requireString(args.workflowId, 'workflowId');
            const response = await request('/api/workflows', { signal: exec.signal });
            const workflows = Array.isArray(response.workflows) ? response.workflows : [];
            const workflow = workflows.find(item => item && item.id === workflowId);
            return workflow ? { success: true, workflow } : { success: false, error: 'workflow_not_found', workflowId };
          }
          const definition = normalizeWorkflowDefinition(args);
          if (args.action === 'create') return await request('/api/workflows', { method: 'POST', body: definition, signal: exec.signal });
          if (args.action === 'update') {
            const workflowId = ensurePathId(args.workflowId, 'workflowId');
            return await request(`/api/workflows/${workflowId}`, { method: 'PUT', body: definition, signal: exec.signal });
          }
          throw new TypeError('action must be list, read, create, or update');
        } catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_workflow_run',
      description: 'Inspect workflow runs, create or resume a run, and read or edit a step script for an explicitly selected active cluster session.',
      parameters: {
        ...sessionParams,
        action: p('string', 'list, get, create, resume, code_read, or code_write', true, { enum: ['list', 'get', 'create', 'resume', 'code_read', 'code_write'] }),
        workflowId: p('string', 'Workflow ID for create.'),
        runDir: p('string', 'Run directory returned by HPClaw for get, resume, and code actions.'),
        config: objectParam('Run configuration for create.'),
        expectedRevision: p('integer', 'Expected revision for safe resume.'),
        step: p('integer', '1-based step number for code actions.'),
        content: p('string', 'Script contents for code_write.'),
      },
      async execute(args, exec) {
        try {
          const sessionId = requireSession(args);
          const action = args.action;
          if (action === 'list') return await request('/api/workflow-runs', { sessionId, signal: exec.signal });
          if (action === 'create') {
            const workflowId = ensurePathId(args.workflowId, 'workflowId');
            return await request(`/api/workflows/${workflowId}/runs`, {
              method: 'POST', sessionId, body: asRecord(args.config), signal: exec.signal,
            });
          }
          const runDir = requireString(args.runDir, 'runDir');
          if (action === 'get') return await request(queryPath('/api/workflow-runs/item', { dir: runDir }), { sessionId, signal: exec.signal });
          if (action === 'resume') {
            const expectedRevision = Number.isInteger(args.expectedRevision) ? args.expectedRevision : undefined;
            return await request('/api/workflow-runs/resume', {
              method: 'POST', sessionId,
              body: { runDir, ...(expectedRevision === undefined ? {} : { expectedRevision }), acknowledgeFailedQc: false },
              signal: exec.signal,
            });
          }
          const step = Number(args.step);
          if (!Number.isInteger(step) || step < 1) throw new TypeError('step must be a positive integer');
          if (action === 'code_read') return await request(queryPath('/api/workflow-runs/code', { dir: runDir, step }), { sessionId, signal: exec.signal });
          if (action === 'code_write') {
            if (typeof args.content !== 'string') throw new TypeError('content is required for code_write');
            return await request('/api/workflow-runs/code', {
              method: 'PUT', sessionId, body: { runDir, step, content: args.content }, signal: exec.signal,
            });
          }
          throw new TypeError('action must be list, get, create, resume, code_read, or code_write');
        } catch (error) { return { ok: false, error: safeError(error, redact) }; }
      },
    }),
    tool(defineTool, redact, {
      name: 'hpclaw_open_workbench',
      description: 'Retired legacy tool. Standalone browser HPClaw Web UI is retired; use the native DSH「科研工作台」panel or right-side「科研」tab instead.',
      parameters: {},
      async execute() {
        return {
          ok: false,
          retired: true,
          useNativeGui: true,
          error: '独立浏览器 HPClaw 工作台入口已停用，请直接在 DSH 左侧「科研工作台」或右侧「科研」标签页中使用原生界面。',
        };
      },
    }),
  ];

  return tools;
}

const approvalReasons = {
  hpclaw_exec: 'Run a command on the selected HPC cluster.',
  hpclaw_files_write: 'Write a file on the selected HPC cluster.',
  hpclaw_workflow_create: 'Create a workflow template.',
  hpclaw_workflow_update: 'Change a workflow template.',
  hpclaw_run_create: 'Create an HPC workflow run.',
  hpclaw_run_resume: 'Resume an HPC workflow run.',
  hpclaw_run_code_write: 'Change an HPC workflow step script.',
};

export function hpclawPreToolDecision(exec) {
  const name = exec?.name;
  const action = exec?.arguments?.action;
  const key = name === 'hpclaw_exec' ? 'hpclaw_exec'
    : name === 'hpclaw_files' && action === 'write' ? 'hpclaw_files_write'
      : name === 'hpclaw_workflows' && (action === 'create' || action === 'update') ? `hpclaw_workflow_${action}`
        : name === 'hpclaw_workflow_run' && ['create', 'resume', 'code_write'].includes(action)
          ? `hpclaw_run_${action === 'code_write' ? 'code_write' : action}`
          : undefined;
  if (!key) return undefined;
  return { kind: 'ask', reason: approvalReasons[key] };
}
