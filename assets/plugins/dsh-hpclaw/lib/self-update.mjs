import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { verifyPayload } from './bridge.mjs';

export const UPDATE_REPOSITORY = 'wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw';
export const UPDATE_API_BASE = 'https://api.github.com';
export const PACKAGE_NAME = 'dsh-hpclaw';

const MAX_TARBALL_BYTES = 128 * 1024 * 1024;
const MAX_UNPACKED_BYTES = 512 * 1024 * 1024;
const MAX_PACKAGE_FILES = 12000;
const USER_AGENT = 'dsh-hpclaw-updater';
const DOWNLOAD_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

export class SelfUpdateError extends Error {
  constructor(message, code = 'update-failed') {
    super(message);
    this.name = 'SelfUpdateError';
    this.code = code;
  }
}

function updateError(message, code) {
  return new SelfUpdateError(message, code);
}

function parseSemver(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(value || '').trim());
  if (!match) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    pre: match[4] ? match[4].split('.') : [],
  };
}

export function compareVersions(left, right) {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) return 0;
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) return a.core[index] > b.core[index] ? 1 : -1;
  }
  if (!a.pre.length && !b.pre.length) return 0;
  if (!a.pre.length) return 1;
  if (!b.pre.length) return -1;
  const length = Math.max(a.pre.length, b.pre.length);
  for (let index = 0; index < length; index += 1) {
    const x = a.pre[index];
    const y = b.pre[index];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    const numericX = /^\d+$/.test(x);
    const numericY = /^\d+$/.test(y);
    if (numericX && numericY) return Number(x) > Number(y) ? 1 : -1;
    if (numericX !== numericY) return numericX ? -1 : 1;
    return x > y ? 1 : -1;
  }
  return 0;
}

// Release tags use suffixes such as `v0.1.12-dsh`; the npm package version is
// `0.1.12`. Other prerelease suffixes remain ordinary semver prereleases.
export function versionFromReleaseTag(tag) {
  const raw = String(tag || '').trim().replace(/^v/i, '');
  const match = /^(\d+\.\d+\.\d+)(?:-(.+))?$/.exec(raw);
  if (!match) return '';
  if (match[2] && /^dsh(?:[.-].*)?$/i.test(match[2])) return match[1];
  return match[2] ? `${match[1]}-${match[2]}` : match[1];
}

function versionFromAssetName(name) {
  const match = /^(?:trace-dsh|dsh-hpclaw)-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.tgz$/i.exec(String(name || ''));
  return match ? match[1] : '';
}

export function parseChecksum(text) {
  const source = String(text || '');
  let match = /(?:^|\n)\s*([a-fA-F0-9]{64})(?:\s|$)/.exec(source);
  if (!match) match = /SHA256\s*\([^)]+\)\s*=\s*([a-fA-F0-9]{64})/i.exec(source);
  if (!match) throw updateError('发布包的 SHA-256 校验文件格式无效，已停止更新。', 'invalid-checksum');
  return match[1].toLowerCase();
}

function readTarString(buffer, start, length) {
  const slice = buffer.subarray(start, start + length);
  const zero = slice.indexOf(0);
  return slice.subarray(0, zero === -1 ? slice.length : zero).toString('utf8');
}

function parseTarNumber(buffer, start, length) {
  if (buffer[start] & 0x80) {
    let value = 0n;
    for (let index = 1; index < length; index += 1) value = (value << 8n) | BigInt(buffer[start + index]);
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw updateError('安装包内的文件大小无效。', 'invalid-package');
    return Number(value);
  }
  const raw = readTarString(buffer, start, length).trim();
  if (!raw) return 0;
  if (!/^[0-7]+$/.test(raw)) throw updateError('安装包内的文件大小无效。', 'invalid-package');
  const value = Number.parseInt(raw, 8);
  if (!Number.isSafeInteger(value) || value < 0) throw updateError('安装包内的文件大小无效。', 'invalid-package');
  return value;
}

