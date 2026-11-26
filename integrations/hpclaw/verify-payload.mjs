import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { verifyPayload } from '../../assets/plugins/dsh-hpclaw/lib/bridge.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const payload = path.resolve(process.argv[2] || path.join(root, 'assets/plugins/dsh-hpclaw/payload'));
import { verifyLicenseRecords } from '../../assets/plugins/dsh-hpclaw/lib/research-license.mjs';
export { verifyLicenseRecords };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = verifyPayload(payload);
  verifyLicenseRecords(manifest);
  const pin = JSON.parse(fs.readFileSync(path.join(root, 'integrations/hpclaw/upstream.json'), 'utf8'));
  if (manifest.upstream.commit !== pin.commit || manifest.upstream.packageLockSha256 !== pin.packageLockSha256) throw new Error('HPClaw source provenance mismatch');
  console.log(JSON.stringify({ product: manifest.product, upstreamVersion: manifest.upstream.version, files: manifest.files.length, licenses: manifest.licenses.length, bytes: manifest.payloadBytes, nativeSidecar: false }));
}
