import { createHash } from 'node:crypto';
import { researchRelativeParts } from './research-paths.mjs';

const quote = value => `'${String(value).replaceAll("'", "'\\''")}'`;
const query = (route, fields) => `${route}?${new URLSearchParams(fields).toString()}`;
const jobIdPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const extractId = output => {
  const text = String(output || '');
  const match = text.match(/(?:Job\s*<|Submitted\s+batch\s+job\s+)([A-Za-z0-9][A-Za-z0-9._-]{0,63})/i)
    || text.match(/^\s*([0-9][A-Za-z0-9._-]{0,63})\s*$/m);
  return match?.[1] || null;
};

export function assertResearchBatchHost(target, live) {
  if (typeof target.hostKeyFingerprint !== 'string' || !/^[a-f0-9]{64}$/i.test(target.hostKeyFingerprint)) throw new Error('An explicit SSH host key fingerprint is required');
  if (!live || live.sessionId !== target.sessionId || live.state !== 'connected' || String(live.host || '') !== target.host || Number(live.port) !== target.port
    || String(live.username || '') !== target.username || String(live.home || '') !== target.home
    || typeof live.hostKeyFingerprint !== 'string' || live.hostKeyFingerprint.toLowerCase() !== target.hostKeyFingerprint.toLowerCase()) {
    throw new Error('Selected HPClaw target host identity changed or is no longer connected');
  }
  const identityFingerprint = createHash('sha256').update(JSON.stringify({ home: target.home, host: target.host, port: target.port,
    scheduler: target.scheduler, username: target.username })).digest('hex');
  if (target.identityFingerprint !== identityFingerprint) throw new Error('Selected HPClaw target identity metadata changed');
}