function verifyTarHeader(buffer, offset) {
  const stored = parseTarNumber(buffer, offset + 148, 8);
  let sum = 0;
  for (let index = 0; index < 512; index += 1) {
    sum += index >= 148 && index < 156 ? 32 : buffer[offset + index];
  }
  if (sum !== stored) throw updateError('安装包的 tar 校验和无效。', 'invalid-package');
}

function parsePaxRecords(data) {
  const records = {};
  let offset = 0;
  while (offset < data.length) {
    const space = data.indexOf(0x20, offset);
    if (space === -1) break;
    const length = Number.parseInt(data.subarray(offset, space).toString('ascii'), 10);
    if (!Number.isFinite(length) || length <= 0 || offset + length > data.length) {
      throw updateError('安装包的扩展头无效。', 'invalid-package');
    }
    const record = data.subarray(space + 1, offset + length).toString('utf8').replace(/\n$/, '');
    const equals = record.indexOf('=');
    if (equals > 0) records[record.slice(0, equals)] = record.slice(equals + 1);
    offset += length;
  }
  return records;
}

function safePackageRelative(raw) {
  if (typeof raw !== 'string' || !raw || raw.includes('\0')) throw updateError('安装包包含无效路径。', 'invalid-package');
  const normalized = raw.replaceAll('\\', '/').replace(/^\.\//, '');
  if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized)) throw updateError('安装包包含绝对路径。', 'invalid-package');
  const parts = normalized.split('/').filter(part => part && part !== '.');
  if (parts.some(part => part === '..')) throw updateError('安装包包含越界路径。', 'invalid-package');
  if (parts[0] !== 'package') throw updateError('安装包目录结构不符合预期。', 'invalid-package');
  const relative = parts.slice(1);
  for (const segment of relative) {
    if (segment.endsWith('.') || segment.endsWith(' ') || /[<>:"|?*\u0000-\u001f]/.test(segment)) {
      throw updateError('安装包包含 Windows 不允许的文件名。', 'invalid-package');
    }
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(segment)) {
      throw updateError('安装包包含 Windows 保留文件名。', 'invalid-package');
    }
  }
  return relative;
}

export function extractPackageTarball(tarball, destination, options = {}) {
  if (!Buffer.isBuffer(tarball)) throw updateError('安装包内容无效。', 'invalid-package');
  const maxUnpacked = options.maxUnpackedBytes ?? MAX_UNPACKED_BYTES;
  const maxFiles = options.maxFiles ?? MAX_PACKAGE_FILES;
  let tar;
  try {
    tar = zlib.gunzipSync(tarball, { maxOutputLength: maxUnpacked });
  } catch {
    throw updateError('安装包解压失败或解压后体积超出限制。', 'invalid-package');
  }
  fs.mkdirSync(destination, { recursive: true });
  let offset = 0;
  let pendingPath = '';
  let fileCount = 0;
  let totalBytes = 0;
  const written = new Set();
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every(byte => byte === 0)) break;
    verifyTarHeader(tar, offset);
    const type = String.fromCharCode(header[156] || 48);
    const size = parseTarNumber(tar, offset + 124, 12);
    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > tar.length) throw updateError('安装包内容被截断。', 'invalid-package');
    const data = tar.subarray(dataStart, dataEnd);
    offset = dataStart + Math.ceil(size / 512) * 512;

    if (type === 'x' || type === 'X') {
      const pax = parsePaxRecords(data);
      if (typeof pax.path === 'string' && pax.path) pendingPath = pax.path;
      continue;
    }
    if (type === 'g' || type === 'K') continue;
    if (type === 'L') {
      pendingPath = data.toString('utf8').replace(/\0+$/, '');
      continue;
    }
    if (type === '1' || type === '2' || type === '3' || type === '4' || type === '6' || type === '7') {
      throw updateError('安装包不允许包含链接或设备条目。', 'invalid-package');
    }
    if (type !== '0' && type !== '\0' && type !== '5') {
      throw updateError('安装包包含不支持的条目类型。', 'invalid-package');
    }

    let rawName = readTarString(header, 0, 100);
    const prefix = readTarString(header, 345, 155);
    if (prefix) rawName = `${prefix}/${rawName}`;
    if (pendingPath) {
      rawName = pendingPath;
      pendingPath = '';
    }
    const relative = safePackageRelative(rawName);
    if (type === '5') {
      if (relative.length) fs.mkdirSync(path.join(destination, ...relative), { recursive: true });
      continue;
    }
    if (!relative.length) throw updateError('安装包包含无效的文件路径。', 'invalid-package');
    const relativeKey = relative.join('/');
    if (written.has(relativeKey)) throw updateError('安装包包含重复文件。', 'invalid-package');
    written.add(relativeKey);
    fileCount += 1;
    totalBytes += size;
    if (fileCount > maxFiles || totalBytes > maxUnpacked) {
      throw updateError('安装包文件数量或解压体积超出限制。', 'invalid-package');
    }
    const target = path.resolve(destination, ...relative);
    const rootWithSeparator = path.resolve(destination) + path.sep;
    if (!target.startsWith(rootWithSeparator)) throw updateError('安装包路径越界。', 'invalid-package');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data, { flag: 'wx' });
  }
  if (!fileCount) throw updateError('安装包为空。', 'invalid-package');
  return { files: fileCount, bytes: totalBytes };
}

