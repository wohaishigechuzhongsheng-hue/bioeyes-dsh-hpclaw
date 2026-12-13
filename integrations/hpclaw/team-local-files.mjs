import { randomUUID } from 'node:crypto';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir as mkdirFs, readdir, lstat, stat, open, rename as renameFs, readFile, writeFile as writeFileFs, unlink, rm } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { isUnsafeWindowsPath, protectedResearchPathPart } from '../../assets/plugins/dsh-hpclaw/lib/research-paths.mjs';

const execFileAsync = promisify(execFile);
const MAX_STAGE_BYTES = 64 * 1024 * 1024;
const DEFAULT_PREVIEW_BYTES = 1024 * 1024;
const DRIVE_ROOT = /^[A-Za-z]:[\\/]?$/;
const scopedDirectoryNames = new Set(['sessions', 'mnemon', 'vault', 'credentials']);

function canonical(input) {
  if (typeof input !== 'string' || !input.trim() || input.includes('\0')) throw new Error('path is required');
  if (isUnsafeWindowsPath(input)) throw new Error('device and stream paths are not allowed');
  return path.resolve(input);
}
function sameOrChild(root, target) {
  const relative = path.relative(root, target);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}
function inspectPathChainSync(target, { allowMissing = false, checkPath = () => {} } = {}) {
  let current = path.parse(target).root;
  let nearestExisting = current;
  let missingAt = null;
  for (const piece of path.relative(current, target).split(path.sep).filter(Boolean)) {
    current = path.join(current, piece);
    checkPath(current);
    try {
      const info = fsSync.lstatSync(current);
      if (info.isSymbolicLink()) throw new Error('reparse points and symbolic links are not allowed');
      if (current !== target && !info.isDirectory()) throw new Error('path component is not a directory');
      nearestExisting = current;
    } catch (error) {
      if (error.code !== 'ENOENT' || !allowMissing) throw error;
      missingAt = current;
      break;
    }
  }
  const nearestReal = fsSync.realpathSync.native(nearestExisting);
  const resolvedCandidate = missingAt
    ? path.resolve(nearestReal, path.relative(nearestExisting, target))
    : nearestReal;
  checkPath(resolvedCandidate);
  return { nearestReal, resolvedCandidate };
}
function isProtectedName(target) {
  return path.parse(target).root === target || DRIVE_ROOT.test(target)
    || target.split(/[\\/]+/).some(piece => {
      const name = piece.replace(/[ .]+$/, '').toLowerCase();
      return !scopedDirectoryNames.has(name) && protectedResearchPathPart.test(name);
    });
}
function entryDto(target, info) {
  return { name: path.basename(target), path: target, kind: info.isDirectory() ? 'directory' : info.isSymbolicLink() ? 'symlink' : 'file', size: info.size, modifiedAt: info.mtimeMs };
}
function resolvePickerScript(scriptPath) {
  if (scriptPath) return path.resolve(scriptPath);
  const appRoot = process.env.HPCLAW_APP_ROOT;
  if (typeof appRoot === 'string' && appRoot.trim()) return path.join(path.resolve(appRoot), 'team-file-picker.ps1');
  const moduleUrl = import.meta.url;
  if (typeof moduleUrl !== 'string') throw new Error('local file picker helper path is unavailable');
  return path.join(path.dirname(fileURLToPath(moduleUrl)), 'team-file-picker.ps1');
}
function httpError(error) {
  if (error?.code === 'HPCLAW_STAGE_TOO_LARGE') return { status: 413, message: 'Upload exceeds the 64 MiB limit' };
  if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') return { status: 404, message: 'Local file resource not found' };
  if (error?.code === 'EACCES' || error?.code === 'EPERM'
    || /protected|outside an approved|resolved path is outside|symbolic links|reparse points|read-only|drive roots|approved root/i.test(String(error?.message || ''))) {
    return { status: 403, message: 'Local file access denied' };
  }
  return { status: 400, message: 'Invalid local file request' };
}