/** Build a deterministic scheduler adapter over the existing HPClaw bridge routes. */
export function createResearchBatchAdapter({ request } = {}) {
  if (typeof request !== 'function') throw new TypeError('HPClaw bridge request is required');
  const call = (target, route, options = {}) => {
    if (typeof target?.sessionId !== 'string' || !target.sessionId) throw new Error('The explicitly selected SSH session is required for every HPClaw request');
    return request(route, { ...options, sessionId: target.sessionId });
  };
  async function assertLiveTarget(target, signal, { useRecordedScheduler = false } = {}) {
    const scheduler = schedulerFor(target);
    const result = await request('/api/team/sessions', { signal });
    const live = (Array.isArray(result?.sessions) ? result.sessions : []).find(item => item?.sessionId === target.sessionId);
    assertResearchBatchHost(target, live);
    if (!useRecordedScheduler && live.scheduler !== scheduler) {
      throw new Error('集群当前调度器与冻结批次不一致。请恢复原调度器，或按当前调度器准备并审批新批次。');
    }
    return live;
  }
  const schedulerFor = target => {
    if (!target?.workdir || !['lsf', 'slurm', 'pbs'].includes(target.scheduler)) throw new Error('Batch target requires a registered remote workdir and detected scheduler');
    return target.scheduler;
  };
  const pathsFor = (operationId, target) => {
    const token = createHash('sha256').update(operationId).digest('hex').slice(0, 16);
    const base = `${target.workdir}/.bioeyes-batch-${token}`;
    return { token, scriptPath: `${base}.sh`, markerPath: `${base}.state` };
  };
  const jobName = (scheduler, token) => scheduler === 'pbs' ? 'b' + token.slice(0, 14) : token;
  const remoteExec = (target, command, signal, expectedScheduler) => call(target, '/api/team/remote/exec', {
    method: 'POST', body: { command, timeoutMs: 30000, confirmed: true, ...(expectedScheduler ? { expectedScheduler } : {}) }, signal,
  });
  async function readMarker(target, markerPath, signal) {
    try {
      const result = await call(target, query('/api/team/research/preview', { path: markerPath }), { signal });
      return typeof result?.content === 'string' ? result.content : typeof result?.text === 'string' ? result.text : null;
    } catch (error) {
      if (error?.status === 404 || error?.code === 'REMOTE_FILE_NOT_FOUND'
        || /\b404\b|enoent|no such file|not found/i.test(error?.message || String(error))) return null;
      throw error;
    }
  }
  async function listRecordedJobs(target, live, signal) {
    try {
      if (live.scheduler === target.scheduler) {
        const current = await call(target, '/api/jobs', { signal });
        if (!current?.scheduler || current.scheduler === target.scheduler) return Array.isArray(current?.jobs) ? current.jobs : [];
      }
      const recorded = await call(target, query('/api/jobs', { recordedScheduler: target.scheduler }), { signal });
      return recorded?.scheduler === target.scheduler && Array.isArray(recorded.jobs) ? recorded.jobs : [];
    } catch (error) {
      signal?.throwIfAborted();
      return [];
    }
  }
  async function findNamedJob(token, target, live, signal) {
    const jobs = await listRecordedJobs(target, live, signal);
    const name = jobName(target.scheduler, token);
    return jobs.find(job => (job?.name === name || job?.name === token) && jobIdPattern.test(String(job?.jobId || '')));
  }
  function submitCommand(scheduler, name, scriptPath) {
    if (scheduler === 'slurm') return `sbatch --job-name=${name} ${quote(scriptPath)}`;
    if (scheduler === 'pbs') return `qsub -N ${name} ${quote(scriptPath)}`;
    return `bsub -J ${name} < ${quote(scriptPath)}`;
  }
  function statusCommand(scheduler, id) {
    if (scheduler === 'slurm') return `sacct -j ${id} --format=State --noheader -X 2>/dev/null | head -1`;
    if (scheduler === 'pbs') return `qstat -x -f ${id} 2>/dev/null | grep -iE 'job_state|exit_status|comment'`;
    return `bhist -l ${id} 2>/dev/null | grep -E 'Done successfully|Exited with exit code|Status <|TERM_OWNER|[Jj]ob killed'`;
  }
  function cancelCommand(scheduler, id) {
    if (scheduler === 'slurm') return `scancel ${id}`;
    if (scheduler === 'pbs') return `qdel ${id}`;
    return `bkill ${id}`;
  }
  function classifyTerminalState(scheduler, output) {
    const value = String(output || '').trim().toUpperCase();
    if (!value) return 'unknown';
    if (scheduler === 'pbs') {
      if (/\bCANCEL(?:LED|ED)\b|\bDELETED\b/.test(value)) return 'cancelled';
      const jobState = value.match(/JOB_STATE\s*=\s*([A-Z])/);
      const exitStatus = value.match(/EXIT_STATUS\s*=\s*(-?\d+)/);
      if (!jobState) return 'unknown';
      const state = jobState[1];
      if (['Q', 'H', 'W', 'T', 'S', 'R', 'E'].includes(state)) return 'running';
      if (['C', 'F', 'X'].includes(state) && exitStatus) return Number(exitStatus[1]) === 0 ? 'completed' : 'failed';
      return 'unknown';
    }
    if (scheduler === 'slurm') {
      const state = value.split(/[\s+]/, 1)[0];
      if (state === 'COMPLETING') return 'running';
      if (state === 'COMPLETED') return 'completed';
      if (state === 'CANCELLED' || state === 'CANCELED') return 'cancelled';
      if (['FAILED', 'TIMEOUT', 'OUT_OF_MEMORY', 'NODE_FAIL', 'PREEMPTED', 'BOOT_FAIL', 'DEADLINE', 'REVOKED'].includes(state)) return 'failed';
      if (['PENDING', 'RUNNING', 'CONFIGURING', 'SUSPENDED', 'STOPPED'].includes(state)) return 'running';
      return 'unknown';
    }
    if (/DONE SUCCESSFULLY|STATUS\s*<\s*DONE\s*>/.test(value)) return 'completed';
    if (/CANCEL(?:LED|ED)|TERM_OWNER|JOB KILLED/.test(value)) return 'cancelled';
    if (/EXITED WITH EXIT CODE|STATUS\s*<\s*EXIT\s*>/.test(value)) return 'failed';
    return 'unknown';
  }
  function buildScript(step, target) {
    const raw = String(step?.script || '');
    if (!raw.trim()) throw new Error('A non-empty frozen script is required');
    const lines = raw.replace(/\r\n?/g, '\n').split('\n');
    let shebang = '#!/usr/bin/env bash';
    if (lines[0].startsWith('#!')) {
      if (!['#!/usr/bin/env bash', '#!/bin/bash', '#!/usr/bin/bash'].includes(lines[0].trim())) throw new Error('Batch scripts must use a supported Bash shebang');
      shebang = lines.shift().trim();
    }
    const directivePattern = /^\s*#(SBATCH|BSUB|PBS)\b/;
    const allowedDirective = { lsf: 'BSUB', slurm: 'SBATCH', pbs: 'PBS' }[target.scheduler];
    const directives = [];
    while (lines.length) {
      const match = lines[0].match(directivePattern);
      if (!match) break;
      if (match[1] !== allowedDirective) throw new Error(`Script contains a scheduler directive for ${match[1]}, but target scheduler is ${target.scheduler}`);
      directives.push(lines.shift());
    }
    if (lines.some(line => directivePattern.test(line))) throw new Error('Scheduler directives must appear immediately after the script shebang');
    const fileChecks = [];
    for (const file of step.input?.files || []) {
      let relative;
      try { relative = researchRelativeParts(file.path).join('/'); }
      catch { throw new Error('Batch input path is protected or unsafe'); }
      if (!/^[a-f0-9]{64}$/i.test(file.sha256 || '')) throw new Error('Batch input file requires a SHA-256');
      fileChecks.push(`actual_hash=$(sha256sum -- ${quote(relative)} | awk '{print $1}')`);
      fileChecks.push(`[ "$actual_hash" = ${quote(file.sha256.toLowerCase())} ] || { printf '%s\\n' ${quote(`Input hash mismatch: ${relative}`)} >&2; exit 65; }`);
    }
    const env = step.parameters ?? {};
    if (!env || typeof env !== 'object' || Array.isArray(env)) throw new Error('Batch parameters.env must be an object');
    const exports = [];
    for (const [name, value] of Object.entries(env)) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) || !['string', 'number', 'boolean'].includes(typeof value)) throw new Error('Batch environment parameter is invalid');
      exports.push(`export ${name}=${quote(value)}`);
    }
    return [shebang, ...directives, 'set -euo pipefail', `cd -- ${quote(target.workdir)}`,
      ...fileChecks, ...exports, ...lines].join('\n') + '\n';
  }
  async function readValidation(step, target, signal) {
    if (!step?.validation) return undefined;
    const { path: relative, passedField } = step.validation;
    let safeRelative;
    try { safeRelative = researchRelativeParts(relative).join('/'); }
    catch { return { passed: false, path: 'invalid', reason: 'invalid_path' }; }
    const remotePath = `${target.workdir}/${safeRelative}`;
    try {
      const preview = await call(target, query('/api/team/research/preview', { path: remotePath }), { signal });
      const content = preview?.content;
      if (preview?.encoding && preview.encoding !== 'utf8') return { passed: false, path: safeRelative, reason: 'not_utf8' };
      if (typeof content !== 'string') return { passed: false, path: safeRelative, reason: 'missing' };
      const byteLength = Buffer.byteLength(content, 'utf8');
      const sourceHash = createHash('sha256').update(content, 'utf8').digest('hex');
      if (byteLength > 64 * 1024 || preview.truncated === true || (Number.isFinite(preview.totalSize) && preview.totalSize > 64 * 1024)) {
        return { passed: false, path: safeRelative, sourceHash, reason: 'too_large_or_truncated' };
      }
      let parsed;
      try { parsed = JSON.parse(content); } catch { return { passed: false, path: safeRelative, sourceHash, reason: 'malformed_json' }; }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || typeof passedField !== 'string'
        || !/^[A-Za-z][A-Za-z0-9_]*$/.test(passedField) || !Object.hasOwn(parsed, passedField) || typeof parsed[passedField] !== 'boolean') {
        return { passed: false, path: safeRelative, sourceHash, reason: 'missing_boolean_field', field: passedField };
      }
      return { passed: parsed[passedField] === true, path: safeRelative, sourceHash, field: passedField, observed: parsed[passedField] };
    } catch {
      return { passed: false, path: safeRelative, reason: 'unavailable' };
    }
  }
  async function pollJob(jobId, target, live, signal, step) {
    const scheduler = schedulerFor(target);
    if (!jobIdPattern.test(jobId || '')) return { status: 'unknown', reason: 'invalid_or_missing_job_id' };
    const jobs = await listRecordedJobs(target, live, signal);
    const active = jobs.find(job => {
      const listedId = String(job?.jobId);
      return listedId === jobId || (scheduler === 'pbs' && listedId === jobId.split('.')[0]);
    });
    const state = String(active?.status || '').toUpperCase();
    if (active) {
      if (['CANCELLED', 'CANCELED'].includes(state)) return { status: 'cancelled', jobId, schedulerState: state };
      if (['FAILED', 'TIMEOUT', 'OUT_OF_MEMORY'].includes(state)) return { status: 'failed', jobId, schedulerState: state };
      if (['DONE', 'COMPLETED'].includes(state) && scheduler !== 'pbs') {
        const validation = await readValidation(step, target, signal);
        return { status: 'completed', jobId, schedulerState: state, ...(validation ? { validation } : {}) };
      }
      if (state === 'EXIT' || (scheduler === 'pbs' && ['C', 'F', 'X', 'DONE', 'COMPLETED'].includes(state))) {
        const result = await remoteExec(target, statusCommand(scheduler, jobId), signal);
        const classification = result?.ok ? classifyTerminalState(scheduler, result.output) : 'unknown';
        const validation = classification === 'completed' ? await readValidation(step, target, signal) : undefined;
        return { status: classification, jobId, schedulerState: String(result?.output || state).slice(0, 160), ...(validation ? { validation } : {}) };
      }
      return { status: 'running', jobId, schedulerState: state || 'UNKNOWN' };
    }
    const result = await remoteExec(target, statusCommand(scheduler, jobId), signal);
    const output = String(result?.output || '').trim().toUpperCase();
    if (!result?.ok || !output) return { status: 'unknown', jobId, schedulerState: output || 'NOT_FOUND' };
    const classification = classifyTerminalState(scheduler, output);
    const validation = classification === 'completed' ? await readValidation(step, target, signal) : undefined;
    return { status: classification, jobId, schedulerState: output.slice(0, 160), ...(validation ? { validation } : {}) };
  }
  const adapter = {
    async verifyTarget(target, signal, options) { return assertLiveTarget(target, signal, options); },
    async submit({ operationId, step, target, signal }) {
      await assertLiveTarget(target, signal);
      const scheduler = schedulerFor(target);
      const { token, scriptPath, markerPath } = pathsFor(operationId, target);
      const marker = await readMarker(target, markerPath, signal);
      if (marker !== null) return adapter.reconcile({ operationId, target, signal, step });
      const script = buildScript(step, target);
      // This durable preallocation is written before the scheduler side effect.
      // A retry that sees it reconciles by operation tag and never submits again.
      await call(target, '/api/remote/write', { method: 'POST', body: { path: markerPath, content: `PREALLOCATED ${operationId}\n` }, signal });
      await call(target, '/api/remote/write', { method: 'POST', body: { path: scriptPath, content: script }, signal });
      const submitted = await remoteExec(target, submitCommand(scheduler, jobName(scheduler, token), scriptPath), signal, scheduler);
      const id = submitted?.ok ? extractId(submitted.output) : null;
      if (!id || !jobIdPattern.test(id)) return { status: 'unknown', response: submitted ?? null };
      await call(target, '/api/remote/write', { method: 'POST', body: { path: markerPath, content: `SUBMITTED ${id}\n` }, signal });
      return { jobId: id, status: 'running', operationId };
    },
    async poll({ jobId, target, signal, step }) {
      const live = await assertLiveTarget(target, signal, { useRecordedScheduler: true });
      return pollJob(jobId, target, live, signal, step);
    },
    async reconcile({ operationId, jobId, target, signal, step }) {
      const live = await assertLiveTarget(target, signal, { useRecordedScheduler: true });
      const { token, markerPath } = pathsFor(operationId, target);
      const marker = await readMarker(target, markerPath, signal);
      const markedId = marker?.match(/^SUBMITTED\s+([A-Za-z0-9][A-Za-z0-9._-]{0,63})/m)?.[1];
      const found = markedId ? { jobId: markedId } : jobId ? { jobId } : await findNamedJob(token, target, live, signal);
      if (!found?.jobId || !jobIdPattern.test(String(found.jobId))) return { status: 'unknown', operationId, scheduler: target.scheduler };
      const result = await pollJob(String(found.jobId), target, live, signal, step);
      return { ...result, jobId: String(found.jobId), operationId };
    },
    async cancel({ jobId, target, signal }) {
      const live = await assertLiveTarget(target, signal, { useRecordedScheduler: true });
      const scheduler = schedulerFor(target);
      if (!jobIdPattern.test(jobId || '')) throw new Error('An exact scheduler job ID is required');
      const result = await remoteExec(target, cancelCommand(scheduler, jobId), signal);
      if (!result?.ok) return { status: 'unknown', jobId, response: result ?? null };
      const checked = await pollJob(jobId, target, live, signal);
      return checked.status === 'cancelled' ? checked : { status: 'unknown', jobId, response: result, observed: checked };
    },
  };
  return Object.freeze(adapter);
}
