-- Rush Zone — consolidated production schema
-- Run via Supabase CLI: supabase db push (from backend/supabase or link to project)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('player', 'support', 'superadmin');
CREATE TYPE tx_type AS ENUM ('deposit', 'withdraw', 'fee', 'reward', 'transfer', 'entry', 'win', 'loss', 'send');
CREATE TYPE tx_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE tourney_status AS ENUM ('upcoming', 'live', 'completed');

-- USERS (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    gamertag TEXT NOT NULL UNIQUE,
    uid TEXT NOT NULL UNIQUE,
    role user_role DEFAULT 'player',
    fc_balance INTEGER DEFAULT 0 CHECK (fc_balance >= 0),
    level INTEGER DEFAULT 1,
    reputation INTEGER DEFAULT 100,
    is_verified BOOLEAN DEFAULT false,
    is_official BOOLEAN DEFAULT false,
    bio TEXT DEFAULT '',
    follower_count INTEGER DEFAULT 0,
    following_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TOURNAMENTS (single unified table)
CREATE TABLE IF NOT EXISTS tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    map TEXT DEFAULT 'Bermuda',
    mode TEXT DEFAULT 'Battle Royale',
    type TEXT DEFAULT 'squad',
    entry_fee INTEGER DEFAULT 0,
    prize_pool INTEGER DEFAULT 0,
    max_slots INTEGER NOT NULL DEFAULT 64,
    filled_slots INTEGER DEFAULT 0,
    start_time TIMESTAMPTZ,
    status tourney_status DEFAULT 'upcoming',
    banner TEXT DEFAULT 'linear-gradient(135deg, #FF6B2C 0%, #FFD700 100%)',
    managed_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TOURNAMENT REGISTRATIONS
CREATE TABLE IF NOT EXISTS tournament_registrations (
    tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (tournament_id, user_id)
);

-- TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type tx_type NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    title TEXT,
    tid TEXT,
    status tx_status DEFAULT 'pending',
    sender_id UUID REFERENCES users(id),
    receiver_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_user_id UUID REFERENCES users(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMMUNITY POSTS
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID REFERENCES users(id) NOT NULL,
    content TEXT,
    media_url TEXT,
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS post_likes (
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    author_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1v1 MATCHES
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player1_id UUID REFERENCES users(id) NOT NULL,
    player2_id UUID REFERENCES users(id),
    stake_amount INTEGER NOT NULL CHECK (stake_amount >= 200),
    status TEXT DEFAULT 'pending',
    chat_enabled BOOLEAN DEFAULT true,
    supervised_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    is_image BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FOLLOWERS
CREATE TABLE IF NOT EXISTS followers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    following_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(follower_id, following_id)
);

-- DISPUTES & BANS
CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) NOT NULL,
    raised_by UUID REFERENCES users(id) NOT NULL,
    resolved_by UUID REFERENCES users(id),
    status TEXT DEFAULT 'open',
    resolution_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_bans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    issued_by UUID REFERENCES users(id) NOT NULL,
    reason TEXT NOT NULL,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, gamertag, uid)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'gamertag', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'uid', lpad(floor(random() * 99999999)::text, 8, '0'))
    );
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Atomic FC transfer
CREATE OR REPLACE FUNCTION transfer_fc(sender_uuid UUID, receiver_uuid UUID, transfer_amount INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    sender_balance INTEGER;
BEGIN
    SELECT fc_balance INTO sender_balance FROM users WHERE id = sender_uuid FOR UPDATE;
    IF sender_balance < transfer_amount THEN
        RAISE EXCEPTION 'Insufficient FC balance';
    END IF;
    UPDATE users SET fc_balance = fc_balance - transfer_amount WHERE id = sender_uuid;
    UPDATE users SET fc_balance = fc_balance + transfer_amount WHERE id = receiver_uuid;
    INSERT INTO transactions (type, amount, status, sender_id, receiver_id, title)
    VALUES ('transfer', transfer_amount, 'approved', sender_uuid, receiver_uuid, 'FC Transfer');
    INSERT INTO notifications (target_user_id, title, message)
    VALUES (receiver_uuid, 'FC Received!', 'You received ' || transfer_amount || ' FC.');
    RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION follow_user(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF auth.uid() = target_user_id THEN RAISE EXCEPTION 'Cannot follow yourself'; END IF;
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = target_user_id AND is_official = true) THEN
        RAISE EXCEPTION 'You can only follow official admin accounts';
    END IF;
    INSERT INTO followers (follower_id, following_id) VALUES (auth.uid(), target_user_id);
    UPDATE users SET follower_count = follower_count + 1 WHERE id = target_user_id;
    UPDATE users SET following_count = following_count + 1 WHERE id = auth.uid();
    RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION unfollow_user(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM followers WHERE follower_id = auth.uid() AND following_id = target_user_id;
    UPDATE users SET follower_count = GREATEST(follower_count - 1, 0) WHERE id = target_user_id;
    UPDATE users SET following_count = GREATEST(following_count - 1, 0) WHERE id = auth.uid();
    RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION get_admin_platform_stats(target_admin_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN jsonb_build_object(
        'tournaments_managed', (SELECT COUNT(*) FROM tournaments WHERE managed_by = target_admin_id),
        'disputes_resolved', (SELECT COUNT(*) FROM disputes WHERE resolved_by = target_admin_id),
        'matches_supervised', (SELECT COUNT(*) FROM matches WHERE supervised_by = target_admin_id),
        'bans_issued', (SELECT COUNT(*) FROM user_bans WHERE issued_by = target_admin_id)
    );
END;
$$;

-- RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles" ON users FOR SELECT USING (true);
CREATE POLICY "Insert own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Update own profile" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Tournaments public read" ON tournaments FOR SELECT USING (true);
CREATE POLICY "Admins manage tournaments" ON tournaments FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('superadmin', 'support'))
);

CREATE POLICY "View own transactions" ON transactions FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Posts public read" ON posts FOR SELECT USING (true);
CREATE POLICY "Insert own post" ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Matches public read" ON matches FOR SELECT USING (true);
CREATE POLICY "Follows public read" ON followers FOR SELECT USING (true);

-- Seed demo tournaments (optional — run once on fresh DB)
INSERT INTO tournaments (title, map, mode, type, entry_fee, prize_pool, max_slots, filled_slots, start_time, status, banner)
VALUES
    ('Rush Zone Summer Championship', 'Bermuda', 'Battle Royale', 'squad', 500, 250000, 64, 64, NOW(), 'live', 'linear-gradient(135deg, #FF6B2C 0%, #FFD700 100%)'),
    ('Weekend Brawl — Purgatory', 'Purgatory', 'Clash Squad', 'duo', 100, 25000, 32, 12, NOW() + INTERVAL '2 hours', 'upcoming', 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)'),
    ('Sniper Showdown — Solo', 'Kalahari', 'Deathmatch', 'solo', 50, 10000, 100, 48, NOW() + INTERVAL '1 day', 'upcoming', 'linear-gradient(135deg, #8A2BE2 0%, #4B0082 100%)')
ON CONFLICT DO NOTHING;
