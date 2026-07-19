/**
 * Create Rush Zone admin user in Supabase Auth + public.users
 *
 * Usage:
 *   npm run db:seed
 *
 * Optional .env overrides:
 *   ADMIN_EMAIL=admin@rushzone.com
 *   ADMIN_PASSWORD=AdminPass123!
 *   ADMIN_GAMERTAG=TASEER
 *   ADMIN_UID=99999999
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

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

const supabaseUrl = env.SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

const ADMIN_EMAIL = env.ADMIN_EMAIL ?? 'admin@rushzone.com';
const ADMIN_PASSWORD = env.ADMIN_PASSWORD ?? 'AdminPass123!';
const ADMIN_GAMERTAG = env.ADMIN_GAMERTAG ?? 'TASEER';
const ADMIN_UID = env.ADMIN_UID ?? '99999999';

if (!supabaseUrl || !serviceKey) {
  console.error('\n❌ SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required in .env\n');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

console.log('\n🌱 Seeding Rush Zone admin user...\n');

// Check if profile already exists by gamertag
const { data: existing } = await supabase
  .from('users')
  .select('id, gamertag, role')
  .eq('gamertag', ADMIN_GAMERTAG)
  .maybeSingle();

if (existing?.role === 'superadmin') {
  await supabase
    .from('users')
    .update({ is_official: true, is_verified: true, role: 'superadmin' })
    .eq('id', existing.id);
  console.log(`✅ Admin already exists: ${existing.gamertag} (${existing.id})`);
  console.log(`   Ensured is_official=true for Follow Official Account`);
  console.log(`   Email:    ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  process.exit(0);
}

let userId = existing?.id;

if (!userId) {
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: {
      gamertag: ADMIN_GAMERTAG,
      uid: ADMIN_UID,
    },
  });

  if (authError) {
    if (authError.message.includes('already been registered')) {
      const { data: list } = await supabase.auth.admin.listUsers();
      const found = list?.users?.find((u) => u.email === ADMIN_EMAIL);
      if (!found) {
        console.error('❌ User exists but could not be found:', authError.message);
        process.exit(1);
      }
      userId = found.id;
      console.log(`ℹ️  Auth user already exists, promoting to admin...`);
    } else {
      console.error('❌ Failed to create auth user:', authError.message);
      process.exit(1);
    }
  } else {
    userId = authData.user.id;
    console.log(`✅ Auth user created: ${ADMIN_EMAIL}`);
  }
}

// Wait briefly for trigger to create profile
await new Promise((r) => setTimeout(r, 1500));

const { data: profile, error: profileError } = await supabase
  .from('users')
  .upsert(
    {
      id: userId,
      gamertag: ADMIN_GAMERTAG,
      uid: ADMIN_UID,
      role: 'superadmin',
      fc_balance: 0,
      level: 99,
      reputation: 100,
      is_verified: true,
      is_official: true,
      bio: 'Rush Zone Founder & Admin',
      follower_count: 0,
      following_count: 0,
    },
    { onConflict: 'id' },
  )
  .select()
  .single();

if (profileError) {
  console.error('❌ Failed to upsert profile:', profileError.message);
  process.exit(1);
}

console.log('\n✅ Admin user ready!\n');
console.log('   Email:    ', ADMIN_EMAIL);
console.log('   Password: ', ADMIN_PASSWORD);
console.log('   Gamertag: ', profile.gamertag);
console.log('   Role:     ', profile.role);
console.log('   User ID:  ', profile.id);
console.log('\n   Web login:  http://localhost:3000/admin/login');
console.log('   API login:  POST http://localhost:4000/api/auth/login\n');
