import path from 'node:path';
const approved = /^(MIT|MIT-0|0BSD|Apache-2\.0|BSD(?:-[234]-Clause)?|ISC|Unlicense|Zlib|CC0-1\.0|PSF-2\.0|Python-2\.0)$/;
const elkjsLicenseHashes = {
  'licenses/elkjs@0.12.0/upstream/LICENSE.md': '5afc48e71b7fea7522cb0187a908d9a4036c6b5f0571a87a7357922fda5dd07b',
  'licenses/elkjs@0.12.0/upstream/NOTICE.md': '5ca9dce8c125f8b648963d49b94bdd7827198434134fd308c58ee1984fa1e699',
};

export function verifyLicenseRecords(manifest) {
  if (!Array.isArray(manifest?.licenses) || !Array.isArray(manifest?.files)) throw new Error('HPClaw license inventory is missing');
  const fileHashes = new Map(manifest.files.map(file => [file.path, file.sha256]));
  const identities = new Set();
  for (const record of manifest.licenses) {
    const identity = `${record.name}@${record.version}`;
    if (identities.has(identity)) throw new Error('Duplicate HPClaw runtime license: ' + identity);
    identities.add(identity);
    if (!record.texts?.length) throw new Error('HPClaw runtime license text missing: ' + record.name);
    for (const text of record.texts) {
      if (!fileHashes.has(text.file) || fileHashes.get(text.file) !== text.sha256) throw new Error('License text absent from verified payload: ' + record.name);
    }
    if (record.name !== 'elkjs') {
      if (!approved.test(record.selected)) throw new Error('HPClaw runtime license rejected: ' + record.name);
      continue;
    }
    if (record.version !== '0.12.0' || record.declared !== 'EPL-2.0 OR GPL-3.0-or-later'
      || record.selected !== 'EPL-2.0' || record.decision !== 'D28'
      || typeof record.sourceCommit !== 'string' || record.sourceCommit !== manifest.upstream?.commit) {
      throw new Error('HPClaw elkjs D28 license approval is incomplete');
    }
    const requiredSources = [
      'https://github.com/kieler/elkjs',
      'https://github.com/eclipse-elk/elk',
      'https://registry.npmjs.org/elkjs/-/elkjs-0.12.0.tgz',
    ];
    if (!requiredSources.every(source => record.sourceUrls?.includes(source))) throw new Error('HPClaw elkjs D28 source URLs are incomplete');
    for (const [file, hash] of Object.entries(elkjsLicenseHashes)) {
      if (fileHashes.get(file) !== hash) throw new Error('HPClaw elkjs D28 license file hash mismatch: ' + file);
      const text = record.texts.find(item => item.file === file && item.sha256 === hash && item.sourceCommit === record.sourceCommit);
      if (!text || text.sourceUrl !== `https://github.com/peacezha/TRACE/blob/${record.sourceCommit}/third-party/elkjs/${path.basename(file)}`) {
        throw new Error('HPClaw elkjs D28 license evidence missing: ' + file);
      }
    }
  }
  return true;
}
