-- Rush Zone — Admin seed (run in Supabase SQL Editor after migration)
-- Creates profile row only; use npm run db:seed for full auth + profile setup.

-- Promote existing user to admin:
-- UPDATE users SET role = 'superadmin', is_verified = true, is_official = true
-- WHERE gamertag = 'TASEER';

-- Optional: give admin starting FC for testing
-- UPDATE users SET fc_balance = 100000 WHERE role = 'superadmin';
