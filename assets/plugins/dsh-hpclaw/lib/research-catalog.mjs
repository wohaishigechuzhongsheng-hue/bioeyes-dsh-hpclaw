import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { assertNoResearchReparse, isWithinResearchRoot } from './research-paths.mjs';
import { verifyLicenseRecords } from './research-license.mjs';
import { buildSkillDisplayZh, categoryLabelZh, subcategoryLabelZh } from './research-catalog-l10n.mjs';

const PINNED = {"repository": "https://github.com/peacezha/TRACE", "version": "0.5.18", "commit": "00a5e9ee09fbdc6d685e2ccd9a32cfcbb4687ac5"};
const DETAIL_MAX_BYTES = 32 * 1024;
const FRONTMATTER_READ_BYTES = 8 * 1024;
const DESCRIPTION_MAX_CHARS = 500;
const TEXT_ASSET_PATTERN = /(?:^|\/)(?:LICENSE|NOTICE|README|CHANGELOG|AUTHORS|COPYING)(?:\.[^/]+)?$|\.(?:md|txt|json|ya?ml|py|sh|r|rmd|smk|nf|wdl|lsf|slurm|pbs|toml|csv|tsv|js|mjs|cjs|ts|css|html|xml|tex|bib|cfg|ini|conf)$/i;
const RECOMMENDED_SKILL_PATHS = new Set([
  'skills/hpc/job-review/SKILL.md',
  'skills/hpc/file-integrity/SKILL.md',
  'skills/research/reproducibility/SKILL.md',
  'skills/cluster-bio-router/SKILL.md',
  'skills/cluster-lsf/SKILL.md',
  'skills/provision-bioinformatics-software/SKILL.md',
  'skills/bio/analysis-report/SKILL.md',
  'skills/hpc/lsf-memory-scaling/SKILL.md',
  'skills/bioSkills/read-qc/fastp-workflow/SKILL.md',
  'skills/bioSkills/differential-expression/deseq2-basics/SKILL.md',
  'skills/bioSkills/single-cell/preprocessing/SKILL.md',
  'skills/bioSkills/machine-learning/model-validation/SKILL.md',
  'skills/bioSkills/workflows/rnaseq-to-de/SKILL.md',
  'skills/bioSkills/workflow-management/snakemake-workflows/SKILL.md',
  'skills/bioSkills/workflow-management/nextflow-pipelines/SKILL.md',
]);
const validateRelative = relative => {
  if (typeof relative !== 'string' || !relative || relative.includes('\\') || relative.includes(':') || relative.startsWith('/') || relative.split('/').some(p => !p || p === '.' || p === '..')) throw new Error('Invalid packaged manifest path');
  return relative;
};

const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const clean = (redact, value) => typeof redact === 'function' ? redact(String(value)) : String(value);

function parseFrontmatterField(rows, name) {
  const index = rows.findIndex(row => row.startsWith(name + ':'));
  if (index < 0) return null;
  let value = rows[index].slice(name.length + 1).trim();
  if (/^[>|][-+]?$/.test(value)) {
    const parts = [];
    for (let i = index + 1; i < rows.length && /^\s/.test(rows[i]); i++) parts.push(rows[i].trim());
    value = parts.join(' ');
  }
  if (value.startsWith('"')) { try { value = JSON.parse(value); } catch { value = value.replace(/^"|"$/g, ''); } }
  else if (value.startsWith("'")) value = value.replace(/^'|'$/g, '').replaceAll("''", "'");
  return typeof value === 'string' && value ? value : null;
}

