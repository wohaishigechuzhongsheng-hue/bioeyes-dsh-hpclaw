import fs from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { captureTeamTransferIdentity } from './team-transfer-recovery.mjs';

const supported = new Set(['lsf', 'slurm', 'pbs']);
const accountKey = session => {
  try {
    return createHash('sha256').update(JSON.stringify(captureTeamTransferIdentity(session))).digest('hex');
  } catch { return null; }
};

// TRACE v0.5.18 keeps the live session, persisted account preference and watcher in sync.
export function createTeamScheduler({ file, sessions, getSession, updateWatcher }) {
  const selection = new WeakMap();
  const detected = new Map();
  const pending = new Set();

  function readOverrides() {
    try {
      if (!fs.lstatSync(file).isFile()) throw new Error('调度器设置文件必须是普通文件。');
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.entries(raw).some(([key, value]) =>
        !/^[a-f0-9]{64}$/.test(key) || !supported.has(value))) throw new Error('调度器设置文件格式无效。');
      return raw;
    } catch (error) {
      if (error?.code === 'ENOENT') return {};
      throw error;
    }
  }

  function writeOverrides(overrides) {
    const temp = `${file}.${randomUUID()}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(overrides, null, 2), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    try { fs.renameSync(temp, file); }
    finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  }

  function view(session) {
    return { scheduler: session.cluster.scheduler ?? null, schedulerMode: selection.get(session) || 'auto' };
  }

  function apply(session, tag, manual) {
    const scheduler = manual ?? tag?.kind;
    if (tag) {
      session.cluster.moduleAvailable = tag.hasModule;
      session.cluster.installers = tag.installers;
    }
    if (scheduler && session.cluster.scheduler !== scheduler) {
      session.cluster.scheduler = scheduler;
      updateWatcher(session.id, scheduler);
    }
    selection.set(session, manual || 'auto');
  }

  return Object.freeze({
    view,
    login(session, tag) {
      const key = accountKey(session);
      const knownTag = detected.get(key) || tag;
      // A corrupt override file is surfaced on change. Login can still use detection.
      let manual;
      try { if (key) manual = readOverrides()[key]; }
      finally { apply(session, knownTag, manual); }
    },
    async change(sessionId, mode, probe) {
      if (mode !== 'auto' && !supported.has(mode)) throw Object.assign(new Error('请选择自动、LSF、Slurm 或 PBS。'), { status: 400 });
      const session = getSession(sessionId);
      const key = accountKey(session);
      if (!key) throw Object.assign(new Error('请先连接并验证该集群的 SSH 主机指纹。'), { status: 409 });
      if (pending.has(key)) throw Object.assign(new Error('该集群账号正在更新调度器，请稍后刷新。'), { status: 409 });
      pending.add(key);
      try {
        const tag = mode === 'auto' ? await probe(session) : undefined;
        if (getSession(sessionId) !== session) throw Object.assign(new Error('所选集群会话已失效。'), { status: 409 });
        const overrides = readOverrides();
        if (mode === 'auto' && Object.hasOwn(overrides, key)) {
          delete overrides[key];
          writeOverrides(overrides);
        } else if (mode !== 'auto' && overrides[key] !== mode) {
          overrides[key] = mode;
          writeOverrides(overrides);
        }
        if (tag) detected.set(key, tag);
        for (const active of sessions.values()) {
          if (accountKey(active) === key) apply(active, tag, overrides[key]);
        }
        return view(session);
      } finally { pending.delete(key); }
    },
  });
}
