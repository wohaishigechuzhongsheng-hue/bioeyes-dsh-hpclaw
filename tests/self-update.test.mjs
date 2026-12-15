import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  compareVersions,
  createSelfUpdater,
  extractPackageTarball,
  parseChecksum,
  validatePackageDirectory,
  versionFromReleaseTag,
} from '../assets/plugins/dsh-hpclaw/lib/self-update.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const REPOSITORY = 'wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw';

function makePlugin(version, marker = '') {
  const files = {
    'package.json': JSON.stringify({ name: 'dsh-hpclaw', version, private: true, type: 'module', main: 'lib/index.mjs' }, null, 2) + '\n',
    'lib/index.mjs': `// fixture index ${version}\n`,
    'lib/client.js': `window.__ModuleLoader__.load({id:"dsh-hpclaw",factory:()=>({version:${JSON.stringify(version)}})});\n`,
    'cordis.patch.yml': '- insert: []\n',
    'payload/server.cjs': `// fixture server ${version}\n`,
    'payload/dist/index.html': `<!doctype html><title>fixture ${version}</title>\n`,
    'payload/package.json': JSON.stringify({ name: 'trace-fixture', version: '1.0.0' }) + '\n',
    'payload/licenses/HPClaw/LICENSE': 'MIT\n',
    'payload/licenses/BioSkills/LICENSE': 'MIT\n',
    [`payload/long/${'nested-'.repeat(20)}file.txt`]: 'long path entry\n',
  };
  if (marker) files['lib/version-marker.txt'] = marker;
  const rows = Object.keys(files)
    .filter(relative => relative.startsWith('payload/') && relative !== 'payload/manifest.json')
    .sort()
    .map(relative => {
      const bytes = Buffer.from(files[relative]);
      return { path: relative.slice('payload/'.length), size: bytes.length, sha256: sha256(bytes) };
    });
  files['payload/manifest.json'] = JSON.stringify({
    schemaVersion: 1,
    product: 'dsh-hpclaw-runtime',
    nativeSidecar: false,
    files: rows,
  }, null, 2);
  return files;
}

