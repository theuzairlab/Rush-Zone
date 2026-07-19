/**
 * Comprehensive Rush Zone API smoke tests.
 * Usage: npm run test:api
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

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
const testEmail = `rushzone.test.${Date.now()}@gmail.com`;
const testPassword = 'TestPass123!';
const testGamertag = `TEST${Date.now().toString().slice(-6)}`;
const adminEmail = env.ADMIN_EMAIL ?? 'admin@rushzone.com';
const adminPassword = env.ADMIN_PASSWORD ?? 'AdminPass123!';

let passed = 0;
let failed = 0;
let token = '';
let adminToken = '';
let userId = '';
let tournamentId = '';
let postId = '';
let clanId = '';

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
    failed++;
  }
}

async function req(path, options = {}, useAdmin = false) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers ?? {}) };
  const t = useAdmin ? adminToken : token;
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${body.message ?? JSON.stringify(body)}`);
  return body;
}

console.log(`\n🔍 Testing Rush Zone API at ${API}\n`);

// ── Public ──────────────────────────────────────────────────────────────────
await test('GET /health', async () => {
  const h = await req('/health');
  if (h.status !== 'ok') throw new Error('not ok');
  if (h.supabase !== 'connected') throw new Error(`supabase: ${h.supabase}`);
});

await test('GET /realtime/config', async () => {
  const cfg = await req('/realtime/config');
  if (!cfg.supabaseUrl || !cfg.channels?.matchMessages) throw new Error('missing config');
});

await test('GET /tournaments', async () => {
  const list = await req('/tournaments');
  if (!Array.isArray(list)) throw new Error('expected array');
  if (list.length) tournamentId = list[0].id;
});

await test('GET /posts', async () => {
  const posts = await req('/posts');
  if (!Array.isArray(posts)) throw new Error('expected array');
});

await test('GET /clans', async () => {
  const clans = await req('/clans');
  if (!Array.isArray(clans)) throw new Error('expected array');
});

await test('GET /matches/open', async () => {
  const matches = await req('/matches/open');
  if (!Array.isArray(matches)) throw new Error('expected array');
});

await test('GET /users/official', async () => {
  const users = await req('/users/official');
  if (!Array.isArray(users)) throw new Error('expected array');
});

// ── Auth (player) ───────────────────────────────────────────────────────────
await test('POST /auth/register', async () => {
  const res = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail, password: testPassword, gamertag: testGamertag }),
  });
  if (res.accessToken) {
    token = res.accessToken;
    userId = res.user?.id;
  } else {
    const login = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: testEmail, password: testPassword }),
    });
    token = login.accessToken;
    userId = login.user?.id;
  }
});

await test('POST /auth/login', async () => {
  const res = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  token = res.accessToken;
  userId = res.user?.id;
});

await test('GET /auth/me', async () => {
  const me = await req('/auth/me');
  if (!me.gamertag) throw new Error('no profile');
  userId = me.id;
});

// ── Authenticated player ────────────────────────────────────────────────────
await test('GET /wallet/balance', async () => {
  const w = await req('/wallet/balance');
  if (typeof w.balance !== 'number') throw new Error('no balance');
});

await test('GET /wallet/transactions', async () => {
  const txs = await req('/wallet/transactions');
  if (!Array.isArray(txs)) throw new Error('expected array');
});

await test('POST /wallet/deposit', async () => {
  await req('/wallet/deposit', {
    method: 'POST',
    body: JSON.stringify({ amount: 500, tid: `TEST-${Date.now()}` }),
  });
});

await test('GET /notifications', async () => {
  const notes = await req('/notifications');
  if (!Array.isArray(notes)) throw new Error('expected array');
});

await test('POST /posts', async () => {
  const post = await req('/posts', {
    method: 'POST',
    body: JSON.stringify({ content: `API test post ${Date.now()}` }),
  });
  postId = post.id;
});

if (postId) {
  await test('POST /posts/:id/like', async () => {
    await req(`/posts/${postId}/like`, { method: 'POST' });
  });

  await test('POST /posts/:id/comments', async () => {
    await req(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content: 'Test comment' }),
    });
  });
}

await test('PATCH /users/me', async () => {
  await req('/users/me', {
    method: 'PATCH',
    body: JSON.stringify({ bio: 'API test bio' }),
  });
});

await test('GET /clans/me', async () => {
  const clan = await req('/clans/me');
  if (clan?.id) clanId = clan.id;
});

await test('POST /support/tickets', async () => {
  const ticket = await req('/support/tickets', {
    method: 'POST',
    body: JSON.stringify({ subject: 'API Test', content: 'Test support message', category: 'general' }),
  });
  if (!ticket.id) throw new Error('no ticket id');
  await req(`/support/tickets/${ticket.id}/messages`);
});

if (tournamentId) {
  await test('GET /tournaments/:id', async () => {
    await req(`/tournaments/${tournamentId}`);
  });
}

// ── Admin ───────────────────────────────────────────────────────────────────
await test('POST /auth/login (admin)', async () => {
  const res = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  adminToken = res.accessToken;
  if (!adminToken) throw new Error('no admin token');
});

await test('GET /admin/overview', async () => {
  await req('/admin/overview', {}, true);
});

await test('GET /admin/users', async () => {
  const users = await req('/admin/users', {}, true);
  if (!Array.isArray(users)) throw new Error('expected array');
});

await test('GET /admin/transactions/pending', async () => {
  const txs = await req('/admin/transactions/pending', {}, true);
  if (!Array.isArray(txs)) throw new Error('expected array');
});

await test('GET /admin/posts', async () => {
  const posts = await req('/admin/posts', {}, true);
  if (!Array.isArray(posts)) throw new Error('expected array');
});

await test('GET /support/admin/tickets', async () => {
  const tickets = await req('/support/admin/tickets', {}, true);
  if (!Array.isArray(tickets)) throw new Error('expected array');
});

await test('GET /admin/stats', async () => {
  await req('/admin/stats', {}, true);
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
