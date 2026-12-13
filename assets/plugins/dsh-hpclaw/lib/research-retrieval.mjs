import fs, { createReadStream } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assertNoResearchReparse, assertResearchDirectory, isWithinResearchRoot, resolveResearchFile, researchRelativeParts } from './research-paths.mjs';
import { redactResearchText } from './research-redaction.mjs';
import { readBoundedResponseJson } from './research-http.mjs';

const DEFAULT_MAX_TEXT_FILE_BYTES = 2 * 1024 * 1024;
const DEFAULT_MAX_PDF_FILE_BYTES = 20 * 1024 * 1024;
const DEFAULT_MAX_PDF_PAGES = 500;
const DEFAULT_MAX_PDF_CHARS = 1_500_000;
const DEFAULT_PDF_TIMEOUT_MS = 30_000;
const PDF_PROBE_TIMEOUT_MS = 4_000;
const PDF_PROBE_RETRY_MS = 30_000;
const PDF_PROBE_REFRESH_MS = 300_000;
const DEFAULT_STAT_RACY_WINDOW_MS = 2000;
const CHUNK_LINES = 80;
const CHUNK_OVERLAP = 10;
const MAX_CHUNK_CHARS = 4096;
const CHAR_OVERLAP = 128;
const SNIPPET_MAX_CHARS = 320;
const PDF_EXTRACTOR_SCRIPT = fileURLToPath(new URL('./research-pdf-extract.py', import.meta.url));

const OVERSIZED_REASON = '文件超过大小上限，已跳过';
const PDF_OVERSIZED_REASON = 'PDF 文件超过大小或页数上限，已跳过';
const PDF_UNAVAILABLE_REASON = 'PyMuPDF 尚未就绪，PDF 文件暂未解析';
const PDF_CAPABILITY_MESSAGES = {
  ready: 'PyMuPDF 就绪，可提取 PDF 文字层。',
  checking: '正在检查 Python 能否加载 PyMuPDF。',
  unconfigured: 'PDF 未配置。将 BIOEYES_PDF_PYTHON 指向含 PyMuPDF 的独立 Python 环境并重启 DSH。',
  'python-missing': '找不到 BIOEYES_PDF_PYTHON 指定的解释器。请核对 python.exe 的绝对路径并重启 DSH。',
  'pymupdf-missing': 'Python 已找到，PyMuPDF 无法导入。请检查该环境中的 PyMuPDF，再重试索引。',
  'check-failed': 'PDF 环境检查失败。请核对 Python 能否运行，并用 python -I -c "import pymupdf" 验证。',
};
const PDF_ENCRYPTED_REASON = 'PDF 文件已加密受保护，暂未解析';
const PDF_CORRUPTED_REASON = 'PDF 文件损坏或格式无效，暂未解析';
const PDF_EMPTY_REASON = 'PDF 文件未提取到可用文本（可能为纯扫描件）';
const REPARSE_SKIP_REASON = '符号链接或重解析点，已跳过';
const PROTECTED_SKIP_REASON = '受保护路径，已跳过';
const GENERATED_DIR_SKIP_REASON = '依赖或缓存生成目录，已跳过';

const DEGRADED_VECTOR_UNAVAILABLE = '本地向量检索暂未启用（当前使用词法检索与公开数据库通道）';
const DEGRADED_VECTOR_ERROR = '本地向量检索本次查询异常，已降级为词法检索';
const DEGRADED_REFRESH_FAILED = '部分语料源增量刷新失败，已省略可能过期来源的命中结果';
const DEGRADED_PDF_UNAVAILABLE = PDF_UNAVAILABLE_REASON;
const DEGRADED_PDF_SKIPPED = '部分 PDF 文件加密、损坏或无可用文本，已跳过解析';
const DEGRADED_OVERSIZED = '已跳过超过大小上限的文本、代码或 PDF 文件';
const DEGRADED_PROTECTED = '已跳过受保护、符号链接或生成缓存目录，其余语料已正常索引';
const DEGRADED_API_NOT_REQUESTED = '未启用公开数据库检索通道';
const DEGRADED_API_PARTIAL = '部分公开数据库通道请求失败';

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const AUDIO_EXTS = new Set(['.wav', '.mp3', '.flac', '.m4a']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.mkv', '.webm']);
const CODE_EXTS = new Set([
  '.py', '.js', '.mjs', '.ts', '.tsx', '.sh', '.ps1', '.c', '.cpp', '.h', '.rs', '.go', '.java', '.sql',
  '.r', '.rmd', '.smk', '.nf', '.wdl', '.lsf', '.slurm', '.pbs', '.ipynb',
]);
const TEXT_EXTS = new Set([
  '.md', '.txt', '.csv', '.tsv', '.json', '.yaml', '.yml', '.xml', '.html', '.htm', '.rst', '.log',
  '.toml', '.tex', '.bib', '.pdf',
]);
const MARKDOWN_EXTS = new Set(['.md', '.markdown', '.rmd']);

const SKIPPED_DIRS = new Set([
  '.git',
  'node_modules',
  '.venv',
  'venv',
  '__pycache__',
  '.pytest_cache',
  '.mypy_cache',
  'dist',
  'build',
  'wandb',
  'mlruns',
  '.ipynb_checkpoints',
  'checkpoints',
]);

const hash = value => crypto.createHash('sha256').update(value).digest('hex');

const cosine = (a, b) => {
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < 768; i++) {
    dot += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
};

const encodeVector = vector => {
  if (!vector) return null;
  const f32 = Float32Array.from(vector);
  return new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength);
};

const decodeVector = raw => {
  if (raw == null) return null;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length === 768 ? parsed : null;
    } catch { return null; }
  }
  if (ArrayBuffer.isView(raw)) {
    if (raw.byteLength !== 768 * 4) return null;
    if (raw.byteOffset % 4 === 0) return new Float32Array(raw.buffer, raw.byteOffset, 768);
    const copy = new Uint8Array(raw.byteLength);
    copy.set(new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength));
    return new Float32Array(copy.buffer);
  }
  return null;
};

const clampSurrogateEnd = (str, idx) => {
  if (idx > 0 && idx < str.length) {
    const code = str.charCodeAt(idx - 1);
    if (code >= 0xd800 && code <= 0xdbff) return idx - 1;
  }
  return idx;
};

const clampSurrogateStart = (str, idx) => {
  if (idx > 0 && idx < str.length) {
    const code = str.charCodeAt(idx);
    if (code >= 0xdc00 && code <= 0xdfff) return idx + 1;
  }
  return idx;
};

function splitTextHard(text, locator, maxChars = MAX_CHUNK_CHARS, prefix = '') {
  const effectiveMax = Math.max(128, maxChars - prefix.length);
  if (text.length <= effectiveMax) {
    return [{ text: prefix + text, locator }];
  }
  const out = [];
  let offset = 0;
  while (offset < text.length) {
    let end = Math.min(text.length, offset + effectiveMax);
    if (end < text.length) {
      const minBreak = Math.max(offset + Math.floor(effectiveMax * 0.6), end - 256);
      let chosen = -1;
      for (let idx = end; idx > minBreak; idx--) {
        const ch = text[idx - 1];
        if (ch === '\n' || ch === ' ' || ch === '\t' || ch === ',' || ch === ';' || ch === '。' || ch === '；' || ch === '，') {
          chosen = idx;
          break;
        }
      }
      if (chosen > offset) end = chosen;
      end = clampSurrogateEnd(text, end);
      if (end <= offset) end = Math.min(text.length, offset + effectiveMax);
    }
    const piece = text.slice(offset, end);
    out.push({
      text: prefix + piece,
      locator: { ...locator, charStart: offset, charEnd: end },
    });
    if (end >= text.length) break;
    const overlap = Math.min(CHAR_OVERLAP, Math.floor(effectiveMax / 4));
    const nextOffset = Math.max(offset + 1, end - overlap);
    offset = clampSurrogateStart(text, nextOffset);
  }
  return out;
}

function chunkLinesBounded(lines, lineOffset = 0, baseLocator = {}, prefix = '', contPrefix = prefix) {
  const out = [];
  if (!lines.length) return out;
  let i = 0;
  while (i < lines.length) {
    const activePrefix = out.length === 0 ? prefix : contPrefix;
    const budget = Math.max(256, MAX_CHUNK_CHARS - activePrefix.length);
    if (lines[i].length > budget) {
      out.push(...splitTextHard(lines[i], { ...baseLocator, lineStart: lineOffset + i + 1, lineEnd: lineOffset + i + 1 }, MAX_CHUNK_CHARS, activePrefix));
      i += 1;
      continue;
    }
    let end = i;
    let charLen = 0;
    let hitLineCap = false;
    while (end < lines.length && (end - i) < CHUNK_LINES) {
      const addLen = lines[end].length + (end > i ? 1 : 0);
      if (end > i && charLen + addLen > budget) break;
      charLen += addLen;
      end += 1;
      if (end - i === CHUNK_LINES) hitLineCap = true;
    }
    const chunkText = activePrefix + lines.slice(i, end).join('\n');
    out.push({
      text: chunkText,
      locator: { ...baseLocator, lineStart: lineOffset + i + 1, lineEnd: lineOffset + end },
    });
    if (end >= lines.length) break;
    const span = end - i;
    const overlap = hitLineCap
      ? Math.min(CHUNK_OVERLAP, Math.max(0, span - 1))
      : (span > 2 ? Math.min(CHUNK_OVERLAP, Math.max(1, Math.floor(span / 4))) : 0);
    i = Math.max(i + 1, end - overlap);
  }
  return out;
}

function parseFenceOpen(line) {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);
  return match ? { char: match[1][0], len: match[1].length } : null;
}

function isFenceClose(line, fence) {
  if (!fence) return false;
  const trimmed = line.trim();
  if (trimmed.length < fence.len) return false;
  for (let idx = 0; idx < trimmed.length; idx++) {
    if (trimmed[idx] !== fence.char) return false;
  }
  return true;
}

function formatBreadcrumb(parts) {
  if (!parts.length) return '';
  const joined = parts.join(' > ');
  return joined.length <= 160 ? joined : '…' + joined.slice(-(159));
}

