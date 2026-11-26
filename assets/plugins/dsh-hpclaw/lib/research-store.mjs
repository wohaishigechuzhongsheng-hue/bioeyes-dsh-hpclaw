import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { assertNoResearchReparse, isWithinResearchRoot } from './research-paths.mjs';

export function createResearchStore({ home, redact = String }) {
  if (!path.isAbsolute(home || '') || typeof redact !== 'function') throw new TypeError('Explicit research home and redactor required');
  const absoluteHome = path.resolve(home);
  if (isWithinResearchRoot(path.join(os.homedir(), '.dsh'), absoluteHome)) throw new Error('Personal DSH home is not a team research store');
  const root = path.join(absoluteHome, 'dsh-bundle-runtime', 'research');
  assertNoResearchReparse(root, { allowMissing: true });
  fs.mkdirSync(root, { recursive: true });
  const filename = path.join(root, 'research.sqlite');
  assertNoResearchReparse(filename, { allowMissing: true });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS research_meta(version INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS research_records(collection TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY(collection,id));');
  const schema = db.prepare('SELECT version FROM research_meta').get();
  if (schema && schema.version !== 1) { db.close(); throw new Error('Unsupported research store version'); }
  if (!schema) db.prepare('INSERT INTO research_meta VALUES(1)').run();
  const validate = (collection, key = '') => {
    if (!/^[a-z][a-z0-9-]{0,95}$/.test(collection) || typeof key !== 'string' || key.length > 2048 || key.includes('\u0000')) throw new Error('Invalid research record identity');
  };
  const read = db.prepare('SELECT body FROM research_records WHERE collection=? AND id=?');
  const write = db.prepare('INSERT INTO research_records(collection,id,body) VALUES(?,?,?) ON CONFLICT(collection,id) DO UPDATE SET body=excluded.body');
  const remove = db.prepare('DELETE FROM research_records WHERE collection=? AND id=?');
  const list = db.prepare('SELECT body FROM research_records WHERE collection=? ORDER BY id');
  let closed = false;
  return Object.freeze({
    root, db,
    get(collection, key) { validate(collection, key); const row = read.get(collection, key); return row ? JSON.parse(row.body) : undefined; },
    put(collection, key, value) { validate(collection, key); const json = JSON.stringify(value); if (json === undefined) throw new Error('Research record must be JSON'); write.run(collection, key, json); return JSON.parse(json); },
    remove(collection, key) { validate(collection, key); return remove.run(collection, key).changes > 0; },
    list(collection) { validate(collection); return list.all(collection).map(row => JSON.parse(row.body)); },
    transaction(callback) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = callback();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        if (db.isTransaction) db.exec('ROLLBACK');
        throw error;
      }
    },
    close() { if (!closed) { closed = true; db.close(); } },
  });
}
