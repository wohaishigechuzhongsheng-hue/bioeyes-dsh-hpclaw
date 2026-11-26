import fs from 'node:fs';
import path from 'node:path';

export const protectedResearchPathPart = /^(?:\.dsh(?:-.*)?|\.git|\.ssh|\.codex|\.agents|\.aws|\.env(?:\..*)?|\.?credentials\.yaml|secrets|sessions|mnemon|vault|credentials|id_rsa|id_ed25519|encryption\.dpapi|team-secrets\.enc|cordis\.patch\.yml)$/i;
const protectedPart = protectedResearchPathPart;
export function isUnsafeWindowsPath(value) {
  const text = value.trim();
  return /^[\\/]{2}[.?](?:[\\/]|$)/.test(text)
    || text.replace(/^[A-Za-z]:/, '').includes(':');
}
const pathError = (message, code) => Object.assign(new Error(message), { code });
export const isWithinResearchRoot = (root, target) => {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
};
export function assertNoResearchReparse(target, { allowMissing = false } = {}) {
  if (process.platform === 'win32' && isUnsafeWindowsPath(target)) throw pathError('Windows device and stream paths are forbidden', 'RESEARCH_PATH_PROTECTED');
  const absolute = path.resolve(target);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  for (const part of absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    let entry;
    try { entry = fs.lstatSync(current); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      if (allowMissing) continue;
      throw pathError('Research path is missing', 'ENOENT');
    }
    if (entry.isSymbolicLink()) throw pathError('Research reparse/symbolic paths are forbidden', 'RESEARCH_PATH_REPARSE');
  }
  return absolute;
}
export function assertResearchDirectory(directory) {
  if (typeof directory !== 'string' || !path.isAbsolute(directory)) throw new Error('An explicit absolute research directory is required');
  assertNoResearchReparse(directory);
  const canonical = fs.realpathSync(directory);
  if (canonical.split(/[\\/]/).some(part => protectedPart.test(part))) throw pathError('Protected directories cannot be research sources', 'RESEARCH_PATH_PROTECTED');
  if (!fs.statSync(canonical).isDirectory()) throw pathError('Research source must be a directory', 'ENOTDIR');
  return canonical;
}
export function researchRelativeParts(relative) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || /^[A-Za-z]:/.test(relative)) throw new Error('Research paths must be relative');
  const parts = relative.split(/[\\/]/);
  if (parts.some(part => !part || part === '.' || part === '..' || protectedPart.test(part)
    || /[<>:"|?*\u0000-\u001f]/.test(part) || /[ .]$/.test(part)
    || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) throw new Error('Protected, traversing or device research path');
  return parts;
}
export function resolveResearchFile(root, relative) {
  const canonicalRoot = assertResearchDirectory(root);
  const target = path.join(canonicalRoot, ...researchRelativeParts(relative));
  assertNoResearchReparse(target);
  const canonical = fs.realpathSync(target);
  if (!isWithinResearchRoot(canonicalRoot, canonical) || !fs.statSync(canonical).isFile()) throw new Error('Research file leaves its registered directory');
  return canonical;
}
