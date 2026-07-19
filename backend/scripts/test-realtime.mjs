/**
 * Verify Supabase Realtime WebSocket connectivity.
 * Usage: npm run test:realtime
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const API = process.env.API_URL ?? 'http://localhost:4000/api';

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

console.log(`\n🔌 Testing Supabase Realtime at ${API}\n`);

const cfgRes = await fetch(`${API}/realtime/config`);
if (!cfgRes.ok) throw new Error(`Config fetch failed: ${cfgRes.status}`);
const cfg = await cfgRes.json();

const supabase = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const result = await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Realtime subscribe timeout (10s)')), 10000);

  const channel = supabase
    .channel('test-matches-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, () => {})
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        clearTimeout(timeout);
        supabase.removeChannel(channel);
        resolve('SUBSCRIBED');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        clearTimeout(timeout);
        reject(new Error(`Channel status: ${status}`));
      }
    });
});

console.log(`  ✅ WebSocket connected — ${result}`);
console.log(`  ✅ Tables in publication: ${Object.values(cfg.channels).join(', ')}\n`);
process.exit(0);
