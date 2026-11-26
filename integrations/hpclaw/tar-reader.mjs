import { open, lstat, realpath, mkdir, rmdir, unlink, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { gunzip } from 'node:zlib';
import { promisify } from 'node:util';

const gunzipAsync = promisify(gunzip);
const BLOCK = 512;
const MAX_ARCHIVE_BYTES = 64 * 1024 * 1024;
const MAX_ENTRIES = 5000;
const MAX_FILE_BYTES = 16 * 1024 * 1024;
const ZERO = Buffer.alloc(BLOCK);

function fail(message) { throw new Error(`Unsafe or invalid tar archive: ${message}`); }

function readField(header, offset, length, label) {
  const field = header.subarray(offset, offset + length);
  const nul = field.indexOf(0);
  if (nul >= 0) {
    for (let i = nul + 1; i < field.length; i++) {
      if (field[i] !== 0 && field[i] !== 0x20) fail(`${label} field contains data after NUL`);
    }
    return decodeUtf8(field.subarray(0, nul), label);
  }
  return decodeUtf8(field, label).replace(/ +$/, '');
}

function parseOctal(field, label) {
  const text = field.toString('ascii').replace(/^\s+|\s+$/g, '').replace(/\0.*$/s, '');
  if (text === '') return 0;
  if (!/^[0-7]+$/.test(text)) fail(`${label} is not a valid octal number`);
  const value = Number.parseInt(text, 8);
  if (!Number.isSafeInteger(value) || value < 0) fail(`${label} is outside the supported range`);
  return value;
}

function headerNumber(header, offset, length, label) {
  const bytes = header.subarray(offset, offset + length);
  if (bytes[0] & 0x80) fail(`base-256 ${label} is unsupported`);
  return parseOctal(bytes, label);
}

function verifyChecksum(header) {
  const expected = headerNumber(header, 148, 8, 'checksum');
  let actual = 0;
  for (let i = 0; i < BLOCK; i++) actual += i >= 148 && i < 156 ? 0x20 : header[i];
  if (actual !== expected) fail('header checksum mismatch');
}

function decodeUtf8(bytes, label) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { fail(`${label} is not valid UTF-8`); }
}

const PAX_IGNORED_METADATA = new Set(['comment', 'mtime', 'atime', 'ctime', 'uid', 'gid', 'uname', 'gname', 'charset', 'hdrcharset']);

function parsePax(data, { global = false } = {}) {
  const result = new Map();
  let cursor = 0;
  while (cursor < data.length) {
    const space = data.indexOf(0x20, cursor);
    if (space < 0) fail('malformed PAX record length');
    const lengthText = data.subarray(cursor, space).toString('ascii');
    if (!/^[1-9][0-9]*$/.test(lengthText)) fail('malformed PAX record length');
    const length = Number(lengthText);
    const end = cursor + length;
    if (!Number.isSafeInteger(length) || end > data.length || data[end - 1] !== 0x0a || space + 1 >= end) fail('truncated PAX record');
    const record = data.subarray(space + 1, end - 1);
    const equal = record.indexOf(0x3d);
    if (equal <= 0) fail('malformed PAX key/value');
    const key = decodeUtf8(record.subarray(0, equal), 'PAX key');
    const value = decodeUtf8(record.subarray(equal + 1), 'PAX value');
    if (key.startsWith('GNU.sparse') || key === 'SCHILY.realsize' || key === 'SCHILY.filetype'
      || key === 'linkpath' || key.startsWith('SCHILY.xattr.') || key.startsWith('LIBARCHIVE.xattr.')) {
      fail(`unsupported PAX attribute ${key}`);
    }
    if (global && (key === 'path' || key === 'size')) fail(`global PAX structural attribute ${key} is forbidden`);
    if (!global && key !== 'path' && key !== 'size' && !PAX_IGNORED_METADATA.has(key)) fail(`unsupported PAX attribute ${key}`);
    if (global && !PAX_IGNORED_METADATA.has(key)) fail(`unsupported global PAX attribute ${key}`);
    if (result.has(key)) fail(`duplicate PAX attribute ${key}`);
    result.set(key, value);
    cursor = end;
  }
  return result;
}

