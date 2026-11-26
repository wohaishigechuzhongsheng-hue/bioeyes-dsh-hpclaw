// Reproducible HPClaw adaptation. Upstream checkout stays unchanged.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { buildHpclawClient } from './build-client.mjs';
import { createResearchPreviewAdapter } from './research-preview-adapter.mjs';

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
if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim() !== upstream.commit) throw new Error('Unexpected HPClaw commit');
const trackedChanges = execFileSync('git', ['diff', '--name-only', '-z', 'HEAD', '--', 'server.ts', 'server', 'src', 'shared', 'LICENSE', 'package-lock.json', 'electron/remote-edit-sessions.cjs'], { cwd: source, encoding: 'utf8' }).split('\0');
if (trackedChanges.some(file => file && !file.endsWith('.pyc'))) throw new Error('Upstream source has tracked changes');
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
        .replace(/^import \{ NCPGR_RULES_EN \} from [^\n]+\n/m, '')
        .replaceAll('$' + '{NCPGR_RULES_EN}', '')
        .replace(/lsf-ncpgr/gi, 'lsf-local')
        .replace(/ncpgr/gi, 'cluster')
        .replace(/(placeholder:\s*['"])\/[^'"]+(['"])/g, '$1/path/to/project$2');
      return { contents, loader: 'ts', resolveDir: path.dirname(args.path) };
    });

    build.onLoad({ filter: /server\.ts$/ }, args => {
      if (path.resolve(args.path) !== path.join(source, 'server.ts')) return;
      let text = read(args.path);
      text = 'import { createTeamAdapter, createTeamProfile } from ' + serverAdapter + ';\n' + text;
      text = 'import { registerPrivateStore } from ' + JSON.stringify(path.join(here, 'private-store.mjs')) + ';\n' + text;
      text = 'import { teamAgentConfig } from ' + JSON.stringify(path.join(here, 'agent-policy.mjs')) + ';\n' + text;
      text = 'import { registerTeamLocalFiles, createWindowsDirectoryPicker } from ' + JSON.stringify(path.join(here, 'team-local-files.mjs')) + ';\n' + text;
      text = 'import { createTeamTransferGuards } from ' + JSON.stringify(path.join(here, 'team-transfer-guard.mjs')) + ';\n' + text;
      text = 'import { registerTeamRemoteEdits } from ' + JSON.stringify(path.join(here, 'team-remote-edits.mjs')) + ';\n' + text;
      text = 'import { setTeamWorkspaceFiles } from ' + JSON.stringify(path.join(here, 'team-workspace-guard.mjs')) + ';\n' + text;
      text = once(text, 'const app = express();', [
        'const app = express();',
        'const teamAdapter = createTeamAdapter({token:process.env.HPCLAW_TEAM_TOKEN,gatewayOrigin:process.env.HPCLAW_TEAM_GATEWAY_ORIGIN,gatewayToken:process.env.HPCLAW_TEAM_GATEWAY_TOKEN,serverOrigin:"http://127.0.0.1:"+PORT});',
        'app.use(teamAdapter.middleware);',
        'app.use((req,res,next)=>{if(req.path.startsWith("/api/dsh") || req.path.startsWith("/api/bridge"))return res.status(404).json({error:"Old sidecar disabled in team integration"});req.headers["x-hpclaw-bridge"]=getBridgeToken();next();});',
        'app.get("/api/team/sessions",(_req,res)=>res.json({success:true,sessions:[...sessions.values()].map(s=>({sessionId:s.id,host:s.info.host,port:s.info.port,username:s.info.username,home:s.home,state:s.cluster.state,scheduler:s.cluster.scheduler,hostKeyFingerprint:s.info.fingerprint}))}));',
      ].join('\n'));
      text = once(text, 'allowRequest: (req, callback) => callback(null, !webAccessConfig.enabled || webAccess.originAllowed(req.headers.origin)),', 'allowRequest: (req, callback) => callback(null, teamAdapter.middleware.authorizeSocketHandshake(req)),');
      text = once(text, 'dsh: !IS_COMPETITION_EDITION && !PUBLIC_WORKER,', 'dsh: false, teamIntegration: true,');
      text = once(text, "app.use(express.urlencoded({ extended: true }));", [
        "app.use(express.urlencoded({ extended: true }));",
        'registerPrivateStore(app,{dataRoot:DATA_ROOT,keyHex:process.env.HPCLAW_ENCRYPTION_KEY});',
        'const teamLocalFiles=registerTeamLocalFiles(app,{dataRoot:DATA_ROOT,protectedPaths:JSON.parse(process.env.HPCLAW_TEAM_PROTECTED_PATHS || "[]"),picker:createWindowsDirectoryPicker()});',
        'setTeamWorkspaceFiles(teamLocalFiles);',
        'const teamTransferGuards=createTeamTransferGuards(teamLocalFiles,{resolveSession:(id)=>resolveRemoteFileSession(id)});',
        'registerTeamRemoteEdits(app,{localFiles:teamLocalFiles,resolveSession:getSession});',
        'app.use((req,res,next)=>{try{if(req.path==="/api/ai/stream" && req.body){req.body.agentConfig=teamAgentConfig(req.body.agentConfig);for(const root of [req.body.workspace,...(Array.isArray(req.body.workspaces)?req.body.workspaces:[])].filter(Boolean))teamLocalFiles.assertPathSync(root);}next();}catch(e){res.status(403).json({error:e.message});}});',
      ].join('\n'));
      text = once(text, 'registerLocalFileRoutes(app);\nregisterTransferRoutes(app, io, resolveRemoteFileSession);', [
        'app.use("/api/local/files",teamTransferGuards.legacyLocalFilesMiddleware());',
        'registerLocalFileRoutes(app,{dataRoot:teamLocalFiles.defaultRoot});',
        'registerTransferRoutes(app, io, resolveRemoteFileSession, teamTransferGuards);',
      ].join('\n'));
      text = once(text, 'return { cluster: { exec: s.cluster.exec.bind(s.cluster) } };', 'return { cluster: { exec: s.cluster.exec.bind(s.cluster), scheduler: s.cluster.scheduler } };');
      text = once(text,'      host: credentials.host,\n      port: credentials.port,\n      username: credentials.username,','      host: credentials.host,\n      port: credentials.port,\n      username: credentials.username,\n      fingerprint: credentials.expectedFingerprint,');
      text = once(text, '    getDshSessionBinding,\n', '    getDshSessionBinding: (id) => { const s = getSession(id); return s ? {dshSessionId:id,sshSessionId:id,conversationKey:"team-cluster:"+id,workspaceRoot:teamLocalFiles.defaultRoot,confirmationPolicy:"state_changes",updatedAt:Date.now()} : undefined; },\n');
      text = once(text, "app.get('/api/skills/search',", [
        'app.post("/api/team/knowledge",async(req,res)=>{try{const index=await loadSkillIndexForRequest(req);const pack=new SkillOrchestrator(index,SkillGraphBuilder.build(index.skills),buildBibleChunks(index.skills.find(s=>s.filename==="SKILL" || s.filename==="SKILL.md")?.content || "")).buildPack({userQuery:String(req.body?.query || "").slice(0,4000),clusterHints:[],planHints:[],memoryHints:[],tokenBudget:Math.min(4000,Math.max(100,Number(req.body?.tokenBudget)||2000))});res.json({success:true,pack});}catch(e){res.status(400).json({error:e.message});}});',
        "app.get('/api/skills/search',",
      ].join('\n'));
      text = 'import { SkillOrchestrator } from "./server/ai/skillOrchestrator";\nimport { SkillGraphBuilder } from "./server/ai/skillGraph";\nimport { buildBibleChunks } from "./server/ai/skillIndex";\n' + text;
      return { contents: text, loader: 'ts', resolveDir: source };
    });
    build.onLoad({ filter: /providerAdapters\.ts$/ }, args => {
      let text = read(args.path);
      const begin = text.indexOf('export function normalizeAIProfile('), end = text.indexOf('\nexport function resolveOpenAIEndpoint', begin);
      if (begin < 0 || end < 0) throw new Error('normalizeAIProfile anchor changed');
      text = 'import { createTeamProfile } from ' + serverAdapter + ';\n' + text.slice(0, begin) + 'export function normalizeAIProfile(input = {}) { return createTeamProfile(input); }\n' + text.slice(end);
      return { contents: text, loader: 'ts', resolveDir: path.dirname(args.path) };
    });
    build.onLoad({ filter: /serverAiProfile\.ts$/ }, args => ({ contents: 'export { saveServerAiProfile, loadServerAiProfile } from ' + JSON.stringify(path.join(here, 'server-profile.mjs')) + ';', loader: 'ts', resolveDir: path.dirname(args.path) }));
    build.onLoad({ filter: /dshSidecar\.ts$/ }, () => ({ contents: 'export const getSidecarStatus=()=>({status:"stopped",reason:"Official team harness shared",restarts:0}); export const ensureSidecar=async()=>({ok:false,reason:"Old sidecar disabled"}); export function stopSidecar() {}', loader: 'ts' }));
    build.onLoad({ filter: /dshAgentRunner\.ts$/ }, () => ({ contents: 'export async function runDshAgent() { return "fallback"; }', loader: 'ts' }));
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
      text=once(text,'  const target = resolveWorkspaceEntry(root, relPath);','  const target = resolveWorkspaceEntry(root, relPath);\n  assertTeamWorkspacePath(target,{write:true,allowMissing:true});');
      text=once(text,'  fs.mkdirSync(path.dirname(target), { recursive: true });','  assertTeamWorkspacePath(path.dirname(target),{write:true,allowMissing:true});\n  fs.mkdirSync(path.dirname(target), { recursive: true });');
      return { contents:text,loader:'ts',resolveDir:path.dirname(args.path) };
    });
    build.onLoad({ filter: /workflowRunService\.ts$/ }, args => ({
      // 0.4.51 now preserves explicit waiting_jobs/waiting_user states itself.
      // Assert that upstream handoff behavior remains present; do not rewrite it.
      contents: once(read(args.path), "if (run.status !== 'blocked_env' && (!patch.status || patch.status === 'running')) run.status = 'running';",
        "if (run.status !== 'blocked_env' && (!patch.status || patch.status === 'running')) run.status = 'running';"),
      loader: 'ts', resolveDir: path.dirname(args.path),
    }));
    build.onLoad({ filter: /registerTransferRoutes\.ts$/ }, args => {
      let text = read(args.path);
      text = 'import { remoteMoveNoClobber, remoteMoveOverwrite } from ' + JSON.stringify(path.join(here, 'team-transfer-conflict.mjs')) + ';\n' + text;
      text = once(text, '  resolveSession: ResolveTransferSession,\n', '  resolveSession: ResolveTransferSession,\n  teamGuards?: any,\n');
      text = once(text, '    remoteRename: async (from, to, sessionId) => {\n      const sftp = getSftp(sessionId);\n      await renameRemoteForOverwrite(sftp, from, to);\n    },', [
        '    remoteRename: async (from, to, sessionId) => {',
        '      const sftp = getSftp(sessionId);',
        '      await remoteMoveOverwrite({ sftp, from, to });',
        '    },',
        '    remoteMoveNoClobber: async (from: string, to: string, sessionId: string) => {',
        '      const sftp = getSftp(sessionId);',
        '      const session = resolveSession(sessionId);',
        '      const execRemote = session?.cluster?.exec ? (cmd: string, _sid: string, ms?: number) => session.cluster.exec(cmd, ms ?? 15_000) : undefined;',
        '      await remoteMoveNoClobber({ sftp, from, to, execRemote, sessionId });',
        '    },',
      ].join('\n'));
      text = once(text, '  const adapter = createTransferAdapter(resolveSession);', '  const adapter = teamGuards ? teamGuards.wrapTransferAdapter(createTransferAdapter(resolveSession)) : createTransferAdapter(resolveSession);');
      text = once(text, "      const conflictPolicy = (req.body?.conflictPolicy as string) || 'ask';", "      const conflictPolicy = (req.body?.conflictPolicy as string) || 'skip';");
      text = once(text, '      const task = engine.enqueue({', '      await teamGuards?.assertTransferEnqueueScope(req.body);\n      const task = engine.enqueue({');
      text = once(text, "        profileId: requiredString(req.body?.profileId, 'profileId'),", "        ...(teamGuards?{teamRemoteIdentity:teamGuards.sessionIdentity(session)}:{}),\n        profileId: requiredString(req.body?.profileId, 'profileId'),");
      text = once(text, '    const removed = engine.clearCompleted(task => task.sessionId === sessionId);', [
        '    const requestedIds = Array.isArray(req.body?.transferIds)',
        '      ? new Set(req.body.transferIds.filter((id: unknown) => typeof id === "string" && id.trim()))',
        '      : null;',
        '    const removed = engine.clearCompleted(task => task.sessionId === sessionId && (!requestedIds || requestedIds.has(task.id)));',
      ].join('\n'));
      text = once(text,'    if (!task || task.sessionId !== sessionId) {','    try {if(task && task.sessionId!==sessionId)teamGuards?.recoverOwnedTask(task,sessionId,{metadataOnly:req.method==="DELETE"});}\n    catch(error){sendError(res,403,"TEAM_LOCAL_PATH_DENIED","Local file access denied; reselect the original directory before resuming");return undefined;}\n    if (!task || task.sessionId !== sessionId) {');
      text = once(text,'engine.list().filter(task => task.sessionId === sessionId)','engine.list().filter(task => task.sessionId === sessionId || teamGuards?.canRecoverTask(task,sessionId))');
      text = once(text, "      if (/is required|must be/.test(message)) {", "      if ((error as any)?.code === 'TEAM_LOCAL_PATH_DENIED') {\n        sendError(res, 403, 'TEAM_LOCAL_PATH_DENIED', 'Local file access denied');\n      } else if (/is required|must be/.test(message)) {");
      return { contents:text,loader:'ts',resolveDir:path.dirname(args.path) };
    });
    build.onLoad({ filter: /transferEngine\.ts$/ }, args => {
      let text = read(args.path);
      text = 'import { assertTransferCommitSettled, precheckTransferConflict, finalizeTransferDestination } from ' + JSON.stringify(path.join(here, 'team-transfer-conflict.mjs')) + ';\n' + text;
      for (const signature of ['pause(id: string)', 'resume(id: string, sessionId: string)', 'cancel(id: string)', 'retry(id: string, sessionId: string)']) {
        const lookup = `  async ${signature}: Promise<void> {\n    const task = this.tasks.get(id);\n    if (!task) throw new Error('Task not found');`;
        text = once(text, lookup, `${lookup}\n    assertTransferCommitSettled(task);`);
      }
      text = once(text, '  remoteRename(from: string, to: string, sessionId: string): Promise<void>;\n  localRename(from: string, to: string): Promise<void>;', [
        '  remoteRename(from: string, to: string, sessionId: string): Promise<void>;',
        '  remoteMoveNoClobber?(from: string, to: string, sessionId: string): Promise<void>;',
        '  localRename(from: string, to: string): Promise<void>;',
        '  localMoveNoClobber?(from: string, to: string): Promise<void>;',
      ].join('\n'));
      text = once(text, '    try {\n      if (task.direction === \'remote-copy\' && this.adapter.prepareRemoteCopy) {', [
        '    try {',
        '      assertTransferCommitSettled(task);',
        '      await precheckTransferConflict({ task, adapter: this.adapter });',
        '      if (signal.aborted) return;',
        '      if (task.direction === \'remote-copy\' && this.adapter.prepareRemoteCopy) {',
      ].join('\n'));
      text = once(text, [
        '        // Phase 3: atomic rename',
        '        if (task.direction === \'upload\') {',
        '          await this.adapter.remoteRename(task.temporaryPath, task.remotePath, task.sessionId!);',
        '        } else if (task.direction === \'remote-copy\') {',
        '          // remote-copy：localPath 存目标集群的最终路径',
        '          await this.adapter.remoteRename(task.temporaryPath, task.localPath, task.sessionId!);',
        '        } else {',
        '          await this.adapter.localRename(task.temporaryPath, task.localPath);',
        '        }',
      ].join('\n'), [
        '        // Phase 3: conflict-aware atomic finalization (no-clobber unless overwrite)',
        '        await finalizeTransferDestination({ task, adapter: this.adapter, signal, persist: () => saveTasks([...this.tasks.values()]) });',
      ].join('\n'));
      text = once(text, '      await this.adapter.remoteRename(task.temporaryPath, task.localPath, dst);', '      await finalizeTransferDestination({ task, adapter: this.adapter, signal, persist: () => saveTasks([...this.tasks.values()]) });');
      return { contents: text, loader: 'ts', resolveDir: path.dirname(args.path) };
    });
    build.onLoad({ filter: /transferStore\.ts$/ }, args => {
      let text=read(args.path);
      text=once(text,'interface PersistedTask {','interface PersistedTask {\n  teamRemoteIdentity?: unknown;');
      text=once(text,'    profileId: task.profileId,','    profileId: task.profileId,\n    teamRemoteIdentity: (task as any).teamRemoteIdentity,');
      text=once(text,'export async function saveTasks(tasks: TransferTask[]): Promise<void> {','let teamPersistence=Promise.resolve();\nexport function saveTasks(tasks: TransferTask[]): Promise<void> {\n  const snapshot=tasks.map(task=>({...task}));\n  const write=teamPersistence.catch(()=>{}).then(()=>saveTasksSnapshot(snapshot));\n  teamPersistence=write;return write;\n}\nasync function saveTasksSnapshot(tasks: TransferTask[]): Promise<void> {');
      return {contents:text,loader:'ts',resolveDir:path.dirname(args.path)};
    });
    build.onLoad({ filter: /contextBuilder\.ts$/ }, args => ({ contents: once(once(read(args.path), "const label = (source?: string) => source === 'system' || source === 'lsf'\n    ? '[TRUSTED POLICY]'\n    : '[REFERENCE ONLY]';", "const label = (_source?: string) => '[REFERENCE ONLY]';"), "budget.request('skills', 28000)", "budget.request('skills', " + teamPolicy.skillContextTokens + ")"), loader: 'ts', resolveDir: path.dirname(args.path) }));
    build.onLoad({ filter: /bridgeRoutes\.ts$/ }, args => ({ contents: once(read(args.path).replaceAll('/api/bridge/', '/api/team/remote/'), "const DSH_SESSION_HEADER = 'X-HPClaw-Dsh-Session';", "const DSH_SESSION_HEADER = 'X-SSH-Session-Id';"), loader: 'ts', resolveDir: path.dirname(args.path) }));
    build.onLoad({ filter: /agentLimits\.ts$/ }, () => ({ contents: 'export const MIN_AGENT_COMMANDS=5, MAX_AGENT_COMMANDS=' + teamPolicy.maxCommands + ', DEFAULT_AGENT_COMMANDS=' + teamPolicy.defaultCommands + '; export const MIN_AGENT_STEPS=10, MAX_AGENT_STEPS=' + teamPolicy.maxSteps + ', DEFAULT_AGENT_STEPS=' + teamPolicy.defaultSteps + ';', loader: 'ts' }));
  },
};
console.log('Building isolated HPClaw backend…');
const backend = await esbuild.build({ absWorkingDir: source, entryPoints: ['server.ts'], outfile: path.join(staging, 'server.cjs'), bundle: true, platform: 'node', format: 'cjs', target: 'node22', metafile: true,
  external: ['ssh2', 'cpu-features', '*.node'], plugins: [backendPlugin, createResearchPreviewAdapter(source)], define: { 'process.env.NODE_ENV': '"production"' } });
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
for (const folder of ['skills', 'lsf_skills', 'pipelines', 'demo-assets']) {
  copyTree(path.join(root, 'resources', folder), path.join(staging, folder));
}
write(path.join(staging, 'team-file-picker.ps1'), '\uFEFF' + fs.readFileSync(path.join(here, 'team-file-picker.ps1'), 'utf8').replace(/^\uFEFF/, ''));
write(path.join(staging, 'licenses', 'HPClaw', 'LICENSE'), fs.readFileSync(path.join(source, 'LICENSE')));
write(path.join(staging, 'licenses', 'BioSkills', 'LICENSE'), fs.readFileSync(path.join(root, 'resources', 'skills', 'bioSkills', 'LICENSE')));
write(path.join(staging, 'package.json'), JSON.stringify({ name: 'hpclaw-team-runtime', version: upstream.version, private: true, license: 'MIT' }, null, 2) + '\n');
write(path.join(staging, 'NOTICE.txt'), 'HPClaw (peacezha) and BioSkills (GPTomics) are MIT licensed. The resource copies have public configuration examples and updated synthetic demos. See manifest.json and licenses/ for the runtime inventory and original license texts.\n');
function inventory(directory, prefix = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(row => {
    const relative = normal(path.join(prefix, row.name)), file = path.join(directory, row.name);
    if (row.isDirectory()) return inventory(file, relative);
    if (!row.isFile()) throw new Error('Non-file payload entry ' + relative);
    const bytes = fs.readFileSync(file); return [{ path: relative, size: bytes.length, sha256: sha(bytes) }];
  });
}
const files = inventory(staging).sort((a,b) => a.path.localeCompare(b.path));
const manifest = { schemaVersion: 1, product: 'dsh-hpclaw-runtime', upstream, teamPolicy,
  builtAt: new Date().toISOString(), licenses: [...licenses.values()].sort((a,b) => a.name.localeCompare(b.name)), files, payloadBytes: files.reduce((n,f)=>n+f.size,0), runtimeExternals: [...copied], nativeSidecar: false };
write(path.join(staging, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
// Preserve the previous verified payload until the full new build and license gate pass.
fs.mkdirSync(path.dirname(target), { recursive: true });
const backup = path.join(root, 'staging', 'hpclaw-previous-' + crypto.randomBytes(5).toString('hex'));
if (fs.existsSync(target)) fs.renameSync(target, backup);
try { fs.renameSync(staging, target); } catch (error) { if (fs.existsSync(backup)) fs.renameSync(backup, target); throw error; }
console.log('HPClaw payload ready: ' + files.length + ' files, ' + (manifest.payloadBytes / 1048576).toFixed(1) + ' MiB; ' + licenses.size + ' licensed code packages.');
