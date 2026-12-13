import React, { useEffect, useState } from 'react';
import { getJson, postJson, errText, text, useMountedRef } from './research-client.mjs';

const h = React.createElement;

const box = { border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, padding: 12, marginBottom: 12 };
const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' };
const btn = { padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit', cursor: 'pointer' };
const smallBtn = { ...btn, padding: '2px 8px', fontSize: 12 };
const input = { flex: 1, minWidth: 220, padding: '6px 8px', borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit' };
const mono = { width: '100%', minHeight: 40, padding: 6, borderRadius: 6, border: '1px solid rgba(127,127,127,.4)', background: 'transparent', color: 'inherit', fontFamily: 'monospace' };
const pre = { whiteSpace: 'pre-wrap', maxHeight: 220, overflow: 'auto', fontSize: 12, background: 'rgba(127,127,127,.08)', padding: 6, borderRadius: 6, marginTop: 4 };
const fieldRow = { display: 'flex', gap: 8, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' };
const fieldLabel = { minWidth: 120, fontSize: 13 };
const hint = { opacity: 0.7, fontSize: 12 };
const linkStyle = { color: '#3b82f6', textDecoration: 'underline', cursor: 'pointer' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 6 };
const thStyle = { textAlign: 'left', borderBottom: '1px solid rgba(127,127,127,.3)', padding: '4px 6px' };
const tdStyle = { borderBottom: '1px solid rgba(127,127,127,.15)', padding: '4px 6px', verticalAlign: 'top' };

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

// 原始服务条目（含 endpoints），用于按 id 查找端点列表
function serviceEntries(services) {
  const direct = Array.isArray(services?.services) ? services.services : [];
  if (direct.length > 0) return direct.filter(item => item && item.id);
  const groups = services && typeof services.categories === 'object' && services.categories
    ? Object.values(services.categories)
    : [];
  const out = [];
  for (const group of groups) {
    const entries = Array.isArray(group?.services) ? group.services : Array.isArray(group?.items) ? group.items : [];
    for (const item of entries) if (item?.id) out.push(item);
  }
  return out;
}

// 所选 service 的端点列表；缺失即返回空数组（退化为文本输入）
function serviceEndpoints(services, serviceId) {
  const id = String(serviceId || '').trim();
  if (!id) return [];
  const item = serviceEntries(services).find(entry => String(entry?.id || '') === id);
  const list = Array.isArray(item?.endpoints) ? item.endpoints : [];
  return list
    .map(ep => ({ id: String(ep?.id || ep?.name || ''), name: String(ep?.name || '') }))
    .filter(ep => ep.id);
}

// 读取工具的 inputSchema（兼容 input_schema）
function toolSchema(tool) {
  const schema = tool?.inputSchema || tool?.input_schema || null;
  return schema && typeof schema === 'object' ? schema : null;
}

function schemaProps(schema) {
  const props = schema && typeof schema.properties === 'object' && schema.properties ? schema.properties : {};
  return props;
}

function schemaRequired(schema) {
  return Array.isArray(schema?.required) ? schema.required.map(String) : [];
}

// 单属性类型（兼容 type 为联合数组）
function propType(prop) {
  if (Array.isArray(prop?.type)) return prop.type.find(item => item !== 'null') || prop.type[0] || 'string';
  return String(prop?.type || 'string');
}

// 按 schema 类型把表单值转为调用参数
function coerceFieldValue(prop, value) {
  const type = propType(prop);
  if (type === 'boolean') return value === true || value === 'true' || value === 'on';
  if (type === 'number' || type === 'integer') {
    if (value === undefined || value === null || value === '') return undefined;
    const num = Number(value);
    if (Number.isNaN(num)) return undefined;
    return type === 'integer' ? Math.trunc(num) : num;
  }
  if (type === 'array') {
    const parts = String(value ?? '').split(',').map(part => part.trim()).filter(Boolean);
    return parts.length > 0 ? parts : undefined;
  }
  if (value === undefined || value === null || value === '') return undefined;
  return String(value);
}

// 由表单字段值组装工具参数对象（boolean 始终带上，其余空值跳过）
function composeToolArgs(schema, values) {
  const props = schemaProps(schema);
  const out = {};
  for (const key of Object.keys(props)) {
    const prop = props[key] && typeof props[key] === 'object' ? props[key] : {};
    if (propType(prop) === 'boolean') {
      out[key] = coerceFieldValue(prop, values?.[key] === true);
      continue;
    }
    const value = coerceFieldValue(prop, values?.[key]);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

// 聚合结果：优先 items/results/hits 中第一个数组，缺失即空
function sourceItems(source) {
  for (const field of ['items', 'results', 'hits']) {
    if (Array.isArray(source?.[field])) return source[field];
  }
  return [];
}

function itemTitle(item, index) {
  const candidate = item?.title || item?.name || item?.label || item?.id;
  if (candidate === undefined || candidate === null || candidate === '') return '条目 ' + (index + 1);
  return typeof candidate === 'string' ? candidate : String(candidate);
}

function itemUrl(item) {
  const url = item?.url || item?.link || item?.href || item?.sourceUrl;
  return typeof url === 'string' && url ? url : '';
}

export function ApiPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [servers, setServers] = useState([]);
  const [services, setServices] = useState(null);
  const [tools, setTools] = useState({});
  const [toolArgs, setToolArgs] = useState({});
  const [toolRaw, setToolRaw] = useState({});
  const [toolRawOpen, setToolRawOpen] = useState({});
  const [toolResults, setToolResults] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [hiddenSources, setHiddenSources] = useState({});
  const [expandedSources, setExpandedSources] = useState({});
  const [resultView, setResultView] = useState('cards');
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

  const setToolField = (key, prop, value) =>
    setToolArgs(prev => ({ ...prev, [key]: { ...(prev[key] || {}), [prop]: value } }));

  const callTool = (id, t) => run('call:' + id + ':' + t.name, async () => {
    const key = id + '|' + t.name;
    const schema = toolSchema(t);
    const raw = (toolRaw[key] || '').trim();
    let args = {};
    if (toolRawOpen[key] && raw) {
      try { args = JSON.parse(raw); } catch { throw new Error('参数不是合法 JSON'); }
    } else if (schema) {
      args = composeToolArgs(schema, toolArgs[key]);
    }
    const r = await postJson('global/mcp', { action: 'call', serverId: id, tool: t.name, arguments: args });
    if (mounted.current) setToolResults(prev => ({ ...prev, [key]: r }));
  });

  const federated = () => {
    const q = query.trim();
    if (!q) { setError('请输入检索关键词或 ID'); return; }
    return run('federated', async () => {
      const r = await postJson('global/webapis', { action: 'federated', query: q, tool: 'all' });
      if (mounted.current) {
        setResults(r);
        setHiddenSources({});
        setExpandedSources({});
      }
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

  const renderField = (key, propName, prop, required) => {
    const p = prop && typeof prop === 'object' ? prop : {};
    const type = propType(p);
    const current = (toolArgs[key] || {})[propName];
    let control;
    if (type === 'boolean') {
      control = h('input', {
        type: 'checkbox',
        checked: current === true,
        onChange: e => setToolField(key, propName, e.target.checked),
      });
    } else if (Array.isArray(p.enum) && p.enum.length > 0) {
      control = h('select', {
        style: input,
        value: current === undefined || current === null ? '' : String(current),
        onChange: e => setToolField(key, propName, e.target.value),
      },
      h('option', { value: '' }, '（未选择）'),
      p.enum.map(en => h('option', { key: String(en), value: String(en) }, String(en))));
    } else if (type === 'number' || type === 'integer') {
      control = h('input', {
        style: input,
        type: 'number',
        step: type === 'integer' ? '1' : 'any',
        value: current === undefined || current === null ? '' : current,
        onChange: e => setToolField(key, propName, e.target.value),
      });
    } else if (type === 'array') {
      control = h('input', {
        style: input,
        placeholder: '逗号分隔，例如 a,b,c',
        value: current === undefined || current === null ? '' : current,
        onChange: e => setToolField(key, propName, e.target.value),
      });
    } else {
      control = h('input', {
        style: input,
        value: current === undefined || current === null ? '' : current,
        onChange: e => setToolField(key, propName, e.target.value),
      });
    }
    return h('div', { key: propName, style: fieldRow },
      h('label', { style: fieldLabel }, text(propName + (required ? ' *' : ''))),
      control,
      p.description ? h('span', { style: hint }, text(String(p.description)).slice(0, 160)) : null);
  };

  const renderToolItem = (id, t) => {
    const key = id + '|' + t.name;
    const schema = toolSchema(t);
    const props = schemaProps(schema);
    const required = schemaRequired(schema);
    const propNames = Object.keys(props);
    const rawOpen = Boolean(toolRawOpen[key]);
    return h('li', { key: t.name, style: { marginBottom: 12 } },
      h('strong', {}, text(t.name)),
      t.description ? h('span', { className: 'bioeyes-muted' }, ' — ' + text(t.description).slice(0, 120)) : null,
      propNames.length > 0
        ? h('div', { style: { marginTop: 6 } }, propNames.map(name => renderField(key, name, props[name], required.includes(name))))
        : h('p', { className: 'bioeyes-muted', style: { margin: '4px 0' } },
            schema ? '该工具无参数，可直接调用。' : '该工具未提供参数结构，可直接调用或在「原始 JSON」中填写。'),
      h('div', { style: { ...row, marginTop: 6 } },
        h('button', { type: 'button', style: btn, disabled: Boolean(busy), onClick: () => callTool(id, t) },
          busy === 'call:' + id + ':' + t.name ? '调用中…' : '调用工具'),
        h('button', {
          type: 'button',
          style: smallBtn,
          onClick: () => setToolRawOpen(prev => ({ ...prev, [key]: !prev[key] })),
        }, rawOpen ? '收起原始 JSON' : '原始 JSON')),
      rawOpen ? h('textarea', {
        style: { ...mono, marginTop: 6, minHeight: 64 },
        placeholder: '参数 JSON，例如 {"query":"BRCA1"}',
        value: toolRaw[key] || '',
        onChange: e => setToolRaw(prev => ({ ...prev, [key]: e.target.value })),
      }) : null,
      toolResults[key] ? h('pre', { style: pre }, JSON.stringify(toolResults[key], null, 2).slice(0, 4000)) : null);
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

  const renderSourceCheck = (source, index) => h('label', {
    key: 'check-' + (source.sourceId || index),
    style: { ...row, gap: 4, cursor: 'pointer' },
  },
  h('input', {
    type: 'checkbox',
    checked: !hiddenSources[source.sourceId],
    onChange: e => setHiddenSources(prev => ({ ...prev, [source.sourceId]: !e.target.checked })),
  }),
  h('span', {}, text(source.sourceName || source.sourceId)));

  const renderSourceTable = list => h('table', { style: tableStyle },
    h('thead', {}, h('tr', {},
      h('th', { style: thStyle }, '来源'),
      h('th', { style: thStyle }, '条数'),
      h('th', { style: thStyle }, '状态'))),
    h('tbody', {}, ...list.map((source, index) => h('tr', { key: 'row-' + (source.sourceId || index) },
      h('td', { style: tdStyle }, text(source.sourceName || source.sourceId)),
      h('td', { style: tdStyle }, source.ok ? String(source.hitCount ?? 0) : '—'),
      h('td', { style: tdStyle }, source.ok ? '正常' : '失败')))));

  const renderSourceCards = list => list.length === 0
    ? h('p', { className: 'bioeyes-muted', style: { marginTop: 6 } }, '没有勾选任何来源。')
    : h('ul', { style: { margin: '6px 0 0', paddingLeft: 18 } }, ...list.map((source, index) => {
      const items = sourceItems(source);
      const expanded = Boolean(expandedSources[source.sourceId]);
      return h('li', { key: 'src-' + (source.sourceId || index), style: { marginBottom: 6 } },
        h('div', { style: row },
          h('strong', {}, text(source.sourceName || source.sourceId)),
          h('span', { className: 'bioeyes-muted' }, ' — ' + (source.ok ? (source.hitCount ?? 0) + ' 条' : '失败')),
          source.ok && items.length > 0
            ? h('button', {
                type: 'button',
                style: smallBtn,
                onClick: () => setExpandedSources(prev => ({ ...prev, [source.sourceId]: !expanded })),
              }, expanded ? '收起' : '展开前 ' + Math.min(items.length, 10) + ' 条')
            : null),
        expanded ? h('ul', { style: { margin: '4px 0 0', paddingLeft: 16 } },
          ...items.slice(0, 10).map((item, itemIndex) => {
            const url = itemUrl(item);
            return h('li', { key: itemIndex, style: { marginBottom: 2 } },
              url
                ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', style: linkStyle }, itemTitle(item, itemIndex))
                : h('span', {}, itemTitle(item, itemIndex)));
          })) : null);
    }));

  const allSources = Array.isArray(results?.sources) ? results.sources : [];
  const visibleSources = allSources.filter(source => !hiddenSources[source.sourceId]);
  const currentEndpoints = serviceEndpoints(services, invokeService);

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
        h('div', { style: { ...row, justifyContent: 'space-between' } },
          h('p', { className: 'bioeyes-muted', style: { margin: 0 } },
            '命中 ' + (results.totalHits ?? 0) + ' 条，用时 ' + (results.durationMs ?? 0) + ' ms'),
          h('div', { style: row },
            h('button', { type: 'button', style: resultView === 'cards' ? { ...smallBtn, fontWeight: 'bold' } : smallBtn, onClick: () => setResultView('cards') }, '卡片'),
            h('button', { type: 'button', style: resultView === 'table' ? { ...smallBtn, fontWeight: 'bold' } : smallBtn, onClick: () => setResultView('table') }, '表格'))),
        allSources.length > 0
          ? h('div', { style: { ...row, marginTop: 6 } }, ...allSources.map(renderSourceCheck))
          : h('p', { className: 'bioeyes-muted' }, '本次检索没有来源。'),
        resultView === 'table' ? renderSourceTable(visibleSources) : renderSourceCards(visibleSources)) : null),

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
        currentEndpoints.length > 0
          ? h('select', {
              style: input,
              value: invokeEndpoint,
              onChange: e => setInvokeEndpoint(e.target.value),
            },
            h('option', { value: '' }, '（选择端点）'),
            currentEndpoints.map(ep => h('option', { key: ep.id, value: ep.id }, ep.name ? ep.id + ' — ' + ep.name : ep.id)))
          : h('input', {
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