function paxSize(value) {
  if (!/^(0|[1-9][0-9]*)$/.test(value)) fail('PAX size is invalid');
  const size = Number(value);
  if (!Number.isSafeInteger(size) || size > MAX_ARCHIVE_BYTES) fail('PAX size exceeds the archive limit');
  return size;
}

function safeArchivePath(value, type) {
  if (typeof value !== 'string' || value.length === 0 || value.includes('\0')) fail('empty path or NUL byte');
  if (value.includes('\\')) fail('backslashes are forbidden in paths');
  if (value.startsWith('/') || /^[A-Za-z]:/.test(value) || value.startsWith('//')) fail('absolute or drive-qualified path');
  let name = value;
  if (type === 'Directory' && name.endsWith('/')) name = name.slice(0, -1);
  if (!name || name.endsWith('/')) fail('invalid trailing slash');
  const rawParts = name.split('/');
  if (rawParts.some((component) => component === '..')) fail('parent path component');
  const parts = rawParts.filter((component) => component !== '.');
  if (!parts.length) {
    if (type !== 'Directory') fail('file path resolves to the extraction root');
    return { path: '.', parts: [] };
  }
  for (const component of parts) {
    if (!component) fail('empty path component');
    if (/[\u0000-\u001f<>:"|?*]/.test(component)) fail('Windows-invalid path character');
    if (/[ .]$/.test(component)) fail('Windows path component ends in a dot or space');
    const stem = component.split('.')[0].replace(/[ .]+$/g, '').toUpperCase();
    if (/^(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|COM[1-9¹²³]|LPT[1-9¹²³])$/.test(stem)) fail('Windows reserved device name');
  }
  return { path: parts.join('/'), parts };
}

function isReparsePoint(info) {
  return info.isSymbolicLink() || (typeof info.attributes === 'number' && (info.attributes & 0x400) !== 0);
}

function samePath(left, right) {
  const a = path.resolve(left);
  const b = path.resolve(right);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

async function assertPlainDirectory(dir) {
  let info;
  try { info = await lstat(dir); } catch { fail(`directory does not exist: ${dir}`); }
  if (isReparsePoint(info)) fail(`reparse point or symbolic link in destination: ${dir}`);
  if (!info.isDirectory()) fail(`destination component is not a directory: ${dir}`);
  const resolved = await realpath(dir);
  if (!samePath(resolved, dir)) fail(`destination path was re-resolved: ${dir}`);
}

async function validateCwd(cwd) {
  if (typeof cwd !== 'string' || !cwd) fail('cwd must be a non-empty path');
  const absolute = path.resolve(cwd);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  await assertPlainDirectory(current);
  const relative = absolute.slice(parsed.root.length).split(path.sep).filter(Boolean);
  for (const part of relative) {
    current = path.join(current, part);
    await assertPlainDirectory(current);
  }
  const resolved = await realpath(absolute);
  if (!samePath(resolved, absolute)) fail('cwd resolves through a different path');
  return resolved;
}

function parseArchive(archive) {
  const entries = [];
  let cursor = 0;
  let endBlocks = 0;
  let pax = null;
  let longName = null;
  let count = 0;
  let contentTotal = 0;
  while (cursor + BLOCK <= archive.length) {
    const header = archive.subarray(cursor, cursor + BLOCK);
    if (header.equals(ZERO)) {
      endBlocks++;
      cursor += BLOCK;
      if (endBlocks === 2) break;
      continue;
    }
    if (endBlocks) fail('nonzero block after tar end marker');
    verifyChecksum(header);
    if (++count > MAX_ENTRIES) fail(`more than ${MAX_ENTRIES} archive entries`);
    const magic = readField(header, 257, 6, 'magic');
    const nameField = readField(header, 0, 100, 'name');
    const prefix = magic.startsWith('ustar') ? readField(header, 345, 155, 'prefix') : '';
    let headerPath = prefix ? `${prefix}/${nameField}` : nameField;
    const typeFlag = header[156] === 0 ? '0' : String.fromCharCode(header[156]);
    const typeName = typeFlag === '5' ? 'Directory' : (typeFlag === '0' ? 'File' : null);
    const headerSize = headerNumber(header, 124, 12, 'size');
    cursor += BLOCK;
    const payloadSize = (typeName && pax?.has('size')) ? paxSize(pax.get('size')) : headerSize;
    if (payloadSize > archive.length - cursor) fail('truncated entry data');
    const data = archive.subarray(cursor, cursor + payloadSize);
    const paddedSize = Math.ceil(payloadSize / BLOCK) * BLOCK;
    if (paddedSize > archive.length - cursor) fail('truncated entry padding');
    cursor += paddedSize;

    if (typeFlag === 'x') {
      if (pax || longName) fail('stacked or ambiguous extension headers');
      pax = parsePax(data);
      continue;
    }
    if (typeFlag === 'g') {
      if (pax || longName) fail('stacked or ambiguous extension headers');
      parsePax(data, { global: true });
      continue;
    }
    if (typeFlag === 'L') {
      if (longName || pax) fail('stacked or ambiguous extension headers');
      const nul = data.indexOf(0);
      if (nul < 0 || data.subarray(nul + 1).some((byte) => byte !== 0)) fail('malformed GNU LongLink name');
      longName = decodeUtf8(data.subarray(0, nul), 'GNU LongLink name');
      continue;
    }
    if (!typeName) {
      if (['1', '2', '3', '4', '6', 'S', 'K'].includes(typeFlag)) fail(`links, devices, and sparse files are forbidden (type ${typeFlag})`);
      fail(`unsupported tar entry type ${JSON.stringify(typeFlag)}`);
    }

    const finalPath = pax?.get('path') ?? longName ?? headerPath;
    const finalSize = payloadSize;
    if (typeName === 'File' && finalSize > MAX_FILE_BYTES) fail(`file exceeds ${MAX_FILE_BYTES} bytes`);
    if (typeName === 'Directory' && finalSize !== 0) fail('directory entry contains data');
    const normalized = safeArchivePath(finalPath, typeName);
    contentTotal += finalSize;
    if (contentTotal > MAX_ARCHIVE_BYTES) fail(`expanded file data exceeds ${MAX_ARCHIVE_BYTES} bytes`);
    entries.push({ ...normalized, type: typeName, data: typeName === 'File' ? data : null, size: finalSize });
    pax = null;
    longName = null;
  }
  if (endBlocks !== 2) fail('missing two tar end blocks or truncated header');
  if (pax || longName) fail('extension header has no following entry');
  for (let i = cursor; i < archive.length; i++) if (archive[i] !== 0) fail('nonzero bytes after tar end marker');
  return entries;
}

function validateEntryOverlaps(entries) {
  const byPath = new Map();
  for (const entry of entries) {
    const key = entry.path.toLowerCase();
    if (byPath.has(key)) fail(`duplicate archive path: ${entry.path}`);
    byPath.set(key, entry.type);
  }
  for (const entry of entries) {
    for (let i = 1; i < entry.parts.length; i++) {
      const ancestor = entry.parts.slice(0, i).join('/').toLowerCase();
      if (byPath.get(ancestor) === 'File') fail(`file is an ancestor of another entry: ${entry.path}`);
    }
    if (entry.type === 'File') {
      const prefix = `${entry.path.toLowerCase()}/`;
      for (const existing of byPath.keys()) if (existing.startsWith(prefix)) fail(`file overlaps another entry: ${entry.path}`);
    }
  }
}

async function validateDestination(cwd, entries, accepted) {
  const checks = new Map();
  for (let index = 0; index < entries.length; index++) {
    if (!accepted[index]) continue;
    const entry = entries[index];
    let parent = cwd;
    for (const part of entry.parts.slice(0, -1)) {
      parent = path.join(parent, part);
      checks.set(parent.toLowerCase(), { path: parent, type: 'Directory' });
    }
    const target = path.join(cwd, ...entry.parts);
    checks.set(target.toLowerCase(), { path: target, type: entry.type });
  }
  for (const check of checks.values()) {
    let info;
    try { info = await lstat(check.path); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (isReparsePoint(info)) fail(`destination contains a reparse point or symbolic link: ${check.path}`);
    if (check.type === 'Directory') {
      if (!info.isDirectory()) fail(`destination parent is not a directory: ${check.path}`);
    } else {
      fail(`refusing to overwrite an existing path: ${check.path}`);
    }
  }
}

async function materialize(cwd, entries, accepted) {
  const createdFiles = [];
  const createdDirs = [];
  const ensureDirectory = async (dir) => {
    try { await mkdir(dir); createdDirs.push(dir); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    await assertPlainDirectory(dir);
  };
  try {
    for (let index = 0; index < entries.length; index++) {
      if (!accepted[index]) continue;
      const entry = entries[index];
      let parent = cwd;
      for (const part of entry.parts.slice(0, -1)) {
        parent = path.join(parent, part);
        await ensureDirectory(parent);
      }
      const target = path.join(cwd, ...entry.parts);
      const relative = path.relative(cwd, target);
      if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) fail('resolved destination escapes cwd');
      if (entry.type === 'Directory') {
        await ensureDirectory(target);
        continue;
      }
      await assertPlainDirectory(parent);
      const handle = await open(target, 'wx');
      createdFiles.push(target);
      try {
        await handle.writeFile(entry.data);
        await handle.sync();
      } finally { await handle.close(); }
    }
  } catch (error) {
    for (const file of createdFiles.reverse()) {
      try { await unlink(file); } catch { /* only remove paths created by this call */ }
    }
    for (const dir of createdDirs.reverse()) {
      try { await rmdir(dir); } catch { /* keep directories that are no longer empty */ }
    }
    throw error;
  }
}

/** Read and safely extract a regular-file/directory tar archive into an existing directory. */
export async function x({ file, cwd, filter } = {}) {
  if (typeof file !== 'string' || !file) fail('file must be a non-empty path');
  if (filter !== undefined && typeof filter !== 'function') fail('filter must be a function');
  const destination = await validateCwd(cwd);
  const info = await stat(file);
  if (!info.isFile() || info.size > MAX_ARCHIVE_BYTES) fail(`archive must be a file no larger than ${MAX_ARCHIVE_BYTES} bytes`);
  let archive = await readFile(file);
  if (archive.length >= 2 && archive[0] === 0x1f && archive[1] === 0x8b) {
    try { archive = await gunzipAsync(archive, { maxOutputLength: MAX_ARCHIVE_BYTES }); }
    catch { fail('gzip stream is corrupt or expands beyond the size limit'); }
  } else if (/\.(?:tgz|tar\.gz)$/i.test(file)) {
    fail('file extension indicates gzip but the gzip signature is missing');
  }
  if (archive.length > MAX_ARCHIVE_BYTES) fail(`expanded archive exceeds ${MAX_ARCHIVE_BYTES} bytes`);
  const entries = parseArchive(archive);
  validateEntryOverlaps(entries);
  const accepted = [];
  for (const entry of entries) {
    accepted.push(filter ? Boolean(await filter(entry.path, { type: entry.type })) : true);
  }
  await validateDestination(destination, entries, accepted);
  await materialize(destination, entries, accepted);
}

export default x;
