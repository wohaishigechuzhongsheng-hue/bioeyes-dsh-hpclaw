import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { resolveResearchFile } from './research-paths.mjs';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isIdentifier = value => typeof value === 'string' && value.length > 0
  && value === value.trim() && !/[\u0000-\u001f\u007f-\u009f]/u.test(value);

function validateEvaluationRules(spec) {
  if (!isRecord(spec) || !isIdentifier(spec.evaluationId)) throw new Error('A valid evaluation ID is required');
  if (!Array.isArray(spec.caseIds) || spec.caseIds.length === 0 || !spec.caseIds.every(isIdentifier)
    || new Set(spec.caseIds).size !== spec.caseIds.length) {
    throw new Error('A nonempty fixed set of unique evaluation case IDs is required');
  }
  if (!Array.isArray(spec.metrics) || spec.metrics.length === 0) throw new Error('At least one frozen metric rule is required');
  const names = new Set();
  for (const metric of spec.metrics) {
    if (!isRecord(metric) || !isIdentifier(metric.name) || names.has(metric.name) || !['min', 'max'].includes(metric.direction)
      || !Number.isFinite(metric.allowedRegression) || metric.allowedRegression < 0) {
      throw new Error('Frozen metric rules require unique names, min or max direction, and finite nonnegative regression tolerance');
    }
    names.add(metric.name);
  }
}

function validateEvaluationRun(run, spec, rulesHash) {
  if (!isRecord(run) || run.evaluationId !== spec.evaluationId || run.rulesHash !== rulesHash
    || !isRecord(run.workflow) || !isIdentifier(run.workflow.hash) || !Array.isArray(run.cases)) {
    throw new Error('Candidate evidence does not match frozen evaluation rules');
  }
  const outstanding = new Set(spec.caseIds);
  for (const item of run.cases) {
    if (!isRecord(item) || !outstanding.delete(item.id)) throw new Error('Candidate evidence is missing or changes an evaluation case');
    if (typeof item.success !== 'boolean') throw new Error('Every evaluation case needs an observed success state');
  }
  if (outstanding.size > 0) throw new Error('Candidate evidence is missing or changes an evaluation case');
}

function meanMetric(run, name) {
  let total = 0;
  for (const { metrics } of run.cases) {
    if (!isRecord(metrics) || !Object.hasOwn(metrics, name) || !Number.isFinite(metrics[name])) {
      throw new Error('Missing finite metric evidence');
    }
    total += metrics[name];
  }
  return total / run.cases.length;
}

export function compareResearchCandidates({ store, cwd, baselineFile, candidateFile, rulesFile, sessionId, taskId }) {
  const load = relative => {
    const file = resolveResearchFile(cwd, relative), bytes = fs.readFileSync(file);
    if (bytes.length > 4 * 1024 * 1024) throw new Error('Evaluation evidence exceeds 4 MiB');
    return { value: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)), path: relative, sha256: createHash('sha256').update(bytes).digest('hex') };
  };
  const rules = load(rulesFile), baseline = load(baselineFile), candidate = load(candidateFile);
  const frozenKey = JSON.stringify([sessionId, taskId]);
  const compareAndRecord = () => {
    const prior = store.get('research-evaluation-rules', frozenKey);
    if (prior && prior.sha256 !== rules.sha256) throw new Error('Frozen evaluation rules cannot change during candidate comparison');
    if (prior?.baselineHash && prior.baselineHash !== baseline.sha256) throw new Error('Frozen baseline evidence cannot change during candidate comparison');

    const spec = rules.value;
    validateEvaluationRules(spec);
    validateEvaluationRun(baseline.value, spec, rules.sha256);
    validateEvaluationRun(candidate.value, spec, rules.sha256);
    if (candidate.value.workflow.parentHash !== baseline.value.workflow.hash || candidate.value.workflow.hash === baseline.value.workflow.hash) {
      throw new Error('Candidate workflow must be a distinct version that references the baseline parent version');
    }

    const measurements = spec.metrics.map(metric => {
      const before = meanMetric(baseline.value, metric.name);
      const after = meanMetric(candidate.value, metric.name);
      const improvement = metric.direction === 'max' ? after - before : before - after;
      if (![before, after, improvement].every(Number.isFinite)) throw new Error('Metric aggregates and differences must be finite');
      return { metric: metric.name, baseline: before, candidate: after, improvement, withinTolerance: improvement >= -metric.allowedRegression };
    });
    const candidateKey = JSON.stringify([sessionId, taskId, candidate.value.workflow.hash]);
    const existingReport = store.get('research-comparisons', candidateKey);
    if (existingReport) {
      if (existingReport.rules?.sha256 !== rules.sha256 || existingReport.baseline?.sha256 !== baseline.sha256
        || existingReport.candidate?.sha256 !== candidate.sha256) {
        throw new Error('Comparison evidence is already recorded for this candidate workflow version and cannot change');
      }
      return existingReport;
    }

    const passed = measurements.every(item => item.withinTolerance)
      && candidate.value.cases.filter(item => item.success).length >= baseline.value.cases.filter(item => item.success).length;
    const report = {
      evaluationId: spec.evaluationId,
      baseline: { path: baseline.path, sha256: baseline.sha256, workflow: baseline.value.workflow },
      candidate: { path: candidate.path, sha256: candidate.sha256, workflow: candidate.value.workflow },
      rules: { path: rules.path, sha256: rules.sha256 },
      measurements, passed, adopted: false, requiresUserAdoption: true,
    };
    store.put('research-evaluation-rules', frozenKey, { sha256: rules.sha256, baselineHash: baseline.sha256, evaluationId: spec.evaluationId });
    store.put('research-comparisons', candidateKey, report);
    return report;
  };
  // Hold the write lock from the freeze check through receipt publication.
  return store.transaction ? store.transaction(compareAndRecord) : compareAndRecord();
}