export function validatePackageDirectory(root, expectedVersion = '') {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  } catch {
    throw updateError('安装包缺少可读取的 package.json。', 'invalid-package');
  }
  if (manifest?.name !== PACKAGE_NAME) throw updateError('安装包不是 dsh-hpclaw 插件。', 'invalid-package');
  if (!parseSemver(manifest.version)) throw updateError('安装包版本号无效。', 'invalid-package');
  if (expectedVersion && compareVersions(manifest.version, expectedVersion) !== 0) {
    throw updateError('安装包版本与发布版本不一致。', 'invalid-package');
  }
  for (const relative of [
    'lib/index.mjs',
    'lib/client.js',
    'cordis.patch.yml',
    'payload/server.cjs',
    'payload/dist/index.html',
    'payload/manifest.json',
  ]) {
    if (!fs.existsSync(path.join(root, ...relative.split('/')))) {
      throw updateError(`安装包不完整：缺少 ${relative}。`, 'invalid-package');
    }
  }
  const client = fs.readFileSync(path.join(root, 'lib', 'client.js'), 'utf8');
  if (!client.includes('__ModuleLoader__') || !client.includes(PACKAGE_NAME)) {
    throw updateError('安装包的前端构建文件无效。', 'invalid-package');
  }
  try {
    verifyPayload(path.join(root, 'payload'));
  } catch {
    throw updateError('安装包的后端文件校验失败，已取消更新。', 'invalid-package');
  }
  return { name: manifest.name, version: manifest.version };
}

function readPackageVersion(packageRoot) {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
    if (manifest?.name !== PACKAGE_NAME || !parseSemver(manifest.version)) throw new Error('invalid manifest');
    return manifest.version;
  } catch {
    throw updateError('无法读取当前插件版本，自动更新暂不可用。', 'package-version');
  }
}

function allowedDownloadUrl(value, allowInsecure) {
  let url;
  try { url = new URL(value); } catch { return false; }
  if (allowInsecure) return url.protocol === 'https:' || url.protocol === 'http:';
  return url.protocol === 'https:' && DOWNLOAD_HOSTS.has(url.hostname.toLowerCase());
}

function networkMessage(error, action) {
  if (error instanceof SelfUpdateError) return error;
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
    return updateError(`${action}超时，请稍后重试。`, 'timeout');
  }
  return updateError(`${action}失败，请检查网络连接后重试。`, 'network');
}

