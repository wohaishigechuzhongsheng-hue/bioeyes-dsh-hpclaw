import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRemoteEditSessionManager, safeFileName } from '../../HPClaw/electron/remote-edit-sessions.cjs';

/** Reuse HPClaw's edit state machine with the team's selected-path boundary. */
export function createTeamRemoteEdits({ localFiles, resolveSession, debounceMs = 800 }) {
  if (!localFiles?.assertPathSync || typeof resolveSession !== 'function') throw new Error('Remote edit dependencies missing');
  const events = [];
  let sequence = 0, disposed = false;
  const check = (value, options) => localFiles.assertPathSync(value, options);
  const stateTemp = path.join(localFiles.defaultRoot,'remote-edit-sessions','sessions.json.tmp');
  let stateTail = Promise.resolve(), releaseState;
  async function acquireState() {
    const previous=stateTail;
    let release;
    stateTail=new Promise(resolve=>{release=resolve;});
    await previous;
    releaseState=release;
  }
  function finishState() { const release=releaseState;releaseState=undefined;release?.(); }
  const files = {
    async mkdir(value, options) { check(value, { write: true, allowMissing: true }); return fsp.mkdir(value, options); },
    async writeFile(value, bytes, options) {
      // Upstream persist uses one shared .tmp path. Watcher and UI updates can
      // overlap; serialize each write+rename pair without changing its state machine.
      if(value===stateTemp)await acquireState();
      try {check(value,{write:true,allowMissing:true});await fsp.writeFile(value,bytes,options);}
      catch(error){if(value===stateTemp)finishState();throw error;}
    },
    async readFile(value, options) { check(value, { allowMissing: true }); return fsp.readFile(value, options); },
    async stat(value) { check(value, { allowMissing: true }); return fsp.stat(value); },
    async rename(from, to) {
      try {check(from,{write:true});check(to,{write:true,allowMissing:true});await fsp.rename(from,to);}
      finally {if(from===stateTemp)finishState();}
    },
  };
  const manager = createRemoteEditSessionManager({
    root: localFiles.defaultRoot,
    files,
    debounceMs,
    watchFile(value, callback) {
      check(value);
      const filename = path.basename(value).toLowerCase();
      return fs.watch(path.dirname(value), { persistent: false }, (_event, changed) => {
        if (!disposed && (!changed || changed.toString().toLowerCase() === filename)) {
          // The manager's guarded hash must also see unsafe replacements so it
          // publishes a failed state instead of silently keeping "editing".
          callback();
        }
      });
    },
    async hashFile(value) {
      check(value);
      const hash = createHash('sha256');
      const stream = fs.createReadStream(value);
      for await (const bytes of stream) hash.update(bytes);
      return hash.digest('hex');
    },
    async launch(value, onOpened) {
      check(value);
      const result = await localFiles.open(value);
      if (result?.ok === false) throw new Error(result.error || 'System application refused the file');
      await onOpened?.();
    },
    onEvent(type, session) {
      if (disposed) return;
      events.push({ sequence: ++sequence, event: { type, session } });
      if (events.length > 1000) events.splice(0, events.length - 1000);
    },
  });
  const ready = manager.restore();
  function current(id, requireLive = true) {
    if (disposed) throw new Error('Remote edit manager is closed');
    const value = manager.list().find(item => item.id === id);
    if (!value) throw new Error('Unknown remote edit session');
    check(value.localPath, { allowMissing: true });
    if (requireLive && !resolveSession(value.sshSessionId)) throw new Error('Reconnect the original cluster before continuing this edit');
    return value;
  }
  const api = {
    ready,
    async prepare(metadata) {
      await ready;
      if (!metadata || typeof metadata.sshSessionId !== 'string' || !resolveSession(metadata.sshSessionId)) throw new Error('An explicit active SSH session is required');
      for (const key of ['profileId', 'remotePath']) if (typeof metadata[key] !== 'string' || !metadata[key].trim() || metadata[key].length > 4096 || /[\r\n\0]/.test(metadata[key])) throw new Error(`Invalid ${key}`);
      check(path.join(localFiles.defaultRoot, 'remote-edit-sessions', 'prepare-check', safeFileName(metadata.fileName)), { write:true,allowMissing:true });
      return manager.prepare({ profileId: metadata.profileId, sshSessionId: metadata.sshSessionId, remotePath: metadata.remotePath, fileName: metadata.fileName });
    },
    async markDownloaded(id) { await ready; current(id); return manager.markDownloaded(id); },
    async open(id) { await ready; current(id); return manager.open(id); },
    async markUploading(id, fingerprint) { await ready; current(id); return manager.markUploading(id, fingerprint); },
    async markSynced(id, fingerprint) { await ready; current(id); return manager.markSynced(id, fingerprint); },
    async markFailed(id, error) { await ready; current(id, false); return manager.markFailed(id, error); },
    async retry(id) { await ready; current(id); return manager.retry(id); },
    async discard(id) { await ready; current(id, false); return manager.discard(id); },
    async list() { await ready; return manager.list(); },
    async events(after = 0) {
      await ready;
      const cursor = Number(after);
      if (!Number.isSafeInteger(cursor) || cursor < 0) throw new Error('Invalid event cursor');
      return { events: events.filter(row => row.sequence > cursor), cursor: sequence };
    },
    dispose() { disposed = true; manager.dispose(); },
  };
  return api;
}

export function registerTeamRemoteEdits(app, options) {
  const manager = createTeamRemoteEdits(options);
  const actions = {
    prepare: body => manager.prepare(body.metadata),
    markDownloaded: body => manager.markDownloaded(body.id),
    open: body => manager.open(body.id),
    markUploading: body => manager.markUploading(body.id, body.fingerprint),
    markSynced: body => manager.markSynced(body.id, body.fingerprint),
    markFailed: body => manager.markFailed(body.id, body.error),
    retry: body => manager.retry(body.id),
    discard: body => manager.discard(body.id),
    list: () => manager.list(),
  };
  for (const [method, action] of Object.entries(actions)) app.post('/api/team/remote-edits/' + method, async (req, res) => {
    try { res.json(await action(req.body || {})); }
    catch (error) { res.status(409).json({ error: error.message }); }
  });
  app.get('/api/team/remote-edits/events', async (req, res) => {
    try { res.json(await manager.events(req.query.after || 0)); }
    catch (error) { res.status(400).json({ error: error.message }); }
  });
  process.once('exit', () => manager.dispose());
  return manager;
}
