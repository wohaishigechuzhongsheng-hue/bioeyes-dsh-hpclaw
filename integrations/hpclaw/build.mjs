// Reproducible TRACE adaptation. Upstream checkout stays unchanged.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { buildHpclawClient } from './build-client.mjs';
import { createResearchPreviewAdapter } from './research-preview-adapter.mjs';
import { createTraceAdapter } from './trace-adapter.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const upstream = JSON.parse(fs.readFileSync(path.join(here, 'upstream.json'), 'utf8'));
const teamPolicy = JSON.parse(fs.readFileSync(path.join(here, 'team-policy.json'), 'utf8'));
const source = path.resolve(process.argv[2] || path.join(root, 'HPClaw'));
if (process.platform !== 'win32') throw new Error('The public release build currently targets Windows.');
const staging = path.join(root, 'staging', 'hpclaw-build-' + crypto.randomBytes(5).toString('hex'));
const target = path.join(root, 'assets', 'plugins', 'dsh-hpclaw', 'payload');
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const normal = file => file.replaceAll('\\', '/');
function once(text, from, to) {
  if (!text.includes(from) || text.indexOf(from) !== text.lastIndexOf(from)) throw new Error('Upstream adaptation anchor changed: ' + from.slice(0, 80));
  return text.replace(from, to);
}
function write(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, value); }
const payloadMetadataExclusions = new Set(['.DS_Store', '.gitignore', '.npmignore']);
function copyTree(from, to, excludedEntries = []) {
  for (const row of fs.readdirSync(from, { withFileTypes: true })) {
    if (excludedEntries.includes(row.name)) continue;
    const src = path.join(from, row.name), dst = path.join(to, row.name);
    if (row.isSymbolicLink()) throw new Error('Source must contain real files: ' + src);
    if (row.isDirectory()) copyTree(src, dst);
    else if (row.isFile() && !row.name.endsWith('.pyc') && !payloadMetadataExclusions.has(row.name)) write(dst, fs.readFileSync(src));
  }
}
// Dev-only: allow building from an extracted source tree without a matching git checkout.
// Production/pinned builds keep the strict commit and clean-tree checks.
const devSkipGit = process.env.TRACE_DEV_SKIP_GIT === '1';
if (!devSkipGit) {
  if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim() !== upstream.commit) throw new Error('Unexpected HPClaw commit');
  const trackedChanges = execFileSync('git', ['diff', '--name-only', '-z', 'HEAD', '--', 'server.ts', 'server', 'src', 'shared', 'LICENSE', 'package-lock.json', 'electron/remote-edit-sessions.cjs'], { cwd: source, encoding: 'utf8' }).split('\0');
  if (trackedChanges.some(file => file && !file.endsWith('.pyc'))) throw new Error('Upstream source has tracked changes');
}
if (sha(fs.readFileSync(path.join(source, 'package-lock.json'))) !== upstream.packageLockSha256) throw new Error('HPClaw lock hash changed');
fs.mkdirSync(path.join(staging, 'tmp'), { recursive: true });
process.env.TEMP = path.join(staging, 'tmp');
process.env.TMP = process.env.TEMP;
const require = createRequire(path.join(source, 'package.json'));
const esbuild = await import(pathToFileURL(require.resolve('esbuild')));
if (process.env.HPCLAW_SKIP_CLIENT_BUILD !== '1') await buildHpclawClient({ root, source, esbuild });
fs.mkdirSync(staging, { recursive: true });
const licenses = new Map();
const licenseProblems = new Map();
const licenseOverrides = JSON.parse(read(path.join(here, 'license-overrides.json')));
function packageOwner(file) {
  const parts = file.split('?')[0].split(path.sep), index = parts.lastIndexOf('node_modules');
  if (index < 0) return;
  const dir = parts.slice(0, index + (parts[index + 1]?.startsWith('@') ? 3 : 2)).join(path.sep);
  if (dir.startsWith(source) && fs.existsSync(path.join(dir, 'package.json'))) return dir;
}
function collectPackage(directory) {
  const pkg = JSON.parse(read(path.join(directory, 'package.json')));
  const id = pkg.name + '@' + pkg.version;
  if (licenses.has(id) || licenseProblems.has(id)) return;
  const licenseFiles = fs.readdirSync(directory).filter(name => /^(licen[sc]e|copying|notice)([._-]|$)/i.test(name) && fs.statSync(path.join(directory, name)).isFile());
  if (!licenseFiles.length) {
    // Some upstream packages carry the complete permission notice in README.
    // Preserve that original document; a license label alone is insufficient.
    for (const name of fs.readdirSync(directory).filter(name => /^readme(\.|$)/i.test(name))) {
      const text = read(path.join(directory, name));
      if (/Permission is hereby granted, free of charge[\s\S]*THE SOFTWARE IS PROVIDED/i.test(text)
        || /Redistribution and use in source and binary forms[\s\S]*THIS SOFTWARE IS PROVIDED/i.test(text)) licenseFiles.push(name);
    }
  }
  const override = licenseOverrides[id];
  if (!licenseFiles.length && !override) { licenseProblems.set(id, 'No actual license text'); return; }
  let declared = typeof pkg.license === 'string' ? pkg.license : pkg.license?.type;
  if (!declared) {
    const text = licenseFiles.map(file => read(path.join(directory, file))).join('\n');
    if (/Permission is hereby granted, free of charge/i.test(text)) declared = 'MIT';
    else if (/Permission to use, copy, modify, and distribute.*for any purpose/i.test(text)) declared = 'ISC';
    else if (/Redistribution and use in source and binary forms/i.test(text)) declared = 'BSD';
    else throw new Error('Unidentified license text for ' + id);
  }
  const selected = /^\(?MIT OR GPL-3\.0-or-later\)?$/.test(declared) ? 'MIT' : declared;
  const ordinaryAllowed = /^(MIT|MIT-0|0BSD|Apache-2\.0|BSD(?:-[234]-Clause)?|ISC|Unlicense|Zlib|CC0-1\.0|PSF-2\.0|Python-2\.0)$/.test(selected);
  if (!ordinaryAllowed) { licenseProblems.set(id, 'Distribution license denied: ' + declared); return; }
  const destination = path.join(staging, 'licenses', id.replaceAll('/', '__'));
  const texts = licenseFiles.map(name => { const bytes = fs.readFileSync(path.join(directory, name)); write(path.join(destination, name), bytes); return { file: normal(path.relative(staging, path.join(destination, name))), sha256: sha(bytes) }; });
  if (override) {
    const original = path.resolve(root, override.file);
    if (!original.startsWith(here + path.sep)) throw new Error('License override escaped source directory');
    const bytes = fs.readFileSync(original);
    if (sha(bytes) !== override.sha256) throw new Error('License source hash changed: ' + id);
    const output = path.join(destination, 'LICENSE.upstream'); write(output, bytes);
    texts.push({ file: normal(path.relative(staging, output)), sha256: override.sha256, sourceUrl: override.sourceUrl, sourceCommit: override.sourceCommit, reason: override.reason });
  }
  licenses.set(id, { name: pkg.name, version: pkg.version, declared, selected, texts });
}
function collectInputs(files) { for (const file of files) { const dir = packageOwner(path.resolve(source, file)); if (dir) collectPackage(dir); } }
const serverAdapter = JSON.stringify(path.join(here, 'server-adapter.mjs'));
const tarReader = JSON.stringify(path.join(here, 'tar-reader.mjs'));
const siteRuleImport = /^import \{ ([A-Z][A-Z0-9_]*)_RULES_EN \} from [^\n]+\n/m;
const siteId = siteRuleImport.exec(read(path.join(source, 'server', 'ai', 'agentRunner.ts')))?.[1];
if (!siteId) throw new Error('Expected upstream site rules were not found');
const siteName = new RegExp(siteId, 'gi');
const siteScheduler = new RegExp('lsf-' + siteId, 'gi');
const backendPlugin = {
  name: 'hpclaw-team-adapter',
  setup(build) {
    build.onResolve({ filter: /[/\\]HPClaw[/\\]electron[/\\]remote-edit-sessions\.cjs$/ }, () => ({
      path: path.join(source, 'electron', 'remote-edit-sessions.cjs'),
    }));
    build.onLoad({ filter: /demoConversationSeed\.ts$/ }, () => ({
      contents: 'export async function ensureDemoConversationSeed() {}',
      loader: 'ts',
    }));
    build.onLoad({ filter: /(?:agentRunner|fileRecognizer|skillIndex|chromatinWorkflowVariants)\.ts$/ }, args => {
      const contents = read(args.path)
        .replace(siteRuleImport, '')
        .replaceAll('$' + '{' + siteId + '_RULES_EN}', '')
        .replace(siteScheduler, 'lsf-local')
        .replace(siteName, 'cluster')
        .replace(/(placeholder:\s*['"])\/[^'"]+(['"])/g, '$1/path/to/project$2');
      return { contents, loader: 'ts', resolveDir: path.dirname(args.path) };
    });

    build.onLoad({ filter: /providerAdapters\.ts$/ }, args => {
      let text = read(args.path);
      const begin = text.indexOf('export function normalizeAIProfile('), end = text.indexOf('\nexport function resolveOpenAIEndpoint', begin);
      if (begin < 0 || end < 0) throw new Error('normalizeAIProfile anchor changed');
      text = 'import { createTeamProfile } from ' + serverAdapter + ';\n' + text.slice(0, begin) + 'export function normalizeAIProfile(input = {}) { return createTeamProfile(input); }\n' + text.slice(end);
      return { contents: text, loader: 'ts', resolveDir: path.dirname(args.path) };
    });
    build.onLoad({ filter: /serverAiProfile\.ts$/ }, args => ({ contents: 'export { saveServerAiProfile, loadServerAiProfile } from ' + JSON.stringify(path.join(here, 'server-profile.mjs')) + ';', loader: 'ts', resolveDir: path.dirname(args.path) }));
    build.onLoad({ filter: /dshAgentRunner\.ts$/ }, () => ({ contents: 'export async function runDshAgent() { return "fallback"; }', loader: 'ts' }));
    // LangGraph multi-engine is intentionally not ported into the DSH plugin; stub it so the
    // bundle never pulls @langchain/* and its transitive tiktoken/json-schema dependencies.
    build.onLoad({ filter: /langgraphRunner\.ts$/ }, () => ({ contents: 'export async function runLangGraphAgent(): Promise<never> { throw new Error("LangGraph engine is disabled in the DSH build"); }', loader: 'ts' }));
    build.onLoad({ filter: /skillInstaller\.ts$/ }, args => ({ contents: once(read(args.path), "import * as tar from 'tar';", 'import * as tar from ' + tarReader + ';'), loader: 'ts', resolveDir: path.dirname(args.path) }));
    build.onLoad({ filter: /localWorkspace\.ts$/ }, args => {
      let text=read(args.path);
      text='import { commandEnvironment } from '+JSON.stringify(path.join(here,'command-env.mjs'))+';\nimport { assertTeamWorkspacePath, filterTeamWorkspaceEntries } from '+JSON.stringify(path.join(here,'team-workspace-guard.mjs'))+';\n'+text;
      text=once(text,'env: process.env,','env: commandEnvironment(),');
      text=once(text,'    return fs.realpathSync(resolved);','    const realRoot=fs.realpathSync(resolved);\n    assertTeamWorkspacePath(realRoot);\n    return realRoot;');
      const readTarget='  const target = resolveWorkspaceEntry(root, relPath, { mustExist: true });';
      if(text.split(readTarget).length-1!==2)throw new Error('Local workspace read/list anchors changed');
      text=text.replaceAll(readTarget,readTarget+'\n  assertTeamWorkspacePath(target);');
      text=once(text,'  const dirents = fs.readdirSync(target, { withFileTypes: true });','  const dirents = filterTeamWorkspaceEntries(target,fs.readdirSync(target, { withFileTypes: true }));');
      const plainTarget='  const target = resolveWorkspaceEntry(root, relPath);';
      if(text.split(plainTarget).length-1!==2)throw new Error('Local workspace write/edit anchors changed');
      text=text.replaceAll(plainTarget,plainTarget+'\n  assertTeamWorkspacePath(target,{write:true,allowMissing:true});');
      text=once(text,'  fs.mkdirSync(path.dirname(target), { recursive: true });','  assertTeamWorkspacePath(path.dirname(target),{write:true,allowMissing:true});\n  fs.mkdirSync(path.dirname(target), { recursive: true });');
      return { contents:text,loader:'ts',resolveDir:path.dirname(args.path) };
    });
    build.onLoad({ filter: /workflowRunService\.ts$/ }, args => ({
      // Upstream now preserves explicit waiting_jobs/waiting_user states itself.
      // Assert that upstream handoff behavior remains present; do not rewrite it.
      contents: once(read(args.path), "if (run.status !== 'blocked_env' && (!patch.status || patch.status === 'running')) run.status = 'running';",
        "if (run.status !== 'blocked_env' && (!patch.status || patch.status === 'running')) run.status = 'running';"),
      loader: 'ts', resolveDir: path.dirname(args.path),
    }));
    build.onLoad({ filter: /agentLimits\.ts$/ }, () => ({ contents: 'export const MIN_AGENT_COMMANDS=5, MAX_AGENT_COMMANDS=' + teamPolicy.maxCommands + ', DEFAULT_AGENT_COMMANDS=' + teamPolicy.defaultCommands + '; export const MIN_AGENT_STEPS=10, MAX_AGENT_STEPS=' + teamPolicy.maxSteps + ', DEFAULT_AGENT_STEPS=' + teamPolicy.defaultSteps + ';', loader: 'ts' }));
  },
};
console.log('Building isolated TRACE backend…');
const backend = await esbuild.build({ absWorkingDir: source, entryPoints: ['server.ts'], outfile: path.join(staging, 'server.cjs'), bundle: true, platform: 'node', format: 'cjs', target: 'node22', metafile: true,
  external: ['ssh2', 'cpu-features', '*.node'], plugins: [createTraceAdapter({ source, here, read, once }), backendPlugin, createResearchPreviewAdapter(source)], define: { 'process.env.NODE_ENV': '"production"' } });