function chunkMarkdown(text, baseLocator = {}) {
  const lines = text.split(/\r?\n/);
  const headingPositions = [];
  let activeFence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (activeFence) {
      if (isFenceClose(line, activeFence)) activeFence = null;
      continue;
    }
    const opened = parseFenceOpen(line);
    if (opened) {
      activeFence = opened;
      continue;
    }
    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      headingPositions.push({ line: i, level: headingMatch[1].length, title: headingMatch[2].trim() });
    }
  }
  if (!headingPositions.length) {
    return chunkLinesBounded(lines, 0, baseLocator);
  }

  const sections = [];
  if (headingPositions[0].line > 0) {
    const preLines = lines.slice(0, headingPositions[0].line);
    if (preLines.some(l => l.trim())) {
      sections.push({ start: 0, lines: preLines, heading: '', parentPath: '' });
    }
  }
  const stack = [];
  for (let idx = 0; idx < headingPositions.length; idx++) {
    const current = headingPositions[idx];
    const nextStart = idx + 1 < headingPositions.length ? headingPositions[idx + 1].line : lines.length;
    while (stack.length && stack[stack.length - 1].level >= current.level) stack.pop();
    const parentPath = formatBreadcrumb(stack.map(h => h.title));
    stack.push({ level: current.level, title: current.title });
    const heading = formatBreadcrumb(stack.map(h => h.title));
    sections.push({
      start: current.line,
      lines: lines.slice(current.line, nextStart),
      heading,
      parentPath,
    });
  }

  const out = [];
  for (const section of sections) {
    const loc = { ...baseLocator, ...(section.heading ? { heading: section.heading } : {}) };
    const firstPrefix = section.parentPath ? `[${section.parentPath}]\n` : '';
    const contPrefix = section.heading ? `[${section.heading}]\n` : firstPrefix;
    const fullText = section.lines.join('\n');
    if (section.lines.length <= CHUNK_LINES && (firstPrefix.length + fullText.length) <= MAX_CHUNK_CHARS) {
      out.push({
        text: firstPrefix + fullText,
        locator: { ...loc, lineStart: section.start + 1, lineEnd: section.start + section.lines.length },
      });
      continue;
    }
    // Split long section into fence-preserving atomic units first.
    const units = [];
    let fence = null;
    let unitStart = 0;
    for (let i = 0; i < section.lines.length; i++) {
      const line = section.lines[i];
      if (!fence) {
        const opened = parseFenceOpen(line);
        if (opened) {
          if (i > unitStart) units.push({ start: unitStart, lines: section.lines.slice(unitStart, i), isFence: false });
          fence = opened;
          unitStart = i;
        }
      } else if (isFenceClose(line, fence)) {
        units.push({ start: unitStart, lines: section.lines.slice(unitStart, i + 1), isFence: true });
        fence = null;
        unitStart = i + 1;
      }
    }
    if (unitStart < section.lines.length) {
      units.push({ start: unitStart, lines: section.lines.slice(unitStart), isFence: !!fence });
    }

    let bufLines = [];
    let bufStart = 0;
    let emittedInSection = 0;
    const flushBuffer = () => {
      if (!bufLines.length) return;
      const prefix = emittedInSection === 0 ? firstPrefix : contPrefix;
      out.push(...chunkLinesBounded(bufLines, section.start + bufStart, loc, prefix, contPrefix));
      emittedInSection += 1;
      bufLines = [];
    };

    for (const unit of units) {
      const unitTextLen = unit.lines.reduce((acc, l) => acc + l.length + 1, 0);
      const prefix = emittedInSection === 0 ? firstPrefix : contPrefix;
      const budget = Math.max(256, MAX_CHUNK_CHARS - prefix.length);
      if (unit.isFence && unit.lines.length <= CHUNK_LINES && unitTextLen <= budget) {
        const currentLen = bufLines.reduce((acc, l) => acc + l.length + 1, 0);
        if (bufLines.length && (bufLines.length + unit.lines.length > CHUNK_LINES || currentLen + unitTextLen > budget)) {
          flushBuffer();
        }
        if (!bufLines.length) bufStart = unit.start;
        bufLines.push(...unit.lines);
      } else if (unit.lines.length > CHUNK_LINES || unitTextLen > budget) {
        flushBuffer();
        const subPrefix = emittedInSection === 0 ? firstPrefix : contPrefix;
        out.push(...chunkLinesBounded(unit.lines, section.start + unit.start, loc, subPrefix, contPrefix));
        emittedInSection += 1;
      } else {
        const currentLen = bufLines.reduce((acc, l) => acc + l.length + 1, 0);
        if (bufLines.length && (bufLines.length + unit.lines.length > CHUNK_LINES || currentLen + unitTextLen > budget)) {
          flushBuffer();
        }
        if (!bufLines.length) bufStart = unit.start;
        bufLines.push(...unit.lines);
      }
    }
    flushBuffer();
  }
  return out;
}

