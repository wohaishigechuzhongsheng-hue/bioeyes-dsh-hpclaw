import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';

export function ndcgAt10(rankedIds, relevance) {
  const gain = score => 2 ** score - 1;
  const dcg = scores => scores.slice(0, 10).reduce((sum, score, index) => sum + gain(score) / Math.log2(index + 2), 0);
  const ideal = dcg(Object.values(relevance).sort((a, b) => b - a));
  return ideal > 0 ? dcg([...new Set(rankedIds)].map(id => relevance[id] || 0)) / ideal : 0;
}
export async function benchmarkResearchRetrieval({ retrieval, dataset, projectId, signal }) {
  if (!Array.isArray(dataset?.cases) || !dataset.cases.length || !dataset.id) throw new Error('A frozen retrieval evaluation set is required');
  if (new Set(dataset.cases.map(item => item.id)).size !== dataset.cases.length) throw new Error('Evaluation case IDs must be unique');
  const datasetHash = createHash('sha256').update(JSON.stringify(dataset)).digest('hex');
  const observations = [];
  let observedRssBytes = process.memoryUsage().rss;
  for (const item of dataset.cases) {
    if (!item.query || !['text', 'code', 'image', 'audio', 'video'].includes(item.modality) || !item.relevance || Object.values(item.relevance).some(value => !Number.isFinite(value) || value < 0)) throw new Error('Invalid retrieval relevance judgment');
    signal?.throwIfAborted();
    const started = performance.now();
    const result = await retrieval.search({ query: item.query, projectId, modalities: [item.modality], api: false, signal });
    const key = hit => hit.canonicalUrl || hit.locator?.canonicalUrl || hit.id;
    observations.push({ id: item.id, modality: item.modality, latencyMs: performance.now() - started,
      lexical: ndcgAt10(result.channels.lexical.hits.map(key), item.relevance),
      vector: result.channels.vector.status === 'available' ? ndcgAt10(result.channels.vector.hits.map(key), item.relevance) : null,
      hybrid: ndcgAt10(result.hits.map(key), item.relevance), degraded: result.degraded });
    observedRssBytes = Math.max(observedRssBytes, process.memoryUsage().rss);
  }
  const byModality = Object.fromEntries([...new Set(observations.map(item => item.modality))].map(modality => {
    const rows = observations.filter(item => item.modality === modality), mean = field => rows.some(item => item[field] === null) ? null : rows.reduce((sum, item) => sum + item[field], 0) / rows.length;
    return [modality, { count: rows.length, lexical: mean('lexical'), vector: mean('vector'), hybrid: mean('hybrid') }];
  }));
  return { datasetId: dataset.id, datasetHash, observations, byModality, nodeObservedRssBytes: observedRssBytes, model: retrieval.status().model, realInferenceAvailable: retrieval.status().embedderAvailable, adopted: false };
}
export function compareQuantizedRetrieval(reference, candidate) {
  if (!reference.realInferenceAvailable || !candidate.realInferenceAvailable) throw new Error('Actual reference and quantized model inference are required');
  if (reference.datasetHash !== candidate.datasetHash) throw new Error('Quantization comparison requires the same frozen evaluation set');
  if (reference.model?.id !== 'google/embeddinggemma-2' || candidate.model?.id !== reference.model.id || candidate.model?.quantization !== 'int8' || candidate.model?.baseRevision !== reference.model.revision) throw new Error('An INT8 candidate of the same pinned reference model is required');
  const modalities = Object.keys(reference.byModality);
  if (!['text', 'code', 'image', 'audio', 'video'].every(modality => modalities.includes(modality) && candidate.byModality[modality])) throw new Error('Full-modal quantization acceptance needs all five modalities');
  const comparisons = modalities.map(modality => {
    const before = reference.byModality[modality].vector, after = candidate.byModality[modality].vector;
    return { modality, reference: before, candidate: after, drop: Number.isFinite(before) && Number.isFinite(after) ? before - after : null, passed: Number.isFinite(before) && Number.isFinite(after) && before - after <= 0.02 + 1e-12 };
  });
  return { passed: comparisons.every(item => item.passed), comparisons, maximumAllowedDrop: 0.02, adopted: false, requiresUserAdoption: true };
}