export function createTeamLocalFiles({ workspaceRoot, protectedPaths = [], picker = null, opener = null, scriptPath } = {}) {
  if (process.platform !== 'win32') throw new Error('team local files are supported only on Windows');
  const workspace = canonical(workspaceRoot);
  const roots = new Set([workspace]);
  const protectedRoots = protectedPaths.map(canonical);
  const fileGrants = new Map();
  const pickerScriptPath = resolvePickerScript(scriptPath);
  let requestCounter = 0;
  const searches = new Map();

  function ensureNotProtected(target) {
    if (isProtectedName(target) || protectedRoots.some(root => sameOrChild(root, target))) throw new Error('path is protected');
  }
  function rootFor(target) {
    return [...roots].find(root => sameOrChild(root, target));
  }
  function inspectAbsoluteChainSync(target, { allowMissing = false } = {}) {
    return inspectPathChainSync(target, { allowMissing, checkPath: ensureNotProtected });
  }
  function assertPathSync(input, { write = false, allowMissing = false } = {}) {
    const target = canonical(input);
    ensureNotProtected(target);
    const root = rootFor(target);
    if (root) {
      const { resolvedCandidate: realRoot } = inspectAbsoluteChainSync(root);
      const { resolvedCandidate } = inspectAbsoluteChainSync(target, { allowMissing });
      if (!sameOrChild(realRoot, resolvedCandidate)) throw new Error('resolved path is outside the approved team root');
      return target;
    }
    const grantedFile = fileGrants.get(target.toLocaleLowerCase('en-US'));
    if (grantedFile) {
      if (write) throw new Error('picked file grants are read-only');
      const { resolvedCandidate } = inspectAbsoluteChainSync(target);
      if (resolvedCandidate.toLocaleLowerCase('en-US') !== grantedFile.realPath.toLocaleLowerCase('en-US')) {
        throw new Error('picked file grant no longer matches its original file');
      }
      return target;
    }
    throw new Error('path is outside an approved team root');
  }
  async function assertPath(input, options = {}) { return assertPathSync(input, options); }
  async function assertExisting(input, { write = false } = {}) {
    const target = await assertPath(input, { write });
    const info = await lstat(target);
    if (info.isSymbolicLink()) throw new Error('reparse points and symbolic links are not allowed');
    return { target, info };
  }
  async function listDrives() {
    const available = [];
    for (const root of [...roots]) {
      try { assertPathSync(root); available.push(root); }
      catch (error) { if (root === workspace) throw error; roots.delete(root); }
    }
    return available;
  }
  async function list(dirPath) {
    const { target, info } = await assertExisting(dirPath);
    if (!info.isDirectory()) throw new Error('path is not a directory');
    const out = [];
    for (const item of await readdir(target, { withFileTypes: true })) {
      // These hold implementation state, not member documents. They remain
      // addressable by the transfer/edit services but stay out of root listings.
      if (target === workspace && ['.team-trash', '.incoming', 'remote-edit-sessions'].includes(item.name)) continue;
      const child = path.join(target, item.name);
      try {
        ensureNotProtected(child);
        const info = await lstat(child);
        if (info.isSymbolicLink()) { out.push(entryDto(child, info)); continue; }
        const checked = await assertExisting(child);
        out.push(entryDto(child, checked.info));
      } catch (error) { if (error.message.includes('protected')) continue; throw error; }
    }
    return out;
  }
  async function fileStat(filePath) { const { target, info } = await assertExisting(filePath); return entryDto(target, info); }
  async function makeDirectory(dirPath) { const target = await assertPath(dirPath, { write: true, allowMissing: true }); await mkdirFs(target, { recursive: true }); }
  async function createFile(filePath) { const target = await assertPath(filePath, { write: true, allowMissing: true }); const handle = await open(target, 'wx'); await handle.close(); }
  async function writeFileContent(filePath, content) {
    const target = await assertPath(filePath, { write: true });
    const { info } = await assertExisting(target, { write: true });
    if (!info.isFile() || typeof content !== 'string') throw new Error('writeFile requires an existing regular file and string content');
    await writeFileFs(target, content, { encoding: 'utf8' });
  }
  async function walk(dirPath, maxEntries = 5000) {
    const start = (await assertExisting(dirPath)).target;
    const files = [], dirs = [], pending = [start]; let truncated = false;
    while (pending.length) {
      if (files.length + dirs.length >= maxEntries) { truncated = true; break; }
      const dir = pending.pop();
      for (const item of await readdir(dir, { withFileTypes: true })) {
        if (dir === workspace && ['.team-trash', '.incoming', 'remote-edit-sessions'].includes(item.name)) continue;
        const child = path.join(dir, item.name);
        try {
          const { info } = await assertExisting(child);
          if (info.isDirectory()) { dirs.push(child); pending.push(child); }
          else if (info.isFile()) files.push({ path: child, size: info.size });
        } catch (error) { if (!/symbolic links|protected/.test(error.message)) throw error; }
        if (files.length + dirs.length >= maxEntries) { truncated = true; break; }
      }
    }
    return { files, dirs, truncated };
  }
  async function rename(from, to) {
    const source = (await assertExisting(from, { write: true })).target;
    const dest = await assertPath(to, { write: true, allowMissing: true });
    if (fsSync.existsSync(dest)) throw new Error('destination already exists');
    await renameFs(source, dest);
  }
  async function copy(sourcePaths, targetDirectory) {
    if (!Array.isArray(sourcePaths) || !sourcePaths.length) throw new Error('source paths are required');
    const target = (await assertExisting(targetDirectory, { write: true })).target;
    if (!(await stat(target)).isDirectory()) throw new Error('copy target must be a directory');
    const paths = [];
    for (const sourcePath of sourcePaths) {
      const source = (await assertExisting(sourcePath)).target;
      const info = await lstat(source);
      if (info.isDirectory() && sameOrChild(source, target)) throw new Error('cannot copy a directory into itself');
      const parsed = path.parse(path.basename(source));
      let dest;
      for (let i = 0; i < 10000; i++) {
        const suffix = i === 0 ? '' : i === 1 ? ' - 副本' : ` - 副本 (${i})`;
        dest = path.join(target, info.isDirectory() ? `${path.basename(source)}${suffix}` : `${parsed.name}${suffix}${parsed.ext}`);
        if (!fsSync.existsSync(dest)) break;
      }
      await assertPath(dest, { write: true, allowMissing: true });
      let destinationCreated = false;
      try { await copyTree(source, dest, () => { destinationCreated = true; }); }
      catch (error) { if (destinationCreated) await rm(dest, { recursive: true, force: true }).catch(() => {}); throw error; }
      paths.push(dest);
    }
    return { paths };
  }
  async function copyTree(source, dest, onCreated = null, isRoot = true) {
    const { target, info } = await assertExisting(source);
    if (info.isSymbolicLink()) throw new Error('symbolic links cannot be copied');
    assertPathSync(dest, { write: true, allowMissing: true });
    if (info.isDirectory()) {
      await mkdirFs(dest);
      if (isRoot) onCreated?.();
      for (const name of await readdir(target)) await copyTree(path.join(target, name), path.join(dest, name), onCreated, false);
    } else if (info.isFile()) {
      const sourceHandle = await open(target, 'r');
      let destinationHandle;
      try {
        const openedInfo = await sourceHandle.stat();
        if (!openedInfo.isFile()) throw new Error('source changed to a non-file during copy');
        destinationHandle = await open(dest, 'wx');
        if (isRoot) onCreated?.();
        await pipeline(sourceHandle.createReadStream(), destinationHandle.createWriteStream());
      } finally {
        await sourceHandle.close();
        await destinationHandle?.close();
      }
    } else throw new Error('unsupported filesystem entry');
  }
  async function validateTree(target) {
    const { info } = await assertExisting(target, { write: true });
    if (info.isSymbolicLink()) throw new Error('symbolic links are not allowed');
    if (!info.isDirectory()) return;
    for (const name of await readdir(target)) await validateTree(path.join(target, name));
  }
  async function moveSelectedFile(source, destination) {
    try { await renameFs(source, destination); }
    catch (error) {
      if (error.code !== 'EXDEV') throw error;
      const { info } = await assertExisting(source, { write: true });
      if (!info.isFile()) throw new Error('cross-volume recovery supports selected regular files only');
      let destinationCreated = false;
      try {
        await copyTree(source, destination, () => { destinationCreated = true; });
        await unlink(source);
      } catch (copyError) {
        if (destinationCreated) await rm(destination, { recursive: true, force: true }).catch(() => {});
        throw copyError;
      }
    }
  }
  async function listTrash() {
    const trashRoot = path.join(workspace, '.team-trash');
    try { await assertExisting(trashRoot); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
    const entries = [];
    for (const name of await readdir(trashRoot)) {
      if (!/^[0-9a-f-]{36}\.json$/i.test(name)) continue;
      const id = name.slice(0, -5);
      try {
        const metadataPath = path.join(trashRoot, name);
        const metadataInfo = await assertExisting(metadataPath);
        if (!metadataInfo.info.isFile()) continue;
        const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
        const saved = path.join(trashRoot, id);
        const { info } = await assertExisting(saved);
        entries.push({ id, path: saved, originalPath: metadata.originalPath, trashedAt: metadata.trashedAt, ...entryDto(saved, info) });
      } catch { /* ignore incomplete or damaged trash records */ }
    }
    return entries;
  }
  async function restoreTrash(id) {
    if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error('invalid trash id');
    const trashRoot = path.join(workspace, '.team-trash');
    const metadataPath = await assertPath(path.join(trashRoot, `${id}.json`));
    const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
    const saved = await assertPath(path.join(trashRoot, id));
    const target = await assertPath(metadata.originalPath, { write: true, allowMissing: true });
    if (fsSync.existsSync(target)) throw new Error('restore destination already exists');
    const parent = path.dirname(target);
    const parentInfo = await lstat(parent);
    if (!parentInfo.isDirectory() || parentInfo.isSymbolicLink()) throw new Error('restore parent must be an existing real directory');
    await validateTree(saved);
    const { info } = await assertExisting(saved, { write: true });
    if (info.isDirectory()) await renameFs(saved, target);
    else await moveSelectedFile(saved, target);
    await rm(metadataPath, { force: true });
    return { ok: true, path: target };
  }
  async function trash(targetPath) {
    const target = (await assertExisting(targetPath, { write: true })).target;
    if ([...roots].some(root => path.relative(root, target) === '')) throw new Error('approved root cannot be trashed');
    const trashRoot = path.join(workspace, '.team-trash');
    if (sameOrChild(trashRoot, target)) throw new Error('team trash storage cannot be trashed');
    await validateTree(target);
    assertPathSync(trashRoot, { write: true, allowMissing: true });
    await mkdirFs(trashRoot, { recursive: true });
    const id = randomUUID();
    const saved = path.join(trashRoot, id);
    const metadataPath = path.join(trashRoot, `${id}.json`);
    await writeFileFs(metadataPath, JSON.stringify({ originalPath: target, trashedAt: new Date().toISOString() }), { flag: 'wx' });
    try {
      const { info } = await assertExisting(target, { write: true });
      if (info.isDirectory()) await renameFs(target, saved);
      else await moveSelectedFile(target, saved);
    } catch (error) { await rm(metadataPath, { force: true }).catch(() => {}); throw error; }
    return { ok: true, id, path: saved };
  }
  async function openPath(targetPath) {
    const target = (await assertExisting(targetPath)).target;
    if (opener) await opener(target);
    else await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', pickerScriptPath, '-Open', '-Path', target], { windowsHide: true, timeout: 10000 });
    return { ok: true };
  }
  async function preview(targetPath, maxBytesOrOptions) {
    const { target, info: fileInfo } = await assertExisting(targetPath);
    const legacy = typeof maxBytesOrOptions === 'number';
    const options = legacy ? { mode: 'binary', maxBytes: maxBytesOrOptions } : maxBytesOrOptions;
    if (!options || !['binary', 'text', 'head'].includes(options.mode)) throw new Error('invalid preview mode');
    const maxBytes = options.maxBytes ?? DEFAULT_PREVIEW_BYTES;
    if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > 50 * 1024 * 1024) throw new Error('invalid preview limit');
    if (options.mode === 'head' && (!Number.isInteger(options.lineLimit) || options.lineLimit < 1 || options.lineLimit > 200)) throw new Error('invalid line limit');
    const handle = await open(target, 'r');
    const chunks = [];
    let bytesRead = 0;
    let position = 0;
    let reached = false;
    try {
      const lineLimit = options.mode === 'head' ? options.lineLimit : Infinity;
      let lines = 0;
      while (bytesRead < maxBytes && !reached) {
        const buffer = Buffer.alloc(Math.min(64 * 1024, maxBytes - bytesRead));
        const result = await handle.read(buffer, 0, buffer.length, position);
        if (!result.bytesRead) break;
        position += result.bytesRead;
        let chunk = buffer.subarray(0, result.bytesRead);
        if (options.mode === 'head') {
          for (let i = 0; i < chunk.length; i++) {
            if (chunk[i] === 10 && ++lines === lineLimit) { chunk = chunk.subarray(0, i); reached = true; break; }
          }
        }
        chunks.push(chunk);
        bytesRead += chunk.length;
        if (result.bytesRead < buffer.length) break;
      }
    } finally { await handle.close(); }
    let data = Buffer.concat(chunks, bytesRead);
    if (options.mode === 'head') { let lines = 0, cut = data.length; for (let i = 0; i < data.length; i++) if (data[i] === 10 && ++lines === options.lineLimit) { cut = i; reached = true; break; } data = data.subarray(0, cut); }
    if (legacy) return data;
    return { path: target, encoding: options.mode === 'binary' ? 'base64' : 'utf8', content: data.toString(options.mode === 'binary' ? 'base64' : 'utf8'), bytesRead: data.length, totalSize: fileInfo.size, truncated: reached || data.length < fileInfo.size, ...(options.lineLimit ? { lineLimit: options.lineLimit } : {}) };
  }
  async function search(root, query, signal) {
    const start = (await assertExisting(root)).target;
    if (typeof query !== 'string' || !query) throw new Error('search query is required');
    const results = [];
    async function visit(dir) {
      if (signal?.aborted) return;
      for (const item of await readdir(dir, { withFileTypes: true })) {
        if (signal?.aborted) return;
        const child = path.join(dir, item.name);
        try {
          const { info } = await assertExisting(child);
          if (item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())) results.push(entryDto(child, info));
          if (info.isDirectory()) await visit(child);
        } catch (error) { if (!/symbolic links|protected/.test(error.message)) throw error; }
      }
    }
    await visit(start); return results;
  }
  async function pickDirectory() {
    if (typeof picker !== 'function') throw new Error('directory picker is unavailable');
    const selected = await picker('directory', { defaultPath: workspace });
    if (!selected) return null;
    const target = canonical(selected);
    ensureNotProtected(target);
    if (DRIVE_ROOT.test(target)) throw new Error('drive roots cannot be approved');
    inspectAbsoluteChainSync(target);
    const info = fsSync.lstatSync(target);
    if (!info.isDirectory()) throw new Error('picker must return a directory');
    roots.add(target); return target;
  }
  async function pickFiles() {
    if (typeof picker !== 'function') throw new Error('file picker is unavailable');
    const selected = await picker('files', { defaultPath: workspace });
    if (!selected) return [];
    if (!Array.isArray(selected)) throw new Error('file picker must return an array');
    const prepared = [];
    for (const item of selected) {
      const target = canonical(typeof item === 'string' ? item : item?.path);
      ensureNotProtected(target);
      const { resolvedCandidate } = inspectAbsoluteChainSync(target);
      const info = fsSync.lstatSync(target);
      if (info.isSymbolicLink() || !info.isFile()) throw new Error('file picker must return real regular files');
      prepared.push({ target, realPath: resolvedCandidate, name: path.basename(target), size: info.size });
    }
    for (const item of prepared) fileGrants.set(item.target.toLocaleLowerCase('en-US'), { realPath: item.realPath });
    return prepared.map(({ target, name, size }) => ({ path: target, name, size }));
  }
  function cancelSearch(requestId) { const controller = searches.get(requestId); if (controller) { controller.abort(); searches.delete(requestId); return true; } return false; }
  async function searchWithId(root, query, suppliedRequestId) {
    const requestId = suppliedRequestId || `local-${++requestCounter}-${randomUUID()}`;
    if (typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(requestId)) throw new Error('invalid search request id');
    const controller = new AbortController(); searches.set(requestId, controller);
    try { return { requestId, results: await search(root, query, controller.signal) }; } finally { searches.delete(requestId); }
  }
  return { defaultRoot: workspace, workspaceRoot: workspace, listDrives, list, stat: fileStat, mkdir: makeDirectory, createFile, writeFile: writeFileContent, walk, rename, copy, trash, listTrash, restoreTrash, open: openPath, preview, search: searchWithId, cancelSearch, pickDirectory, pickFiles, assertPathSync, assertPath };
}

