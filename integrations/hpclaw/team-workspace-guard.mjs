import path from 'node:path';

let teamFiles = null;

/** Install the request-independent service capability once during server startup. */
export function setTeamWorkspaceFiles(service) {
  if (service === null || service === undefined) {
    teamFiles = null;
    return;
  }
  if (!service || typeof service.assertPathSync !== 'function') {
    throw new TypeError('team workspace file service must provide assertPathSync');
  }
  teamFiles = service;
}

function requireService() {
  if (!teamFiles) throw new Error('team workspace file access is unavailable');
  return teamFiles;
}

/** Validate an already-resolved path against server-approved roots and protected paths. */
export function assertTeamWorkspacePath(targetPath, { write = false, allowMissing = false } = {}) {
  return requireService().assertPathSync(targetPath, { write, allowMissing });
}

function isSymbolicLink(entry) {
  if (!entry || typeof entry !== 'object') return false;
  try {
    if (typeof entry.isSymbolicLink === 'function' && entry.isSymbolicLink()) return true;
    if (entry.isSymbolicLink === true || entry.kind === 'symlink') return true;
  } catch {
    return true;
  }
  return false;
}

/** Hide reparse points and names the approved service refuses, without following entries. */
export function filterTeamWorkspaceEntries(directory, entries) {
  const service = requireService();
  const safeDirectory = service.assertPathSync(directory);
  if (!Array.isArray(entries)) throw new TypeError('directory entries must be an array');
  return entries.filter(entry => {
    const name = typeof entry === 'string' ? entry : entry?.name;
    if (typeof name !== 'string' || !name || name === '.' || name === '..' || /[\\/\0]/.test(name)) return false;
    if (isSymbolicLink(entry)) return false;
    try {
      service.assertPathSync(path.join(safeDirectory, name));
      return true;
    } catch {
      return false;
    }
  });
}
