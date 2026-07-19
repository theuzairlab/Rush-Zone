/**
 * Run Supabase migration against remote DB.
 * Requires DATABASE_URL in .env (Supabase Dashboard → Connect → URI)
 * Usage: npm run db:migrate
 */
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function loadEnv() {
  const envPath = join(root, '.env');
  if (!existsSync(envPath)) return {};
  const vars = {};
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

const env = loadEnv();
// Migrations need session-mode pooler (port 5432), NOT db.*.supabase.co or transaction pooler
const databaseUrl = env.DIRECT_URL ?? env.DATABASE_URL;

if (!databaseUrl) {
  console.error('\n❌ DIRECT_URL missing in .env');
  console.error('   Get it from: Supabase Dashboard → Connect → Session pooler (port 5432)');
  console.error('   Example: postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres\n');
  process.exit(1);
}

const migrationsDir = join(root, 'supabase/migrations');
const sqlFiles = readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

const client = new pg.Client({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  console.log('✅ Connected to Supabase Postgres');

  for (const file of sqlFiles) {
    const sql = readFileSync(join(migrationsDir, file), 'utf8');
    console.log(`   Running ${file}...`);
    try {
      await client.query(sql);
      console.log(`   ✅ ${file}`);
    } catch (err) {
      if (err.message?.includes('already exists')) {
        console.log(`   ⚠️  ${file} — partially applied (objects exist)`);
      } else {
        throw err;
      }
    }
  }

  console.log('✅ All migrations applied');
  const { rows } = await client.query('SELECT COUNT(*)::int AS count FROM tournaments');
  console.log(`   Tournaments in DB: ${rows[0].count}`);
} catch (err) {
  if (err.message?.includes('already exists')) {
    console.log('⚠️  Some objects already exist — migration may be partially applied.');
    console.log('   Run individual ALTER statements in SQL Editor if needed.');
  } else {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
} finally {
  await client.end();
}
