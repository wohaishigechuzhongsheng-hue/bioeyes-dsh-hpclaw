import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createLlmGateway, DSH_DEFAULT_MODEL_ALIAS } from './llm-gateway.mjs';
import { assertPlainPath, assertTeamHome, isHpclawInstallation } from './plugin-paths.mjs';

export { assertPlainPath, assertTeamHome } from './plugin-paths.mjs';

export const redact = text => String(text).replace(/(sk|ark)-[A-Za-z0-9_-]{8,}/gi, '$1-***');
function inside(root, file) { const rel = path.relative(root, file); return rel === '' || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel)); }
export function verifyPayload(payload) {
  assertPlainPath(payload);
  const manifest = JSON.parse(fs.readFileSync(path.join(payload, 'manifest.json'), 'utf8'));
  if (manifest.product !== 'dsh-hpclaw-runtime' || manifest.schemaVersion !== 1 || manifest.nativeSidecar !== false
    || ['models', 'defaultModel', 'provider'].some(key => Object.hasOwn(manifest, key))) throw new Error('Unsupported HPClaw payload');
  const seen = new Set();
  for (const row of manifest.files) {
    if (typeof row.path !== 'string' || seen.has(row.path) || row.path.includes('\\')) throw new Error('Invalid payload inventory');
    seen.add(row.path); const file = path.resolve(payload, row.path);
    if (!inside(payload, file)) throw new Error('Payload path escaped its root');
    assertPlainPath(file);
    const bytes = fs.readFileSync(file);
    if (bytes.length !== row.size || crypto.createHash('sha256').update(bytes).digest('hex') !== row.sha256) throw new Error('HPClaw payload integrity failed: ' + row.path);
  }
  for (const necessary of ['server.cjs', 'dist/index.html', 'package.json', 'licenses/HPClaw/LICENSE', 'licenses/BioSkills/LICENSE']) if (!seen.has(necessary)) throw new Error('HPClaw payload is incomplete: ' + necessary);
  function checkDirectory(directory) {
    for (const row of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, row.name), relative = path.relative(payload, file).replaceAll('\\', '/');
      if (row.isSymbolicLink()) throw new Error('Reparse payload entry: ' + relative);
      if (row.isDirectory()) checkDirectory(file);
      else if (!row.isFile() || (relative !== 'manifest.json' && !seen.has(relative))) throw new Error('Unlisted HPClaw payload entry: ' + relative);
    }
  }
  checkDirectory(payload);
  if (fs.existsSync(path.join(payload, 'vendor'))) throw new Error('Old DSH/Node vendor must not enter the team runtime');
  return manifest;
}
function freePort() {
  return new Promise((resolve, reject) => { const server = net.createServer(); server.once('error', reject); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
}
async function privateEncryptionKey(directory) {
  if (process.platform !== 'win32') throw new Error('This team package requires Windows DPAPI for private storage');
  const keyFile = path.join(directory, 'encryption.dpapi');
  assertPlainPath(keyFile);
  const helper = path.join(path.dirname(fileURLToPath(import.meta.url)), 'protect-user-secret.ps1');
  const powershell = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const convert = (mode, value) => new Promise((resolve, reject) => {
    const child = spawn(powershell, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', helper, '-Mode', mode, '-PrivatePath', keyFile], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    let output = '', error = '';
    child.stdout.on('data', bytes => { output += bytes; }); child.stderr.on('data', bytes => { error += bytes; });
    const timer = setTimeout(() => { child.kill(); reject(new Error('Private storage setup timed out')); }, 15000);
    child.once('error', reject); child.once('close', code => { clearTimeout(timer); if (code === 0) resolve(output.trim()); else reject(new Error('DPAPI private storage unavailable: ' + redact(error.slice(0, 500)))); });
    child.stdin.end(value);
  });
  if (!fs.existsSync(keyFile)) {
    const key = crypto.randomBytes(32).toString('hex');
    await convert('Protect', key); // PowerShell writes only a DPAPI ciphertext with a private ACL.
  }
  const key = await convert('Unprotect', '');
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('Invalid protected private-storage key');
  return key;
}
export function createHpclawBridge({ llm, selectDefaultModel, messageHelpers, dshHome, payloadRoot, installation, nodeExecutable = process.execPath, onLog = () => {}, encryptionKeyFactory = privateEncryptionKey }) {
  if (installation !== undefined && !isHpclawInstallation(installation)) throw new Error('Invalid HPClaw plugin installation');
  const hostHome = installation?.dshHome ?? assertTeamHome(dshHome);
  const dataHome = installation?.dataHome ?? hostHome;
  payloadRoot = installation?.payloadRoot ?? payloadRoot;
  const runtime = path.join(dataHome, 'dsh-bundle-runtime', 'hpclaw');
  assertPlainPath(runtime); fs.mkdirSync(runtime, { recursive: true });
  const token = crypto.randomBytes(32).toString('base64url');
  const gatewayToken = crypto.randomBytes(32).toString('base64url');
  let encryptionKeyValue = '';
  const protect = value => {
    const safe = redact(value).replaceAll(token, '[private]').replaceAll(gatewayToken, '[private]');
    return encryptionKeyValue ? safe.replaceAll(encryptionKeyValue, '[private]') : safe;
  };
  let child, origin, gateway, gatewayOrigin, starting, stopped = false, lastError, manifest, phase = 'stopped';
  const controllers = new Set();
  async function stopChild() {
    const owned = child; origin = undefined;
    if (!owned || owned.exitCode !== null || owned.signalCode !== null) return;
    let treeError;
    if (process.platform === 'win32') await new Promise(resolve => execFile(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe'), ['/PID', String(owned.pid), '/T', '/F'], { windowsHide: true, timeout: 10000 }, error => { treeError = error; resolve(); }));
    if (owned.exitCode === null && owned.signalCode === null) owned.kill('SIGTERM');
    if (owned.exitCode === null && owned.signalCode === null) await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { owned.removeListener('exit', onExit); reject(new Error('Owned HPClaw service did not stop' + (treeError ? ': ' + protect(treeError.message) : ''))); }, 5000);
      function onExit() { clearTimeout(timer); resolve(); }
      owned.once('exit', onExit);
    });
    if (child === owned) child = undefined;
  }
  async function ensure() {
    if (stopped) throw new Error('HPClaw bridge is disposed');
    if (child && origin && child.exitCode === null && child.signalCode === null) return origin;
    if (starting) return starting;
    starting = (async () => {
      phase = 'starting'; lastError = undefined;
      manifest = verifyPayload(payloadRoot);
      const directories = Object.fromEntries(['data', 'home', 'tmp'].map(name => [name, path.join(runtime, name)]));
      for (const directory of Object.values(directories)) { assertPlainPath(directory); fs.mkdirSync(directory, { recursive: true }); }
      const encryptionKey = await encryptionKeyFactory(runtime);
      encryptionKeyValue = encryptionKey;
      if (!gateway) { gateway = createLlmGateway({ llm, selectDefaultModel, messageHelpers, token: gatewayToken }); gatewayOrigin = await gateway.start(); }
      const port = await freePort(); const candidateOrigin = 'http://127.0.0.1:' + port;
      const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/(KEY|TOKEN|PASSWORD|SECRET|CREDENTIAL|HPCLAW|^TRACE_|DSH_HOME|HOME|USERPROFILE|TEMP|TMP)/i.test(key)));
      Object.assign(env, { NODE_ENV: 'production', PORT: String(port), HPCLAW_HOST: '127.0.0.1', HPCLAW_WEB_MODE: '0', HPCLAW_EDITION: 'full', HPCLAW_AI_ENGINE: 'legacy', HPCLAW_PARENT_PID: String(process.pid),
        HPCLAW_APP_ROOT: payloadRoot, HPCLAW_STATIC_ROOT: payloadRoot, HPCLAW_DATA_ROOT: directories.data,
        TRACE_WEB_MODE: '0', TRACE_EDITION: 'full', TRACE_AI_ENGINE: 'legacy', TRACE_PARENT_PID: String(process.pid),
        TRACE_APP_ROOT: payloadRoot, TRACE_STATIC_ROOT: payloadRoot, TRACE_DATA_ROOT: directories.data,
        HPCLAW_TEAM_TOKEN: token, HPCLAW_TEAM_GATEWAY_ORIGIN: gatewayOrigin + '/v1', HPCLAW_TEAM_GATEWAY_TOKEN: gatewayToken,
        HPCLAW_TEAM_PROTECTED_PATHS: JSON.stringify([
          path.join(os.homedir(), '.dsh'), path.join(os.homedir(), '.ssh'),
          ...(installation?.mode === 'standalone' ? [hostHome] : []),
          path.join(hostHome, '.credentials.yaml'), path.join(hostHome, 'sessions'), path.join(hostHome, 'mnemon'),
          path.join(hostHome, 'profiles'), path.join(dataHome, 'dsh-bundle-runtime', 'research'), path.join(dataHome, 'skills', 'research'),
          path.join(hostHome, 'cordis.patch.yml'), path.join(hostHome, '.dsh-bundle-install.json'),
          path.join(runtime, 'encryption.dpapi'), path.join(directories.data, 'team-secrets.enc'),
        ]),
        HPCLAW_ENCRYPTION_KEY: encryptionKey, SESSION_SECRET: crypto.randomBytes(32).toString('hex'), USERPROFILE: directories.home, HOME: directories.home, DSH_HOME: path.join(directories.home, '.dsh'), TEMP: directories.tmp, TMP: directories.tmp });
      if (process.versions.electron) env.ELECTRON_RUN_AS_NODE = '1';
      const owned = spawn(nodeExecutable, [path.join(payloadRoot, 'server.cjs')], { cwd: payloadRoot, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); child = owned;
      for (const stream of [owned.stdout, owned.stderr]) readline.createInterface({ input: stream, crlfDelay: Infinity }).on('line', line => onLog(protect(line).slice(0, 16000)));
      owned.once('error', error => { lastError = protect(error.message); phase = 'failed'; });
      owned.once('exit', code => { if (child === owned) { child = undefined; origin = undefined; phase = stopped ? 'stopped' : 'failed'; if (!stopped) lastError ||= 'HPClaw service exited: ' + code; } });
      const deadline = Date.now() + 30000;
      while (Date.now() < deadline) {
        if (stopped || owned.exitCode !== null || owned.signalCode !== null || lastError) throw new Error(lastError || 'HPClaw service stopped before readiness');
        try {
          const response = await fetch(candidateOrigin + '/api/team/config', { headers: { 'X-HPClaw-Team': token }, signal: AbortSignal.timeout(1000) });
          const config = response.ok ? await response.json() : undefined;
          if (config?.sharedGateway && config.defaultModel === DSH_DEFAULT_MODEL_ALIAS
            && Array.isArray(config.models) && config.models.length === 1 && config.models[0] === DSH_DEFAULT_MODEL_ALIAS) {
            origin = candidateOrigin; phase = 'ready'; return origin;
          }
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      throw new Error('HPClaw service readiness timed out');
    })().catch(async error => { phase = 'failed'; lastError = protect(error.message); await stopChild(); throw new Error(lastError); }).finally(() => { starting = undefined; });
    return starting;
  }
  async function request(relative, { method = 'GET', body, sessionId, signal } = {}) {
    if (typeof relative !== 'string' || !relative.startsWith('/api/') || relative.includes('\\') || relative.includes('#')) throw new Error('Invalid HPClaw API path');
    const base = await ensure(); const controller = new AbortController(); controllers.add(controller);
    const timeout = AbortSignal.timeout(150000);
    const requestSignal = AbortSignal.any([controller.signal, timeout, ...(signal ? [signal] : [])]);
    try {
      const url = new URL(relative, base); if (url.origin !== base) throw new Error('HPClaw request escaped its origin');
      const response = await fetch(url, { method, headers: { 'X-HPClaw-Team': token, ...(sessionId ? { 'X-SSH-Session-Id': sessionId } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body), signal: requestSignal });
      const text = await response.text(); if (text.length > 4 * 1024 * 1024) throw new Error('HPClaw response exceeds the limit');
      let value; try { value = JSON.parse(text); } catch { throw new Error('HPClaw returned a non-JSON response (HTTP ' + response.status + ')'); }
      if (!response.ok) {
        const message = typeof value.error === 'string' ? value.error : value.error?.message || value.message || 'HPClaw request failed: ' + response.status;
        const error = new Error(protect(message));
        error.status = response.status;
        const code = typeof value.code === 'string' ? value.code : typeof value.error?.code === 'string' ? value.error.code : undefined;
        if (code) error.code = protect(code);
        if (typeof value.fingerprint === 'string') error.fingerprint = protect(value.fingerprint);
        if (typeof value.expected === 'string') error.expected = protect(value.expected);
        if (typeof value.actual === 'string') error.actual = protect(value.actual);
        throw error;
      }
      return value;
    } finally { controllers.delete(controller); }
  }
  async function suspend() {
    for (const controller of controllers) controller.abort();
    if (starting) await starting.catch(() => {});
    await stopChild();
    if (gateway) {
      try { await gateway.close(); } finally { gateway = undefined; gatewayOrigin = undefined; }
    }
    phase = 'stopped'; origin = undefined; lastError = undefined;
  }
  return {
    ensure, request,
    status() { return { product: 'dsh-hpclaw', phase, ready: phase === 'ready', upstreamVersion: manifest?.upstream.version, dataRoot: path.join(runtime, 'data'), ...(lastError ? { error: lastError } : {}) }; },
    async open() { const base = await ensure(); const result = await request('/api/team/open', { method: 'POST' }); if (!result.ticket) throw new Error('Workbench ticket was not issued'); return { url: base + '/team/open?ticket=' + encodeURIComponent(result.ticket) }; },
    suspend,
    async close() { stopped = true; await suspend(); },
  };
}
