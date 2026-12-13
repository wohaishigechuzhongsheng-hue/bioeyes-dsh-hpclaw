import React, { useEffect, useState } from 'react';
import { getJson, postJson, errText, text, useMountedRef } from './research-client.mjs';

const h = React.createElement;

const box = { border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, padding: 12, marginBottom: 12 };
const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' };
const btn = { padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit', cursor: 'pointer' };
const input = { flex: 1, minWidth: 220, padding: '6px 8px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit' };
const mono = { width: '100%', minHeight: 40, padding: 6, borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit', fontFamily: 'monospace' };
const pre = { whiteSpace: 'pre-wrap', maxHeight: 220, overflow: 'auto', fontSize: 12, background: 'rgba(127,127,127,.08)', padding: 6, borderRadius: 6, marginTop: 4 };

// BioHub 服务下拉候选：优先 services[]，兼容 categories 分组返回
function serviceOptions(services) {
  const direct = Array.isArray(services?.services) ? services.services : [];
  if (direct.length > 0) {
    return direct.map(item => ({ id: String(item?.id || ''), name: String(item?.name || '') })).filter(item => item.id);
  }
  const groups = services && typeof services.categories === 'object' && services.categories
    ? Object.values(services.categories)
    : [];
  const out = [];
  for (const group of groups) {
    const entries = Array.isArray(group?.services) ? group.services : Array.isArray(group?.items) ? group.items : [];
    for (const item of entries) {
      if (item?.id) out.push({ id: String(item.id), name: String(item.name || '') });
    }
  }
  return out;
}

export function ApiPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [servers, setServers] = useState([]);
  const [services, setServices] = useState(null);
  const [tools, setTools] = useState({});
  const [toolArgs, setToolArgs] = useState({});
  const [toolResults, setToolResults] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [invokeService, setInvokeService] = useState('');
  const [invokeEndpoint, setInvokeEndpoint] = useState('');
  const [invokeParams, setInvokeParams] = useState('');
  const [invokeResult, setInvokeResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [m, w] = await Promise.all([getJson('global/mcp'), getJson('global/webapis')]);
        if (cancelled || !mounted.current) return;
        setServers(Array.isArray(m?.servers) ? m.servers : []);
        setServices(w || null);
      } catch (e) {
        if (!cancelled && mounted.current) setError(errText(e));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const run = async (label, fn) => {
    setBusy(label); setError('');
    try { await fn(); } catch (e) { if (mounted.current) setError(errText(e)); }
    finally { if (mounted.current) setBusy(''); }
  };

  const connect = id => run('connect:' + id, async () => {
    await postJson('global/mcp', { action: 'connect', serverId: id });
    const t = await getJson('global/mcp', { id, tools: 1 });
    if (mounted.current) setTools(prev => ({ ...prev, [id]: Array.isArray(t?.tools) ? t.tools : [] }));
    if (onShowToast) onShowToast('ok', '已连接 MCP：' + id);
  });

  const callTool = (id, name) => run('call:' + id + ':' + name, async () => {
    const key = id + '|' + name;
    const raw = (toolArgs[key] || '').trim();
    let args = {};
    if (raw) { try { args = JSON.parse(raw); } catch { throw new Error('参数不是合法 JSON'); } }
    const r = await postJson('global/mcp', { action: 'call', serverId: id, tool: name, arguments: args });
    if (mounted.current) setToolResults(prev => ({ ...prev, [key]: r }));
  });

  const federated = () => {
    const q = query.trim();
    if (!q) { setError('请输入检索关键词或 ID'); return; }
    return run('federated', async () => {
      const r = await postJson('global/webapis', { action: 'federated', query: q, tool: 'all' });
      if (mounted.current) setResults(r);
    });
  };

  const invoke = () => {
    const service = invokeService.trim();
    const endpoint = invokeEndpoint.trim();
    if (!service) { setError('请选择或填写 BioHub 服务 ID'); return; }
    if (!endpoint) { setError('请填写接口端点，例如 esearch'); return; }
    const raw = invokeParams.trim();
    let params = {};
    if (raw) { try { params = JSON.parse(raw); } catch { setError('参数不是合法 JSON'); return; } }
    return run('invoke', async () => {
      const r = await postJson('global/webapis', { action: 'invoke', service, endpoint, params });
      if (mounted.current) setInvokeResult(r);
    });
  };

  const renderToolItem = (id, t) => {
    const key = id + '|' + t.name;
    return h('li', { key: t.name, style: { marginBottom: 8 } },
      h('strong', {}, text(t.name)),
      t.description ? h('span', { className: 'bioeyes-muted' }, ' — ' + text(t.description).slice(0, 120)) : null,
      h('div', { style: { marginTop: 4 } },
        h('textarea', {
          style: mono,
          placeholder: '参数 JSON，例如 {"query":"BRCA1"}',
          value: toolArgs[key] || '',
          onChange: e => setToolArgs(prev => ({ ...prev, [key]: e.target.value })),
        }),
        h('button', { type: 'button', style: btn, disabled: Boolean(busy), onClick: () => callTool(id, t.name) },
          busy === 'call:' + id + ':' + t.name ? '调用中…' : '调用工具'),
        toolResults[key] ? h('pre', { style: pre }, JSON.stringify(toolResults[key], null, 2).slice(0, 4000)) : null));
  };

  const renderServer = s => h('div', { key: s.id, style: { ...box, marginBottom: 6 } },
    h('div', { style: row },
      h('strong', {}, text(s.name || s.id)),
      h('span', { className: 'bioeyes-muted' }, ' ' + s.id),
      h('span', { style: { flex: 1 } }),
      h('button', { type: 'button', style: btn, disabled: Boolean(busy), onClick: () => connect(s.id) },
        busy === 'connect:' + s.id ? '连接中…' : '连接并列出工具')),
    s.description ? h('p', { className: 'bioeyes-muted', style: { margin: '6px 0 0' } }, text(s.description)) : null,
    Array.isArray(tools[s.id])
      ? h('ul', { style: { margin: '8px 0 0', paddingLeft: 18 } }, tools[s.id].slice(0, 50).map(t => renderToolItem(s.id, t)))
      : null);

  return h('div', { className: 'bioeyes-workbench-page api', style: { padding: '4px 2px', overflow: 'auto' } },
    error ? h('p', { role: 'alert', className: 'bioeyes-notice' }, error) : null,

    h('section', { style: box },
      h('h3', { style: { margin: '0 0 8px' } }, 'MCP 服务器'),
      h('p', { className: 'bioeyes-muted', style: { margin: '0 0 8px' } }, '连接 MCP 服务器并浏览、调用工具（askWheat 为内置示例）。'),
      servers.length === 0
        ? h('p', { className: 'bioeyes-muted' }, '加载中…')
        : h('div', { className: 'bioeyes-stack', style: { gap: 8 } }, servers.map(renderServer))),

    h('section', { style: box },
      h('h3', { style: { margin: '0 0 8px' } }, 'BioHub 公共生信接口'),
      h('p', { className: 'bioeyes-muted', style: { margin: '0 0 8px' } },
        services ? '已注册 ' + (services.total || (services.categories ? Object.keys(services.categories).length : '')) + ' 项公共接口，按关键词聚合检索（MyGene、UniProt、Ensembl 等）。' : '加载中…'),
      h('div', { style: row },
        h('input', { style: input, placeholder: '例如 BRCA1 / TP53 / 基因ID', value: query, onChange: e => setQuery(e.target.value), onKeyDown: e => { if (e.key === 'Enter') federated(); } }),
        h('button', { type: 'button', style: btn, disabled: Boolean(busy), onClick: federated }, busy === 'federated' ? '检索中…' : '聚合检索')),
      results ? h('div', { style: { marginTop: 8 } },
        h('p', { className: 'bioeyes-muted' }, '命中 ' + (results.totalHits ?? 0) + ' 条，用时 ' + (results.durationMs ?? 0) + ' ms'),
        Array.isArray(results.sources) ? h('ul', { style: { margin: '6px 0 0', paddingLeft: 18 } }, results.sources.map(s => h('li', { key: s.sourceId },
          h('strong', {}, text(s.sourceName || s.sourceId)),
          h('span', { className: 'bioeyes-muted' }, ' — ' + (s.ok ? (s.hitCount ?? 0) + ' 条' : '失败'))))) : null) : null),

    h('section', { style: box },
      h('h3', { style: { margin: '0 0 8px' } }, 'BioHub 单接口调用'),
      h('p', { className: 'bioeyes-muted', style: { margin: '0 0 8px' } },
        '选择公共接口服务与端点，按 JSON 传入参数直接调用（例如 ncbi-eutils / esearch）。'),
      h('div', { style: row },
        h('input', {
          style: input,
          list: 'bioeyes-webapis-services',
          placeholder: '服务 ID，例如 ncbi-eutils',
          value: invokeService,
          onChange: e => setInvokeService(e.target.value),
        }),
        h('datalist', { id: 'bioeyes-webapis-services' },
          serviceOptions(services).map(item => h('option', { key: item.id, value: item.id }, item.name || item.id))),
        h('input', {
          style: input,
          placeholder: '端点，例如 esearch',
          value: invokeEndpoint,
          onChange: e => setInvokeEndpoint(e.target.value),
        })),
      h('textarea', {
        style: { ...mono, marginTop: 8, minHeight: 64 },
        placeholder: '参数 JSON，例如 {"db":"gene","term":"BRCA1","retmode":"json"}',
        value: invokeParams,
        onChange: e => setInvokeParams(e.target.value),
      }),
      h('div', { style: { ...row, marginTop: 8 } },
        h('button', { type: 'button', style: btn, disabled: Boolean(busy), onClick: invoke },
          busy === 'invoke' ? '调用中…' : '调用接口')),
      invokeResult ? h('pre', { style: pre }, JSON.stringify(invokeResult, null, 2).slice(0, 4000)) : null));
}
