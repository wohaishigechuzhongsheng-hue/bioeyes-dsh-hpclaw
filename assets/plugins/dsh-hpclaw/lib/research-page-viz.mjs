import React, { useState } from 'react';
import { postJson, errText, text, useMountedRef } from './research-client.mjs';

const h = React.createElement;

const box = { border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, padding: 12, marginBottom: 12 };
const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' };
const btn = { padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit', cursor: 'pointer' };
const input = { flex: 1, minWidth: 220, padding: '6px 8px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit' };

const barRow = { display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 };
const barName = { width: 160, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const barTrack = { flex: 1, minWidth: 120, height: 10, borderRadius: 5, background: 'rgba(127,127,127,.18)', overflow: 'hidden' };
const barFill = { height: '100%', borderRadius: 5, background: 'rgba(80,140,255,.75)' };
const barCount = { width: 72, textAlign: 'right', fontSize: 12, fontFamily: 'monospace' };

// 各来源的命中数（失败来源按 0 处理，保留在图上便于对照）
function sourceRows(result) {
  const list = Array.isArray(result?.sources) ? result.sources : [];
  return list.map((item, index) => ({
    key: String(item?.sourceId || item?.sourceName || index),
    name: text(item?.sourceName || item?.sourceId || '来源 ' + (index + 1)),
    ok: item?.ok !== false,
    hits: Number.isFinite(Number(item?.hitCount)) ? Number(item.hitCount) : 0,
  }));
}

// 结果里带 url / image 的条目：兼容顶层 items 与各来源内嵌列表
function mediaItems(result) {
  const out = [];
  const push = list => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      if (item.url || item.image || item.imageUrl) out.push(item);
    }
  };
  push(result?.items);
  for (const source of Array.isArray(result?.sources) ? result.sources : []) {
    if (!source || typeof source !== 'object') continue;
    push(source.items);
    push(source.results);
    push(source.hits);
    if (source.url || source.image || source.imageUrl) out.push(source);
  }
  return out.slice(0, 12);
}

export function VizPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const search = async () => {
    const q = query.trim();
    if (!q) { setError('请输入检索关键词'); return; }
    setBusy(true); setError('');
    try {
      const r = await postJson('global/webapis', { action: 'federated', query: q, tool: 'all' });
      if (!mounted.current) return;
      setResult(r);
      if (onShowToast) onShowToast('ok', '已获取各来源命中数。');
    } catch (e) {
      if (mounted.current) setError(errText(e));
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  const rows = sourceRows(result);
  const maxHits = rows.reduce((max, item) => Math.max(max, item.hits), 0);
  const media = mediaItems(result);

  return h('section', {
    className: 'bioeyes-workbench-page',
    'aria-label': '生信可视化',
    'data-workbench-page': 'viz',
  },
  h('div', { style: { padding: '4px 2px', overflow: 'auto' } },
    h('h2', { style: { margin: '0 0 8px', fontSize: 15 } }, '⑤ 生信可视化'),
    error ? h('p', { role: 'alert', className: 'bioeyes-notice' }, error) : null,

    h('section', { style: box },
      h('h3', { style: { margin: '0 0 8px' } }, '来源命中数'),
      h('p', { className: 'bioeyes-muted', style: { margin: '0 0 8px' } },
        '输入基因、蛋白或关键词，按 BioHub 聚合检索结果绘制各来源命中数横向条形。'),
      h('div', { style: row },
        h('input', {
          style: input,
          placeholder: '例如 BRCA1 / TP53 / 基因ID',
          value: query,
          onChange: e => setQuery(e.target.value),
          onKeyDown: e => { if (e.key === 'Enter') search(); },
        }),
        h('button', { type: 'button', style: btn, disabled: busy, onClick: search }, busy ? '检索中…' : '聚合检索')),
      result
        ? h('div', { style: { marginTop: 8 } },
          h('p', { className: 'bioeyes-muted', style: { margin: '0 0 4px' } },
            '命中 ' + (result.totalHits ?? 0) + ' 条，用时 ' + (result.durationMs ?? 0) + ' ms'),
          rows.length === 0
            ? h('p', { className: 'bioeyes-muted' }, '暂无命中')
            : rows.map(item => h('div', { key: item.key, style: barRow },
              h('span', { style: barName, title: item.name }, item.name),
              h('div', { style: barTrack },
                h('div', {
                  style: {
                    ...barFill,
                    width: (maxHits > 0 ? Math.max(2, Math.round((item.hits / maxHits) * 100)) : 0) + '%',
                    background: item.ok ? barFill.background : 'rgba(200,90,90,.75)',
                  },
                })),
              h('span', { style: barCount }, item.ok ? String(item.hits) : '失败'))))
        : null),

    h('section', { style: box },
      h('h3', { style: { margin: '0 0 8px' } }, '结果条目'),
      media.length === 0
        ? h('p', { className: 'bioeyes-muted' }, result ? '本次结果没有可直接展示的链接或图片。' : '检索后在此显示带链接或图片的结果条目。')
        : h('ul', { style: { margin: 0, paddingLeft: 18 } }, media.map((item, index) => h('li', { key: index, style: { marginBottom: 8 } },
          item.url
            ? h('a', { href: item.url, target: '_blank', rel: 'noreferrer noopener' }, text(item.title || item.name || item.url))
            : h('strong', {}, text(item.title || item.name || '结果条目')),
          item.description
            ? h('span', { className: 'bioeyes-muted' }, ' — ' + text(item.description).slice(0, 120))
            : null,
          (item.image || item.imageUrl)
            ? h('img', {
              src: item.image || item.imageUrl,
              alt: text(item.title || item.name || '结果图片'),
              style: { display: 'block', maxWidth: '100%', maxHeight: 160, borderRadius: 6, marginTop: 4 },
            })
            : null))))));
}