function matchCodeSymbol(line) {
  const std = line.match(/^\s{0,4}(?:export\s+)?(?:default\s+)?(?:async\s+)?(def|class|function|fn|func|struct|enum|trait|impl|interface|rule|checkpoint|process|workflow|task)\s+["']?([A-Za-z_][A-Za-z0-9_.-]*)["']?/);
  if (std) return `${std[1]} ${std[2]}`;
  const rFn = line.match(/^([A-Za-z_.][A-Za-z0-9_.]*)\s*(?:<-|=)\s*function\s*\(/);
  if (rFn) return `function ${rFn[1]}`;
  const shFn = line.match(/^([A-Za-z_][A-Za-z0-9_-]*)\s*\(\)\s*\{/);
  if (shFn) return `function ${shFn[1]}`;
  const sqlDdl = line.match(/^CREATE\s+(?:OR\s+REPLACE\s+)?(TABLE|VIEW|FUNCTION|PROCEDURE)\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_][A-Za-z0-9_.]*)/i);
  if (sqlDdl) return `${sqlDdl[1].toLowerCase()} ${sqlDdl[2]}`;
  return null;
}

function chunkCode(text, baseLocator = {}) {
  const lines = text.split(/\r?\n/);
  const boundaries = [];
  for (let i = 0; i < lines.length; i++) {
    const symbol = matchCodeSymbol(lines[i]);
    if (!symbol) continue;
    let start = i;
    while (start > 0 && /^\s*@/.test(lines[start - 1])) start -= 1;
    if (boundaries.length && start <= boundaries[boundaries.length - 1].start) continue;
    boundaries.push({ start, symbol });
  }
  if (!boundaries.length) {
    return chunkLinesBounded(lines, 0, baseLocator);
  }

  const blocks = [];
  if (boundaries[0].start > 0) {
    blocks.push({ start: 0, lines: lines.slice(0, boundaries[0].start), symbol: null });
  }
  for (let idx = 0; idx < boundaries.length; idx++) {
    const start = boundaries[idx].start;
    const end = idx + 1 < boundaries.length ? boundaries[idx + 1].start : lines.length;
    blocks.push({ start, lines: lines.slice(start, end), symbol: boundaries[idx].symbol });
  }

  const out = [];
  let bufLines = [];
  let bufStart = 0;
  let bufChars = 0;
  let bufSymbol = null;

  const flush = () => {
    if (!bufLines.length) return;
    const loc = { ...baseLocator, ...(bufSymbol ? { symbol: bufSymbol } : {}) };
    out.push({
      text: bufLines.join('\n'),
      locator: { ...loc, lineStart: bufStart + 1, lineEnd: bufStart + bufLines.length },
    });
    bufLines = [];
    bufChars = 0;
    bufSymbol = null;
  };

  for (const block of blocks) {
    const blockText = block.lines.join('\n');
    const blockChars = blockText.length;
    if (block.lines.length > CHUNK_LINES || blockChars > MAX_CHUNK_CHARS) {
      flush();
      const loc = { ...baseLocator, ...(block.symbol ? { symbol: block.symbol } : {}) };
      out.push(...chunkLinesBounded(block.lines, block.start, loc));
      continue;
    }
    const separator = bufLines.length ? 1 : 0;
    if (bufLines.length && (bufLines.length + block.lines.length > CHUNK_LINES || bufChars + separator + blockChars > MAX_CHUNK_CHARS)) {
      flush();
    }
    if (!bufLines.length) {
      bufStart = block.start;
      bufSymbol = block.symbol;
      bufChars = blockChars;
    } else {
      if (!bufSymbol && block.symbol) bufSymbol = block.symbol;
      bufChars += 1 + blockChars;
    }
    bufLines.push(...block.lines);
  }
  flush();
  return out;
}

function stripInlineBase64(text) {
  return text.replace(/data:[a-zA-Z0-9.+_-]+\/[a-zA-Z0-9.+_-]+;base64,[A-Za-z0-9+/=\s]{64,}/g, '[base64 data omitted]');
}

function chunkNotebook(rawText, sanitize) {
  let nb = null;
  try { nb = JSON.parse(rawText); } catch { nb = null; }
  if (!nb || !Array.isArray(nb.cells)) {
    return chunkLinesBounded(sanitize(stripInlineBase64(rawText)).split(/\r?\n/));
  }
  const out = [];
  for (let idx = 0; idx < nb.cells.length; idx++) {
    const cell = nb.cells[idx];
    if (!cell || typeof cell !== 'object') continue;
    const cellType = cell.cell_type;
    if (!['markdown', 'code', 'raw'].includes(cellType)) continue;
    const rawSource = Array.isArray(cell.source)
      ? cell.source.join('')
      : typeof cell.source === 'string'
        ? cell.source
        : '';
    const cleaned = sanitize(stripInlineBase64(rawSource)).trim();
    if (!cleaned) continue;
    const baseLocator = { cell: idx + 1, cellType };
    if (cellType === 'markdown') {
      out.push(...chunkMarkdown(cleaned, baseLocator));
    } else if (cellType === 'code') {
      out.push(...chunkCode(cleaned, baseLocator));
    } else {
      out.push(...chunkLinesBounded(cleaned.split(/\r?\n/), 0, baseLocator));
    }
  }
  return out;
}

function chunkContent(text, ext, modality) {
  if (MARKDOWN_EXTS.has(ext)) return chunkMarkdown(text);
  if (modality === 'code') return chunkCode(text);
  return chunkLinesBounded(text.split(/\r?\n/));
}

function chunkPdfPages(pages, sanitize) {
  const out = [];
  for (const item of pages) {
    const pageNum = Number(item?.page);
    if (!Number.isInteger(pageNum) || pageNum < 1) continue;
    const safeText = sanitize(String(item?.text || '')).trim();
    if (!safeText) continue;
    out.push(...chunkLinesBounded(safeText.split(/\r?\n/), 0, { page: pageNum }));
  }
  return out;
}

function classifyModality(ext) {
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (AUDIO_EXTS.has(ext)) return 'audio';
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (CODE_EXTS.has(ext)) return 'code';
  if (TEXT_EXTS.has(ext)) return 'text';
  return 'unsupported';
}

function isAutoIndexableExt(ext) {
  return CODE_EXTS.has(ext) || TEXT_EXTS.has(ext);
}

const canonical = value => Array.isArray(value)
  ? `[${value.map(canonical).join(',')}]`
  : value && typeof value === 'object'
    ? `{${Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',')}}`
    : JSON.stringify(value);

const skippedDirectory = relative => {
  let parts;
  try {
    parts = researchRelativeParts(relative.replaceAll('\\', '/'));
  } catch {
    return PROTECTED_SKIP_REASON;
  }
  return parts.some(part => SKIPPED_DIRS.has(part.toLowerCase())) ? GENERATED_DIR_SKIP_REASON : null;
};

const isStatUnchanged = (prior, stat, nowMs, racyWindowMs) => {
  if (!prior || prior.byte_size == null || !prior.mtime_ns) return false;
  if (BigInt(prior.byte_size) !== stat.size) return false;
  if (prior.mtime_ns !== stat.mtimeNs.toString()) return false;
  const mtimeMs = Number(stat.mtimeNs / 1000000n);
  return nowMs - mtimeMs > racyWindowMs;
};

const mediaPath = relative => {
  const ext = path.extname(relative).toLowerCase();
  return IMAGE_EXTS.has(ext) || AUDIO_EXTS.has(ext) || VIDEO_EXTS.has(ext);
};

const validateMediaSegments = (segments, files, enabled) => {
  if (segments === undefined) return {};
  if (!segments || typeof segments !== 'object' || Array.isArray(segments) || Object.getPrototypeOf(segments) !== Object.prototype) {
    throw new Error('Media segments must be a plain per-file object');
  }
  const entries = Object.entries(segments);
  if (entries.length && !enabled) throw new Error('Media segment import requires explicit media approval');
  for (const [relative, ranges] of entries) {
    if (typeof relative !== 'string' || !files.includes(relative) || !mediaPath(relative)) {
      throw new Error('Media segments must refer to selected registered media files');
    }
    if (!Array.isArray(ranges) || ranges.length === 0 || ranges.length > 200) {
      throw new Error('Each media file must have 1 to 200 explicit segments');
    }
    for (const range of ranges) {
      if (!range || typeof range !== 'object' || Array.isArray(range)
        || Object.keys(range).sort().join(',') !== 'end,start'
        || typeof range.start !== 'number' || typeof range.end !== 'number'
        || !Number.isFinite(range.start) || !Number.isFinite(range.end)
        || range.start < 0 || range.end <= range.start) {
        throw new Error('Media segments require finite start/end values with end greater than start');
      }
    }
  }
  return segments;
};

const modelDescriptor = result => {
  const model = result?.model;
  if (!model || typeof model.id !== 'string' || typeof model.revision !== 'string' || model.dimensions !== 768 || typeof model.precision !== 'string' || model.preprocessing === undefined) {
    throw new Error('Embedder must return a complete pinned model manifest');
  }
  return model;
};

const canonicalUrl = value => {
  try {
    const url = new URL(String(value));
    url.hash = '';
    url.search = '';
    if (['doi.org', 'dx.doi.org'].includes(url.hostname.toLowerCase())) {
      return `doi:${decodeURIComponent(url.pathname.replace(/^\//, '')).toLowerCase()}`;
    }
    return url.toString().replace(/\/$/, '').toLowerCase();
  } catch {
    return null;
  }
};

function buildFtsQuery(safeQuery) {
  const rawTokens = safeQuery
    .replace(/["*\u0000^(){}[\]]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const terms = [];
  const seen = new Set();
  for (const raw of rawTokens) {
    const cleaned = raw.replace(/^[^\p{L}\p{N}_]+|[^\p{L}\p{N}_]+$/gu, '');
    if (!cleaned || !/[\p{L}\p{N}]/u.test(cleaned)) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push(cleaned);
    if (terms.length >= 32) break;
  }
  if (!terms.length) return null;
  return terms.map(t => `"${t.replaceAll('"', '')}"`).join(' OR ');
}

function extractCjkRuns(safeQuery) {
  const unique = [...new Set([...safeQuery.matchAll(/[\u3400-\u9fff\uf900-\ufaff]+/g)].map(match => match[0]))];
  const longRuns = [];
  const shortRuns = [];
  for (const run of unique) {
    const charCount = [...run].length;
    if (charCount >= 3) {
      if (longRuns.length < 16) longRuns.push(run);
    } else if (charCount >= 1) {
      if (shortRuns.length < 16) shortRuns.push(run);
    }
  }
  return { longRuns, shortRuns };
}

function extractSnippetTerms(query) {
  const terms = [];
  const seen = new Set();
  const add = value => {
    const key = value.toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    terms.push(value);
  };
  for (const match of query.matchAll(/[\u3400-\u9fff\uf900-\ufaff]+/g)) add(match[0]);
  for (const match of query.matchAll(/[A-Za-z0-9_]+(?:[-./][A-Za-z0-9_]+)*/g)) add(match[0]);
  return terms.sort((a, b) => b.length - a.length).slice(0, 12);
}

function buildFocusedSnippet(text, query, maxChars = SNIPPET_MAX_CHARS) {
  const str = String(text || '');
  if (str.length <= maxChars) return str;
  const terms = extractSnippetTerms(query || '');
  const lower = str.toLowerCase();
  const matches = [];
  for (const term of terms) {
    const idx = lower.indexOf(term.toLowerCase());
    if (idx >= 0) matches.push({ idx, len: term.length });
  }

  let anchor = -1;
  if (matches.length) {
    let bestScore = -1;
    let bestLen = -1;
    let bestIdx = Infinity;
    for (const candidate of matches) {
      const winStart = Math.max(0, candidate.idx - Math.floor(maxChars * 0.3));
      const winEnd = winStart + maxChars;
      let covered = 0;
      for (const other of matches) {
        if (other.idx >= winStart && other.idx < winEnd) covered += 1;
      }
      if (covered > bestScore
        || (covered === bestScore && candidate.len > bestLen)
        || (covered === bestScore && candidate.len === bestLen && candidate.idx < bestIdx)) {
        bestScore = covered;
        bestLen = candidate.len;
        bestIdx = candidate.idx;
        anchor = candidate.idx;
      }
    }
  }

  const lead = anchor >= 0 ? Math.floor(maxChars * 0.3) : 0;
  let start = anchor >= 0 ? Math.max(0, anchor - lead) : 0;
  const hasLead = start > 0;
  let budget = maxChars - (hasLead ? 1 : 0);
  let end = Math.min(str.length, start + budget);
  const hasTrail = end < str.length;
  if (hasTrail) {
    budget -= 1;
    end = Math.min(str.length, start + budget);
  }
  if (end === str.length && str.length > budget) {
    start = Math.max(0, str.length - budget);
  }

  if (start > 0) {
    const snapLimit = anchor >= 0 ? Math.min(anchor, start + 20) : Math.min(end, start + 20);
    for (let idx = start; idx < snapLimit; idx++) {
      if (/\s/.test(str[idx])) {
        start = idx + 1;
        break;
      }
    }
    start = clampSurrogateStart(str, start);
  }
  if (end < str.length) {
    const snapFloor = Math.max(start + 16, end - 20);
    for (let idx = end; idx > snapFloor; idx--) {
      if (/\s/.test(str[idx - 1])) {
        end = idx - 1;
        break;
      }
    }
    end = clampSurrogateEnd(str, end);
  }

  const body = str.slice(start, end).trim();
  const prefix = start > 0 ? '…' : '';
  const suffix = end < str.length ? '…' : '';
  const combined = prefix + body + suffix;
  if (combined.length <= maxChars) return combined;
  const trimmedEnd = clampSurrogateEnd(combined, maxChars - (suffix ? 1 : 0));
  return combined.slice(0, trimmedEnd) + (suffix ? '…' : '');
}

function pdfErrorCodeToReason(code) {
  switch (code) {
    case 'PDF_PYMUPDF_UNAVAILABLE': return PDF_UNAVAILABLE_REASON;
    case 'PDF_ENCRYPTED': return PDF_ENCRYPTED_REASON;
    case 'PDF_OVERSIZED': return PDF_OVERSIZED_REASON;
    case 'PDF_EMPTY': return PDF_EMPTY_REASON;
    default: return PDF_CORRUPTED_REASON;
  }
}

function makePdfError(code, message) {
  const error = new Error(message || code);
  error.code = code;
  return error;
}

function spawnPdfExtractor({ pythonExecutable, filePath, maxPdfFileBytes, maxPdfPages, maxPdfChars, pdfTimeoutMs, signal }) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Import cancelled'));
      return;
    }
    const env = Object.fromEntries(['SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'PATH'].filter(key => process.env[key]).map(key => [key, process.env[key]]));
    Object.assign(env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' });
    const args = ['-I', '-B', PDF_EXTRACTOR_SCRIPT];
    if (filePath) {
      args.push(filePath, '--max-bytes', String(maxPdfFileBytes), '--max-pages', String(maxPdfPages),
        '--max-chars', String(maxPdfChars));
    } else {
      args.push('--check');
    }
    const child = spawn(pythonExecutable, args, { windowsHide: true, env, stdio: ['ignore', 'pipe', 'pipe'] });

    const maxStdoutBytes = filePath ? Math.max(4 * 1024 * 1024, maxPdfChars * 4 + 1024 * 1024) : 1024;
    const maxStderrBytes = 64 * 1024;
    const stdoutChunks = [];
    const stderrChunks = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let settled = false;
    let overflowed = false;

    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      if (err) reject(err);
      else resolve(value);
    };

    const killChild = () => {
      try { child.kill(); } catch { /* ignore */ }
    };

    const onAbort = () => {
      killChild();
      finish(new Error('Import cancelled'));
    };

    const timer = setTimeout(() => {
      killChild();
      finish(makePdfError('PDF_CORRUPTED', 'PDF extraction timed out'));
    }, pdfTimeoutMs);

    signal?.addEventListener('abort', onAbort, { once: true });

    child.stdout.on('data', chunk => {
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxStdoutBytes) {
        overflowed = true;
        killChild();
        return;
      }
      stdoutChunks.push(chunk);
    });
    child.stderr.on('data', chunk => {
      if (stderrBytes >= maxStderrBytes) return;
      const take = chunk.subarray(0, maxStderrBytes - stderrBytes);
      stderrBytes += take.length;
      stderrChunks.push(take);
    });

    child.once('error', error => {
      finish(makePdfError('PDF_PYTHON_FAILED', error?.message || 'Unable to spawn PDF Python'));
    });

    child.once('close', code => {
      if (overflowed) {
        finish(makePdfError('PDF_OVERSIZED', 'PDF extracted payload exceeded byte limit'));
        return;
      }
      const stderrText = Buffer.concat(stderrChunks).toString('utf8').trim();
      if (code !== 0) {
        let parsedErr = null;
        for (const line of stderrText.split(/\r?\n/).reverse()) {
          if (!line.trim()) continue;
          try { parsedErr = JSON.parse(line); break; } catch { /* ignore non-JSON diagnostic lines */ }
        }
        const errCode = parsedErr?.code;
        if (code === 10 || errCode === 'missing_pymupdf') {
          finish(makePdfError('PDF_PYMUPDF_UNAVAILABLE', parsedErr?.error || 'PyMuPDF unavailable'));
        } else if (code === 11 || errCode === 'encrypted') {
          finish(makePdfError('PDF_ENCRYPTED', parsedErr?.error || 'Encrypted PDF'));
        } else if (code === 12 || errCode === 'oversized') {
          finish(makePdfError('PDF_OVERSIZED', parsedErr?.error || 'Oversized PDF'));
        } else {
          finish(makePdfError('PDF_CORRUPTED', parsedErr?.error || stderrText || `PDF extractor exited ${code}`));
        }
        return;
      }
      const stdoutText = Buffer.concat(stdoutChunks).toString('utf8').trim();
      try {
        const pages = JSON.parse(stdoutText);
        if (!Array.isArray(pages)) throw new Error('Expected JSON array');
        finish(null, pages);
      } catch (error) {
        finish(makePdfError('PDF_CORRUPTED', `Invalid PDF extractor JSON: ${error?.message || error}`));
      }
    });
  });
}

function normalizeApiChannels(response, sanitize) {
  const byChannel = { ncbi: [], crossref: [], github: [], wikipedia: [] };
  for (const result of response.results) {
    if (!result.ok) continue;
    const data = result.data || {};
    if (result.channel === 'ncbi') {
      for (const id of data.esearchresult?.idlist || []) {
        const url = `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(id)}/`;
        byChannel.ncbi.push({ id: `PMID:${id}`, title: `PubMed record ${id}`, url, canonicalUrl: url, excerpt: '', channel: 'ncbi' });
      }
    }
    if (result.channel === 'crossref') {
      for (const row of data.message?.items || []) {
        const doi = String(row.DOI || '').toLowerCase();
        const url = row.URL || (doi ? `https://doi.org/${encodeURIComponent(doi)}` : null);
        if (!url) continue;
        byChannel.crossref.push({
          id: doi ? `doi:${doi}` : url,
          doi: doi || null,
          title: sanitize(row.title?.[0] || doi || url),
          url,
          canonicalUrl: doi ? `doi:${doi}` : canonicalUrl(url),
          excerpt: sanitize(row.abstract || ''),
          channel: 'crossref',
        });
      }
    }
    if (result.channel === 'github') {
      for (const row of data.items || []) {
        const url = row.html_url;
        if (!url) continue;
        byChannel.github.push({
          id: row.full_name || url,
          title: sanitize(row.full_name || url),
          url,
          canonicalUrl: canonicalUrl(url),
          excerpt: sanitize(row.description || ''),
          channel: 'github',
        });
      }
    }
    if (result.channel === 'wikipedia') {
      for (const row of data.query?.search || []) {
        const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(String(row.title || '').replaceAll(' ', '_'))}`;
        byChannel.wikipedia.push({
          id: `wiki:${row.pageid || row.title}`,
          title: sanitize(row.title || url),
          url,
          canonicalUrl: canonicalUrl(url),
          excerpt: sanitize(String(row.snippet || '').replace(/<[^>]*>/g, ' ')),
          channel: 'wikipedia',
        });
      }
    }
  }
  for (const channel of Object.keys(byChannel)) {
    const seen = new Set();
    byChannel[channel] = byChannel[channel].filter(item => {
      const key = item.doi ? `doi:${item.doi}` : item.canonicalUrl;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  return byChannel;
}

export function createResearchRetrieval({
  store,
  embedder,
  fetchImpl = globalThis.fetch,
  redact = String,
  autoRefresh = true,
  maxTextFileBytes = DEFAULT_MAX_TEXT_FILE_BYTES,
  maxPdfFileBytes = DEFAULT_MAX_PDF_FILE_BYTES,
  maxPdfPages = DEFAULT_MAX_PDF_PAGES,
  maxPdfChars = DEFAULT_MAX_PDF_CHARS,
  pdfTimeoutMs = DEFAULT_PDF_TIMEOUT_MS,
  statRacyWindowMs = DEFAULT_STAT_RACY_WINDOW_MS,
  pdfPython = undefined,
  pdfExtractor = undefined,
  protectedRoots = [],
}) {
  const db = store?.db;
  if (!db || typeof db.exec !== 'function' || typeof store.get !== 'function' || typeof store.put !== 'function' || typeof store.list !== 'function' || typeof redact !== 'function') {
    throw new TypeError('A DatabaseSync-backed research store and redactor are required');
  }
  if (!Number.isInteger(maxTextFileBytes) || maxTextFileBytes <= 0) throw new TypeError('maxTextFileBytes must be a positive integer');
  if (!Number.isInteger(maxPdfFileBytes) || maxPdfFileBytes <= 0) throw new TypeError('maxPdfFileBytes must be a positive integer');
  if (!Number.isInteger(maxPdfPages) || maxPdfPages <= 0) throw new TypeError('maxPdfPages must be a positive integer');
  if (!Number.isInteger(maxPdfChars) || maxPdfChars <= 0) throw new TypeError('maxPdfChars must be a positive integer');
  if (!Number.isFinite(statRacyWindowMs) || statRacyWindowMs < 0) throw new TypeError('statRacyWindowMs must be a non-negative number');

  const maxTextBytesBigInt = BigInt(maxTextFileBytes);
  const maxPdfBytesBigInt = BigInt(maxPdfFileBytes);
  const sanitize = text => redactResearchText(text, redact);
  const protectedDirectories = protectedRoots.map(directory => {
    if (typeof directory !== 'string' || !path.isAbsolute(directory)) throw new TypeError('An absolute protected research directory is required');
    const canonical = fs.realpathSync(assertNoResearchReparse(directory));
    if (!fs.statSync(canonical).isDirectory()) throw new TypeError('Protected research path must be a directory');
    return canonical;
  });
  const isProtected = target => protectedDirectories.some(directory => isWithinResearchRoot(directory, target));
  const assertSourceDirectory = root => {
    const canonical = assertResearchDirectory(root);
    if (isProtected(canonical)) throw new Error('Protected directories cannot be research sources');
    return canonical;
  };
  const skippedSourcePath = (root, relative) => skippedDirectory(relative)
    || (isProtected(path.resolve(root, relative)) ? PROTECTED_SKIP_REASON : null);
  const resolveSourceFile = (root, relative) => {
    const file = resolveResearchFile(root, relative);
    if (isProtected(file)) throw new Error('Protected files cannot be indexed');
    return file;
  };
  if (protectedDirectories.length) {
    db.function('allows_research_path', { deterministic: true }, (root, relative) => (
      typeof root === 'string' && typeof relative === 'string' && !isProtected(root) && !skippedSourcePath(root, relative) ? 1 : 0
    ));
  }

  db.exec(`CREATE TABLE IF NOT EXISTS research_chunks(id TEXT PRIMARY KEY,source_id TEXT NOT NULL,file_id TEXT NOT NULL,project_id TEXT,scope TEXT NOT NULL,modality TEXT NOT NULL,content TEXT NOT NULL,content_hash TEXT NOT NULL,locator TEXT NOT NULL,vector BLOB,model TEXT,updated_at TEXT NOT NULL);
    CREATE VIRTUAL TABLE IF NOT EXISTS research_fts USING fts5(id UNINDEXED,content,tokenize='unicode61');
    CREATE VIRTUAL TABLE IF NOT EXISTS research_cjk_fts USING fts5(id UNINDEXED,content,tokenize='trigram');
    CREATE TABLE IF NOT EXISTS research_sources(id TEXT PRIMARY KEY,project_id TEXT,scope TEXT NOT NULL,root TEXT NOT NULL,manifest TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS research_files(source_id TEXT NOT NULL,relative TEXT NOT NULL,file_id TEXT NOT NULL,content_hash TEXT NOT NULL,modality TEXT NOT NULL,updated_at TEXT NOT NULL,mtime_ms REAL,mtime_ns TEXT,byte_size INTEGER,PRIMARY KEY(source_id,relative));`);
  const fileColumns = new Set(db.prepare('PRAGMA table_info(research_files)').all().map(col => col.name));
  if (!fileColumns.has('mtime_ms')) db.exec('ALTER TABLE research_files ADD COLUMN mtime_ms REAL');
  if (!fileColumns.has('mtime_ns')) db.exec('ALTER TABLE research_files ADD COLUMN mtime_ns TEXT');
  if (!fileColumns.has('byte_size')) db.exec('ALTER TABLE research_files ADD COLUMN byte_size INTEGER');

  const embeddingFn = typeof embedder === 'function' ? embedder : typeof embedder?.embed === 'function' ? embedder.embed.bind(embedder) : null;
  const embeddingAvailable = () => !!embeddingFn && (typeof embedder?.available === 'boolean' ? embedder.available : typeof embedder?.status === 'function' ? embedder.status().available !== false : true);
  const modelNow = () => embedder?.model || null;

  const failedPdfCache = new Map();
  const pdfProbeController = new AbortController();
  let pdfProbe;

  const resolvePdfPython = () => {
    for (const candidate of [pdfPython, process.env.BIOEYES_PDF_PYTHON]) {
      if (typeof candidate !== 'string') continue;
      const trimmed = candidate.trim();
      if (!trimmed || !path.isAbsolute(trimmed) || isProtected(trimmed)) continue;
      try {
        const real = fs.realpathSync(trimmed);
        if (isProtected(real)) continue;
        const stat = fs.statSync(real);
        if (stat.isFile()) {
          // The configured launch path can identify a virtual environment whose interpreter is a link.
          return { path: trimmed, key: `${trimmed}:${real}:${stat.size}:${stat.mtimeMs}` };
        }
      } catch { /* try next candidate */ }
    }
    return null;
  };

  const currentPdfProbe = () => {
    if (typeof pdfExtractor === 'function') return { state: 'ready' };
    const py = resolvePdfPython();
    if (!py) return { state: process.env.BIOEYES_PDF_PYTHON?.trim() ? 'python-missing' : 'unconfigured' };
    if (pdfProbeController.signal.aborted) return { state: 'check-failed' };
    if (pdfProbe?.key === py.key && (pdfProbe.state === 'checking'
      || Date.now() - pdfProbe.checkedAt < (pdfProbe.state === 'ready' ? PDF_PROBE_REFRESH_MS : PDF_PROBE_RETRY_MS))) return pdfProbe;
    const probe = { key: py.key, state: 'checking', checkedAt: 0 };
    pdfProbe = probe;
    probe.wait = spawnPdfExtractor({
      pythonExecutable: py.path, maxPdfChars, pdfTimeoutMs: Math.min(pdfTimeoutMs, PDF_PROBE_TIMEOUT_MS), signal: pdfProbeController.signal,
    }).then(
      () => 'ready',
      error => error?.code === 'PDF_PYMUPDF_UNAVAILABLE' ? 'pymupdf-missing' : 'check-failed',
    ).then(state => {
      probe.state = state;
      probe.checkedAt = Date.now();
    });
    return probe;
  };

  const pdfCapability = () => {
    const { state } = currentPdfProbe();
    return { state, message: PDF_CAPABILITY_MESSAGES[state] };
  };

  const pdfExtractorReady = async () => {
    const probe = currentPdfProbe();
    await probe.wait;
    return probe.state === 'ready';
  };

  async function extractPdf(filePath, signal) {
    if (typeof pdfExtractor === 'function') {
      const pages = await pdfExtractor(filePath, { maxPdfFileBytes, maxPdfPages, maxPdfChars, signal });
      if (!Array.isArray(pages)) throw makePdfError('PDF_CORRUPTED', 'PDF extractor returned invalid output');
      return pages;
    }
    const py = resolvePdfPython();
    if (!py) throw makePdfError('PDF_PYMUPDF_UNAVAILABLE', PDF_UNAVAILABLE_REASON);
    try {
      return await spawnPdfExtractor({
        pythonExecutable: py.path,
        filePath,
        maxPdfFileBytes,
        maxPdfPages,
        maxPdfChars,
        pdfTimeoutMs,
        signal,
      });
    } catch (error) {
      if (['PDF_PYMUPDF_UNAVAILABLE', 'PDF_PYTHON_FAILED'].includes(error?.code)) {
        const state = error.code === 'PDF_PYMUPDF_UNAVAILABLE' ? 'pymupdf-missing' : 'check-failed';
        pdfProbe = { key: py.key, state, checkedAt: Date.now() };
        throw makePdfError('PDF_PYMUPDF_UNAVAILABLE', PDF_UNAVAILABLE_REASON);
      }
      throw error;
    }
  }

  let paused = false, closed = false, currentController = null, currentJob = null, queueTail = Promise.resolve();
  let pauseWait, wakeQueue;
  let refreshController = new AbortController();
  const enqueued = new Map();
  const unpause = () => {
    if (!paused) return;
    paused = false;
    wakeQueue();
    refreshController = new AbortController();
  };
  const state = { active: 0, queued: 0 };
  const indexVersion = 'research-hybrid-v3';
  const ensure = () => { if (closed) throw new Error('Retrieval is closed'); };
  const getSource = db.prepare('SELECT * FROM research_sources WHERE id=?');
  const insertChunk = db.prepare('INSERT OR REPLACE INTO research_chunks VALUES(?,?,?,?,?,?,?,?,?,?,?,?)');
  const insertFts = db.prepare('INSERT INTO research_fts(id,content) VALUES(?,?)');
  const insertCjkFts = db.prepare('INSERT INTO research_cjk_fts(id,content) VALUES(?,?)');
  const getFile = db.prepare('SELECT * FROM research_files WHERE source_id=? AND relative=?');
  const vectorModelsByFile = db.prepare('SELECT model FROM research_chunks WHERE source_id=? AND file_id=? AND vector IS NOT NULL');
  const chunkCountByFile = db.prepare('SELECT count(*) n FROM research_chunks WHERE source_id=? AND file_id=?');
  const fileModelCompatible = (sourceId, fileId, expected) => {
    const rows = vectorModelsByFile.all(sourceId, fileId);
    const chunkCount = chunkCountByFile.get(sourceId, fileId).n;
    return rows.length === chunkCount && rows.length > 0 && rows.every(row => row.model && canonical(JSON.parse(row.model)) === expected);
  };
  const hashFile = async (file, signal) => {
    const digest = crypto.createHash('sha256');
    const stream = createReadStream(file);
    try {
      signal?.throwIfAborted();
      for await (const chunk of stream) {
        signal?.throwIfAborted();
        digest.update(chunk);
      }
      signal?.throwIfAborted();
    } catch (error) {
      stream.destroy();
      throw error;
    }
    return digest.digest('hex');
  };
  const upsertFile = db.prepare('INSERT INTO research_files(source_id,relative,file_id,content_hash,modality,updated_at,mtime_ms,mtime_ns,byte_size) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(source_id,relative) DO UPDATE SET file_id=excluded.file_id,content_hash=excluded.content_hash,modality=excluded.modality,updated_at=excluded.updated_at,mtime_ms=excluded.mtime_ms,mtime_ns=excluded.mtime_ns,byte_size=excluded.byte_size');
  const updateFileStat = db.prepare('UPDATE research_files SET mtime_ms=?,mtime_ns=?,byte_size=? WHERE source_id=? AND relative=?');
  const writeJob = (job, patch = {}) => {
    const next = { ...job, ...patch, updatedAt: new Date().toISOString() };
    store.put('research-jobs', job.id, next);
    return next;
  };
  for (const job of store.list('research-jobs')) {
    if (['running', 'queued', 'paused'].includes(job.status)) {
      writeJob(job, { status: 'interrupted', reason: 'process restarted before job completion' });
    }
  }

  const registerSource = ({ projectId = null, scope, root, ...meta }) => {
    ensure();
    if (!['public', 'project'].includes(scope) || (scope === 'project' && (!projectId || typeof projectId !== 'string'))) {
      throw new Error('Invalid source scope');
    }
    const canonicalRoot = assertSourceDirectory(root);
    const id = meta.id || hash(`${scope}:${projectId || ''}:${canonicalRoot}`).slice(0, 24);
    const old = getSource.get(id);
    if (old && (old.scope !== scope || old.project_id !== projectId || old.root !== canonicalRoot)) {
      throw new Error('Registered source IDs cannot be rebound');
    }
    if (!old) db.prepare('INSERT INTO research_sources VALUES(?,?,?,?,?)').run(id, projectId, scope, canonicalRoot, JSON.stringify(meta));
    return { id, projectId, scope, root: canonicalRoot };
  };

  const listSources = ({ projectId } = {}) => db
    .prepare("SELECT id,project_id AS projectId,scope,root,manifest FROM research_sources WHERE scope='public' OR project_id=? ORDER BY scope,id")
    .all(projectId || '')
    .map(r => ({ ...r, manifest: JSON.parse(r.manifest || '{}') }));

  async function embed(input, modality, signal, purpose) {
    if (!embeddingAvailable()) return null;
    const result = await embeddingFn(input, { modality, signal, purpose });
    const vector = Array.isArray(result) ? result : result?.vector;
    if (!Array.isArray(vector) || vector.length !== 768 || vector.some(x => !Number.isFinite(x))) {
      throw new Error('Embedder returned an invalid 768-dimensional vector');
    }
    const model = modelDescriptor(Array.isArray(result) ? { model: embedder?.model } : result);
    return { vector, model };
  }

  function replaceFile({ source, relative, fileId, digest, modality, entries, at, stat }) {
    const sourceManifest = JSON.parse(source.manifest || '{}');
    db.exec('BEGIN IMMEDIATE');
    try {
      const old = db.prepare('SELECT id FROM research_chunks WHERE source_id=? AND file_id=?').all(source.id, fileId);
      for (const row of old) {
        db.prepare('DELETE FROM research_fts WHERE id=?').run(row.id);
        db.prepare('DELETE FROM research_cjk_fts WHERE id=?').run(row.id);
        db.prepare('DELETE FROM research_chunks WHERE id=?').run(row.id);
      }
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const id = `${fileId}#${i}`;
        const sourceEntry = sourceManifest.files?.[relative] || {};
        const manifestPage = sourceEntry.page ?? sourceManifest.page;
        const manifestTime = sourceEntry.time ?? sourceManifest.time;
        const locator = {
          file: relative,
          sourceReference: sourceEntry.source || sourceManifest.source || source.id,
          ...(sourceEntry.canonicalUrl || sourceManifest.canonicalUrl ? { canonicalUrl: sourceEntry.canonicalUrl || sourceManifest.canonicalUrl } : {}),
          ...(sourceEntry.doi || sourceManifest.doi ? { doi: sourceEntry.doi || sourceManifest.doi } : {}),
          ...entry.locator,
          sourceHash: digest,
          importedAt: at,
          ...(manifestPage != null ? { page: manifestPage } : {}),
          ...(manifestTime != null ? { time: manifestTime } : {}),
        };
        const vector = entry.embedding?.vector || null;
        const model = entry.embedding?.model || null;
        insertChunk.run(id, source.id, fileId, source.project_id, source.scope, modality, entry.text, digest, JSON.stringify(locator), encodeVector(vector), model ? JSON.stringify(model) : null, at);
        insertFts.run(id, entry.text);
        insertCjkFts.run(id, entry.text);
      }
      upsertFile.run(source.id, relative, fileId, digest, modality, at, stat?.mtimeMs ?? null, stat?.mtimeNs ?? null, stat?.byteSize ?? null);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  async function runJob(jobId) {
    let job = store.get('research-jobs', jobId);
    if (!job || job.status === 'cancelled') return { jobId, status: 'cancelled' };
    if (closed || job.status === 'completed') return job;
    const source = getSource.get(job.sourceId);
    if (!source) throw new Error('Registered source no longer exists');
    if (source.scope === 'project' && source.project_id !== job.projectId) throw new Error('Project scope does not authorize this import');
    assertSourceDirectory(source.root);
    const controller = new AbortController();
    if (job.cancelRequested) controller.abort();
    currentController = controller;
    currentJob = job;
    state.active = 1;
    job = writeJob(job, { status: 'running' });
    const seen = new Set(job.seen || []);
    let imported = job.imported || 0;
    try {
      for (let i = job.nextIndex || 0; i < job.files.length; i++) {
        while (paused && !controller.signal.aborted) {
          job = writeJob(job, { status: 'paused', nextIndex: i, seen: [...seen] });
          let abort;
          const interrupted = new Promise(resolve => {
            abort = resolve;
            controller.signal.addEventListener('abort', abort, { once: true });
          });
          try { await Promise.race([pauseWait, interrupted]); }
          finally { controller.signal.removeEventListener('abort', abort); }
        }
        if (controller.signal.aborted) throw new Error('Import cancelled');
        if (job.status === 'paused') job = writeJob(job, { status: 'running' });
        const relative = job.files[i];
        const blocked = skippedSourcePath(source.root, relative);
        if (blocked) {
          job.skipped = [...(job.skipped || []), { path: relative, reason: blocked }];
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }
        const file = resolveSourceFile(source.root, relative);
        const ext = path.extname(file).toLowerCase();
        const modality = classifyModality(ext);
        if (modality === 'unsupported') {
          seen.add(relative);
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }
        if (modality !== 'text' && modality !== 'code' && !job.mediaExplicit) {
          seen.add(relative);
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }
        const st = fs.statSync(file, { bigint: true });
        if (ext === '.pdf') {
          if (st.size > maxPdfBytesBigInt) {
            failedPdfCache.set(`${source.id}:${relative}`, { mtimeNs: st.mtimeNs.toString(), byteSize: Number(st.size), reason: PDF_OVERSIZED_REASON, code: 'PDF_OVERSIZED' });
            job.skipped = [...(job.skipped || []), { path: relative, reason: PDF_OVERSIZED_REASON, code: 'PDF_OVERSIZED' }];
            job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
            continue;
          }
        } else if ((modality === 'text' || modality === 'code') && st.size > maxTextBytesBigInt) {
          job.skipped = [...(job.skipped || []), { path: relative, reason: OVERSIZED_REASON, code: 'OVERSIZED' }];
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }

        const statMeta = { mtimeMs: Number(st.mtimeNs / 1000000n), mtimeNs: st.mtimeNs.toString(), byteSize: Number(st.size) };
        const fileId = hash(`${source.id}:${relative}`);
        const prior = getFile.get(source.id, relative);
        const expected = canonical(modelNow());
        const compatible = fileModelCompatible(source.id, fileId, expected);

        if (isStatUnchanged(prior, st, Date.now(), statRacyWindowMs) && (!embeddingAvailable() || compatible)) {
          seen.add(relative);
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }

        if (ext === '.pdf' && !await pdfExtractorReady()) {
          controller.signal.throwIfAborted();
          if (prior) seen.add(relative);
          job.skipped = [...(job.skipped || []), { path: relative, reason: PDF_UNAVAILABLE_REASON, code: 'PDF_PYMUPDF_UNAVAILABLE' }];
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }

        const mediaAsset = ['image', 'audio', 'video'].includes(modality);
        const bytes = mediaAsset ? null : fs.readFileSync(file);
        const digest = mediaAsset ? await hashFile(file, controller.signal) : hash(bytes);
        if (prior?.content_hash === digest && (!embeddingAvailable() || compatible)) {
          seen.add(relative);
          updateFileStat.run(statMeta.mtimeMs, statMeta.mtimeNs, statMeta.byteSize, source.id, relative);
          job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
          continue;
        }

        let entries;
        let isTextLike = modality === 'text' || modality === 'code';
        if (ext === '.pdf') {
          let pages;
          try {
            pages = await extractPdf(file, controller.signal);
          } catch (error) {
            if (controller.signal.aborted) throw error;
            const code = error?.code || 'PDF_CORRUPTED';
            const reason = pdfErrorCodeToReason(code);
            if (code !== 'PDF_PYMUPDF_UNAVAILABLE') {
              failedPdfCache.set(`${source.id}:${relative}`, { mtimeNs: statMeta.mtimeNs, byteSize: statMeta.byteSize, reason, code });
            } else if (prior) {
              seen.add(relative);
            }
            job.skipped = [...(job.skipped || []), { path: relative, reason, code }];
            job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
            continue;
          }
          entries = chunkPdfPages(pages, sanitize);
          if (!entries.length) {
            failedPdfCache.set(`${source.id}:${relative}`, { mtimeNs: statMeta.mtimeNs, byteSize: statMeta.byteSize, reason: PDF_EMPTY_REASON, code: 'PDF_EMPTY' });
            job.skipped = [...(job.skipped || []), { path: relative, reason: PDF_EMPTY_REASON, code: 'PDF_EMPTY' }];
            job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
            continue;
          }
          failedPdfCache.delete(`${source.id}:${relative}`);
        } else if (ext === '.ipynb') {
          entries = chunkNotebook(bytes.toString('utf8'), sanitize);
          if (!entries.length) {
            seen.add(relative);
            job = writeJob(job, { nextIndex: i + 1, seen: [...seen] });
            continue;
          }
        } else if (isTextLike) {
          const safeText = sanitize(bytes.toString('utf8'));
          entries = chunkContent(safeText, ext, modality);
        } else {
          const segments = job.mediaSegments?.[relative];
          entries = Array.isArray(segments) && segments.length
            ? segments.map(segment => ({ text: `[${modality} segment ${segment.start ?? ''}-${segment.end ?? ''}]`, locator: { segment } }))
            : [{ text: `[${modality} asset ${path.basename(file)}]`, locator: { segment: { start: null, end: null, kind: 'whole-file' } } }];
        }

        seen.add(relative);
        for (const entry of entries) {
          if (embeddingAvailable()) {
            const input = isTextLike ? entry.text : { path: file, sourceId: source.id, relative, segment: entry.locator.segment || null };
            entry.embedding = await embed(input, modality, controller.signal, 'document');
          }
        }
        controller.signal.throwIfAborted();
        replaceFile({ source, relative, fileId, digest, modality, entries, at: new Date().toISOString(), stat: statMeta });
        imported++;
        job = writeJob(job, { nextIndex: i + 1, seen: [...seen], imported });
      }
      if (job.fullScan) {
        db.exec('BEGIN IMMEDIATE');
        try {
          for (const row of db.prepare('SELECT relative,file_id,modality FROM research_files WHERE source_id=?').all(source.id)) {
            if (seen.has(row.relative)) continue;
            if (['image', 'audio', 'video'].includes(row.modality) && !job.mediaExplicit) continue;
            const chunksToDelete = db.prepare('SELECT id FROM research_chunks WHERE source_id=? AND file_id=?').all(source.id, row.file_id);
            for (const c of chunksToDelete) {
              db.prepare('DELETE FROM research_fts WHERE id=?').run(c.id);
              db.prepare('DELETE FROM research_cjk_fts WHERE id=?').run(c.id);
              db.prepare('DELETE FROM research_chunks WHERE id=?').run(c.id);
            }
            db.prepare('DELETE FROM research_files WHERE source_id=? AND relative=?').run(source.id, row.relative);
          }
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }
      job = writeJob(job, { status: 'completed', nextIndex: job.files.length, seen: [...seen], imported, reason: null });
      return {
        jobId,
        sourceId: source.id,
        status: 'completed',
        imported,
        skipped: job.skipped || [],
        embedderAvailable: embeddingAvailable(),
        pdfExtractorAvailable: pdfCapability().state === 'ready',
        model: modelNow(),
      };
    } catch (error) {
      const persisted = store.get('research-jobs', jobId);
      const cancelled = controller.signal.aborted && persisted?.cancelRequested === true;
      job = writeJob(job, { status: cancelled ? 'cancelled' : 'interrupted', reason: redact(error?.message || error), seen: [...seen] });
      if (controller.signal.aborted) throw new Error(cancelled ? 'Import cancelled' : 'Import interrupted and can be resumed');
      throw error;
    } finally {
      state.active = 0;
      if (currentController === controller) currentController = null;
      currentJob = null;
    }
  }

  const enqueue = jobId => {
    const existing = enqueued.get(jobId);
    if (existing) return existing;
    state.queued++;
    const task = queueTail.then(() => runJob(jobId)).finally(() => {
      enqueued.delete(jobId);
      state.queued--;
    });
    enqueued.set(jobId, task);
    queueTail = task.catch(() => {});
    return task;
  };

  const importSource = ({ sourceId, projectId, files, mediaExplicit = false, mediaSegments, signal } = {}) => {
    ensure();
    const source = getSource.get(sourceId);
    if (!source) throw new Error('Unknown registered source');
    if (source.scope === 'project' && source.project_id !== projectId) throw new Error('Project scope does not authorize this import');
    assertSourceDirectory(source.root);
    const fullScan = !files;
    let paths = files ? [...files] : [];
    const skipped = [];
    if (fullScan) {
      const walk = dir => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const f = path.join(dir, ent.name);
          const relative = path.relative(source.root, f).replaceAll('\\', '/');
          if (ent.isSymbolicLink()) {
            skipped.push({ path: relative, reason: REPARSE_SKIP_REASON, code: 'REPARSE' });
            continue;
          }
          const blocked = skippedSourcePath(source.root, relative);
          if (blocked) {
            skipped.push({ path: relative, reason: blocked, code: 'PROTECTED_OR_GENERATED' });
            continue;
          }
          if (ent.isDirectory()) walk(f);
          else if (ent.isFile()) paths.push(relative);
        }
      };
      walk(source.root);
    } else {
      paths = paths.map(relative => (typeof relative === 'string' ? relative.replaceAll('\\', '/') : relative));
    }
    for (const relative of paths) {
      if (skippedSourcePath(source.root, relative)) throw new Error('Protected or generated files cannot be indexed');
      resolveSourceFile(source.root, relative);
    }
    const validatedSegments = validateMediaSegments(mediaSegments, paths, mediaExplicit === true);
    const id = crypto.randomUUID();
    const job = {
      id,
      sourceId,
      projectId: source.project_id,
      files: paths,
      fullScan,
      mediaExplicit,
      mediaSegments: validatedSegments,
      skipped,
      nextIndex: 0,
      seen: [],
      status: 'queued',
      createdAt: new Date().toISOString(),
    };
    store.put('research-jobs', id, job);
    if (signal?.aborted) {
      store.put('research-jobs', id, { ...job, status: 'cancelled', reason: 'cancelled before start' });
      return Promise.reject(new Error('Import cancelled'));
    }
    const abort = () => {
      if (currentJob?.id === id) {
        const running = store.get('research-jobs', id);
        if (running) writeJob(running, { cancelRequested: true });
        currentController?.abort();
        return;
      }
      const queued = store.get('research-jobs', id);
      if (queued?.status === 'queued') writeJob(queued, { status: 'cancelled', cancelRequested: true, reason: 'cancelled before start' });
    };
    signal?.addEventListener('abort', abort, { once: true });
    return enqueue(id).finally(() => signal?.removeEventListener('abort', abort));
  };

  const refreshTextAndCode = async ({ projectId, signal } = {}) => {
    if (!autoRefresh || paused) return { checked: 0, refreshed: 0, errors: [], skipped: [] };
    let checked = 0, refreshed = 0;
    const errors = [], skipped = [], skippedSeen = new Set();
    const recordSkip = (sourceId, relative, reason, code) => {
      const key = `${sourceId}:${relative}:${reason}`;
      if (skippedSeen.has(key)) return;
      skippedSeen.add(key);
      skipped.push({ sourceId, path: relative, reason, ...(code ? { code } : {}) });
    };
    const nowMs = Date.now();
    for (const sourceInfo of listSources({ projectId })) {
      const source = getSource.get(sourceInfo.id);
      try {
        signal?.throwIfAborted();
        if (source.scope === 'project' && source.project_id !== projectId) continue;
        const present = new Set();
        const walk = directory => {
          for (const ent of fs.readdirSync(directory, { withFileTypes: true })) {
            const full = path.join(directory, ent.name);
            const relative = path.relative(source.root, full).replaceAll('\\', '/');
            if (ent.isSymbolicLink()) {
              recordSkip(source.id, relative, REPARSE_SKIP_REASON, 'REPARSE');
              continue;
            }
            const blocked = skippedSourcePath(source.root, relative);
            if (blocked) {
              recordSkip(source.id, relative, blocked, 'PROTECTED_OR_GENERATED');
              continue;
            }
            if (ent.isDirectory()) walk(full);
            else if (ent.isFile() && isAutoIndexableExt(path.extname(ent.name).toLowerCase())) present.add(relative);
          }
        };
        walk(assertSourceDirectory(source.root));
        const eligible = new Set();
        let changed = false;
        for (const relative of present) {
          checked++;
          const full = resolveSourceFile(source.root, relative);
          const ext = path.extname(full).toLowerCase();
          const st = fs.statSync(full, { bigint: true });
          if (ext === '.pdf') {
            if (st.size > maxPdfBytesBigInt) {
              recordSkip(source.id, relative, PDF_OVERSIZED_REASON, 'PDF_OVERSIZED');
              continue;
            }
            if (!await pdfExtractorReady()) {
              signal?.throwIfAborted();
              recordSkip(source.id, relative, PDF_UNAVAILABLE_REASON, 'PDF_PYMUPDF_UNAVAILABLE');
              const priorPdf = getFile.get(source.id, relative);
              if (priorPdf) eligible.add(relative);
              continue;
            }
            const cachedFail = failedPdfCache.get(`${source.id}:${relative}`);
            if (cachedFail && cachedFail.mtimeNs === st.mtimeNs.toString() && cachedFail.byteSize === Number(st.size)) {
              recordSkip(source.id, relative, cachedFail.reason, cachedFail.code);
              continue;
            }
          } else if (st.size > maxTextBytesBigInt) {
            recordSkip(source.id, relative, OVERSIZED_REASON, 'OVERSIZED');
            continue;
          }
          eligible.add(relative);
          const prior = getFile.get(source.id, relative);
          const compatible = !!prior && (!embeddingAvailable() || fileModelCompatible(source.id, prior.file_id, canonical(modelNow())));
          if (isStatUnchanged(prior, st, nowMs, statRacyWindowMs)
            && compatible) continue;
          const digest = hash(fs.readFileSync(full));
          if (prior?.content_hash !== digest || !compatible) {
            changed = true;
            break;
          }
          updateFileStat.run(Number(st.mtimeNs / 1000000n), st.mtimeNs.toString(), Number(st.size), source.id, relative);
        }
        if (!changed) {
          for (const row of db.prepare("SELECT relative FROM research_files WHERE source_id=? AND modality IN ('text','code')").all(source.id)) {
            if (!eligible.has(row.relative)) {
              changed = true;
              break;
            }
          }
        }
        if (changed) {
          const outcome = await importSource({ sourceId: source.id, projectId: source.project_id || projectId, signal });
          for (const item of outcome.skipped || []) recordSkip(source.id, item.path, item.reason, item.code);
          refreshed++;
        }
      } catch (error) {
        if (signal?.aborted) throw error;
        errors.push({ sourceId: source.id, error: redact(error?.message || error) });
      }
    }
    return { checked, refreshed, errors, skipped };
  };

  const safeFtsAll = (sql, queryExpr, params) => {
    if (!queryExpr) return [];
    try {
      return db.prepare(sql).all(queryExpr, ...params);
    } catch (error) {
      if (/fts5|syntax error|unterminated/i.test(String(error?.message || ''))) return [];
      throw error;
    }
  };

  const search = async ({ query, projectId, scope, modalities, signal, api = true } = {}) => {
    ensure();
    signal?.throwIfAborted();
    if (typeof query !== 'string' || !query.trim()) throw new Error('query is required');
    const safeQuery = sanitize(query);
    const apiPromise = api ? publicResourceSearch({ query: safeQuery, fetchImpl, signal, redact }) : null;
    let refresh = { checked: 0, refreshed: 0, errors: [], skipped: [] };
    try {
      if (!paused) {
        const refreshSignal = signal ? AbortSignal.any([signal, refreshController.signal]) : refreshController.signal;
        let finish;
        const stopped = new Promise(resolve => { finish = () => resolve(refresh); });
        refreshSignal.addEventListener('abort', finish, { once: true });
        try { refresh = await Promise.race([refreshTextAndCode({ projectId, signal: refreshSignal }), stopped]); }
        finally { refreshSignal.removeEventListener('abort', finish); }
        signal?.throwIfAborted();
      }
    } catch (error) {
      signal?.throwIfAborted();
      if (!paused) refresh = { checked: 0, refreshed: 0, errors: [{ sourceId: null, error: redact(error?.message || error) }], skipped: [] };
    }
    if (scope && !['public', 'project'].includes(scope)) throw new Error('Invalid search scope');

    const filters = ["((c.scope='public') OR (c.scope='project' AND c.project_id=?))"];
    const params = [projectId || ''];
    if (protectedDirectories.length) {
      filters.push("EXISTS (SELECT 1 FROM research_sources s WHERE s.id=c.source_id AND allows_research_path(s.root,json_extract(c.locator,'$.file')))");
    }
    if (scope) {
      filters.push('c.scope=?');
      params.push(scope);
    }
    if (modalities?.length) {
      filters.push(`c.modality IN (${modalities.map(() => '?').join(',')})`);
      params.push(...modalities);
    }
    const staleSources = refresh.errors.map(x => x.sourceId).filter(Boolean);
    if (staleSources.length) {
      filters.push(`c.source_id NOT IN (${staleSources.map(() => '?').join(',')})`);
      params.push(...staleSources);
    }
    const whereClause = filters.join(' AND ');

    const lexicalEvidence = new Map();
    const addLexical = (rows, channel) => rows.forEach((row, index) => {
      const current = lexicalEvidence.get(row.id) || { row, score: 0, channels: new Set() };
      current.score += 1 / (60 + index + 1);
      current.channels.add(channel);
      lexicalEvidence.set(row.id, current);
    });

    const ftsQuery = buildFtsQuery(safeQuery);
    if (ftsQuery) {
      const lexicalRows = safeFtsAll(
        `SELECT c.*,bm25(research_fts) AS lexical_rank FROM research_fts JOIN research_chunks c ON c.id=research_fts.id WHERE research_fts MATCH ? AND ${whereClause} ORDER BY lexical_rank,c.id LIMIT 100`,
        ftsQuery,
        params,
      );
      addLexical(lexicalRows, 'unicode61');
    }

    const { longRuns, shortRuns } = extractCjkRuns(safeQuery);
    if (longRuns.length) {
      const cjkQuery = longRuns.map(run => `"${run}"`).join(' OR ');
      const cjkTrigramRows = safeFtsAll(
        `SELECT c.*,bm25(research_cjk_fts) AS cjk_rank FROM research_cjk_fts JOIN research_chunks c ON c.id=research_cjk_fts.id WHERE research_cjk_fts MATCH ? AND ${whereClause} ORDER BY cjk_rank,c.id LIMIT 100`,
        cjkQuery,
        params,
      );
      addLexical(cjkTrigramRows, 'cjk-trigram');
    }
    if (shortRuns.length) {
      const hitSumExpr = shortRuns.map(() => '(CASE WHEN instr(c.content,?)>0 THEN 1 ELSE 0 END)').join(' + ');
      const matchOrExpr = shortRuns.map(() => 'instr(c.content,?)>0').join(' OR ');
      const cjkSubRows = db.prepare(
        `SELECT c.*, (${hitSumExpr}) AS cjk_hits FROM research_chunks c WHERE (${matchOrExpr}) AND ${whereClause} ORDER BY cjk_hits DESC, c.id LIMIT 100`,
      ).all(...shortRuns, ...shortRuns, ...params);
      addLexical(cjkSubRows, 'cjk-substring');
    }

    const lexical = [...lexicalEvidence.values()]
      .sort((a, b) => b.score - a.score || a.row.id.localeCompare(b.row.id))
      .slice(0, 100)
      .map((item, index) => ({ ...item, rank: index + 1 }));

    let vector = [];
    let vectorError = null;
    if (embeddingAvailable()) {
      try {
        const queryEmbedding = await embed(safeQuery, 'text', signal, 'query');
        const expected = canonical(queryEmbedding.model);
        const modelMatchCache = new Map();
        const matchesModel = rawModel => {
          if (!rawModel) return false;
          if (modelMatchCache.has(rawModel)) return modelMatchCache.get(rawModel);
          let matched = false;
          try { matched = canonical(JSON.parse(rawModel)) === expected; } catch { matched = false; }
          modelMatchCache.set(rawModel, matched);
          return matched;
        };
        const candidateRows = db.prepare(`SELECT c.id, c.vector, c.model FROM research_chunks c WHERE c.vector IS NOT NULL AND ${whereClause}`).all(...params);
        const topScored = candidateRows
          .filter(row => matchesModel(row.model))
          .map(row => {
            const vec = decodeVector(row.vector);
            return vec ? { id: row.id, similarity: cosine(queryEmbedding.vector, vec) } : null;
          })
          .filter(item => item && item.similarity > 0)
          .sort((a, b) => b.similarity - a.similarity || a.id.localeCompare(b.id))
          .slice(0, 100);
        if (topScored.length) {
          const placeholders = topScored.map(() => '?').join(',');
          const hydrated = db.prepare(`SELECT * FROM research_chunks WHERE id IN (${placeholders})`).all(...topScored.map(item => item.id));
          const byId = new Map(hydrated.map(row => [row.id, row]));
          vector = topScored
            .map((item, index) => {
              const row = byId.get(item.id);
              return row ? { row, similarity: item.similarity, rank: index + 1 } : null;
            })
            .filter(Boolean);
        }
      } catch (error) {
        if (signal?.aborted) throw error;
        vectorError = redact(error?.message || error);
      }
    }

    const combined = new Map();
    for (const item of lexical) {
      combined.set(item.row.id, { row: item.row, lexicalRank: item.rank, vectorRank: null, score: 1 / (60 + item.rank) });
    }
    for (const item of vector) {
      const existing = combined.get(item.row.id) || { row: item.row, lexicalRank: null, vectorRank: null, score: 0 };
      existing.vectorRank = item.rank;
      existing.similarity = item.similarity;
      existing.score += 1 / (60 + item.rank);
      combined.set(item.row.id, existing);
    }

    const toHit = entry => ({
      id: entry.row.id,
      sourceId: entry.row.source_id,
      projectId: entry.row.project_id,
      scope: entry.row.scope,
      modality: entry.row.modality,
      text: entry.row.content,
      snippet: buildFocusedSnippet(entry.row.content, safeQuery),
      locator: JSON.parse(entry.row.locator),
      model: entry.row.model ? JSON.parse(entry.row.model) : null,
      ...(entry.similarity === undefined ? {} : { similarity: entry.similarity }),
      score: entry.score,
      lexicalRank: entry.lexicalRank ?? null,
      vectorRank: entry.vectorRank ?? null,
    });

    const channels = {
      lexical: {
        status: 'available',
        hits: lexical.map(x => toHit({ row: x.row, lexicalRank: x.rank, score: 1 / (60 + x.rank) })),
      },
      vector: {
        status: embeddingAvailable() && !vectorError ? 'available' : 'degraded',
        reason: vectorError || (embeddingAvailable() ? null : (embedder?.status?.().reason || DEGRADED_VECTOR_UNAVAILABLE)),
        hits: vector.map(x => toHit({ row: x.row, vectorRank: x.rank, similarity: x.similarity, score: 1 / (60 + x.rank) })),
      },
      index: {
        status: refresh.errors.length || refresh.skipped?.length ? 'degraded' : 'available',
        errors: refresh.errors,
        skipped: refresh.skipped || [],
        hits: [],
        refresh,
      },
      api: { status: api ? 'pending' : 'not_requested', hits: [], errors: [] },
    };

    let apiNorm = null;
    if (apiPromise) {
      const response = await apiPromise;
      if (signal?.aborted) throw new Error('Search cancelled');
      apiNorm = normalizeApiChannels(response, sanitize);
      channels.api = {
        status: response.results.some(r => r.ok) ? 'available' : 'degraded',
        hits: apiNorm,
        errors: response.results.filter(r => !r.ok),
      };
    }

    const fused = new Map();
    for (const entry of combined.values()) {
      const hit = toHit(entry);
      const locator = hit.locator;
      const urlKey = locator.doi
        ? `doi:${String(locator.doi).toLowerCase()}`
        : (locator.canonicalUrl ? canonicalUrl(locator.canonicalUrl) : null);
      const key = urlKey || `local:${entry.row.id}`;
      let current = fused.get(key);
      if (!current) {
        current = {
          hit,
          bestChunkScore: hit.score,
          bestLexicalRank: hit.lexicalRank,
          bestVectorRank: hit.vectorRank,
          channelSet: new Set(),
          apiScore: 0,
          apiReferences: null,
          canonicalUrl: urlKey || undefined,
          url: undefined,
        };
        fused.set(key, current);
      } else {
        if (hit.score > current.bestChunkScore
          || (hit.score === current.bestChunkScore && String(hit.id).localeCompare(String(current.hit.id)) < 0)) {
          current.hit = hit;
          current.bestChunkScore = hit.score;
        }
        if (hit.lexicalRank != null && (current.bestLexicalRank == null || hit.lexicalRank < current.bestLexicalRank)) {
          current.bestLexicalRank = hit.lexicalRank;
        }
        if (hit.vectorRank != null && (current.bestVectorRank == null || hit.vectorRank < current.bestVectorRank)) {
          current.bestVectorRank = hit.vectorRank;
        }
      }
      if (hit.lexicalRank != null) current.channelSet.add('lexical');
      if (hit.vectorRank != null) current.channelSet.add('vector');
    }

    if (apiNorm) {
      for (const [channel, items] of Object.entries(apiNorm)) {
        for (let i = 0; i < items.length; i++) {
          const external = items[i];
          const key = external.canonicalUrl;
          if (!key) continue;
          let current = fused.get(key);
          if (!current) {
            current = {
              hit: {
                id: external.id,
                title: external.title,
                url: external.url,
                canonicalUrl: external.canonicalUrl,
                excerpt: external.excerpt,
                scope: 'public',
                modality: 'api',
              },
              bestChunkScore: 0,
              bestLexicalRank: null,
              bestVectorRank: null,
              channelSet: new Set(),
              apiScore: 0,
              apiReferences: [],
              canonicalUrl: external.canonicalUrl,
              url: external.url,
            };
            fused.set(key, current);
          }
          current.canonicalUrl = external.canonicalUrl;
          current.url = current.url || external.url;
          if (!current.channelSet.has(channel)) {
            current.channelSet.add(channel);
            current.apiScore += 1 / (60 + i + 1);
          }
          current.apiReferences = [...(current.apiReferences || []), external];
        }
      }
    }

    const finalHits = [...fused.values()]
      .map(item => {
        const localScore = (item.bestLexicalRank != null ? 1 / (60 + item.bestLexicalRank) : 0)
          + (item.bestVectorRank != null ? 1 / (60 + item.bestVectorRank) : 0);
        const out = {
          ...item.hit,
          ...(item.canonicalUrl ? { canonicalUrl: item.canonicalUrl } : {}),
          ...(item.url ? { url: item.url } : {}),
          ...(item.hit.modality !== 'api' ? { lexicalRank: item.bestLexicalRank, vectorRank: item.bestVectorRank } : {}),
          channels: [...item.channelSet],
          score: localScore + item.apiScore,
        };
        if (item.apiReferences?.length) out.apiReferences = item.apiReferences;
        return out;
      })
      .sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)))
      .slice(0, 30);

    const degraded = [];
    if (vectorError) degraded.push(DEGRADED_VECTOR_ERROR);
    else if (!embeddingAvailable()) degraded.push(DEGRADED_VECTOR_UNAVAILABLE);
    if (refresh.errors.length) degraded.push(DEGRADED_REFRESH_FAILED);
    const skippedList = refresh.skipped || [];
    if (skippedList.some(entry => entry.reason === PDF_UNAVAILABLE_REASON)) degraded.push(DEGRADED_PDF_UNAVAILABLE);
    if (skippedList.some(entry => [PDF_ENCRYPTED_REASON, PDF_CORRUPTED_REASON, PDF_EMPTY_REASON].includes(entry.reason))) degraded.push(DEGRADED_PDF_SKIPPED);
    if (skippedList.some(entry => entry.reason === OVERSIZED_REASON || entry.reason === PDF_OVERSIZED_REASON)) degraded.push(DEGRADED_OVERSIZED);
    if (skippedList.some(entry => [REPARSE_SKIP_REASON, PROTECTED_SKIP_REASON, GENERATED_DIR_SKIP_REASON].includes(entry.reason))) degraded.push(DEGRADED_PROTECTED);
    if (!api) degraded.push(DEGRADED_API_NOT_REQUESTED);
    else if (channels.api.errors.length) degraded.push(DEGRADED_API_PARTIAL);

    return {
      query: safeQuery,
      hits: finalHits,
      channels,
      indexVersion,
      degraded,
      model: modelNow(),
      refresh,
    };
  };

  const status = () => {
    const pdf = pdfCapability();
    return {
      paused,
      active: state.active,
      queued: state.queued,
      embedderAvailable: embeddingAvailable(),
      pdfExtractorAvailable: pdf.state === 'ready',
      pdfCapability: pdf,
      model: modelNow(),
      jobs: store.list('research-jobs').map(j => ({
        id: j.id,
        sourceId: j.sourceId,
        status: j.status,
        nextIndex: j.nextIndex,
        total: j.files?.length || 0,
        reason: j.reason || null,
        skipped: j.skipped || [],
      })),
    };
  };

  const pause = () => {
    if (paused) return status();
    paused = true;
    pauseWait = new Promise(resolve => { wakeQueue = resolve; });
    refreshController.abort();
    return status();
  };

  const resume = () => {
    unpause();
    const tasks = store.list('research-jobs')
      .filter(j => ['interrupted', 'queued'].includes(j.status))
      .map(j => enqueue(j.id));
    return Promise.allSettled(tasks).then(() => status());
  };

  const cancel = () => {
    if (currentJob) {
      const job = store.get('research-jobs', currentJob.id);
      if (job) writeJob(job, { cancelRequested: true, status: 'cancelled', reason: 'cancelled by user' });
    }
    if (currentController) currentController.abort();
    unpause();
    for (const job of store.list('research-jobs')) {
      if (job.status === 'queued') writeJob(job, { status: 'cancelled', cancelRequested: true, reason: 'cancelled by user' });
    }
    return status();
  };

  const close = () => {
    closed = true;
    pdfProbeController.abort();
    if (currentJob) {
      const job = store.get('research-jobs', currentJob.id);
      if (job) writeJob(job, { status: 'interrupted', closeRequested: true, reason: 'retrieval closed; resume after restart' });
    }
    currentController?.abort();
    return queueTail;
  };

  return { registerSource, listSources, importSource, search, status, pause, resume, cancel, close };
}

/** Only fixed, unauthenticated public endpoints are queried; no user-supplied URL is accepted. */
export async function publicResourceSearch({ query, fetchImpl = globalThis.fetch, signal, redact = String, timeoutMs = 15000 } = {}) {
  if (typeof query !== 'string' || !query.trim()) throw new Error('query is required');
  const channels = [
    ['ncbi', `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term=${encodeURIComponent(query)}`],
    ['crossref', `https://api.crossref.org/works?rows=5&query=${encodeURIComponent(query)}`],
    ['github', `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}`],
    ['wikipedia', `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srsearch=${encodeURIComponent(query)}`],
  ];
  const results = await Promise.all(channels.map(async ([channel, url]) => {
    const timeout = AbortSignal.timeout(timeoutMs);
    const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
    try {
      const response = await fetchImpl(url, { signal: combined, headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { channel, ok: true, data: await readBoundedResponseJson(response, 4 * 1024 * 1024, 'Public API response exceeds the limit') };
    } catch (error) {
      return { channel, ok: false, error: redact(error?.message || error) };
    }
  }));
  return { query, authenticated: false, results };
}
