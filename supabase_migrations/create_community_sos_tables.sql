-- ============================================================================
-- SOS COMMUNAUTAIRE - Tables et politiques RLS
-- Fonctionnalité d'entraide entre utilisateurs volontaires
-- ============================================================================

-- ============================================================================
-- TABLE: sos_listener_status
-- Utilisateurs disponibles pour écouter
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_listener_status (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT false,
  available_since TIMESTAMPTZ,
  max_concurrent_chats INT DEFAULT 1 CHECK (max_concurrent_chats BETWEEN 1 AND 3),
  total_conversations INT DEFAULT 0,
  average_rating DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour trouver les écoutants disponibles
CREATE INDEX IF NOT EXISTS idx_sos_listener_available ON sos_listener_status(is_available, available_since);

-- RLS
ALTER TABLE sos_listener_status ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their listener status" ON sos_listener_status;
CREATE POLICY "Users can manage their listener status"
  ON sos_listener_status FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Lecture publique pour le matching (limité aux infos nécessaires)
DROP POLICY IF EXISTS "Anyone can see available listeners" ON sos_listener_status;
CREATE POLICY "Anyone can see available listeners"
  ON sos_listener_status FOR SELECT
  USING (is_available = true);

-- ============================================================================
-- TABLE: sos_requests
-- Demandes SOS (utilisateurs cherchant une oreille)
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'closed', 'cancelled', 'expired')),
  charter_accepted_at TIMESTAMPTZ NOT NULL,
  matched_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_sos_requests_user ON sos_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_sos_requests_status ON sos_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sos_requests_waiting ON sos_requests(status) WHERE status = 'waiting';

-- RLS
ALTER TABLE sos_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their requests" ON sos_requests;
CREATE POLICY "Users can manage their requests"
  ON sos_requests FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Les écoutants disponibles peuvent voir les requêtes en attente
DROP POLICY IF EXISTS "Listeners can see waiting requests" ON sos_requests;
CREATE POLICY "Listeners can see waiting requests"
  ON sos_requests FOR SELECT
  USING (
    status = 'waiting' AND
    auth.uid() IN (
      SELECT user_id FROM sos_listener_status WHERE is_available = true
    )
  );

-- ============================================================================
-- TABLE: sos_conversations
-- Conversations SOS entre demandeur et écoutant
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES sos_requests(id) ON DELETE CASCADE NOT NULL,
  requester_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  listener_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  requester_display_name VARCHAR(50),
  listener_display_name VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'ended', 'reported')),
  audio_enabled BOOLEAN DEFAULT false,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  ended_by UUID REFERENCES auth.users(id),
  duration_seconds INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_sos_conversations_requester ON sos_conversations(requester_id);
CREATE INDEX IF NOT EXISTS idx_sos_conversations_listener ON sos_conversations(listener_id);
CREATE INDEX IF NOT EXISTS idx_sos_conversations_status ON sos_conversations(status);
CREATE INDEX IF NOT EXISTS idx_sos_conversations_active ON sos_conversations(status) WHERE status = 'active';

-- RLS strict
ALTER TABLE sos_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can view their conversations" ON sos_conversations;
CREATE POLICY "Participants can view their conversations"
  ON sos_conversations FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = listener_id);

DROP POLICY IF EXISTS "System can create conversations" ON sos_conversations;
CREATE POLICY "System can create conversations"
  ON sos_conversations FOR INSERT
  WITH CHECK (auth.uid() = listener_id); -- L'écoutant accepte et crée la conversation

DROP POLICY IF EXISTS "Participants can update conversation" ON sos_conversations;
CREATE POLICY "Participants can update conversation"
  ON sos_conversations FOR UPDATE
  USING (auth.uid() = requester_id OR auth.uid() = listener_id);

-- ============================================================================
-- TABLE: sos_messages
-- Messages dans une conversation SOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES sos_conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  content TEXT NOT NULL,
  is_system_message BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_sos_messages_conversation ON sos_messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_sos_messages_sender ON sos_messages(sender_id);

-- RLS strict
ALTER TABLE sos_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Conversation participants can access messages" ON sos_messages;
CREATE POLICY "Conversation participants can access messages"
  ON sos_messages FOR ALL
  USING (
    conversation_id IN (
      SELECT id FROM sos_conversations 
      WHERE requester_id = auth.uid() OR listener_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = sender_id AND
    conversation_id IN (
      SELECT id FROM sos_conversations 
      WHERE (requester_id = auth.uid() OR listener_id = auth.uid()) AND status = 'active'
    )
  );

-- ============================================================================
-- TABLE: sos_reports
-- Signalements de comportement inapproprié
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES sos_conversations(id) ON DELETE SET NULL NOT NULL,
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  reported_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  reason VARCHAR(50) NOT NULL CHECK (reason IN ('inappropriate', 'harassment', 'dangerous', 'spam', 'other')),
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'actioned', 'dismissed')),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  action_taken TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_sos_reports_status ON sos_reports(status);
CREATE INDEX IF NOT EXISTS idx_sos_reports_reported ON sos_reports(reported_user_id);

-- RLS
ALTER TABLE sos_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can create reports" ON sos_reports;
CREATE POLICY "Users can create reports"
  ON sos_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Users can view their reports" ON sos_reports;
CREATE POLICY "Users can view their reports"
  ON sos_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- ============================================================================
-- TABLE: sos_blocks
-- Blocages entre utilisateurs
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  blocked_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  conversation_id UUID REFERENCES sos_conversations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_sos_blocks_blocker ON sos_blocks(blocker_id);
CREATE INDEX IF NOT EXISTS idx_sos_blocks_blocked ON sos_blocks(blocked_id);

