import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundleFile = path.join(repoRoot, 'assets/plugins/dsh-hpclaw/lib/client.js');

function loadReact() {
  for (const base of [path.join(repoRoot, 'HPClaw/package.json'), path.resolve(repoRoot, '../../HPClaw/package.json')]) {
    try {
      const require = createRequire(base);
      return { React: require('react'), renderToStaticMarkup: require('react-dom/server').renderToStaticMarkup };
    } catch { /* try the next local build dependency */ }
  }
  return null;
}

function loadPluginModule(React) {
  const code = fs.readFileSync(bundleFile, 'utf8');
  let definition;
  const sandbox = { window: { __ModuleLoader__: { load(value) { definition = value; } } } };
  vm.runInNewContext(code, sandbox, { filename: 'client.js' });
  assert.equal(definition?.id, 'dsh-hpclaw');
  return definition.factory(id => {
    if (id === 'react') return React;
    throw new Error(`unexpected external dependency: ${id}`);
  });
}

test('built client bundle loads and renders every update dialog state', t => {
  const runtime = loadReact();
  if (!runtime) return t.skip('local React build dependency is unavailable');
  const { React, renderToStaticMarkup } = runtime;
  const plugin = loadPluginModule(React);
  assert.equal(typeof plugin.apply, 'function');
  assert.equal(typeof plugin.UpdateDialog, 'function');
  const baseInfo = {
    currentVersion: '0.1.12',
    installedVersion: '0.1.12',
    latestVersion: '0.1.13',
    hasUpdate: true,
    canUpdate: true,
    reason: 'available',
    message: '发现新版本 v0.1.13，可以下载并安装。',
    notes: '# v0.1.13\n\n- 自动更新按钮\n- 其他修复',
  };
  const render = (state, open = true) => renderToStaticMarkup(React.createElement(plugin.UpdateDialog, {
    open,
    state,
    onClose() {},
    onCheck() {},
    onInstall() {},
  }));

  assert.equal(render({ status: 'ready', info: baseInfo, error: '' }, false), '');

  const available = render({ status: 'ready', info: baseInfo, error: '' });
  assert.match(available, /发现新版本 v0\.1\.13/);
  assert.match(available, /当前运行 v0\.1\.12/);
  assert.match(available, /最新 v0\.1\.13/);
  assert.match(available, /下载并安装 v0\.1\.13/);
  assert.match(available, /自动更新按钮/);
  assert.match(available, /重新检查/);

  const upToDate = render({
    status: 'ready',
    info: { ...baseInfo, latestVersion: '0.1.12', hasUpdate: false, canUpdate: false, message: '已是最新版本 v0.1.12。' },
    error: '',
  });
  assert.match(upToDate, /已是最新版本 v0\.1\.12/);
  assert.doesNotMatch(upToDate, /下载并安装/);
  assert.match(upToDate, /关闭/);

  const missingPackage = render({
    status: 'ready',
    info: { ...baseInfo, canUpdate: false, reason: 'missing-package', message: '发现新版本 v0.1.13，但发布页还没有附带安装包，暂时无法自动更新。' },
    error: '',
  });
  assert.match(missingPackage, /还没有附带安装包/);
  assert.doesNotMatch(missingPackage, /下载并安装 v0\.1\.13/);

  const installing = render({ status: 'installing', info: baseInfo, error: '' });
  assert.match(installing, /正在更新到 v0\.1\.13/);
  assert.match(installing, /正在下载并安装/);
  assert.match(installing, /disabled/);

  const failed = render({ status: 'error', lastAction: 'install', info: baseInfo, error: '安装包 SHA-256 校验失败，已取消更新。' });
  assert.match(failed, /安装包 SHA-256 校验失败/);
  assert.match(failed, /重试更新/);

  const failedCheck = render({ status: 'error', info: null, error: '检查更新失败，请检查网络连接后重试。' });
  assert.match(failedCheck, /重试检查/);
  assert.doesNotMatch(failedCheck, /下载并安装/);

  const failedRecheck = render({ status: 'error', lastAction: 'check', info: baseInfo, error: '检查更新失败，请检查网络连接后重试。' });
  assert.match(failedRecheck, /重试检查/);
  assert.doesNotMatch(failedRecheck, /重试更新/);

  const installed = render({
    status: 'installed',
    info: { ...baseInfo, installedVersion: '0.1.13', restartRequired: true, message: '已更新到 v0.1.13，重启 DSH 后生效。' },
    error: '',
  });
  assert.match(installed, /更新已就绪/);
  assert.match(installed, /重启 DSH 后生效/);
  assert.match(installed, /已安装 v0\.1\.13/);
  assert.match(installed, /知道了/);
  assert.doesNotMatch(installed, /下载并安装/);
});

test('built client bundle contains the workbench header update control', () => {
  const code = fs.readFileSync(bundleFile, 'utf8');
  assert.match(code, /bioeyes-status-capsule bioeyes-update-button/);
  assert.match(code, /kind: "update"/);
  assert.match(code, /global\/update/);
  assert.match(code, /bioeyes-update-dialog/);
});
