import { defineTool } from '@deepseek-ai/dsh-tools';
import { researchLocatorParts } from './research-locator.mjs';

export const name = 'bioeyes-research-evidence';
export const inject = ['bioeyesResearch', 'systemPrompt', 'tools'];

const BASIS = { full_text: '全文', abstract: '摘要', metadata: '书目信息', unchecked: '未查阅' };
const RELATION = { supports: '支持', contradicts: '反驳', mixed: '结果不一致', unclear: '待核验' };
const field = description => ({ type: 'string', description });
const parameters = {
  query: field('Original literature query or experiment comparison question, if applicable.'),
  rows: {
    type: 'array', required: true, description: 'One to 16 evidence rows.',
    items: {
      type: 'object', additionalProperties: false,
      properties: {
        claim: { ...field('Claim or comparison being evaluated.'), required: true },
        source: field('DOI, URL or exact file reference returned by an existing retrieval or experiment tool.'),
        locator: field('Page, section, figure, table, line range or log record. Use abstract for an abstract.'),
        retrievalLocator: {
          type: 'object', additionalProperties: false,
          description: 'Optional locator fields from an existing HPClaw retrieval hit.',
          properties: {
            file: field('Source file from research_retrieve.'),
            sourceReference: field('Source reference from research_retrieve.'),
            doi: field('DOI from research_retrieve.'),
            canonicalUrl: field('URL from research_retrieve.'),
            page: { type: 'integer' },
            heading: field('Section of the hit.'),
            symbol: field('Code symbol of the hit.'),
            cell: { type: 'integer' },
            lineStart: { type: 'integer' },
            lineEnd: { type: 'integer' },
          },
        },
        basis: { type: 'string', enum: Object.keys(BASIS), required: true },
        relation: { type: 'string', enum: Object.keys(RELATION), required: true },
        condition: field('Population, method, baseline, exception or reason the evidence is limited.'),
      },
    },
  },
};

function toCell(text) {
  return text.replace(/\s+/g, ' ').replaceAll('\\', '\\\\').replaceAll('|', '\\|')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function apply(ctx) {
  const runtime = ctx.bioeyesResearch;
  ctx.effect(() => ctx.systemPrompt.section({ name: 'plugin:bioeyes-research-evidence', order: 156,
    text: '文献综述、结论核对和实验比较应记录检索词或对照条件。用现有资料检索的源文件、页码或 DOI，以及批次产物和基线对比结果，生成 research_evidence_table。标明读过的材料范围、支持或冲突关系及失败结果。仅在用户要求延续旧工作或本任务依赖已知前序结果时，检索同工作区会话。引用前回到论文或产物核对。需要复核时，把证据表作为已有独立审查的材料。',
  }));
  ctx.effect(() => ctx.tools.register(defineTool({
    name: 'research_evidence_table',
    description: 'Format supplied research claims and source locations into a Markdown evidence table. Flags gaps and metadata-only evidence. Does not fetch, verify, or write sources. Use for literature synthesis and experiment comparisons.',
    parameters,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render(_args, value) { return [{ type: 'text', text: value.markdown }]; },
    },
    execute({ query, rows }, exec) {
      runtime.requireResearch(exec.agent);
      if (rows.length < 1 || rows.length > 16) throw new Error('每张证据表需要 1 至 16 条记录。');
      const clean = (value, limit = 320) => {
        const text = value?.trim() || '';
        if (text.length > limit) throw new Error(`证据表字段超过 ${limit} 字，请保留便于查证的部分。`);
        return toCell(runtime.redactError(text));
      };
      const questions = [];
      const lines = rows.map((entry, index) => {
        const claim = clean(entry.claim);
        if (!claim) throw new Error(`第 ${index + 1} 条证据缺少要核对的结论。`);
        const native = entry.retrievalLocator;
        const source = clean(entry.source || native?.doi || native?.canonicalUrl || native?.file || native?.sourceReference);
        const locator = clean(entry.locator || researchLocatorParts(native).join(' · '), 480);
        const gaps = [];
        if (!source) gaps.push('缺少来源');
        if (entry.basis === 'full_text' && !locator) gaps.push('缺少原文定位');
        if (entry.basis === 'metadata' || entry.basis === 'unchecked') gaps.push('尚需查阅内容');
        if (entry.relation === 'unclear' && !gaps.length) gaps.push('证据关系待核对');
        if (gaps.length) questions.push(index + 1);
        const condition = [clean(entry.condition), ...gaps].filter(Boolean).join('；');
        return `| ${index + 1} | ${claim} | ${source || '待补'} | ${locator || '—'} | ${BASIS[entry.basis]} | ${gaps.length ? RELATION.unclear : RELATION[entry.relation]} | ${condition || '—'} |`;
      });
      const question = clean(query);
      const markdown = [question ? `检索词或对照问题：${question}` : '', '# 证据表', '',
        '| 编号 | 结论 | 来源 | 定位 | 已查阅材料 | 证据关系 | 条件或缺口 |',
        '| --- | --- | --- | --- | --- | --- | --- |', ...lines,
        ...(questions.length ? ['', `待核验条目：${questions.join('、')}`] : []),
      ].filter((line, index) => line || index !== 0).join('\n');
      return { markdown, needsReview: questions, count: rows.length };
    },
  })));
}
