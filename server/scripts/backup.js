// Copia consistente de la base en /data/backups (se conservan 30 días).
// Uso: node server/scripts/backup.js   (en Coolify: Scheduled Tasks, una vez por día)
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, statSync, unlinkSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.env.DB_PATH || fileURLToPath(new URL('../data/chef.db', import.meta.url));
if (!existsSync(src)) { console.error(`No existe la base: ${src}`); process.exit(1); }
const dir = join(dirname(src), 'backups');
mkdirSync(dir, { recursive: true });

const out = join(dir, `chef-${new Date().toISOString().slice(0, 10)}.db`);
if (existsSync(out)) unlinkSync(out);
const db = new DatabaseSync(src, { readOnly: true });
db.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
db.close();

const limit = Date.now() - 30 * 24 * 60 * 60 * 1000;
for (const f of readdirSync(dir)) {
  const p = join(dir, f);
  if (/^chef-.*\.db$/.test(f) && statSync(p).mtimeMs < limit) unlinkSync(p);
}
console.log(`Copia lista: ${out}`);