function selectReleaseAssets(release) {
  const assets = Array.isArray(release?.assets) ? release.assets.filter(asset =>
    asset && typeof asset.name === 'string' && typeof asset.browser_download_url === 'string') : [];
  const packages = assets
    .map(asset => ({ asset, version: versionFromAssetName(asset.name) }))
    .filter(item => Boolean(item.version))
    .sort((left, right) => compareVersions(right.version, left.version));
  const tagVersion = versionFromReleaseTag(release?.tag_name);
  const selected = (tagVersion && packages.find(item => compareVersions(item.version, tagVersion) === 0)) || packages[0] || null;
  if (!selected) return { tagVersion, packageAsset: null, checksumAsset: null, packageVersion: tagVersion };
  const checksumAsset = assets.find(asset => asset.name === `${selected.asset.name}.sha256`) || null;
  return {
    tagVersion,
    packageVersion: selected.version,
    packageAsset: selected.asset,
    checksumAsset,
  };
}

function pruneBackups(parentDirectory, keep = 2) {
  let entries;
  try {
    entries = fs.readdirSync(parentDirectory, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && entry.name.startsWith('.dsh-hpclaw-backup-'))
      .map(entry => {
        const full = path.join(parentDirectory, entry.name);
        try { return { full, mtime: fs.statSync(full).mtimeMs }; }
        catch { return { full, mtime: 0 }; }
      })
      .sort((left, right) => right.mtime - left.mtime);
  } catch {
    return;
  }
  for (const entry of entries.slice(keep)) {
    try { fs.rmSync(entry.full, { recursive: true, force: true }); } catch { /* old backups are best-effort cleanup */ }
  }
}

