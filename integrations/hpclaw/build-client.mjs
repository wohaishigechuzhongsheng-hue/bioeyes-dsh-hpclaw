// Build only the first-party plugin client; no payload, installation or ZIP.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export async function buildHpclawClient(options = {}) {
  const root = options.root || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const source = options.source || path.join(root, 'HPClaw');
  const require = createRequire(path.join(source, 'package.json'));
  const esbuild = options.esbuild || await import(pathToFileURL(require.resolve('esbuild')).href);
  const result = await esbuild.build({
    entryPoints: [path.join(root, 'assets/plugins/dsh-hpclaw/lib/client.mjs')],
    bundle: true, write: false, format: 'cjs', platform: 'browser', target: 'es2022', external: ['react'],
  });
  const classic = 'window.__ModuleLoader__.load({id:"dsh-hpclaw",factory:(require)=>{var module={exports:{}};var exports=module.exports;\n'
    + result.outputFiles[0].text + '\nreturn module.exports;}});\n';
  const target = path.join(root, 'assets/plugins/dsh-hpclaw/lib/client.js');
  fs.writeFileSync(target, classic);
  return target;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(await buildHpclawClient());
}