-- RLS
ALTER TABLE sos_blocks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their blocks" ON sos_blocks;
CREATE POLICY "Users can manage their blocks"
  ON sos_blocks FOR ALL
  USING (auth.uid() = blocker_id)
  WITH CHECK (auth.uid() = blocker_id);

-- ============================================================================
-- TABLE: sos_conversation_ratings
-- Évaluations post-conversation (optionnel)
-- ============================================================================
CREATE TABLE IF NOT EXISTS sos_conversation_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES sos_conversations(id) ON DELETE CASCADE NOT NULL,
  rater_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  was_helpful BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(conversation_id, rater_id)
);

-- RLS
ALTER TABLE sos_conversation_ratings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can rate their conversations" ON sos_conversation_ratings;
CREATE POLICY "Users can rate their conversations"
  ON sos_conversation_ratings FOR ALL
  USING (auth.uid() = rater_id)
  WITH CHECK (
    auth.uid() = rater_id AND
    conversation_id IN (
      SELECT id FROM sos_conversations WHERE requester_id = auth.uid()
    )
  );

-- ============================================================================
-- FONCTION: find_available_listener
-- Trouve un écoutant disponible pour un demandeur
-- ============================================================================
CREATE OR REPLACE FUNCTION find_sos_listener(p_requester_id UUID)
RETURNS UUID AS $$
DECLARE
  v_listener_id UUID;
BEGIN
  -- Trouver un écoutant disponible qui :
  -- 1. N'est pas le demandeur
  -- 2. N'a pas bloqué le demandeur et n'est pas bloqué par lui
  -- 3. N'a pas atteint sa limite de conversations simultanées
  -- 4. Est disponible depuis le plus longtemps (équité)
  SELECT ls.user_id INTO v_listener_id
  FROM sos_listener_status ls
  WHERE ls.is_available = true
    AND ls.user_id != p_requester_id
    -- Pas de blocage mutuel
    AND NOT EXISTS (
      SELECT 1 FROM sos_blocks b 
      WHERE (b.blocker_id = ls.user_id AND b.blocked_id = p_requester_id)
         OR (b.blocker_id = p_requester_id AND b.blocked_id = ls.user_id)
    )
    -- Pas déjà en conversation active avec limite atteinte
    AND (
      SELECT COUNT(*) FROM sos_conversations c 
      WHERE c.listener_id = ls.user_id AND c.status = 'active'
    ) < ls.max_concurrent_chats
  ORDER BY ls.available_since ASC
  LIMIT 1;
  
  RETURN v_listener_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FONCTION: get_active_conversation
-- Vérifie si l'utilisateur a une conversation active
-- ============================================================================
CREATE OR REPLACE FUNCTION get_sos_active_conversation(p_user_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT id FROM sos_conversations 
    WHERE (requester_id = p_user_id OR listener_id = p_user_id) 
      AND status = 'active'
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FONCTION: get_pending_request
-- Vérifie si l'utilisateur a une demande en attente
-- ============================================================================
CREATE OR REPLACE FUNCTION get_sos_pending_request(p_user_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT id FROM sos_requests 
    WHERE user_id = p_user_id AND status = 'waiting'
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FONCTION: Nettoyage des requêtes expirées (15 min max d'attente)
-- ============================================================================
CREATE OR REPLACE FUNCTION cleanup_expired_sos_requests()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE sos_requests
  SET status = 'expired', closed_at = NOW()
  WHERE status = 'waiting'
    AND created_at < NOW() - INTERVAL '15 minutes';
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TRIGGER: Mettre à jour updated_at sur listener_status
-- ============================================================================
CREATE OR REPLACE FUNCTION update_sos_listener_status_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  IF NEW.is_available = true AND (OLD.is_available = false OR OLD.is_available IS NULL) THEN
    NEW.available_since = NOW();
  ELSIF NEW.is_available = false THEN
    NEW.available_since = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_sos_listener_status_trigger ON sos_listener_status;
CREATE TRIGGER update_sos_listener_status_trigger
  BEFORE UPDATE ON sos_listener_status
  FOR EACH ROW
  EXECUTE FUNCTION update_sos_listener_status_updated_at();

-- ============================================================================
-- TRIGGER: Calculer la durée à la fin d'une conversation
-- ============================================================================
CREATE OR REPLACE FUNCTION calculate_sos_conversation_duration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('ended', 'reported') AND OLD.status = 'active' THEN
    NEW.ended_at = NOW();
    NEW.duration_seconds = EXTRACT(EPOCH FROM (NOW() - NEW.started_at))::INT;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS calculate_sos_duration_trigger ON sos_conversations;
CREATE TRIGGER calculate_sos_duration_trigger
  BEFORE UPDATE ON sos_conversations
  FOR EACH ROW
  EXECUTE FUNCTION calculate_sos_conversation_duration();

-- ============================================================================
-- TRIGGER: Mettre à jour les stats de l'écoutant après conversation
-- ============================================================================
CREATE OR REPLACE FUNCTION update_listener_stats_on_conversation_end()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'ended' AND OLD.status = 'active' THEN
    UPDATE sos_listener_status
    SET total_conversations = total_conversations + 1
    WHERE user_id = NEW.listener_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_listener_stats_trigger ON sos_conversations;
CREATE TRIGGER update_listener_stats_trigger
  AFTER UPDATE ON sos_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_listener_stats_on_conversation_end();

-- ============================================================================
-- Enable Realtime pour les tables pertinentes
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'sos_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE sos_requests;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'sos_conversations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE sos_conversations;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'sos_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE sos_messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'sos_listener_status'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE sos_listener_status;
  END IF;
END $$;




