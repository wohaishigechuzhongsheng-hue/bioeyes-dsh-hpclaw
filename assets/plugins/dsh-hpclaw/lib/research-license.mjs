const approved = /^(MIT|MIT-0|0BSD|Apache-2\.0|BSD(?:-[234]-Clause)?|ISC|Unlicense|Zlib|CC0-1\.0|PSF-2\.0|Python-2\.0)$/;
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
    if (!approved.test(record.selected)) throw new Error('HPClaw runtime license rejected: ' + record.name);
  }
  return true;
}
