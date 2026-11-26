import fs from 'node:fs';
import path from 'node:path';

const upstreamPreview = "  app.get('/api/remote/preview', async (req, res) => {";
const researchPreview = `  app.get('/api/team/research/preview', async (req, res) => {
    if (!req.get('X-SSH-Session-Id')) {
      sendError(res, 401, 'SSH_SESSION_REQUIRED', 'An explicit active SSH session is required');
      return;
    }
    const session = withSession(req, res);
    if (!session) return;
    try {
      const remotePath = requiredString(req.query.path, 'path');
      const service = serviceFor(session);
      const entry = await service.statResearchPreviewFile(remotePath);
      if (req.query.image === '1') {
        const extension = entry.name.match(/\\.[^.]+$/)?.[0].toLowerCase() || '';
        if (!['.svg', '.png', '.jpeg', '.jpg', '.webp', '.gif'].includes(extension)) {
          throw new HttpFileError(415, 'RESEARCH_PREVIEW_IMAGE_ONLY', 'Research image preview requires a supported image');
        }
        const maxBytes = extension === '.svg' ? 256 * 1024 : 2 * 1024 * 1024;
        if (entry.size > maxBytes) throw new HttpFileError(413, 'RESEARCH_IMAGE_TOO_LARGE', 'Research image preview exceeds its size limit');
        const preview = await service.readPreview(entry.path, { mode: 'binary', maxBytes });
        const checked = await service.statResearchPreviewFile(entry.path);
        if (preview.truncated || checked.size !== entry.size || checked.modifiedAt !== entry.modifiedAt) {
          throw new HttpFileError(409, 'RESEARCH_IMAGE_CHANGED', 'Research image changed during preview');
        }
        res.json(preview);
        return;
      }
      const descriptor = classifyPreview(entry.name, entry.size);
      if (descriptor.mode !== 'text' && descriptor.mode !== 'head') {
        throw new HttpFileError(415, 'RESEARCH_PREVIEW_TEXT_ONLY', 'Research preview supports text files');
      }
      const preview = await service.readPreview(entry.path, {
        mode: descriptor.mode,
        maxBytes: Math.min(descriptor.maxBytes, 256 * 1024),
        ...(descriptor.lineLimit === undefined ? {} : { lineLimit: descriptor.lineLimit }),
      });
      await service.statResearchPreviewFile(entry.path);
      res.json(preview);
    } catch (error) {
      sendRouteError(res, error);
    }
  });

`;

const upstreamStat = '  async stat(remotePath: string): Promise<FileEntry> {';
const researchStat = `  async statResearchPreviewFile(remotePath: string): Promise<FileEntry> {
    const safePath = assertSafeRemotePath(remotePath);
    if (safePath !== remotePath || safePath.endsWith('/') || safePath.includes('\\\\')) {
      throw new Error('Research preview requires a normalized absolute file path');
    }
    const parts = safePath.slice(1).split('/');
    let current = '';
    for (const [index, part] of parts.entries()) {
      current += '/' + part;
      const attrs = await this.readLstat(current);
      const isFile = index === parts.length - 1;
      const type = Number.isInteger(attrs.mode) ? attrs.mode! & 0o170000 : 0;
      if (type !== (isFile ? 0o100000 : 0o040000)) {
        throw Object.assign(new Error('Research preview requires ordinary directories and a regular file'), { code: 'EACCES' });
      }
      if (isFile) return this.toEntry(safePath, attrs);
    }
    throw new Error('Research preview requires a file path');
  }

`;

export function createResearchPreviewAdapter(source) {
  const root = path.join(source, 'server', 'files');
  const patches = new Map([
    [path.join(root, 'registerFileRoutes.ts'), [upstreamPreview, researchPreview]],
    [path.join(root, 'sftpFileService.ts'), [upstreamStat, researchStat]],
  ]);
  return {
    name: 'hpclaw-research-preview',
    setup(build) {
      build.onLoad({ filter: /(?:registerFileRoutes|sftpFileService)\.ts$/ }, args => {
        const patch = patches.get(path.resolve(args.path));
        if (!patch) return;
        const [anchor, insertion] = patch;
        const text = fs.readFileSync(args.path, 'utf8').replaceAll('\r\n', '\n');
        if (!text.includes(anchor) || text.indexOf(anchor) !== text.lastIndexOf(anchor)) {
          throw new Error('Research preview anchor changed in ' + args.path);
        }
        return { contents: text.replace(anchor, insertion + anchor), loader: 'ts', resolveDir: path.dirname(args.path) };
      });
    },
  };
}
