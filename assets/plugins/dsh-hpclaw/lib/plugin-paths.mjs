import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isUnsafeWindowsPath } from './research-paths.mjs';

const packageDirectory = fileURLToPath(new URL('..', import.meta.url));
const installations = new WeakSet();
const personalHome = () => path.resolve(os.homedir(), '.dsh');
const pathIdentity = value => path.resolve(value).toLowerCase();

function statIfPresent(file) {
  try { return fs.lstatSync(file); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function contains(root, file) {
  const relative = path.relative(pathIdentity(root), pathIdentity(file));
  return relative === '' || (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}

export function assertPlainPath(file) {
  if (process.platform === 'win32' && isUnsafeWindowsPath(file)) throw new Error('Windows device and stream paths are not allowed');
  let current = path.resolve(file);
  while (current !== path.dirname(current)) {
    if (statIfPresent(current)?.isSymbolicLink()) throw new Error('Reparse path is not allowed: ' + current);
    current = path.dirname(current);
  }
}

export function assertTeamHome(home) {
  if (!home || !path.isAbsolute(home)) throw new Error('An absolute team DSH_HOME is required');
  assertPlainPath(home);
  home = path.resolve(home);
  if (home === path.parse(home).root || contains(personalHome(), home)
    || (statIfPresent(home) && contains(personalHome(), fs.realpathSync.native(home)))) throw new Error('Personal DSH data and drive roots are protected');

  const markerPath = path.join(home, '.dsh-bundle-install.json');
  const profilePath = path.join(home, 'profiles', 'desktop', 'package.json');
  assertPlainPath(markerPath);
  assertPlainPath(profilePath);
  const marker = JSON.parse(fs.readFileSync(markerPath, 'utf8').replace(/^\uFEFF/, ''));
  if (marker?.product !== 'dsh-bundle-seed' || marker.completed !== true || !path.isAbsolute(marker.dshHome || '')
    || pathIdentity(marker.dshHome) !== pathIdentity(home)) throw new Error('Team installation is incomplete or belongs to a different home');
  if (!statIfPresent(profilePath)?.isFile()) throw new Error('Team desktop profile is missing');
  return home;
}

export function resolveHpclawInstallation({
  dshHome = process.env.DSH_HOME,
  packageRoot = packageDirectory,
  localAppData = process.env.LOCALAPPDATA?.trim() || path.join(os.homedir(), 'AppData', 'Local'),
} = {}) {
  const configuredHome = dshHome?.trim();
  if (configuredHome && process.platform === 'win32' && isUnsafeWindowsPath(configuredHome)) throw new Error('Windows device and stream paths are not allowed');
  const home = path.resolve(configuredHome?.match(/^~(?:[\\/]|$)/)
    ? path.join(os.homedir(), configuredHome.slice(1))
    : configuredHome || personalHome());
  assertPlainPath(home);
  if (home === path.parse(home).root || !statIfPresent(home)?.isDirectory()) throw new Error('DSH_HOME must be an existing directory');
  const markerPath = path.join(home, '.dsh-bundle-install.json');
  // The official plugin manager installs local bundles through a pnpm link.
  // Canonicalize that trusted package root, then keep rejecting reparse paths
  // everywhere inside the payload and data tree.
  let canonicalPackageRoot = path.resolve(packageRoot);
  if (fs.existsSync(canonicalPackageRoot)) {
    if (!fs.statSync(canonicalPackageRoot).isDirectory()) throw new Error('Plugin package root must be a directory');
    canonicalPackageRoot = fs.realpathSync.native(canonicalPackageRoot);
  }
  assertPlainPath(canonicalPackageRoot);
  const installedPayload = path.resolve(canonicalPackageRoot, 'payload');

  let installation;
  if (statIfPresent(markerPath)) {
    const teamHome = assertTeamHome(home);
    const teamPayload = path.join(teamHome, 'profiles', 'desktop', 'plugins', 'dsh-hpclaw', 'payload');
    // Keep the existing team component as the source of runtime assets.
    assertPlainPath(teamPayload);
    installation = { mode: 'team', dshHome: teamHome, dataHome: teamHome, payloadRoot: teamPayload, packageRoot: canonicalPackageRoot };
  } else {
    if (!path.isAbsolute(localAppData)) throw new Error('An absolute local application data path is required');
    const identity = crypto.createHash('sha256').update(pathIdentity(home)).digest('hex').slice(0, 24);
    const dataHome = path.resolve(localAppData, 'bioeyes-agent', 'dsh-hpclaw', identity);
    if (contains(home, dataHome) || contains(dataHome, home) || contains(personalHome(), dataHome)) {
      throw new Error('Research plugin data must stay outside official DSH user data');
    }
    assertPlainPath(dataHome);
    installation = { mode: 'standalone', dshHome: home, dataHome, payloadRoot: installedPayload, packageRoot: canonicalPackageRoot };
  }

  assertPlainPath(installation.payloadRoot);
  Object.freeze(installation);
  installations.add(installation);
  return installation;
}

export function isHpclawInstallation(value) {
  return installations.has(value);
}
