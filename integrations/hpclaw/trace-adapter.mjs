import path from 'node:path';

// Adapts the pinned TRACE backend to the native DSH workbench.
export function createTraceAdapter({ source, here, read, once }) {
  const helper = (names, file) => `import { ${names} } from ${JSON.stringify(path.join(here, file))};\n`;
  const replaceBetween = (text, from, to, replacement) => {
    const start = text.indexOf(from), end = text.indexOf(to, start);
    if (start < 0 || end < 0) throw new Error('TRACE adaptation anchor changed: ' + from);
    return once(text, text.slice(start, end), replacement);
  };
  const routeFile = (file, transform) => [{ filter: new RegExp(`${file}\\.ts$`) }, args => {
    const contents = transform(read(args.path));
    return { contents, loader: 'ts', resolveDir: path.dirname(args.path) };
  }];

  return {
    name: 'trace-adapter',
    setup(build) {
      build.onLoad({ filter: /server\.ts$/ }, args => {
        if (path.resolve(args.path) !== path.join(source, 'server.ts')) return;
        let text = helper('createTeamAdapter', 'server-adapter.mjs')
          + helper('registerPrivateStore', 'private-store.mjs')
          + helper('teamAgentConfig', 'agent-policy.mjs')
          + helper('registerTeamLocalFiles, createWindowsDirectoryPicker', 'team-local-files.mjs')
          + helper('createTeamTransferGuards', 'team-transfer-guard.mjs')
          + helper('registerTeamRemoteEdits', 'team-remote-edits.mjs')
          + helper('setTeamWorkspaceFiles', 'team-workspace-guard.mjs')
          + helper('createTeamScheduler', 'team-scheduler.mjs') + read(args.path);
        text = once(text, 'const app = express();', `const app = express();
const teamAdapter = createTeamAdapter({token:process.env.HPCLAW_TEAM_TOKEN,gatewayOrigin:process.env.HPCLAW_TEAM_GATEWAY_ORIGIN,gatewayToken:process.env.HPCLAW_TEAM_GATEWAY_TOKEN,serverOrigin:'http://127.0.0.1:'+PORT});
app.use(teamAdapter.middleware);
app.use((req,res,next)=>{if(req.path.startsWith('/api/dsh') || req.path.startsWith('/api/bridge')) return res.status(404).json({error:'Old sidecar disabled'});req.headers['x-trace-bridge']=getBridgeToken();next();});
app.get('/api/team/sessions',(_req,res)=>res.json({success:true,sessions:[...sessions.values()].map(s=>({sessionId:s.id,host:s.info.host,port:s.info.port,username:s.info.username,home:s.home,state:s.cluster.state,...teamScheduler.view(s),hostKeyFingerprint:s.info.fingerprint}))}));`);
        text = replaceBetween(text, '  allowRequest: (req, callback) => callback(null,', '\n});', '  allowRequest: (req, callback) => callback(null, teamAdapter.middleware.authorizeSocketHandshake(req)),');
        text = once(text, 'dsh: !IS_COMPETITION_EDITION && !PUBLIC_WORKER,', 'dsh: false, teamIntegration: true,');
        text = once(text, 'app.use(express.urlencoded({ extended: true }));', `app.use(express.urlencoded({ extended: true }));
registerPrivateStore(app,{dataRoot:DATA_ROOT,keyHex:process.env.HPCLAW_ENCRYPTION_KEY});
const teamLocalFiles=registerTeamLocalFiles(app,{dataRoot:DATA_ROOT,protectedPaths:JSON.parse(process.env.HPCLAW_TEAM_PROTECTED_PATHS || '[]'),picker:createWindowsDirectoryPicker()});
setTeamWorkspaceFiles(teamLocalFiles);
const teamTransferGuards=createTeamTransferGuards(teamLocalFiles,{resolveSession:id=>resolveRemoteFileSession(id)});
registerTeamRemoteEdits(app,{localFiles:teamLocalFiles,resolveSession:getSession});
app.use((req,res,next)=>{try{if(req.path==='/api/ai/stream' && req.body){req.body.agentConfig=teamAgentConfig(req.body.agentConfig);for(const root of [req.body.workspace,...(Array.isArray(req.body.workspaces)?req.body.workspaces:[])].filter(Boolean))teamLocalFiles.assertPathSync(root);}next();}catch(error){res.status(403).json({error:error.message});}});`);
        text = once(text, 'registerLocalFileRoutes(app);\nregisterTransferRoutes(app, io, resolveRemoteFileSession, ensureTransferSessionAlive);', `app.use('/api/local/files',teamTransferGuards.legacyLocalFilesMiddleware());
registerLocalFileRoutes(app,{dataRoot:teamLocalFiles.defaultRoot});
registerTransferRoutes(app, io, resolveRemoteFileSession, ensureTransferSessionAlive, teamTransferGuards);`);
        text = once(text, '      host: credentials.host,\n      port: credentials.port,\n      username: credentials.username,', '      host: credentials.host,\n      port: credentials.port,\n      username: credentials.username,\n      fingerprint: credentials.expectedFingerprint,');
        text = once(text, '    getDshSessionBinding,\n', '    getDshSessionBinding: id=>{const s=getSession(id);return s?{dshSessionId:id,sshSessionId:id,conversationKey:"team-cluster:"+id,workspaceRoot:teamLocalFiles.defaultRoot,confirmationPolicy:"state_changes",updatedAt:Date.now()}:undefined;},\n');
        text = once(text, 'const sessions = new Map<string, ActiveSession>();', `const sessions = new Map<string, ActiveSession>();
const teamScheduler = createTeamScheduler({file:dataPath('team-schedulers.json'),sessions,getSession,updateWatcher:(id,scheduler)=>jobWatcher.setScheduler(id,scheduler)});`);
        text = once(text, 'registerNotificationRoutes(app, (sessionId) => {', `app.get('/api/jobs/scheduler',(req,res)=>{
  const active = getSession(req.get('X-SSH-Session-Id'));
  if (!active) return res.status(401).json({ success:false,error:'需要活跃的 SSH 会话' });
  res.json({ success:true,...teamScheduler.view(active) });
});
app.put('/api/jobs/scheduler',async(req,res)=>{
  try {
    if (!['lsf','slurm','pbs'].includes(req.body?.scheduler)) return res.status(400).json({success:false,error:'请选择 LSF、Slurm 或 PBS'});
    const result = await teamScheduler.change(req.get('X-SSH-Session-Id'),req.body.scheduler);
    res.json({success:true,...result});
  } catch (error) { res.status(error.status || 500).json({success:false,error:error.message}); }
});
registerNotificationRoutes(app, (sessionId) => {`);
        text = once(text, '  clearSchedulerTag,', '  parseSchedulerProbe,\n  saveSchedulerTag,\n  SCHEDULER_PROBE_COMMAND,');
        text = once(text, '      s.cluster.scheduler = tag.kind;\n      s.cluster.moduleAvailable = tag.hasModule;\n      s.cluster.installers = tag.installers;', '      teamScheduler.login(s, tag);');
        text = once(text, "app.post('/api/cluster/scheduler/redetect', async (req, res) => {", "app.post(['/api/cluster/scheduler/redetect', '/api/team/scheduler'], async (req, res) => {");
        text = replaceBetween(text, '    const key = schedulerTagKey({ username: s.info.username', '\n  } catch (err: any) {', `    const mode = req.path === '/api/team/scheduler' ? req.body?.mode : 'auto';
    const result = await teamScheduler.change(sessionId, mode, async active => {
      const output = await active.cluster.exec(SCHEDULER_PROBE_COMMAND, 20_000);
      if (!/^SCHED:(?:LSF|SLURM|PBS|DONAU|NONE)\\s*$/mi.test(output)) throw new Error('调度器探测未返回有效结果，已保留原配置。');
      return saveSchedulerTag(schedulerTagKey(active.info), parseSchedulerProbe(output));
    });
    res.json({ success: true, ...result, schedulerLabel: SCHEDULER_LABELS[result.scheduler] });`);
        const knowledge = `app.post('/api/team/knowledge',async(req,res)=>{try{const index=await loadSkillIndexForRequest(req);const pack=new SkillOrchestrator(index,SkillGraphBuilder.build(index.skills),buildBibleChunks(index.skills.find(s=>s.filename==='SKILL' || s.filename==='SKILL.md')?.content || '')).buildPack({userQuery:String(req.body?.query || '').slice(0,4000),clusterHints:[],planHints:[],memoryHints:[],budgetTokens:6000});res.json({success:true,pack});}catch(error){res.status(400).json({error:error.message});}});`;
        text = once(text, "app.get('/api/skills/search',", `${knowledge}\napp.get('/api/skills/search',`);
        text = 'import { SkillOrchestrator } from "./server/ai/skillOrchestrator";\nimport { SkillGraphBuilder } from "./server/ai/skillGraph";\nimport { buildBibleChunks } from "./server/ai/skillIndex";\n' + text;
        return { contents: text, loader: 'ts', resolveDir: source };
      });
      build.onLoad(...routeFile('registerNotificationRoutes', text => {
        text = once(text, '      const scheduler = session.cluster.scheduler ?? await loadSchedulerType();\n      const [jobsRaw, psRaw]', `      const recorded = req.query.recordedScheduler;
      if (recorded !== undefined && (typeof recorded !== 'string' || !['lsf', 'slurm', 'pbs'].includes(recorded))) {
        sendError(res, 400, '作业记录的调度器无效'); return;
      }
      const scheduler = recorded ?? session.cluster.scheduler ?? 'none';
      const [jobsRaw, psRaw]`);
        return once(text, "session.cluster.exec(PROCESSES_COMMAND, 15_000).catch(() => ''),", "recorded ? '' : session.cluster.exec(PROCESSES_COMMAND, 15_000).catch(() => ''),");
      }));
      build.onLoad(...routeFile('bridgeRoutes', text => {
        text = once(text.replaceAll('/api/bridge/', '/api/team/remote/'), "const DSH_SESSION_HEADER = 'X-TRACE-Dsh-Session';", "const DSH_SESSION_HEADER = 'X-SSH-Session-Id';");
        return once(text, '      const output = await session.cluster.exec(command, timeoutMs);', `      if (body.expectedScheduler !== undefined && body.expectedScheduler !== session.cluster.scheduler) throw new Error('集群调度器在提交前已切换，命令未发出。');
      const output = await session.cluster.exec(command, timeoutMs);`);
      }));
      build.onLoad(...routeFile('registerTransferRoutes', text => {
        text = helper('remoteMoveNoClobber, remoteMoveOverwrite', 'team-transfer-conflict.mjs') + text;
        text = once(text, '  const adapter = createTransferAdapter(resolveSession, ensureSessionAlive);', '  const adapter = teamGuards.wrapTransferAdapter(createTransferAdapter(resolveSession, ensureSessionAlive));');
        text = once(text, '  ensureSessionAlive?: EnsureSessionAlive,\n): Promise<void>', '  ensureSessionAlive: EnsureSessionAlive | undefined,\n  teamGuards: any,\n): Promise<void>');
        text = once(text, '      await renameRemoteForOverwrite(sftp, from, to);\n    },', `      await remoteMoveOverwrite({sftp,from,to});
    },
    remoteMoveNoClobber: async (from,to,sessionId) => {
      const sftp = getSftp(sessionId);
      const session = resolveSession(sessionId);
      const execRemote = session?.cluster?.exec ? (command,_id,ms) => session.cluster.exec(command,ms ?? 15_000) : undefined;
      await remoteMoveNoClobber({sftp,from,to,execRemote,sessionId});
    },`);
        text = once(text, "const conflictPolicy = (body?.conflictPolicy as string) || 'ask';", "const conflictPolicy = (body?.conflictPolicy as string) || 'skip';");
        text = once(text, `    const task = await engine.enqueueWithSourceFingerprint({
      ...input, destinationIdentity: destinationIdentity(sessionId),
    }, sessionId);`, `    await teamGuards.assertTransferEnqueueScope(input);
    const task = await engine.enqueueWithSourceFingerprint({
      ...input, destinationIdentity: destinationIdentity(sessionId), teamRemoteIdentity: teamGuards.sessionIdentity(resolveSession(sessionId)),
    }, sessionId);`);
        text = once(text, '      const tasks: TransferTask[] = [];', '      await teamGuards.assertBulkTransferEnqueueScope(inputs);\n      const tasks: TransferTask[] = [];');
        for (const rule of ['is required|must be', 'is required|must be|must contain|non-empty']) {
          text = once(text, `      if (/${rule}/.test(message)) {`, `      if ((error as any)?.code === 'TEAM_LOCAL_PATH_DENIED') {
        sendError(res,403,'TEAM_LOCAL_PATH_DENIED','Local file access denied');
      } else if (/${rule}/.test(message)) {`);
        }
        text = replaceBetween(text, '    const canRebindLegacy = allowExplicitRebind && !task?.sessionId && !task?.destinationIdentity;', '    return task;', `    let teamRecover = false;
    if (task && task.sessionId !== sessionId) {
      try { teamRecover = teamGuards.recoverOwnedTask(task, sessionId, { metadataOnly: req.method === 'DELETE' }); }
      catch { sendError(res, 403, 'TEAM_LOCAL_PATH_DENIED', 'Local file access denied; reselect the original directory before resuming'); return undefined; }
    }
    const canRebindLegacy = allowExplicitRebind && !task?.sessionId && !task?.destinationIdentity;
    const canRebind = canRecover || canRebindLegacy || teamRecover;
    if (!task || (task.sessionId !== sessionId && !canRebind)) {
      sendError(res, 404, 'TRANSFER_NOT_FOUND', 'Transfer task not found for this SSH session');
      return undefined;
    }
    // 调用方可额外提交 profileId 做严格身份核对；旧客户端的显式 resume 本身即重绑意图。
    if (canRebind && req.body?.profileId !== undefined && req.body.profileId !== task.profileId) {
      sendError(res, 403, 'TRANSFER_PROFILE_MISMATCH', 'Transfer task belongs to a different host profile');
      return undefined;
    }
    if (canRecover) task.sessionId = sessionId;
`);
        text = once(text, '      if (identity && task.destinationIdentity === identity && task.direction !== \'remote-copy\'\n        && (!task.sessionId || !resolveSession(task.sessionId))\n        && (task.state === \'paused\' || task.state === \'failed\')) {\n        return [{ ...task, sessionId }];\n      }\n      return [];\n    });', '      if (identity && task.destinationIdentity === identity && task.direction !== \'remote-copy\'\n        && (!task.sessionId || !resolveSession(task.sessionId))\n        && (task.state === \'paused\' || task.state === \'failed\')) {\n        return [{ ...task, sessionId }];\n      }\n      if (teamGuards.canRecoverTask(task, sessionId)) return [{ ...task, sessionId }];\n      return [];\n    });');
        text = once(text, '    const removed = engine.clearCompleted(task => task.sessionId === sessionId);', `    const requestedIds = Array.isArray(req.body?.transferIds) ? new Set(req.body.transferIds) : null;
    const removed = engine.clearCompleted(task => task.sessionId === sessionId && (!requestedIds || requestedIds.has(task.id)));`);
        return text;
      }));
      build.onLoad(...routeFile('transferStore', text => {
        text = once(text, 'interface PersistedTask {', 'interface PersistedTask {\n  teamRemoteIdentity?: unknown;\n  teamSourceFingerprint?: unknown;');
        text = once(text, '    profileId: task.profileId,', '    profileId: task.profileId,\n    teamRemoteIdentity: (task as any).teamRemoteIdentity,\n    teamSourceFingerprint: (task as any).teamSourceFingerprint,');
        return once(text, "      conflictPolicy: 'resume',\n", '');
      }));
      build.onLoad(...routeFile('transferEngine', text => {
        text = helper('assertTransferCommitSettled, precheckTransferConflict, finalizeTransferDestination', 'team-transfer-conflict.mjs')
          + helper('validateTransferSource', 'team-transfer-source.mjs') + text;
        for (const signature of ['pause(id: string)', 'resume(id: string, sessionId: string)', 'cancel(id: string)', 'retry(id: string, sessionId: string)']) {
          const lookup = `  async ${signature}: Promise<void> {\n    const task = this.tasks.get(id);\n    if (!task) throw new Error('Task not found');`;
          text = once(text, lookup, `${lookup}\n    assertTransferCommitSettled(task);`);
        }
        text = once(text, '  remoteRename(from: string, to: string, sessionId: string): Promise<void>;', '  remoteRename(from: string, to: string, sessionId: string): Promise<void>;\n  remoteMoveNoClobber?(from: string, to: string, sessionId: string): Promise<void>;');
        text = replaceBetween(text, '      throw new Error(\n        `Source file changed since transfer creation;', '\n    }', "      throw new Error('源文件已变化，不能继续此传输。请核对文件后重新发起传输。');");
        text = once(text, '    task.retryCount = 0;\n    task.error = undefined;\n    task.transferredBytes = 0;', "    task.retryCount = 0;\n    task.error = undefined;\n    if (task.direction === 'remote-copy') task.transferredBytes = 0;");
        for (const reconcile of ['reconcileRemotePart(task, sessionId)', 'reconcileLocalPart(task)']) {
          text = once(text, `    const offset = task.conflictPolicy === 'resume'\n      ? await this.${reconcile}\n      : 0;`, `    const offset = task.transferredBytes > 0\n      ? await this.${reconcile}\n      : 0;\n    signal.throwIfAborted();`);
        }
        text = once(text, '      await this.validateSourceFingerprint(task);', `      assertTransferCommitSettled(task);
      await precheckTransferConflict({ task, adapter: this.adapter });
      if (signal.aborted) return;
      const continuing = task.transferredBytes > 0;
      if ((task as any).teamSourceFingerprint || !task.sourceFingerprint) await validateTransferSource(task,this.adapter,()=>saveTasks([...this.tasks.values()]),signal);
      await this.validateSourceFingerprint(task);`);
        text = once(text, 'await this.adapter.verify(verifyLocal, verifyRemote, task.verificationMode, {', "await this.adapter.verify(verifyLocal, verifyRemote, continuing ? 'sha256' : task.verificationMode, {");
        text = replaceBetween(text, '        // Phase 3: atomic rename', '\n      }\n      if (signal.aborted)', `        await this.ensureTaskSessionsAlive(task);
        if (signal.aborted) return;
        await this.validateSourceFingerprint(task);
        if ((task as any).teamSourceFingerprint) await validateTransferSource(task,this.adapter,()=>saveTasks([...this.tasks.values()]),signal);
        await finalizeTransferDestination({ task, adapter: this.adapter, signal, persist: () => saveTasks([...this.tasks.values()]) });`);
        // 1.9.7 moves the final rename into commitDestination(task); the non-direct path
        // already reuses finalizeTransferDestination above, so no extra inline rename remains.
        return text;
      }));
      build.onLoad(...routeFile('dshSidecar', () => 'export const SDK_CHANNEL_SENTINEL="sdk+stdio://disabled";export const getSidecarStatus=()=>({status:"stopped",reason:"Official DSH runtime is shared",restarts:0});export const getSidecarClient=()=>undefined;export const ensureSidecar=async()=>({ok:false,reason:"Sidecar disabled"});export function stopSidecar() {}'));
      build.onLoad(...routeFile('contextBuilder', text => {
        text = once(text, "const label = (source?: string) => source === 'system' || source === 'lsf' || source === 'donau'\n    ? '[TRUSTED POLICY]'\n    : '[REFERENCE ONLY]';", "const label = (_source?: string) => '[REFERENCE ONLY]';");
        return once(text, "budget.request('skills', isCompactWindow ? 6000 : 18000)", "budget.request('skills', 6000)");
      }));
    },
  };
}
