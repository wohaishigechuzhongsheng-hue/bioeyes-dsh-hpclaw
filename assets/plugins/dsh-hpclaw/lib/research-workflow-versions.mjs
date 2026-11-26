import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { assertNoResearchReparse, researchRelativeParts } from './research-paths.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
const transientRenameErrors = new Set(['EBUSY', 'EPERM', 'EACCES']);
const renameRetryDelays = [25, 75, 150];
const renameWait = new Int32Array(new SharedArrayBuffer(4));

function renameWorkflowDirectory(source, target) {
  for (let attempt = 0; ; attempt++) {
    assertNoResearchReparse(source);
    assertNoResearchReparse(path.dirname(target));
    if (fs.lstatSync(target, { throwIfNoEntry: false })) throw new Error('Workflow publication target already exists');
    try {
      fs.renameSync(source, target);
      return;
    } catch (error) {
      if (!transientRenameErrors.has(error.code) || attempt >= renameRetryDelays.length) throw error;
      // Keep this synchronous publication atomic with respect to other calls in this Host.
      Atomics.wait(renameWait, 0, 0, renameRetryDelays[attempt]);
    }
  }
}

export function createResearchWorkflowVersions({ store, home }) {
  const rootFor = projectId => {
    if (!/^[a-f0-9]{24}$/.test(projectId || '')) throw new Error('A stable registered project identity is required');
    const root = path.join(home, 'skills', 'research', 'projects', projectId);
    assertNoResearchReparse(root, { allowMissing: true });
    return root;
  };
  const approved = (approval, sessionId) => {
    if (approval?.approved !== true || !approval.toolCallId || approval.sessionId !== sessionId) throw new Error('Explicit native workflow adoption approval is required');
  };
  const publish = (root, files) => {
    assertNoResearchReparse(root, { allowMissing: true });
    if (fs.existsSync(root)) throw new Error('Workflow version already exists; preserve immutable versions');
    fs.mkdirSync(root, { recursive: true });
    for (const [relative, content] of Object.entries(files).filter(([name]) => name !== 'SKILL.md')) {
      const file = path.join(root, ...researchRelativeParts(relative)); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content, { flag: 'wx' });
    }
    fs.writeFileSync(path.join(root, 'SKILL.md'), files['SKILL.md'], { flag: 'wx' });
  };
  const assertNoReparseTree = (directory, expectedFiles) => {
    assertNoResearchReparse(directory);
    if (!fs.statSync(directory).isDirectory()) throw new Error('Workflow version root is not a directory');
    const expectedPaths = expectedFiles && new Set(Object.keys(expectedFiles).flatMap(relative => {
      const parts = researchRelativeParts(relative);
      return parts.map((_, index) => parts.slice(0, index + 1).join('/'));
    }));
    const walk = dir => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const entryPath = path.join(dir, entry.name);
        const relative = path.relative(directory, entryPath).split(path.sep).join('/');
        if (expectedPaths && !expectedPaths.has(relative)) throw new Error('Workflow candidate directory contains unexpected entries');
        if (entry.isSymbolicLink()) throw new Error('Workflow active directory contains a reparse entry');
        if (entry.isDirectory()) walk(entryPath);
        else if (!entry.isFile()) throw new Error('Workflow active directory contains a special entry');
      }
    };
    walk(directory);
  };
  const verifyOwnedDirectory = (activeRoot, record, { allowMissingNonSkill = false, candidate = false } = {}) => {
    assertNoReparseTree(activeRoot, candidate ? record.files : undefined);
    for (const [relative, digest] of Object.entries(record.files)) {
      if (relative === 'SKILL.md') continue;
      const file = path.join(activeRoot, ...researchRelativeParts(relative));
      assertNoResearchReparse(file, { allowMissing: allowMissingNonSkill });
      if (!fs.existsSync(file)) {
        if (allowMissingNonSkill) continue;
        throw new Error('Workflow active file is missing or invalid');
      }
      if (!fs.statSync(file).isFile()) throw new Error('Workflow active file is missing or invalid');
      const content = fs.readFileSync(file, 'utf8');
      if (hash(content) !== digest) throw new Error('Workflow active files changed outside workflow management');
    }
    const skillFile = path.join(activeRoot, 'SKILL.md');
    assertNoResearchReparse(skillFile, { allowMissing: true });
    const hasSkill = fs.existsSync(skillFile);
    if (hasSkill) {
      if (!fs.statSync(skillFile).isFile()) throw new Error('Workflow active SKILL.md is invalid');
      if (hash(fs.readFileSync(skillFile, 'utf8')) !== record.files['SKILL.md']) {
        throw new Error('Workflow active files changed outside workflow management');
      }
    }
    return { skillFile, hasSkill };
  };
  const publishCandidate = (root, record, files) => {
    assertNoResearchReparse(root, { allowMissing: true });
    const recovering = fs.existsSync(root);
    if (recovering) verifyOwnedDirectory(root, record, { candidate: true, allowMissingNonSkill: true });
    const missing = Object.keys(files).filter(relative => !fs.existsSync(path.join(root, ...researchRelativeParts(relative))));
    if (!missing.length) return;

    const parent = path.dirname(root);
    fs.mkdirSync(parent, { recursive: true });
    const scratch = fs.mkdtempSync(path.join(parent, '.workflow-staging-'));
    const prepared = path.join(scratch, 'candidate');
    const previous = path.join(scratch, 'interrupted');
    let preserveScratch = false;
    try {
      publish(prepared, files);
      if (recovering) {
        verifyOwnedDirectory(root, record, { candidate: true, allowMissingNonSkill: true });
        renameWorkflowDirectory(root, previous);
        preserveScratch = true;
      }
      renameWorkflowDirectory(prepared, root);
      verifyOwnedDirectory(root, record, { candidate: true });
      if (recovering) verifyOwnedDirectory(previous, record, { candidate: true, allowMissingNonSkill: true });
      preserveScratch = false;
    } catch (error) {
      if (preserveScratch && !fs.existsSync(root)) {
        try { renameWorkflowDirectory(previous, root); preserveScratch = false; }
        catch { /* Keep the original candidate in the private staging directory. */ }
      }
      throw error;
    } finally {
      if (!preserveScratch) {
        try {
          assertNoResearchReparse(scratch);
          fs.rmSync(scratch, { recursive: true, force: true });
        } catch { /* The private staging directory may be left for maintenance. */ }
      }
    }
  };
  const ensureActiveFiles = (activeRoot, record, files) => {
    const createdFiles = [];
    const createdRoot = !fs.existsSync(activeRoot);
    let wroteSkill = false;
    const skillFile = path.join(activeRoot, 'SKILL.md');
    if (createdRoot) {
      publish(activeRoot, files);
      wroteSkill = true;
      for (const relative of Object.keys(files)) {
        createdFiles.push(path.join(activeRoot, ...researchRelativeParts(relative)));
      }
      return { createdRoot, createdFiles, wroteSkill, skillFile };
    }
    const { hasSkill } = verifyOwnedDirectory(activeRoot, record, { allowMissingNonSkill: record.status === 'candidate' });
    for (const [relative, content] of Object.entries(files)) {
      if (relative === 'SKILL.md') continue;
      const file = path.join(activeRoot, ...researchRelativeParts(relative));
      if (!fs.existsSync(file)) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content, { flag: 'wx' });
        createdFiles.push(file);
      }
    }
    if (!hasSkill) {
      fs.writeFileSync(skillFile, files['SKILL.md'], { flag: 'wx' });
      wroteSkill = true;
      createdFiles.push(skillFile);
    }
    return { createdRoot, createdFiles, wroteSkill, skillFile };
  };
  return {
    stage({ batch, projectId, sessionId, parentHash, approval }) {
      approved(approval, sessionId);
      if (batch.sessionId !== sessionId || batch.projectId !== projectId) throw new Error('Workflow batch belongs to another project/session');
      const name = 'workflow-' + batch.planHash.slice(0, 16), key = JSON.stringify([projectId, batch.planHash]);
      const existing = store.get('research-workflow-versions', key); if (existing) return existing;
      const files = {};
      for (const step of batch.plan.steps) files['scripts/' + step.id + '.sh'] = step.script;
      const metadata = { schemaVersion: 1, projectId, hash: batch.planHash, parentHash: parentHash || null, batchId: batch.batchId, plan: batch.plan, status: 'candidate', adopted: false };
      files['workflow.json'] = JSON.stringify(metadata, null, 2) + '\n';
      files['SKILL.md'] = `---\nname: ${name}\ndescription: Reproducible research workflow candidate for the current project.\n---\nRead workflow.json and the scripts/ resources. Preserve the fixed evaluation and data split. Prepare a new explicit batch and obtain native approval before executing; never execute merely because this skill was read.\n`;
      const root = path.join(rootFor(projectId), 'candidates', name);
      const record = { ...metadata, name, root, files: Object.fromEntries(Object.entries(files).map(([file, content]) => [file, hash(content)])), sessionId, createdAt: new Date().toISOString() };
      publishCandidate(root, record, files);
      store.put('research-workflow-versions', key, record); return record;
    },
    adopt({ projectId, workflowHash, sessionId, approval }) {
      approved(approval, sessionId);
      const key = JSON.stringify([projectId, workflowHash]), record = store.get('research-workflow-versions', key);
      if (!record || record.sessionId !== sessionId) throw new Error('No owned workflow candidate');
      const activeRoot = path.join(rootFor(projectId), 'active', record.name);
      if (record.adopted) {
        if (fs.existsSync(path.join(activeRoot, 'SKILL.md'))) return record;
      }
      const files = {};
      for (const [relative, digest] of Object.entries(record.files)) {
        const file = path.join(record.root, ...researchRelativeParts(relative)); assertNoResearchReparse(file);
        const content = fs.readFileSync(file, 'utf8'); if (hash(content) !== digest) throw new Error('Workflow candidate changed since staging'); files[relative] = content;
      }
      const publication = ensureActiveFiles(activeRoot, record, files);
      const next = { ...record, status: 'active', adopted: true, activeRoot, adoptedAt: new Date().toISOString(), approval: { toolCallId: approval.toolCallId } };
      try {
        store.put('research-workflow-versions', key, next);
      } catch (error) {
        // Roll back newly written discovery marker so disk does not expose an unregistered workflow.
        if (publication.wroteSkill) {
          try {
            assertNoResearchReparse(publication.skillFile, { allowMissing: true });
            if (fs.existsSync(publication.skillFile)) fs.unlinkSync(publication.skillFile);
          } catch { /* Retry of adopt() or revoke() remains re-entrant even if rollback is interrupted. */ }
        }
        if (publication.createdRoot) {
          try { fs.rmSync(activeRoot, { recursive: true, force: true }); } catch { /* Re-entrant retry verifies file hashes. */ }
        }
        throw error;
      }
      return next;
    },
    revoke({ projectId, workflowHash, sessionId, approval }) {
      approved(approval, sessionId);
      const key = JSON.stringify([projectId, workflowHash]), record = store.get('research-workflow-versions', key);
      if (!record || record.sessionId !== sessionId) throw new Error('No owned active workflow');
      const activeRoot = path.join(rootFor(projectId), 'active', record.name);
      const skillFile = path.join(activeRoot, 'SKILL.md');
      assertNoResearchReparse(skillFile, { allowMissing: true });
      const hasActiveDir = fs.existsSync(activeRoot);
      const hasSkillFile = fs.existsSync(skillFile);
      if (!record.activeRoot && !hasSkillFile) throw new Error('No owned active workflow');
      if (record.status === 'revoked' && !hasSkillFile) return record;
      let previousSkillContent = null;
      if (hasActiveDir) {
        verifyOwnedDirectory(activeRoot, record);
      }
      if (hasSkillFile) {
        previousSkillContent = fs.readFileSync(skillFile, 'utf8');
        if (hash(previousSkillContent) !== record.files['SKILL.md']) throw new Error('Refuse to revoke an externally changed workflow');
        fs.unlinkSync(skillFile); // Only this owned discovery marker; source and all resources survive.
      } else if (record.status !== 'active') {
        throw new Error('No owned active workflow');
      }
      const next = { ...record, activeRoot: record.activeRoot || activeRoot, status: 'revoked', adopted: false, revokedAt: new Date().toISOString() };
      try {
        store.put('research-workflow-versions', key, next);
      } catch (error) {
        // Restore discovery marker on registry write failure so state matches SQLite; retry of revoke() also converges if interrupted.
        if (previousSkillContent !== null) {
          try {
            assertNoResearchReparse(skillFile, { allowMissing: true });
            if (!fs.existsSync(skillFile)) fs.writeFileSync(skillFile, previousSkillContent, { encoding: 'utf8', flag: 'wx' });
          } catch { /* Retry of revoke() remains idempotent. */ }
        }
        throw error;
      }
      return next;
    },
    list({ projectId }) { return store.list('research-workflow-versions').filter(item => item.projectId === projectId); },
  };
}