function writePlugin(root, files) {
  fs.mkdirSync(root, { recursive: true });
  for (const [relative, content] of Object.entries(files)) {
    const target = path.join(root, ...relative.split('/'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

function octal(value, length) {
  return value.toString(8).padStart(length - 1, '0') + '\0';
}

function tarHeader(name, size, type) {
  const header = Buffer.alloc(512);
  Buffer.from(name, 'utf8').subarray(0, 100).copy(header, 0);
  header.write(octal(0o644, 8), 100, 8, 'ascii');
  header.write(octal(0, 8), 108, 8, 'ascii');
  header.write(octal(0, 8), 116, 8, 'ascii');
  header.write(octal(size, 12), 124, 12, 'ascii');
  header.write(octal(Math.floor(Date.now() / 1000), 12), 136, 12, 'ascii');
  header.fill(0x20, 148, 156);
  header.write(type, 156, 1, 'ascii');
  header.write('ustar\0', 257, 6, 'ascii');
  header.write('00', 263, 2, 'ascii');
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  return header;
}

function paxPathRecord(value) {
  const body = ` path=${value}\n`;
  let length = Buffer.byteLength(body) + 1;
  while (Buffer.byteLength(`${length}${body}`) !== length) length = Buffer.byteLength(`${length}${body}`);
  return `${length}${body}`;
}

function makeTarball(entries, rawNames = false) {
  const chunks = [];
  for (const [name, content, type = '0'] of entries) {
    const data = Buffer.from(content);
    const full = rawNames ? name : `package/${name}`;
    if (Buffer.byteLength(full) > 100) {
      const pax = Buffer.from(paxPathRecord(full));
      chunks.push(tarHeader('PaxHeaders/entry', pax.length, 'x'), pax, Buffer.alloc((512 - (pax.length % 512)) % 512));
    }
    chunks.push(tarHeader(full, data.length, type), data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  chunks.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(chunks));
}

function makeRelease(base, version, options = {}) {
  const tag = `v${version}-dsh`;
  const assets = [];
  if (options.withPackage !== false) {
    assets.push({
      name: `trace-dsh-${version}.tgz`,
      size: options.packageSize ?? options.tarball?.length ?? 0,
      browser_download_url: `${base}/download/trace-dsh-${version}.tgz`,
    });
  }
  if (options.withChecksum !== false) {
    assets.push({
      name: `trace-dsh-${version}.tgz.sha256`,
      size: 88,
      browser_download_url: `${base}/download/trace-dsh-${version}.tgz.sha256`,
    });
  }
  return {
    tag_name: tag,
    name: `Fixture ${tag}`,
    published_at: '2026-12-15T00:00:00Z',
    body: `# Fixture ${version}\n\n- 自动更新测试`,
    assets,
  };
}

async function startFixtureServer(state) {
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    if (pathname === `/repos/${REPOSITORY}/releases/latest`) {
      if (state.status) {
        response.writeHead(state.status, { 'content-type': 'application/json' });
        response.end(JSON.stringify({ message: 'fixture error' }));
        return;
      }
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify(state.release));
      return;
    }
    if (pathname === '/download/trace-dsh-0.1.13.tgz') {
      response.writeHead(302, { location: '/assets/trace-dsh-0.1.13.tgz' });
      response.end();
      return;
    }
    if (pathname === '/assets/trace-dsh-0.1.13.tgz') {
      response.writeHead(200, { 'content-type': 'application/gzip' });
      response.end(state.tarball);
      return;
    }
    if (pathname === '/download/trace-dsh-0.1.13.tgz.sha256') {
      response.writeHead(200, { 'content-type': 'text/plain' });
      response.end(state.checksum);
      return;
    }
    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ message: 'not found' }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

async function setupFixture(t, options = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-hpclaw-self-update-'));
  const packageRoot = path.join(root, 'dsh-hpclaw');
  writePlugin(packageRoot, makePlugin(options.currentVersion || '0.1.12', options.marker || ''));
  const nextFiles = makePlugin('0.1.13', 'installed-by-test');
  const tarball = makeTarball(Object.entries(nextFiles));
  const state = {
    release: null,
    tarball,
    checksum: `${sha256(tarball)}  trace-dsh-0.1.13.tgz\n`,
    status: 0,
  };
  const server = await startFixtureServer(state);
  state.release = makeRelease(server.base, '0.1.13', { tarball });
  t.after(async () => {
    await server.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  const hooks = [];
  const updater = createSelfUpdater({
    packageRoot,
    apiBase: server.base,
    allowInsecure: true,
    onBeforeSwap: options.onBeforeSwap || (() => { hooks.push('before'); }),
    onAfterSwap: options.onAfterSwap || (() => { hooks.push('after'); }),
  });
  return { root, packageRoot, state, server, updater, hooks, nextFiles };
}

test('version helpers understand release tags and semver ordering', () => {
  assert.equal(versionFromReleaseTag('v0.1.12-dsh'), '0.1.12');
  assert.equal(versionFromReleaseTag('v0.2.0-rc.1'), '0.2.0-rc.1');
  assert.equal(compareVersions('0.1.13', '0.1.12'), 1);
  assert.equal(compareVersions('0.1.12', '0.1.12-dsh'), 1);
  assert.equal(compareVersions('0.1.12-rc.2', '0.1.12-rc.10'), -1);
  assert.equal(compareVersions('0.1.12', '0.1.12-rc.1'), 1);
});

test('checksum parser accepts sha256sum and BSD formats', () => {
  const digest = 'a'.repeat(64);
  assert.equal(parseChecksum(`${digest}  trace-dsh-0.1.13.tgz\n`), digest);
  assert.equal(parseChecksum(`SHA256 (trace-dsh-0.1.13.tgz) = ${digest.toUpperCase()}\n`), digest);
  assert.throws(() => parseChecksum('not a checksum'), /格式无效/);
});

test('check reports an available release with a downloadable package', async t => {
  const { updater } = await setupFixture(t);
  const result = await updater.check();
  assert.equal(result.currentVersion, '0.1.12');
  assert.equal(result.latestVersion, '0.1.13');
  assert.equal(result.hasUpdate, true);
  assert.equal(result.canUpdate, true);
  assert.equal(result.reason, 'available');
  assert.equal(result.packageName, 'trace-dsh-0.1.13.tgz');
  assert.match(result.message, /发现新版本 v0\.1\.13/);
  assert.match(result.notes, /自动更新测试/);
});

test('check explains a release without a package asset', async t => {
  const { updater, state, server } = await setupFixture(t);
  state.release = makeRelease(server.base, '0.1.13', { withPackage: false, withChecksum: false });
  const result = await updater.check();
  assert.equal(result.hasUpdate, true);
  assert.equal(result.canUpdate, false);
  assert.equal(result.reason, 'missing-package');
  assert.match(result.message, /没有附带安装包/);
});

test('check refuses an update without a checksum asset', async t => {
  const { updater, state, server } = await setupFixture(t);
  state.release = makeRelease(server.base, '0.1.13', { withChecksum: false });
  const result = await updater.check();
  assert.equal(result.canUpdate, false);
  assert.equal(result.reason, 'missing-checksum');
});

test('check maps GitHub rate limiting and network failures to friendly errors', async t => {
  const { updater, state, packageRoot } = await setupFixture(t);
  state.status = 403;
  await assert.rejects(() => updater.check(), error => error.code === 'rate-limited' && /限制了更新查询/.test(error.message));
  state.status = 0;
  const offline = createSelfUpdater({
    packageRoot,
    apiBase: 'http://127.0.0.1:1',
    allowInsecure: true,
  });
  await assert.rejects(() => offline.check(), error => error.code === 'network' && /检查网络连接/.test(error.message));
});

test('install verifies, swaps the plugin folder, keeps a backup and requires restart', async t => {
  const { updater, packageRoot, hooks, root } = await setupFixture(t);
  const result = await updater.install();
  assert.equal(result.ok, true);
  assert.equal(result.updated, true);
  assert.equal(result.from, '0.1.12');
  assert.equal(result.to, '0.1.13');
  assert.equal(result.restartRequired, true);
  assert.deepEqual(hooks, ['before', 'after']);
  const manifest = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
  assert.equal(manifest.version, '0.1.13');
  assert.equal(fs.readFileSync(path.join(packageRoot, 'lib', 'version-marker.txt'), 'utf8'), 'installed-by-test');
  assert.equal(JSON.parse(fs.readFileSync(path.join(packageRoot, 'payload', 'manifest.json'), 'utf8')).product, 'dsh-hpclaw-runtime');
  const backups = fs.readdirSync(root).filter(name => name.startsWith('.dsh-hpclaw-backup-'));
  assert.equal(backups.length, 1);
  assert.equal(fs.readdirSync(root).filter(name => name.startsWith('.dsh-hpclaw-update-')).length, 0);
  const next = await updater.check();
  assert.equal(next.currentVersion, '0.1.12');
  assert.equal(next.installedVersion, '0.1.13');
  assert.equal(next.restartRequired, true);
  assert.equal(next.reason, 'restart-required');
  await assert.rejects(() => updater.install(), error => error.code === 'restart-required');
});

test('a bad checksum leaves the current plugin untouched', async t => {
  const { updater, packageRoot, state } = await setupFixture(t);
  state.checksum = `${'0'.repeat(64)}  trace-dsh-0.1.13.tgz\n`;
  await assert.rejects(() => updater.install(), error => error.code === 'checksum-mismatch' && /SHA-256 校验失败/.test(error.message));
  assert.equal(JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version, '0.1.12');
  assert.equal(fs.existsSync(path.join(packageRoot, 'lib', 'version-marker.txt')), false);
});

test('a missing package asset does not change the installed plugin', async t => {
  const { updater, packageRoot, state, server } = await setupFixture(t);
  state.release = makeRelease(server.base, '0.1.13', { withPackage: false, withChecksum: false });
  await assert.rejects(() => updater.install(), error => error.code === 'missing-package');
  assert.equal(JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version, '0.1.12');
});

test('a hook failure aborts before the swap and cleans up staging', async t => {
  const { updater, packageRoot, root } = await setupFixture(t, {
    onBeforeSwap: () => { throw new Error('backend refused to stop'); },
  });
  await assert.rejects(() => updater.install(), error => error.code === 'update-failed');
  assert.equal(JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version, '0.1.12');
  assert.equal(fs.readdirSync(root).filter(name => name.startsWith('.dsh-hpclaw-update-')).length, 0);
  assert.equal(fs.readdirSync(root).filter(name => name.startsWith('.dsh-hpclaw-backup-')).length, 0);
});

test('tarball extraction rejects traversal, links and duplicate entries', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-hpclaw-tar-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const outside = path.join(root, 'outside.txt');
  const traversal = makeTarball([['../outside.txt', 'escape']], true);
  assert.throws(() => extractPackageTarball(traversal, path.join(root, 'a')), error => error.code === 'invalid-package');
  assert.equal(fs.existsSync(outside), false);
  const absolute = makeTarball([['/absolute.txt', 'escape']], true);
  assert.throws(() => extractPackageTarball(absolute, path.join(root, 'b')), error => error.code === 'invalid-package');
  const duplicate = makeTarball([['package.json', '{}'], ['package.json', '{}']]);
  assert.throws(() => extractPackageTarball(duplicate, path.join(root, 'c')), error => error.code === 'invalid-package');
  const symlink = makeTarball([['link', '', '2']]);
  assert.throws(() => extractPackageTarball(symlink, path.join(root, 'd')), error => error.code === 'invalid-package');
});

test('package validation rejects a tampered payload and the wrong version', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-hpclaw-validate-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writePlugin(root, makePlugin('0.1.13'));
  assert.deepEqual(validatePackageDirectory(root, '0.1.13'), { name: 'dsh-hpclaw', version: '0.1.13' });
  assert.throws(() => validatePackageDirectory(root, '0.1.14'), error => error.code === 'invalid-package');
  fs.appendFileSync(path.join(root, 'payload', 'server.cjs'), '// tampered\n');
  assert.throws(() => validatePackageDirectory(root), error => error.code === 'invalid-package' && /后端文件校验失败/.test(error.message));
});

test('real published tarball extracts and validates with the production parser', t => {
  const tarball = path.join(repoRoot, 'trace-dsh-0.1.11.tgz');
  if (!fs.existsSync(tarball)) return t.skip('published fixture tarball is not present');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-hpclaw-real-tar-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const extracted = path.join(root, 'package');
  const info = extractPackageTarball(fs.readFileSync(tarball), extracted);
  assert.ok(info.files > 1000);
  assert.deepEqual(validatePackageDirectory(extracted, '0.1.11'), { name: 'dsh-hpclaw', version: '0.1.11' });
});