collectInputs(Object.keys(backend.metafile.inputs));
// The native DSH UI is bundled separately; the server uses this file as its SPA fallback.
write(path.join(staging, 'dist', 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><title>BioEyes</title><p>Open the research workbench in DeepSeek Harness.</p></html>\n');

// Only ssh2's pure-JS runtime closure is external. Optional native accelerators are absent.
const copied = new Set();
function copyDependency(name, fromDirectory = source) {
  let manifest;
  const candidates = [path.join(fromDirectory, 'node_modules', name, 'package.json'), path.join(source, 'node_modules', name, 'package.json')];
  for (const file of candidates) if (fs.existsSync(file)) { manifest = file; break; }
  if (!manifest) throw new Error('Missing runtime external ' + name);
  const directory = path.dirname(manifest), pkg = JSON.parse(read(manifest));
  if (copied.has(name)) return; copied.add(name); collectPackage(directory);
  // ssh2 ships development fixtures with sample private keys. Its runtime loads only library files.
  const exclusions = {
    ssh2: ['.github', 'examples', 'test'],
    'safer-buffer': ['Readme.md'],
  }[name] || [];
  copyTree(directory, path.join(staging, 'node_modules', name), exclusions);
  for (const dep of Object.keys(pkg.dependencies || {})) if (!Object.hasOwn(pkg.optionalDependencies || {}, dep)) copyDependency(dep, directory);
}
copyDependency('ssh2');
if (licenseProblems.size) throw new Error('Distribution license gate failed:\n' + [...licenseProblems].map(([id, problem]) => id + ': ' + problem).join('\n'));
for (const folder of ['skills', 'lsf_skills', 'donau_skills', 'pipelines', 'demo-assets']) {
  copyTree(path.join(root, 'resources', folder), path.join(staging, folder));
}
write(path.join(staging, 'team-file-picker.ps1'), '\uFEFF' + fs.readFileSync(path.join(here, 'team-file-picker.ps1'), 'utf8').replace(/^\uFEFF/, ''));
write(path.join(staging, 'licenses', 'HPClaw', 'LICENSE'), fs.readFileSync(path.join(source, 'LICENSE')));
write(path.join(staging, 'licenses', 'BioSkills', 'LICENSE'), fs.readFileSync(path.join(root, 'resources', 'skills', 'bioSkills', 'LICENSE')));
write(path.join(staging, 'package.json'), JSON.stringify({ name: 'dsh-hpclaw-runtime', version: upstream.version, private: true, license: 'MIT' }, null, 2) + '\n');
write(path.join(staging, 'NOTICE.txt'), 'TRACE (peacezha) and BioSkills (GPTomics) are MIT licensed. The resource copies have public configuration examples and updated synthetic demos. See manifest.json and licenses/ for the runtime inventory and original license texts.\n');
function inventory(directory, prefix = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(row => {
    const relative = normal(path.join(prefix, row.name)), file = path.join(directory, row.name);
    if (row.isDirectory()) return inventory(file, relative);
    if (!row.isFile()) throw new Error('Non-file payload entry ' + relative);
    const bytes = fs.readFileSync(file); return [{ path: relative, size: bytes.length, sha256: sha(bytes) }];
  });
}
const files = inventory(staging).sort((a,b) => a.path.localeCompare(b.path));
const manifest = { schemaVersion: 1, product: 'dsh-hpclaw-runtime', upstream,
  builtAt: new Date().toISOString(), licenses: [...licenses.values()].sort((a,b) => a.name.localeCompare(b.name)), files, payloadBytes: files.reduce((n,f)=>n+f.size,0), runtimeExternals: [...copied], nativeSidecar: false };
write(path.join(staging, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
// Preserve the previous verified payload until the full new build and license gate pass.
fs.mkdirSync(path.dirname(target), { recursive: true });
const backup = path.join(root, 'staging', 'hpclaw-previous-' + crypto.randomBytes(5).toString('hex'));
if (fs.existsSync(target)) fs.renameSync(target, backup);
try { fs.renameSync(staging, target); } catch (error) { if (fs.existsSync(backup)) fs.renameSync(backup, target); throw error; }
console.log('HPClaw payload ready: ' + files.length + ' files, ' + (manifest.payloadBytes / 1048576).toFixed(1) + ' MiB; ' + licenses.size + ' licensed code packages.');