export function createWindowsDirectoryPicker({ selfTest = false, scriptPath } = {}) {
  if (process.platform !== 'win32') return async () => { throw new Error('directory picker is unavailable on this platform'); };
  return async (mode = 'directory', { defaultPath } = {}) => {
    const psScript = resolvePickerScript(scriptPath);
    const args = ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', psScript];
    if (selfTest) args.push('-SelfTest');
    else if (mode === 'files') args.push('-Files', '-InitialDirectory', defaultPath || '');
    else if (defaultPath) args.push('-InitialDirectory', defaultPath);
    const { stdout } = await execFileAsync('powershell.exe', args, { windowsHide: true, timeout: selfTest ? 15000 : 10 * 60 * 1000, maxBuffer: 1024 * 1024 });
    if (selfTest) return { selfTest: stdout.trim() === 'PICKER_SELF_TEST_OK' };
    const value = stdout.trim();
    if (!value) return mode === 'files' ? [] : null;
    if (mode === 'files') return JSON.parse(value);
    return value;
  };
}

export function registerTeamLocalFiles(app, { dataRoot, protectedPaths = [], picker, opener, scriptPath, routePrefix = '/api/team/local-files' } = {}) {
  // Non-Windows test shim: the full workstation file service is Windows-only (DPAPI + PowerShell picker).
  // On Linux/macOS provide a minimal POSIX root-confined service so the backend can boot for cluster/API tests.
  if (process.platform !== 'win32') {
    const root = path.resolve(dataRoot || process.cwd(), 'workspace');
    fsSync.mkdirSync(root, { recursive: true });
    const inRoot = value => { const t = path.resolve(String(value)); return t === root || t.startsWith(root + path.sep); };
    const service = {
      defaultRoot: root, workspaceRoot: root,
      assertPathSync: value => { const t = path.resolve(String(value)); if (!inRoot(t)) throw new Error('resolved path is outside the approved team root'); return t; },
      assertPath: async value => service.assertPathSync(value),
      legacyLocalFilesMiddleware: () => (_req, _res, next) => next(),
      listDrives: () => [], list: async () => [], stat: async () => ({}), mkdir: async () => ({}),
      createFile: async () => ({}), writeFile: async () => ({}), walk: async () => [], rename: async () => ({}),
      copy: async () => [], trash: async () => ({}), listTrash: () => [], restoreTrash: async () => ({}),
      open: async () => ({}), preview: async () => ({ kind: 'unsupported' }), search: async () => [], cancelSearch: () => {},
      pickDirectory: async () => null, pickFiles: async () => [],
    };
    return service;
  }
  const safeDataRoot = canonical(dataRoot);
  if (DRIVE_ROOT.test(safeDataRoot)) throw new Error('data root cannot be a drive root');
  inspectPathChainSync(safeDataRoot, { allowMissing: true, checkPath: target => {
    if (isProtectedName(target) || protectedPaths.some(protectedPath => sameOrChild(canonical(protectedPath), target))) throw new Error('data root is protected');
  } });
  fsSync.mkdirSync(safeDataRoot, { recursive: true });
  inspectPathChainSync(safeDataRoot);
  const workspaceRoot = path.join(safeDataRoot, 'workspace');
  inspectPathChainSync(workspaceRoot, { allowMissing: true, checkPath: target => {
    if (isProtectedName(target) || protectedPaths.some(protectedPath => sameOrChild(canonical(protectedPath), target))) throw new Error('workspace root is protected');
  } });
  fsSync.mkdirSync(workspaceRoot, { recursive: true });
  const service = createTeamLocalFiles({ workspaceRoot, protectedPaths, picker, opener, scriptPath });
  service.assertPathSync(workspaceRoot);
  const route = (method, verbs, handler) => {
    for (const verb of verbs) app[verb](`${routePrefix}/${method}`, async (req, res, next) => {
      try { const value = await handler(req, res); if (res.headersSent) return; res.setHeader?.('Cache-Control', 'no-store'); res.status?.(200); if (typeof res.json === 'function') return res.json(value === undefined ? null : value); return value; }
      catch (error) {
        if (res.headersSent) { if (typeof next === 'function') return next(error); return; }
        const mapped = httpError(error);
        res.setHeader?.('Cache-Control', 'no-store');
        if (typeof res.status === 'function') return res.status(mapped.status).json({ error: mapped.message });
        throw new Error(mapped.message);
      }
    });
  };
  route('listDrives', ['get', 'post'], () => service.listDrives());
  route('list', ['post'], req => service.list(req.body?.dirPath));
  route('stat', ['post'], req => service.stat(req.body?.targetPath));
  route('mkdir', ['post'], req => service.mkdir(req.body?.dirPath));
  route('createFile', ['post'], req => service.createFile(req.body?.targetPath));
  route('writeFile', ['post'], req => service.writeFile(req.body?.targetPath, req.body?.content));
  route('walk', ['post'], req => service.walk(req.body?.dirPath));
  route('rename', ['post'], req => service.rename(req.body?.from, req.body?.to));
  route('copy', ['post'], req => service.copy(req.body?.sourcePaths, req.body?.targetDirectory));
  route('trash', ['post'], req => service.trash(req.body?.targetPath));
  route('listTrash', ['get', 'post'], () => service.listTrash());
  route('restoreTrash', ['post'], req => service.restoreTrash(req.body?.id));
  route('open', ['post'], req => service.open(req.body?.targetPath));
  route('preview', ['post'], req => service.preview(req.body?.targetPath, req.body?.maxBytes));
  route('search', ['post'], req => service.search(req.body?.root, req.body?.query, req.body?.requestId));
  route('cancelSearch', ['post'], req => service.cancelSearch(req.body?.requestId));
  route('pickDirectory', ['post'], () => service.pickDirectory());
  route('pickFiles', ['post'], () => service.pickFiles());
  app.post(`${routePrefix}/stage`, async (req, res, next) => {
    let size = 0;
    let handle;
    let stageRoot;
    let stageCreated = false;
    const stageId = randomUUID();
    try {
      const fileName = typeof req.query?.name === 'string' ? req.query.name : '';
      const suppliedRelativePath = typeof req.query?.relativePath === 'string' ? req.query.relativePath : '';
      if (!fileName || fileName === '.' || fileName === '..' || path.basename(fileName) !== fileName
        || /[\\/:<>"|?*\x00-\x1f]/.test(fileName) || /[. ]$/.test(fileName)
        || /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(fileName)) throw new Error('valid file name required');
      const relativeFilePath = suppliedRelativePath || fileName;
      if (path.isAbsolute(relativeFilePath) || relativeFilePath.split(/[\\/]/).some(bit => !bit || bit === '..' || bit === '.')) throw new Error('invalid relative path');
      if (path.basename(relativeFilePath) !== fileName) throw new Error('relativePath basename must match name');
      const relativeDirectory = path.dirname(relativeFilePath) === '.' ? '' : path.dirname(relativeFilePath);
      const incomingRoot = path.join(workspaceRoot, '.incoming');
      service.assertPathSync(incomingRoot, { write: true, allowMissing: true });
      await mkdirFs(incomingRoot, { recursive: true });
      stageRoot = path.join(incomingRoot, stageId);
      service.assertPathSync(stageRoot, { write: true, allowMissing: true });
      await mkdirFs(stageRoot, { recursive: false });
      stageCreated = true;
      const targetDir = path.join(stageRoot, relativeDirectory);
      service.assertPathSync(targetDir, { write: true, allowMissing: true });
      await mkdirFs(targetDir, { recursive: true });
      const target = path.join(targetDir, fileName);
      service.assertPathSync(target, { write: true, allowMissing: true });
      service.assertPathSync(target, { write: true, allowMissing: true });
      handle = await open(target, 'wx');
      for await (const inputChunk of req) {
        const chunk = Buffer.isBuffer(inputChunk) ? inputChunk : Buffer.from(inputChunk);
        size += chunk.length;
        if (size > MAX_STAGE_BYTES) throw Object.assign(new Error('stage upload exceeds 64 MiB'), { code: 'HPCLAW_STAGE_TOO_LARGE' });
        let offset = 0;
        while (offset < chunk.length) {
          const result = await handle.write(chunk, offset, chunk.length - offset);
          if (!result.bytesWritten) throw new Error('staging file write made no progress');
          offset += result.bytesWritten;
        }
      }
      await handle.close();
      handle = undefined;
      await service.assertPath(target);
      res.setHeader?.('Cache-Control', 'no-store'); res.status?.(201); return res.json({ path: target, size });
    } catch (error) {
      await handle?.close().catch(() => {});
      if (stageCreated && stageRoot) await rm(stageRoot, { recursive: true, force: true }).catch(() => {});
      if (res.headersSent) { if (typeof next === 'function') return next(error); return; }
      const mapped = httpError(error);
      res.setHeader?.('Cache-Control', 'no-store');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });
  return { ...service, workspaceRoot };
}
