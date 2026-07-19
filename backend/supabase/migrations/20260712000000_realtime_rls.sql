-- Realtime RLS policies + additional publication tables

-- match_messages: participants and admins can read
DROP POLICY IF EXISTS "Match participants read messages" ON match_messages;
CREATE POLICY "Match participants read messages" ON match_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM matches m
    WHERE m.id = match_messages.match_id
      AND (m.player1_id = auth.uid() OR m.player2_id = auth.uid())
  )
);

DROP POLICY IF EXISTS "Admins read match messages" ON match_messages;
CREATE POLICY "Admins read match messages" ON match_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = auth.uid() AND u.role IN ('superadmin', 'support')
  )
);

-- support_messages: ticket owner and admins can read
DROP POLICY IF EXISTS "Ticket owner read support messages" ON support_messages;
CREATE POLICY "Ticket owner read support messages" ON support_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM support_tickets t
    WHERE t.id = support_messages.ticket_id AND t.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Admins read support messages" ON support_messages;
CREATE POLICY "Admins read support messages" ON support_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = auth.uid() AND u.role IN ('superadmin', 'support')
  )
);

-- Add tables to realtime publication (ignore if already added)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE matches;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE support_messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
