import { defineTool } from '@deepseek-ai/dsh-tools';
import path from 'node:path';
import fs from 'node:fs';
import * as skillFilesystem from '@deepseek-ai/dsh-skill-filesystem';
import { registerResearchDomainTools } from './research-domain-tools.mjs';
import { assertNoResearchReparse } from './research-paths.mjs';
import { composedAgentPreset, RESEARCH_PRESET_ID } from './research-presets.mjs';

export const name = 'bioeyes-research-scope';
export const inject = ['tools', 'systemPrompt', 'bioeyesResearch'];
const output = { schema: { type: 'object', additionalProperties: true },
  render(_args, value) { return [{ type: 'text', text: JSON.stringify(value) }]; } };

function registerTools(ctx, runtime, agent) {
    const definitions = [
      { name: 'research_status', description: 'Read the current official research session status and explicitly unavailable capabilities.',
        parameters: {}, execute(_args, exec) { runtime.requireResearch(exec.agent); return runtime.status(exec.agent); } },
      { name: 'research_begin_task', description: 'Bind this task to the latest visible user request before preparing work. Each fresh research session binds one stable taskId and never resets review rounds; use research_resume_task to recover a persisted task after reload.',
        parameters: { taskId: { type: 'string', required: true, description: 'Stable task identity matching /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/ used for preparation, evidence, revisions and review.' } },
        execute(args, exec) { return runtime.beginTask({ agent: exec.agent, taskId: args.taskId }); } },
      { name: 'research_complete_task', description: 'After the current research task (local-only ML/bioinfo analysis or HPC batch) has actually finished, publish its explicit status and immutable local UTF-8 evidence to the native independent reviewer. Local-only tasks do not require creating an HPC research_batch. R0 initially, then at most revisions R1-R3; the main Agent owns fixes and verification.',
        timeoutMs: 180000,
        parameters: {
          taskId: { type: 'string', required: true, description: 'Stable ID for this research task; never change it to reset review rounds.' },
          executionStatus: { type: 'string', required: true, enum: ['completed', 'partial', 'failed'], description: 'Actual task or batch execution state (local-only or HPC), independent of scientific improvement.' },
          files: { type: 'array', items: { type: 'string' }, required: true, description: 'Existing UTF-8 text evidence files relative to the official session cwd; at most 16 files, 1 MiB each and 4 MiB total.' },
          revisionNumber: { type: 'integer', description: '0 for initial review, then exactly 1, 2 or 3 after main-Agent revision and verification; other values are rejected by the coordinator.' },
        },
        async execute(args, exec) {
          try { return await runtime.completeTask({ ...args, agent: exec.agent, signal: exec.signal }); }
          catch (error) { return { ok: false, error: runtime.redactError(error) }; }
        } },
    ];
    const disposers = definitions.map(definition => ctx.tools.register(defineTool({ ...definition, output })));
    disposers.push(...registerResearchDomainTools(ctx, runtime));
    disposers.push(ctx.tools.guard(exec => {
      if (exec.name.startsWith('research_') && !runtime.canUseResearch(exec.agent)) return 'Research tools require a primary DSH session';
    }));
    const workflow = 'Browsing skills, templates or literature does not bind a task. For research work, call research_begin_task before preparation to bind one stable taskId to the latest request. After restart use research_resume_task to recover it. Preserve existing data splits, baselines and evaluation. Query research_resources and research_retrieve for source-linked evidence, and report degraded channels. Local-only tasks may finish without an HPC batch. For HPC execution, freeze scripts, inputs, resources, environment, outputs and QC before requesting native approval. Wait or reconcile pending jobs, and never resubmit an unknown operation. When work finishes, show provisional results and call research_complete_task with its actual status and local UTF-8 evidence. The independent read-only reviewer produces R0, with up to R1–R3 for revisions and verification by the main Agent. Compare the frozen evidence and report unresolved items. Skill and workflow adoption requires explicit user approval. Do not start another experiment automatically.';
    const standardGuidance = 'Apply this workflow when the user explicitly requests a research workbench task or asks to continue a bound task. Use ordinary DSH behavior for other messages.';
    disposers.push(ctx.systemPrompt.section({ name: 'plugin:bioeyes-research', order: 155,
      text: agent ? () => {
        if (!runtime.canUseResearch(agent)) return '';
        const guidance = composedAgentPreset(agent) === RESEARCH_PRESET_ID
          ? 'The user selected the Research preset. Use the workflow below for research tasks in this conversation.'
          : standardGuidance;
        return guidance + ' ' + workflow;
      } : standardGuidance + ' ' + workflow }));
    return () => { for (const dispose of disposers.reverse()) dispose(); };
}

export async function installResearchScope(ctx, runtime) {
  const activeRoot = path.join(runtime.home, 'skills', 'research', 'active');
  assertNoResearchReparse(activeRoot, { allowMissing: true });
  fs.mkdirSync(activeRoot, { recursive: true });
  const attached = new Map();
  const attach = async agent => {
    if (!runtime.canUseResearch(agent) || attached.has(agent)) return;
    const agentCtx = agent.ctx;
    const disposeTools = registerTools(agentCtx, runtime, agent);
    let skills;
    const disposeScope = async () => {
      if (attached.get(agent) !== disposeScope) return;
      attached.delete(agent);
      disposeTools();
      await skills?.dispose();
    };
    attached.set(agent, disposeScope);
    try {
      skills = await agentCtx.plugin(skillFilesystem, {
        providerName: 'bioeyes-research-filesystem', includeDefaultRoots: false,
        customSkillDirs: [activeRoot], watch: true,
      });
      if (attached.get(agent) !== disposeScope) {
        await skills.dispose();
        return;
      }
      agentCtx.effect(() => disposeScope);
    } catch (error) {
      if (attached.get(agent) === disposeScope) await disposeScope();
      throw error;
    }
  };
  const stopCreated = ctx.on('agent/created', event => attach(event.agent || event));
  const stopSelected = ctx.on('agent-preset/selected', sessionId => {
    const agent = ctx.agents?.get(sessionId);
    if (!agent) return;
    const update = runtime.canUseResearch(agent) ? attach(agent) : attached.get(agent)?.();
    return update?.catch(error => ctx.logger?.warn(runtime.redactError(error)));
  });
  const dispose = async () => {
    stopCreated();
    stopSelected();
    await Promise.all([...attached.values()].map(dispose => dispose()));
  };
  try { await Promise.all((ctx.agents?.list?.() ?? []).map(attach)); }
  catch (error) {
    await dispose();
    throw error;
  }
  return dispose;
}

export function apply(ctx) {
  ctx.effect(() => registerTools(ctx, ctx.bioeyesResearch));
}