export function createSelfUpdater(options = {}) {
  const packageRoot = path.resolve(options.packageRoot || '');
  if (!options.packageRoot) throw updateError('缺少插件安装目录，自动更新暂不可用。', 'package-version');
  const repository = options.repository || UPDATE_REPOSITORY;
  const apiBase = String(options.apiBase || UPDATE_API_BASE).replace(/\/+$/, '');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const allowInsecure = options.allowInsecure === true;
  const onBeforeSwap = options.onBeforeSwap;
  const onAfterSwap = options.onAfterSwap;
  const logger = options.logger || (() => {});
  const runningVersion = readPackageVersion(packageRoot);
  let installing = false;

  async function fetchRelease(signal) {
    const url = `${apiBase}/repos/${repository}/releases/latest`;
    let response;
    try {
      response = await fetchImpl(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': USER_AGENT,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
      });
    } catch (error) {
      throw networkMessage(error, '检查更新');
    }
    if (response.status === 403 || response.status === 429) {
      throw updateError('GitHub 暂时限制了更新查询，请稍后再试。', 'rate-limited');
    }
    if (response.status === 404) throw updateError('公共仓库还没有可用的发布版本。', 'no-release');
    if (!response.ok) throw updateError(`检查更新失败（GitHub 返回 ${response.status}）。`, 'release-fetch');
    try {
      return await response.json();
    } catch {
      throw updateError('GitHub 返回了无法读取的版本信息。', 'release-fetch');
    }
  }

  async function download(url, maxBytes, action, signal) {
    if (!allowedDownloadUrl(url, allowInsecure)) {
      throw updateError('更新下载地址不在允许的 GitHub 域名内，已停止更新。', 'untrusted-url');
    }
    let response;
    try {
      response = await fetchImpl(url, {
        headers: { 'User-Agent': USER_AGENT },
        redirect: 'follow',
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(120000)]) : AbortSignal.timeout(120000),
      });
    } catch (error) {
      throw networkMessage(error, action);
    }
    if (!allowedDownloadUrl(response.url || url, allowInsecure)) {
      throw updateError('更新下载被重定向到不受信任的地址，已停止更新。', 'untrusted-url');
    }
    if (!response.ok) throw updateError(`${action}失败（HTTP ${response.status}）。`, 'download-failed');
    const declared = Number(response.headers.get('content-length') || 0);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw updateError(`${action}失败：文件体积超出限制。`, 'download-too-large');
    }
    let buffer;
    try { buffer = Buffer.from(await response.arrayBuffer()); }
    catch (error) { throw networkMessage(error, action); }
    if (buffer.length > maxBytes) throw updateError(`${action}失败：文件体积超出限制。`, 'download-too-large');
    return buffer;
  }

  async function check(signal) {
    const installedVersion = readPackageVersion(packageRoot);
    const restartRequired = compareVersions(installedVersion, runningVersion) > 0;
    const release = await fetchRelease(signal);
    const { tagVersion, packageVersion, packageAsset, checksumAsset } = selectReleaseAssets(release);
    const latestVersion = packageVersion || tagVersion;
    if (!parseSemver(latestVersion)) throw updateError('最新发布缺少可识别的版本号。', 'invalid-release');
    const comparison = compareVersions(latestVersion, installedVersion);
    const hasUpdate = comparison > 0;
    let reason = 'up-to-date';
    let message = `已是最新版本 v${installedVersion}。`;
    if (restartRequired) {
      reason = 'restart-required';
      message = `已安装 v${installedVersion}，重启 DSH 后生效。`;
    } else if (hasUpdate && !packageAsset) {
      reason = 'missing-package';
      message = `发现新版本 v${latestVersion}，但发布页还没有附带安装包，暂时无法自动更新。`;
    } else if (hasUpdate && !checksumAsset) {
      reason = 'missing-checksum';
      message = `新版本 v${latestVersion} 缺少 SHA-256 校验文件，已停止自动更新。`;
    } else if (hasUpdate) {
      reason = 'available';
      message = `发现新版本 v${latestVersion}，可以下载并安装。`;
    } else if (comparison < 0) {
      message = `当前版本 v${installedVersion} 已高于公开最新版 v${latestVersion}。`;
    }
    return {
      ok: true,
      currentVersion: runningVersion,
      installedVersion,
      latestVersion,
      tag: typeof release.tag_name === 'string' ? release.tag_name : '',
      releaseName: typeof release.name === 'string' ? release.name.slice(0, 300) : '',
      publishedAt: typeof release.published_at === 'string' ? release.published_at : '',
      notes: typeof release.body === 'string' ? release.body.slice(0, 4000) : '',
      repository,
      hasUpdate,
      canUpdate: hasUpdate && Boolean(packageAsset) && Boolean(checksumAsset) && !restartRequired && !installing,
      reason,
      message,
      restartRequired,
      installing,
      packageName: packageAsset?.name || '',
      checksumName: checksumAsset?.name || '',
      assetSize: Number.isFinite(packageAsset?.size) ? packageAsset.size : 0,
      checkedAt: new Date().toISOString(),
    };
  }

  async function install(signal) {
    if (installing) throw updateError('已有更新正在进行，请稍候。', 'busy');
    installing = true;
    const parentDirectory = path.dirname(packageRoot);
    let workDirectory = '';
    let backupDirectory = '';
    let movedOld = false;
    try {
      const fromVersion = readPackageVersion(packageRoot);
      if (compareVersions(fromVersion, runningVersion) > 0) {
        throw updateError(`已安装 v${fromVersion}，请先重启 DSH 再检查后续更新。`, 'restart-required');
      }
      const release = await fetchRelease(signal);
      const { packageAsset, checksumAsset, packageVersion } = selectReleaseAssets(release);
      if (!packageAsset) throw updateError('最新发布页还没有附带安装包，暂时无法自动更新。', 'missing-package');
      if (!checksumAsset) throw updateError('新版本缺少 SHA-256 校验文件，已停止自动更新。', 'missing-checksum');
      if (!parseSemver(packageVersion) || compareVersions(packageVersion, fromVersion) <= 0) {
        throw updateError('当前已是最新版本，无需更新。', 'up-to-date');
      }

      const tarball = await download(packageAsset.browser_download_url, MAX_TARBALL_BYTES, '下载安装包', signal);
      if (Number.isFinite(packageAsset.size) && packageAsset.size > 0 && tarball.length !== packageAsset.size) {
        throw updateError('安装包大小与发布信息不一致，已取消更新。', 'checksum-mismatch');
      }
      const checksumBytes = await download(checksumAsset.browser_download_url, 64 * 1024, '下载校验文件', signal);
      const expectedHash = parseChecksum(checksumBytes.toString('utf8'));
      const actualHash = crypto.createHash('sha256').update(tarball).digest('hex');
      const expectedBuffer = Buffer.from(expectedHash, 'hex');
      const actualBuffer = Buffer.from(actualHash, 'hex');
      if (expectedBuffer.length !== actualBuffer.length || !crypto.timingSafeEqual(expectedBuffer, actualBuffer)) {
        throw updateError('安装包 SHA-256 校验失败，已取消更新，当前版本未改动。', 'checksum-mismatch');
      }

      workDirectory = fs.mkdtempSync(path.join(parentDirectory, '.dsh-hpclaw-update-'));
      const extracted = path.join(workDirectory, 'package');
      extractPackageTarball(tarball, extracted);
      const manifest = validatePackageDirectory(extracted, packageVersion);
      if (compareVersions(manifest.version, fromVersion) <= 0) {
        throw updateError('安装包版本并不比当前版本新，已取消更新。', 'up-to-date');
      }

      if (typeof onBeforeSwap === 'function') await onBeforeSwap();
      backupDirectory = path.join(workDirectory, 'previous');
      try {
        fs.renameSync(packageRoot, backupDirectory);
        movedOld = true;
        fs.renameSync(extracted, packageRoot);
      } catch (error) {
        if (movedOld && !fs.existsSync(packageRoot)) {
          try { fs.renameSync(backupDirectory, packageRoot); movedOld = false; }
          catch { throw updateError('写入新版本失败，且自动回滚未完成；原版本备份仍保留在插件目录旁，请重启 DSH 后手动恢复。', 'rollback-failed'); }
        }
        logger('self-update swap failed: ' + (error?.code || error?.name || 'error'));
        throw updateError('写入插件目录失败，已回滚到原版本。请关闭 DSH 后重试，或手动安装新版本。', 'install-failed');
      }

      const persistentBackup = path.join(parentDirectory, `.dsh-hpclaw-backup-${fromVersion}-to-${manifest.version}-${Date.now()}`);
      try {
        fs.renameSync(workDirectory, persistentBackup);
        workDirectory = '';
      } catch {
        workDirectory = '';
      }
      pruneBackups(parentDirectory, 2);
      if (typeof onAfterSwap === 'function') {
        try { await onAfterSwap(); } catch (error) { logger('self-update post-install hook failed: ' + (error?.code || error?.name || 'error')); }
      }
      return {
        ok: true,
        updated: true,
        from: fromVersion,
        to: manifest.version,
        restartRequired: true,
        message: `已更新到 v${manifest.version}，重启 DSH 后生效。`,
        installedAt: new Date().toISOString(),
      };
    } catch (error) {
      if (workDirectory) {
        if (movedOld && !fs.existsSync(packageRoot)) {
          try { fs.renameSync(backupDirectory, packageRoot); movedOld = false; }
          catch { throw updateError('更新失败，且自动回滚未完成；原版本备份仍保留在插件目录旁，请重启 DSH 后手动恢复。', 'rollback-failed'); }
        }
        try { fs.rmSync(workDirectory, { recursive: true, force: true }); } catch { /* keep temp for manual inspection */ }
      }
      if (typeof onAfterSwap === 'function') {
        try { await onAfterSwap(); } catch { /* the caller logs backend restart failures */ }
      }
      if (error instanceof SelfUpdateError) throw error;
      logger('self-update failed: ' + (error?.code || error?.name || 'error'));
      throw updateError('更新失败，当前版本未改动。请稍后重试。', 'update-failed');
    } finally {
      installing = false;
    }
  }

  return {
    repository,
    runningVersion,
    check,
    install,
    isInstalling: () => installing,
  };
}
