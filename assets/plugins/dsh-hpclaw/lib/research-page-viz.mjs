import React, { useEffect, useState } from 'react';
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

const kpiRow = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginBottom: 8 };
const kpiCard = { border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, padding: '8px 10px', background: 'rgba(127,127,127,.06)' };
const kpiLabel = { margin: 0, fontSize: 12, opacity: 0.75 };
const kpiValue = { margin: '2px 0 0', fontSize: 18, fontWeight: 600, fontFamily: 'monospace' };

const galleryGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8, marginTop: 8 };
const galleryCell = {
  display: 'block', width: '100%', padding: 0, textAlign: 'left', color: 'inherit', cursor: 'zoom-in',
  border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, overflow: 'hidden', background: 'rgba(127,127,127,.06)',
};
const galleryImg = { display: 'block', width: '100%', maxHeight: 160, objectFit: 'cover' };
const galleryCaption = { display: 'block', padding: '4px 6px', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

const lightboxBackdrop = {
  position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,.72)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, cursor: 'zoom-out',
};
const lightboxImage = {
  maxWidth: '92vw', maxHeight: '86vh', objectFit: 'contain', borderRadius: 8,
  background: 'rgba(0,0,0,.25)', boxShadow: '0 12px 40px rgba(0,0,0,.5)', cursor: 'default',
};
const lightboxClose = {
  position: 'fixed', top: 16, right: 16, padding: '6px 12px', borderRadius: 6,
  border: '1px solid rgba(255,255,255,.5)', background: 'rgba(0,0,0,.45)', color: '#fff', cursor: 'pointer',
};

const MAX_MEDIA_ITEMS = 12;
const MAX_GALLERY_ITEMS = 36;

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
  return out.slice(0, MAX_MEDIA_ITEMS);
}

// 只接受字符串形式且非脚本协议的图片地址，缺失或异常一律跳过
function imageSrcOf(item) {
  if (!item || typeof item !== 'object') return '';
  const raw = item.image ?? item.imageUrl;
  const candidate = typeof raw === 'string'
    ? raw.trim()
    : raw && typeof raw === 'object' && typeof raw.url === 'string' ? raw.url.trim() : '';
  if (!candidate) return '';
  if (/^(?:javascript|vbscript|file):/i.test(candidate)) return '';
  return candidate;
}

function imageLabelOf(item) {
  return text(item?.title || item?.name || item?.caption || item?.description || '', '');
}

// 收集所有带 image / imageUrl 的条目：顶层 items 与各来源 items / results / hits，再向内递归一层
function galleryItems(result) {
  const out = [];
  const seen = new Set();
  const visit = (list, depth) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const src = imageSrcOf(item);
      if (src && !seen.has(src)) {
        seen.add(src);
        out.push({ key: 'img-' + out.length, src, label: imageLabelOf(item) });
      }
      if (depth < 1) {
        visit(item.items, depth + 1);
        visit(item.results, depth + 1);
        visit(item.hits, depth + 1);
      }
    }
  };
  visit(result?.items, 0);
  for (const source of Array.isArray(result?.sources) ? result.sources : []) {
    if (!source || typeof source !== 'object') continue;
    visit(source.items, 0);
    visit(source.results, 0);
    visit(source.hits, 0);
  }
  return out.slice(0, MAX_GALLERY_ITEMS);
}

function countOr(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function VizPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(null);

  // 灯箱打开时支持 Esc 关闭；关闭后移除监听
  useEffect(() => {
    if (!zoom) return undefined;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== 'function') return undefined;
    const onKeyDown = event => { if (event?.key === 'Escape') setZoom(null); };
    target.addEventListener('keydown', onKeyDown);
    return () => target.removeEventListener?.('keydown', onKeyDown);
  }, [zoom]);

  const search = async () => {
    const q = query.trim();
    if (!q) { setError('请输入检索关键词'); return; }
    setBusy(true); setError('');
    try {
      const r = await postJson('global/webapis', { action: 'federated', query: q, tool: 'all' });
      if (!mounted.current) return;
      setZoom(null);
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
  const gallery = galleryItems(result);
  const okCount = rows.filter(item => item.ok).length;
  const totalHits = countOr(result?.totalHits, rows.reduce((sum, item) => sum + (item.ok ? item.hits : 0), 0));
  const durationMs = countOr(result?.durationMs, null);

  const kpis = [
    { key: 'hits', label: '总命中', value: String(totalHits) },
    { key: 'sources', label: '来源数', value: String(rows.length) },
    { key: 'ok', label: '成功来源', value: String(okCount) },
    { key: 'ms', label: '耗时', value: durationMs === null ? '—' : durationMs + ' ms' },
  ];

  const kpiBlock = h('div', { style: kpiRow }, kpis.map(card => h('div', { key: card.key, style: kpiCard },
    h('p', { style: kpiLabel }, card.label),
    h('p', { style: kpiValue }, card.value))));

  const barsBlock = rows.length === 0
    ? h('p', { className: 'bioeyes-muted' }, '暂无命中')
    : h('div', {}, rows.map(item => h('div', { key: item.key, style: barRow },
      h('span', { style: barName, title: item.name }, item.name),
      h('div', { style: barTrack },
        h('div', {
          style: {
            ...barFill,
            width: (maxHits > 0 ? Math.max(2, Math.round((item.hits / maxHits) * 100)) : 0) + '%',
            background: item.ok ? barFill.background : 'rgba(200,90,90,.75)',
          },
        })),
      h('span', { style: barCount }, item.ok ? String(item.hits) : '失败'))));

  const galleryBlock = gallery.length === 0
    ? h('p', { className: 'bioeyes-muted' }, result ? '本次结果没有图片。' : '检索后在此显示结果中的图片。')
    : h('div', {},
      h('p', { className: 'bioeyes-muted', style: { margin: 0 } }, '共 ' + gallery.length + ' 张图片'),
      h('div', { style: galleryGrid }, gallery.map(item => h('button', {
        key: item.key,
        type: 'button',
        style: galleryCell,
        title: item.label || '查看大图',
        'aria-label': item.label ? '查看大图：' + item.label : '查看大图',
        onClick: () => setZoom({ src: item.src, label: item.label }),
      },
      h('img', { src: item.src, alt: item.label || '结果图片', style: galleryImg, loading: 'lazy' }),
      item.label ? h('span', { style: galleryCaption }, item.label) : null))));

  const mediaBlock = media.length === 0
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
        : null)));

  const lightbox = zoom
    ? h('div', {
      style: lightboxBackdrop,
      role: 'presentation',
      onClick: event => { if (event.target === event.currentTarget) setZoom(null); },
    },
    h('img', { src: zoom.src, alt: zoom.label || '结果大图', style: lightboxImage }),
    h('button', {
      type: 'button',
      style: lightboxClose,
      'aria-label': '关闭大图',
      onClick: () => setZoom(null),
    }, '关闭'))
    : null;

  return h(React.Fragment, {},
    h('section', {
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
        result ? h('div', { style: { marginTop: 8 } }, kpiBlock, barsBlock) : null),

      h('section', { style: box },
        h('h3', { style: { margin: '0 0 8px' } }, '图像画廊'),
        h('p', { className: 'bioeyes-muted', style: { margin: '0 0 8px' } },
          '汇总各来源结果中的图片，点击缩略图查看大图。'),
        galleryBlock),

      h('section', { style: box },
        h('h3', { style: { margin: '0 0 8px' } }, '结果条目'),
        mediaBlock))),
    lightbox);
}
