import { createRequire } from 'node:module';

export const RESEARCH_PRESET_ID = 'bioeyes-research';
export const REVIEW_PRESET_ID = 'bioeyes-review';

const SESSION_QUERY_TOOL = '@deepseek-ai/dsh-tool-session-query';
const sessionHistory = {
  id: 'bioeyes-research-session-history',
  name: 'cordis:group',
  group: true,
  isolate: { sessionQuery: true },
  config: [
    { id: 'session-index', name: '@deepseek-ai/dsh-session-query-sqlite', config: { path: ':memory:', openAt: 'first-search' } },
    { id: 'session-search', name: SESSION_QUERY_TOOL, config: { maxSearchResults: 12, searchTimeoutMs: 15000 } },
  ],
};
const RESEARCH_PLAN = '科研任务进入计划模式后，使用工作台已有的项目资料、工作流和批次记录界定任务。实验计划写明假设、数据划分或纳排标准、基线、指标和复核条件。沿用已有评估协议，列明因证据不足而暂不能确定的事项。需要提交集群时，在计划里写明待审批的操作和输出范围。';

function withResearchPlanning(entry) {
  if (entry.id !== 'planning' || !entry.group || !Array.isArray(entry.config)) return entry;
  return { ...entry, config: entry.config.map(child => {
    const section = child.config?.section;
    if (child.name !== '@deepseek-ai/dsh-plan-mode' || typeof section !== 'string') return child;
    return { ...child, config: { ...child.config, section: `${section.trimEnd()}\n\n${RESEARCH_PLAN}` } };
  }) };
}

export function composedAgentPreset(agent) {
  const scope = agent?.ctx;
  return scope?.get?.('agentPresets')?.composedPreset(scope) ?? agent?.session?.header?.agentPreset;
}

export async function registerResearchPresets(registry) {
  const source = await registry.readDocument('standard');
  const { entryListSchema } = await import('@deepseek-ai/cordis-plugin-include');
  const { load } = createRequire(import.meta.resolve('@deepseek-ai/cordis-plugin-include'))('js-yaml');
  const base = load(source.content, { schema: entryListSchema });
  if (!Array.isArray(base) || base.length === 0) throw new TypeError('The official Standard preset composition is required');
  const tools = registry.ctx?.get?.('tools');
  const hasSessionSearch = tools?.get?.('session_search') && tools.get('session_event_read');
  const includesSessionSearch = entries => entries.some(entry => !entry.disabled &&
    (entry.name === SESSION_QUERY_TOOL || (entry.group && Array.isArray(entry.config) && includesSessionSearch(entry.config))));
  const researchPlugins = base.map(withResearchPlanning);
  if (!hasSessionSearch && !includesSessionSearch(base)) researchPlugins.push(sessionHistory);
  researchPlugins.push({ id: 'bioeyes-research-evidence', name: 'dsh-hpclaw/research-evidence-session' });

  const disposeResearch = await registry.register({
    id: RESEARCH_PRESET_ID,
    name: '科研',
    order: 24,
    description: '开展文献和实验研究，检索同工作区会话，整理证据表，并提交独立审查。',
    plugins: researchPlugins,
  });
  try {
    const disposeReview = await registry.register({
      id: REVIEW_PRESET_ID,
      name: '科研审查',
      order: 25,
      description: '供科研工作台启动的只读审查子 Agent。',
      plugins: base.filter(row => row.name === '@deepseek-ai/dsh-persona'
        || row.name === '@deepseek-ai/dsh-time-context' || row.id === 'compaction'),
    });
    return async () => {
      try { await disposeReview(); } finally { await disposeResearch(); }
    };
  } catch (error) {
    await disposeResearch();
    throw error;
  }
}