function parseFrontmatterList(rows, name) {
  const index = rows.findIndex(row => row.startsWith(name + ':'));
  if (index < 0) return [];
  const raw = rows[index].slice(name.length + 1).trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    return raw.slice(1, -1).split(',')
      .map(item => item.trim().replace(/^["']|["']$/g, '').trim())
      .filter(Boolean)
      .slice(0, 24);
  }
  if (!raw) {
    const items = [];
    for (let i = index + 1; i < rows.length && /^\s*-\s+/.test(rows[i]); i++) {
      const entry = rows[i].replace(/^\s*-\s+/, '').trim().replace(/^["']|["']$/g, '').trim();
      if (entry) items.push(entry);
      if (items.length >= 24) break;
    }
    return items;
  }
  return [];
}

function parseSkillFrontmatter(text) {
  const header = String(text || '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\s*\r?\n|$)/)?.[1] || '';
  if (!header) return { name: null, description: null, whenToUse: null, toolType: null, primaryTool: null, tags: [] };
  const rows = header.split(/\r?\n/);
  return {
    name: parseFrontmatterField(rows, 'name'),
    description: parseFrontmatterField(rows, 'description'),
    whenToUse: parseFrontmatterField(rows, 'whenToUse') || parseFrontmatterField(rows, 'trigger'),
    toolType: parseFrontmatterField(rows, 'tool_type'),
    primaryTool: parseFrontmatterField(rows, 'primary_tool'),
    tags: parseFrontmatterList(rows, 'tags'),
  };
}

function readBoundedUtf8(filePath, maxBytes) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile()) return null;
    const totalBytes = stat.size;
    const readLen = Math.min(totalBytes, maxBytes);
    const buf = Buffer.allocUnsafe(readLen);
    let offset = 0;
    while (offset < readLen) {
      const bytes = fs.readSync(fd, buf, offset, readLen - offset, offset);
      if (bytes <= 0) break;
      offset += bytes;
    }
    const slice = offset === readLen ? buf : buf.subarray(0, offset);
    if (slice.includes(0)) return { binary: true, totalBytes };
    const truncated = totalBytes > offset;
    let end = slice.length;
    if (truncated && end > 0) {
      let pos = end - 1;
      while (pos > 0 && end - pos < 4 && (slice[pos] & 0xc0) === 0x80) pos--;
      const lead = slice[pos];
      const expectedLen = (lead & 0x80) === 0 ? 1
        : (lead & 0xe0) === 0xc0 ? 2
        : (lead & 0xf0) === 0xe0 ? 3
        : (lead & 0xf8) === 0xf0 ? 4 : 1;
      if (pos + expectedLen > end) end = pos;
    }
    const text = new TextDecoder('utf-8', { fatal: false }).decode(slice.subarray(0, end));
    return { binary: false, text, bytesRead: end, totalBytes, truncated };
  } finally {
    fs.closeSync(fd);
  }
}

/** Read-only catalog of the pinned, packaged HPClaw research assets. Adoption only
 * writes a candidate record; activation remains an explicit native user action. */
export function createResearchCatalog({ store, home, packagedRoot, redact }) {
  if (!store?.get || !store?.put || !store?.list || !path.isAbsolute(home||'') || !path.isAbsolute(packagedRoot||'')) throw new TypeError('store and explicit absolute home and packagedRoot are required');
  let closed = false;
  let inventoryCache = null;
  const assertOpen = () => { if (closed) throw new Error('Research catalog is closed'); };
  const applyPriorStatus = baseItems => {
    const priors = new Map();
    for (const entry of store.list('research-catalog') || []) {
      if (entry && typeof entry.id === 'string') priors.set(entry.id, entry);
    }
    return baseItems.map(item => {
      const prior = priors.get(item.id);
      return {
        ...item,
        tags: [...item.tags],
        status: prior?.status || item.status,
        active: prior?.status === 'active',
      };
    });
  };
  const inventory = () => {
    assertOpen();
    const manifestPath = path.join(packagedRoot, 'manifest.json');
    const manifestBytes = fs.readFileSync(manifestPath, 'utf8'), manifest = JSON.parse(manifestBytes);
    const cacheKey = sha(Buffer.from(manifestBytes));
    const upstream = manifest.upstream || {};
    if (upstream.repository !== PINNED.repository || upstream.version !== PINNED.version || upstream.commit !== PINNED.commit) throw new Error('Packaged HPClaw provenance does not match the approved pin');
    if (inventoryCache?.key === cacheKey) {
      return applyPriorStatus(inventoryCache.items);
    }
    const root = fs.realpathSync(packagedRoot), listed = new Map();
    assertNoResearchReparse(root);
    verifyLicenseRecords(manifest);
    for (const row of manifest.files || []) {
      validateRelative(row.path); if (listed.has(row.path)) throw new Error('Duplicate packaged manifest path');
      const file = path.resolve(root, ...row.path.split('/'));
      if (!isWithinResearchRoot(root, file)) throw new Error('Catalog path escapes packaged assets');
      listed.set(row.path, row);
    }
    const licenseByFile = new Map();
    for (const record of manifest.licenses || []) {
      for (const text of record.texts || []) {
        const row = listed.get(text.file);
        if (!row || row.sha256 !== text.sha256) throw new Error('Packaged license evidence is not pinned: ' + record.name);
        const file = path.resolve(root, ...text.file.split('/'));
        assertNoResearchReparse(file);
        const bytes = fs.readFileSync(file);
        if (bytes.length !== row.size || sha(bytes) !== row.sha256) throw new Error('Packaged license text changed: ' + record.name);
        if (!licenseByFile.has(text.file)) licenseByFile.set(text.file, record);
      }
    }
    const verifiedDirs = new Set([root]);
    const assertSafePackagedFile = relativeParts => {
      let current = root;
      for (let i = 0; i < relativeParts.length; i++) {
        current = path.join(current, relativeParts[i]);
        const isLast = i === relativeParts.length - 1;
        if (!isLast && verifiedDirs.has(current)) continue;
        if (fs.lstatSync(current).isSymbolicLink()) throw new Error('Research reparse/symbolic paths are forbidden');
        if (!isLast) verifiedDirs.add(current);
      }
      return current;
    };
    const items = (manifest.files || []).map(row => {
      validateRelative(row.path);
      const parts = row.path.split('/');
      const license = licenseByFile.get(row.path);
      const skillFile = /^(?:skills\/.+\/SKILL\.md|lsf_skills\/(?:.+\/)?SKILL\.md)$/.exec(row.path);
      const bioSkills = row.path.startsWith('skills/bioSkills/');
      const excludedRuntime = /^(?:server\.cjs|node_modules\/|pipelines\/.*(?:runner|server)\.[^/]+)$/i.test(row.path);
      const componentLicensePath = bioSkills ? 'licenses/BioSkills/LICENSE' : 'licenses/HPClaw/LICENSE';
      const componentLicense = listed.get(componentLicensePath);
      const id = `hpclaw:${row.path}`;
      let category;
      let subcategory = null;
      let name = path.posix.basename(row.path);
      let description = '';
      let toolType = '';
      let primaryTool = '';
      let tags = [];
      if (skillFile) {
        if (bioSkills) {
          category = 'bioSkills';
          subcategory = parts.length >= 5 ? parts[2] : null;
        } else if (parts[0] === 'lsf_skills') {
          category = 'lsf_skills';
          subcategory = parts.length >= 4 ? parts[1] : null;
        } else {
          category = 'skills';
          subcategory = parts.length >= 4 ? parts[1] : null;
        }
        name = path.posix.basename(row.path.replace(/\/SKILL\.md$/, ''));
        try {
          const file = assertSafePackagedFile(parts);
          const head = readBoundedUtf8(file, FRONTMATTER_READ_BYTES);
          if (head && !head.binary) {
            const meta = parseSkillFrontmatter(head.text);
            if (meta.name) name = clean(redact, meta.name);
            if (meta.description) description = clean(redact, meta.description).slice(0, DESCRIPTION_MAX_CHARS);
            if (meta.toolType) toolType = clean(redact, meta.toolType);
            if (meta.primaryTool) primaryTool = clean(redact, meta.primaryTool);
            if (meta.tags.length) tags = meta.tags.map(tag => clean(redact, tag));
          }
        } catch {
          // Keep path-derived metadata if a test manifest omits non-license files.
        }
      } else {
        category = parts.length > 1 ? parts[0] : 'root';
      }
      const recommended = Boolean(skillFile && RECOMMENDED_SKILL_PATHS.has(row.path));
      return {
        id,
        path: row.path,
        name,
        description,
        ...(toolType ? { toolType } : {}),
        ...(primaryTool ? { primaryTool } : {}),
        category,
        subcategory,
        tags,
        recommended,
        sha256: row.sha256,
        size: row.size,
        source: {
          repository: upstream.repository,
          version: upstream.version,
          commit: upstream.commit,
          ...(bioSkills ? { component: 'BioSkills by GPTomics', componentRevision: 'not separately recorded in the HPClaw payload manifest' } : {}),
        },
        license: bioSkills && componentLicense
          ? { name: 'BioSkills', selected: 'MIT', scope: 'bundled-license-text', texts: [{ file: componentLicense.path, sha256: componentLicense.sha256 }] }
          : license
            ? { name: license.name, version: license.version, selected: license.selected, texts: license.texts }
            : { selected: upstream.license || 'unknown', scope: 'upstream-repository', evidence: 'pinned upstream metadata; file-specific licensing not declared' },
        kind: skillFile ? 'skill' : 'asset',
        candidateKind: excludedRuntime ? 'excluded-runtime' : skillFile ? 'skill-bundle-entry' : 'reference-asset',
        status: excludedRuntime ? 'excluded' : skillFile ? 'candidate' : 'reference',
        active: false,
      };
    }).sort((a, b) => a.path.localeCompare(b.path));
    inventoryCache = { key: cacheKey, items };
    return applyPriorStatus(items);
  };
  const findItem = id => inventory().find(item => item.id === id) || null;
  const detail = ({ id } = {}) => {
    assertOpen();
    const item = findItem(id);
    if (!item) return null;
    if (item.candidateKind === 'excluded-runtime') {
      return { ...item, content: null, contentTruncated: false, contentBytes: 0, contentTotalBytes: item.size, contentUnavailableReason: 'excluded-runtime' };
    }
    if (item.kind !== 'skill' && !TEXT_ASSET_PATTERN.test(item.path)) {
      return { ...item, content: null, contentTruncated: false, contentBytes: 0, contentTotalBytes: item.size, contentUnavailableReason: 'binary' };
    }
    const root = fs.realpathSync(packagedRoot);
    const file = path.resolve(root, ...item.path.split('/'));
    if (!isWithinResearchRoot(root, file)) throw new Error('Catalog path escapes packaged assets');
    assertNoResearchReparse(file);
    try {
      const preview = readBoundedUtf8(file, DETAIL_MAX_BYTES);
      if (!preview || preview.binary) {
        return { ...item, content: null, contentTruncated: false, contentBytes: 0, contentTotalBytes: item.size, contentUnavailableReason: 'binary' };
      }
      return {
        ...item,
        content: clean(redact, preview.text),
        contentTruncated: preview.truncated,
        contentBytes: preview.bytesRead,
        contentTotalBytes: preview.totalBytes,
      };
    } catch {
      return { ...item, content: null, contentTruncated: false, contentBytes: 0, contentTotalBytes: item.size, contentUnavailableReason: 'unreadable' };
    }
  };
  const normalizeFilter = value => {
    const text = typeof value === 'string' ? value.trim() : '';
    return !text || text.toLowerCase() === 'all' ? '' : text.toLowerCase();
  };
  const search = ({ query = '', projectId, kind, status, category, subcategory, recommended, includeZhSearch = false } = {}) => {
    const kindFilter = normalizeFilter(kind);
    const statusFilter = normalizeFilter(status);
    const categoryFilter = normalizeFilter(category);
    const subcategoryFilter = normalizeFilter(subcategory);
    const onlyRecommended = recommended === true || categoryFilter === 'starter' || categoryFilter === 'recommended';
    const tokens = String(query || '').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matched = inventory().filter(item => {
      if (kindFilter && item.kind.toLowerCase() !== kindFilter) return false;
      if (statusFilter === 'inactive') {
        if (item.active) return false;
      } else if (statusFilter && item.status.toLowerCase() !== statusFilter) return false;
      if (onlyRecommended) {
        if (!item.recommended) return false;
      }
      if (categoryFilter && categoryFilter !== 'starter' && categoryFilter !== 'recommended') {
        const catMatch = (item.category || '').toLowerCase() === categoryFilter;
        const subMatch = (item.subcategory || '').toLowerCase() === categoryFilter;
        // Historical callers used `category=<subcategory>`; retain that behavior
        // only when no independent subcategory filter was supplied.
        if (subcategoryFilter ? !catMatch : (!catMatch && !subMatch)) return false;
      }
      if (subcategoryFilter && (item.subcategory || '').toLowerCase() !== subcategoryFilter) return false;
      if (recommended === false && item.recommended) return false;
      if (recommended === true && !item.recommended) return false;
      if (!tokens.length) return true;
      const zh = includeZhSearch && item.kind === 'skill' ? buildSkillDisplayZh(item) : null;
      const haystack = [
        item.path, item.name, item.description, item.category, item.subcategory || '',
        item.primaryTool || '', item.toolType || '',
        ...(item.tags || []), item.kind, item.license?.selected || '', item.source?.component || '',
        ...(zh ? [zh.title, zh.summary, zh.whenToUse, zh.categoryLabel, zh.subcategoryLabel, zh.toolTypeLabel] : []),
      ].join(' ').toLocaleLowerCase();
      return tokens.every(token => haystack.includes(token));
    });
    matched.sort((a, b) => {
      if (tokens.length) {
        const aNameHit = tokens.every(t => `${a.name} ${a.path}`.toLocaleLowerCase().includes(t)) ? 1 : 0;
        const bNameHit = tokens.every(t => `${b.name} ${b.path}`.toLocaleLowerCase().includes(t)) ? 1 : 0;
        if (aNameHit !== bNameHit) return bNameHit - aNameHit;
      }
      if (a.active !== b.active) return a.active ? -1 : 1;
      if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
      return a.path.localeCompare(b.path);
    });
    return matched.map(item => ({ ...item, projectId: projectId || null }));
  };
  const categories = ({ category, recommended } = {}) => {
    const items = inventory();
    const categoryKey = typeof category === 'string' ? category.trim().toLowerCase() : '';
    const selectedCategory = categoryKey && categoryKey !== 'all' && categoryKey !== 'starter' && categoryKey !== 'recommended'
      ? categoryKey
      : '';
    const selectedRecommended = recommended === true || categoryKey === 'starter' || categoryKey === 'recommended';
    const catCounts = new Map();
    const subCounts = new Map();
    let skills = 0, assets = 0, active = 0, starter = 0;
    for (const item of items) {
      if (item.kind === 'skill') {
        skills++;
        catCounts.set(item.category, (catCounts.get(item.category) || 0) + 1);
        const inSelectedCategory = !selectedCategory || (item.category || '').toLowerCase() === selectedCategory;
        const inRecommendedSet = !selectedRecommended || item.recommended;
        if (item.subcategory && inSelectedCategory && inRecommendedSet) {
          const key = `${item.category || ''}\0${item.subcategory}`;
          const existing = subCounts.get(key) || { id: item.subcategory, category: item.category || '', count: 0 };
          existing.count++;
          subCounts.set(key, existing);
        }
      } else assets++;
      if (item.active) active++;
      if (item.recommended) starter++;
    }
    return {
      total: items.length,
      skills,
      assets,
      active,
      starter,
      categories: [...catCounts.entries()].map(([id, count]) => ({ id, label: categoryLabelZh(id), count })).sort((a, b) => a.id.localeCompare(b.id)),
      subcategories: [...subCounts.values()].map(({ id, category: parent, count }) => ({ id, category: parent, label: subcategoryLabelZh(id), count })).sort((a, b) => b.count - a.count || a.category.localeCompare(b.category) || a.id.localeCompare(b.id)),
    };
  };
  const approvalValid = approval => approval && typeof approval === 'object' && approval.approved === true &&
    typeof (approval.receiptId || approval.toolCallId) === 'string' && (approval.receiptId || approval.toolCallId).length > 0 &&
    typeof approval.sessionId === 'string' && approval.sessionId.length > 0;
  const receipt = approval => clean(redact, approval.receiptId || approval.toolCallId);
  const activeRootFor = () => path.resolve(home,'skills','research','active');
  const validateActivePath = value => {
    const root=activeRootFor(),absolute=path.resolve(value||'');
    if(!value||!isWithinResearchRoot(root,absolute)||absolute===root)throw new Error('Stored active Skill path is outside the managed active root');
    assertNoResearchReparse(absolute);return absolute;
  };
  const ownedMarker = (directory,id) => {
    validateActivePath(directory);const markerPath=path.join(directory,'.bioeyes-catalog.json');assertNoResearchReparse(markerPath);
    if(!fs.existsSync(markerPath))throw new Error('Owned Skill marker is missing');
    const marker=JSON.parse(fs.readFileSync(markerPath,'utf8'));if(marker.id!==id||!Array.isArray(marker.files))throw new Error('Active Skill marker is invalid');
    const actual=[];const walk=(dir,rel='')=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name),name=rel?`${rel}/${entry.name}`:entry.name;if(entry.isSymbolicLink())throw new Error('Active Skill bundle contains a reparse entry');if(entry.isDirectory())walk(file,name);else if(entry.isFile()&&name!=='.bioeyes-catalog.json')actual.push({path:name,sha256:sha(fs.readFileSync(file))});else if(!entry.isFile())throw new Error('Active Skill bundle contains a special file');}};walk(directory);
    const expected=[...marker.files].sort((a,b)=>a.path.localeCompare(b.path)),observed=actual.sort((a,b)=>a.path.localeCompare(b.path));
    if(JSON.stringify(expected)!==JSON.stringify(observed))throw new Error('Active Skill bundle changed outside the catalog');return marker;
  };
  const materializeSkill = (item, target) => {
    if (item.kind !== 'skill') return null;
    const skillRelative = item.path.replace(/\/SKILL\.md$/, '');
    const skillRoot = path.join(packagedRoot, ...skillRelative.split('/'));
    const skillName = path.basename(skillRoot);
    const pinnedManifest = JSON.parse(fs.readFileSync(path.join(packagedRoot, 'manifest.json'), 'utf8'));
    const allowedFiles = new Set((pinnedManifest.files || []).map(row => row.path));
    const rows=new Map((pinnedManifest.files||[]).map(row=>[row.path,row]));
    const expectedFiles=new Set([...allowedFiles].filter(file=>file.startsWith(skillRelative+'/'))),seenFiles=new Set();
    const licensePath=skillRelative.startsWith('skills/bioSkills/')?'licenses/BioSkills/LICENSE':'licenses/HPClaw/LICENSE';
    const licenseRow=rows.get(licensePath);if(!licenseRow)throw new Error('Pinned source license text is missing');
    const licenseBytes=fs.readFileSync(path.join(packagedRoot,...licensePath.split('/')));
    if(licenseBytes.length!==licenseRow.size||sha(licenseBytes)!==licenseRow.sha256)throw new Error('Pinned source license text changed');
    let skillContent = null;
    const copy = (from, to) => {
      for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
        const source = path.join(from, entry.name), destination = path.join(to, entry.name);
        if (entry.isSymbolicLink()) throw new Error('Skill bundle contains a reparse entry');
        if (entry.isDirectory()) { fs.mkdirSync(destination, { recursive: true }); copy(source, destination); }
        else if (entry.isFile()) {
          const relative = path.relative(packagedRoot, source).replaceAll('\\','/');
          const row=rows.get(relative);if (!allowedFiles.has(relative)||!row) throw new Error('Skill bundle contains an unlisted file: ' + relative);
          seenFiles.add(relative);
          const bytes = fs.readFileSync(source);
          if(bytes.length!==row.size||sha(bytes)!==row.sha256)throw new Error('Skill bundle changed after catalog verification: '+relative);
          if (/\.(?:md|txt|py|sh|lsf|yaml|yml|json)$/i.test(entry.name)) {
            let text = bytes.toString('utf8');
            // Replace common absolute cluster paths with explicit environment parameters.
            text = text.replace(/(?<![\w.])\/(?:public|share|work|home|gpfs|lustre)\/[A-Za-z0-9_.\-/]+/g, match => {
              const key = `BIOEYES_CLUSTER_PATH_${crypto.createHash('sha1').update(match).digest('hex').slice(0,8).toUpperCase()}`;
              parameters[key] = match; return '${' + key + '}';
            });
            if (relative === item.path) skillContent = text;
            else fs.writeFileSync(destination, text, 'utf8');
          } else fs.copyFileSync(source, destination);
        } else throw new Error('Skill bundle contains a special filesystem entry');
      }
    };
    const parameters = {};
    assertNoResearchReparse(target,{allowMissing:true});fs.mkdirSync(target, { recursive: true }); copy(skillRoot, target);
    const bundledLicense=path.join(packagedRoot,...licensePath.split('/'));
    if(!fs.existsSync(path.join(target,'LICENSE')))fs.copyFileSync(bundledLicense,path.join(target,'LICENSE'));
    if (skillContent === null) throw new Error('Pinned Skill entry is missing from the bundle');
    const originalSkill = skillContent;
    const stem = path.posix.basename(item.path.replace(/\/SKILL\.md$/, '')).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'research';
    const nativeName = `${stem}-${sha(Buffer.from(item.id)).slice(0, 8)}`;
    const meta = parseSkillFrontmatter(originalSkill);
    const description = meta.description || `Pinned HPClaw research workflow and reference: ${stem}.`;
    const whenToUse = meta.whenToUse;
    const body = originalSkill.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, '');
    const parameterEntries = Object.entries(parameters).sort(([a], [b]) => a.localeCompare(b));
    const parameterSection = parameterEntries.length
      ? `\n\n## Cluster Path Parameters\n\nSupply the target cluster paths for these parameterized environment variables before running commands:\n\n| Variable | Original Path Hint |\n| --- | --- |\n${parameterEntries.map(([key, originalPath]) => `| \`${key}\` | \`${clean(redact, originalPath)}\` |`).join('\n')}\n`
      : '';
    const renderedBody = parameterSection ? `${body.replace(/\s+$/, '')}${parameterSection}` : body;
    skillContent = `---\nname: ${nativeName}\ndescription: ${JSON.stringify(description)}\n${whenToUse ? 'whenToUse: ' + JSON.stringify(whenToUse) + '\n' : ''}metadata:\n  upstream: ${JSON.stringify(item.path)}\n  source_commit: ${JSON.stringify(item.source.commit)}\n---\n${renderedBody}`;
    if (fs.existsSync(path.join(target, 'UPSTREAM-SKILL.md'))) throw new Error('Reserved converted source filename is already present');
    fs.writeFileSync(path.join(target, 'UPSTREAM-SKILL.md'), originalSkill, { encoding: 'utf8', flag: 'wx' });
    for(const relative of expectedFiles)if(!seenFiles.has(relative))throw new Error('Pinned Skill bundle file is missing: '+relative);
    return { target, parameters, skillContent };
  };
  const stage = ({ id }) => {
    assertOpen(); const item = findItem(id); if (!item || item.kind !== 'skill') throw new Error('A pinned Skill bundle is required');
    const name = sha(Buffer.from(item.id + item.sha256)).slice(0, 16);
    const target = path.join(home, 'skills', 'research', 'candidates', `prepared-${name}-${crypto.randomBytes(4).toString('hex')}`);
    const prepared = materializeSkill(item, target);
    fs.writeFileSync(path.join(target, 'SKILL.md'), prepared.skillContent, { encoding: 'utf8', flag: 'wx' });
    const record = { ...item, status: 'staged', active: false, candidatePath: target, parameters: prepared.parameters, convertedSkillHash: sha(Buffer.from(prepared.skillContent)) };
    const existing = store.get('research-catalog', id);
    if (existing?.status !== 'active') store.put('research-catalog', id, record);
    return { ...record, preview: prepared.skillContent, requiresUserAdoption: true };
  };
  const adopt = ({ id, approval }) => {
    assertOpen(); if (!approvalValid(approval)) throw new Error('Explicit native approval receipt required');
    const item = findItem(id); if (!item) throw new Error('Unknown research asset');
    if (item.kind !== 'skill') throw new Error('Only complete pinned Skill bundles can be adopted');
    const prior = store.get('research-catalog', id);
    if (prior?.status === 'active' && prior.bundleHash === item.sha256) {validateActivePath(prior.activePath);ownedMarker(prior.activePath,id);return prior;}
    const skillRoot = item.path.replace(/\/SKILL\.md$/, '');
    const name = `${path.posix.basename(skillRoot)}-${sha(Buffer.from(item.id)).slice(0,8)}`;
    const activeRoot = activeRootFor(), target = path.join(activeRoot, `${name}-${item.sha256.slice(0,10)}-${sha(Buffer.from(receipt(approval))).slice(0,6)}`);
    const staging = path.join(home, 'skills', 'research', 'candidates', `.staging-${name}-${crypto.randomBytes(5).toString('hex')}`);
    assertNoResearchReparse(staging,{allowMissing:true});
    if(fs.existsSync(staging))throw new Error('Staging directory collision; preserve it and retry with a fresh approval');
    assertNoResearchReparse(activeRoot,{allowMissing:true}); fs.mkdirSync(activeRoot,{recursive:true});
    let targetCreated=false,previousArchive=null;
    try {
      if(prior?.status==='active'&&prior.activePath){validateActivePath(prior.activePath);ownedMarker(prior.activePath,id);}
      const materialized=materializeSkill(item,staging);
      if(fs.existsSync(target)){
        throw new Error('Active Skill destination collision; preserve existing directory and request a fresh approval');
      }
      assertNoResearchReparse(target,{allowMissing:true});fs.mkdirSync(target,{recursive:true});targetCreated=true;
      fs.cpSync(staging,target,{recursive:true,errorOnExist:true});
      fs.writeFileSync(path.join(target,'SKILL.md'),materialized.skillContent,{encoding:'utf8',flag:'wx'});
      const bundleFiles=[];const collect=(dir,rel='')=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name),name=rel?`${rel}/${entry.name}`:entry.name;if(entry.isSymbolicLink())throw new Error('Staged bundle contains a reparse entry');if(entry.isDirectory())collect(file,name);else if(entry.isFile())bundleFiles.push({path:name,sha256:sha(fs.readFileSync(file))});else throw new Error('Staged bundle contains a special filesystem entry');}};collect(target);
      fs.writeFileSync(path.join(target,'.bioeyes-catalog.json'),JSON.stringify({id,bundleHash:item.sha256,sourceCommit:item.source.commit,files:bundleFiles}),{encoding:'utf8',flag:'wx'});
      const record={...item,status:'active',active:true,bundleHash:item.sha256,activePath:target,approval:{receiptId:receipt(approval),at:new Date().toISOString()},adoptedAt:new Date().toISOString(),materialized:{...materialized,target,skillContent:undefined}};
      if(prior?.status==='active'&&prior.activePath){
        const old=validateActivePath(prior.activePath);ownedMarker(old,id);const archive=path.join(home,'skills','research','candidates','revoked',`${path.basename(old)}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`);
        assertNoResearchReparse(archive,{allowMissing:true});if(fs.existsSync(archive))throw new Error('Archive directory collision');fs.mkdirSync(archive,{recursive:true});for(const entry of fs.readdirSync(old,{withFileTypes:true})){const from=path.join(old,entry.name),to=path.join(archive,entry.name);if(entry.isSymbolicLink())throw new Error('Prior active Skill contains a reparse entry');if(entry.isDirectory())fs.cpSync(from,to,{recursive:true,errorOnExist:true});else if(entry.isFile())fs.copyFileSync(from,to);}
        previousArchive={old,archive};fs.rmSync(path.join(old,'SKILL.md'),{force:true});
        record.previousArchivePath=archive;
      }
      store.put('research-catalog',id,record);
      return record;
    } catch(error) {
      if(targetCreated&&fs.existsSync(path.join(target,'SKILL.md')))fs.rmSync(path.join(target,'SKILL.md'),{force:true});
      if(targetCreated&&fs.existsSync(path.join(target,'.bioeyes-catalog.json')))fs.rmSync(path.join(target,'.bioeyes-catalog.json'),{force:true});
      if(previousArchive&&fs.existsSync(path.join(previousArchive.archive,'SKILL.md'))&&!fs.existsSync(path.join(previousArchive.old,'SKILL.md')))fs.copyFileSync(path.join(previousArchive.archive,'SKILL.md'),path.join(previousArchive.old,'SKILL.md'));
      throw error;
    }
  };
  const revoke = ({ id, approval }) => {
    assertOpen(); if (!approvalValid(approval)) throw new Error('Explicit native approval receipt required');
    const item = findItem(id); if (!item) throw new Error('Unknown research asset');
    const prior=store.get('research-catalog',id);
    let archivedPath=null;
    if(prior?.status==='active'&&prior.activePath){
      const activePath=validateActivePath(prior.activePath), skillFile=path.join(activePath,'SKILL.md');
      ownedMarker(activePath,id);if(!fs.existsSync(skillFile))throw new Error('Refusing to revoke a bundle without its active Skill file');
      const archive=path.join(home,'skills','research','candidates','revoked',`${path.basename(activePath)}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`);assertNoResearchReparse(archive,{allowMissing:true});if(fs.existsSync(archive))throw new Error('Archive directory collision');fs.mkdirSync(archive,{recursive:true});archivedPath=archive;
      for(const entry of fs.readdirSync(activePath,{withFileTypes:true})){const from=path.join(activePath,entry.name),to=path.join(archive,entry.name);if(entry.isSymbolicLink())throw new Error('Refusing to revoke a bundle containing a reparse entry');if(entry.isDirectory())fs.cpSync(from,to,{recursive:true,errorOnExist:true});else if(entry.isFile())fs.copyFileSync(from,to);}
      fs.copyFileSync(skillFile,path.join(archive,'SKILL.md'));fs.rmSync(skillFile,{force:true});
    }
    const record = { ...item, status: 'revoked', active: false, bundleHash:prior?.bundleHash||item.sha256, activePath:prior?.activePath||null, archivePath:archivedPath, revokedAt: new Date().toISOString(), approval: { receiptId: receipt(approval) } };
    try{store.put('research-catalog', id, record);return record;}catch(error){if(archivedPath&&prior?.activePath&&!fs.existsSync(path.join(prior.activePath,'SKILL.md')))fs.copyFileSync(path.join(archivedPath,'SKILL.md'),path.join(prior.activePath,'SKILL.md'));throw error;}
  };
  return { inventory, search, detail, categories, stage, adopt, revoke, close() { closed = true; } };
}
