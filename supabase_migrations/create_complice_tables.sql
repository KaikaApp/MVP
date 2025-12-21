-- ============================================================================
-- COMPLICE - Tables et politiques RLS
-- Fonctionnalité d'écriture à deux, sécurisée et symbolique
-- ============================================================================

-- ============================================================================
-- TABLE: complice_duos
-- Gestion des duos (paires d'utilisateurs)
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_duos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(6) UNIQUE NOT NULL,
  user1_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user2_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'dissolved', 'dormant')),
  week_start_day INT DEFAULT 1 CHECK (week_start_day BETWEEN 0 AND 6), -- 0=dimanche, 1=lundi, etc.
  created_at TIMESTAMPTZ DEFAULT NOW(),
  activated_at TIMESTAMPTZ,
  dissolved_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_complice_duos_code ON complice_duos(code);
CREATE INDEX IF NOT EXISTS idx_complice_duos_user1 ON complice_duos(user1_id);
CREATE INDEX IF NOT EXISTS idx_complice_duos_user2 ON complice_duos(user2_id);
CREATE INDEX IF NOT EXISTS idx_complice_duos_status ON complice_duos(status);

-- RLS
ALTER TABLE complice_duos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own duos" ON complice_duos;
CREATE POLICY "Users can view their own duos"
  ON complice_duos FOR SELECT
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

DROP POLICY IF EXISTS "Users can create duos" ON complice_duos;
CREATE POLICY "Users can create duos"
  ON complice_duos FOR INSERT
  WITH CHECK (auth.uid() = user1_id);

DROP POLICY IF EXISTS "Users can update their duos" ON complice_duos;
CREATE POLICY "Users can update their duos"
  ON complice_duos FOR UPDATE
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Politique spéciale pour rejoindre un duo (n'importe qui peut rejoindre un duo pending)
DROP POLICY IF EXISTS "Anyone can join a pending duo with code" ON complice_duos;
CREATE POLICY "Anyone can join a pending duo with code"
  ON complice_duos FOR UPDATE
  USING (status = 'pending' AND user2_id IS NULL AND user1_id != auth.uid())
  WITH CHECK (user2_id = auth.uid() AND status = 'active');

-- Politique pour que tout le monde puisse voir les duos pending (pour rejoindre)
DROP POLICY IF EXISTS "Anyone can view pending duos" ON complice_duos;
CREATE POLICY "Anyone can view pending duos"
  ON complice_duos FOR SELECT
  USING (status = 'pending' AND user2_id IS NULL);

-- ============================================================================
-- TABLE: complice_encryption_keys
-- Clés de chiffrement par utilisateur
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_encryption_keys (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  encrypted_key TEXT NOT NULL, -- Clé AES chiffrée avec clé maître serveur
  key_hash TEXT NOT NULL, -- Hash pour vérification
  created_at TIMESTAMPTZ DEFAULT NOW(),
  rotated_at TIMESTAMPTZ
);

-- RLS strict : chaque utilisateur ne voit que sa propre clé
ALTER TABLE complice_encryption_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can only access their own key" ON complice_encryption_keys;
CREATE POLICY "Users can only access their own key"
  ON complice_encryption_keys FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- TABLE: complice_entries
-- Journal quotidien chiffré
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  duo_id UUID REFERENCES complice_duos(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  encrypted_content TEXT NOT NULL,
  encryption_iv TEXT NOT NULL,
  word_count INT DEFAULT 0,
  writing_duration_seconds INT DEFAULT 0,
  mood VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(duo_id, user_id, date)
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_complice_entries_duo ON complice_entries(duo_id);
CREATE INDEX IF NOT EXISTS idx_complice_entries_user ON complice_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_complice_entries_date ON complice_entries(date DESC);
CREATE INDEX IF NOT EXISTS idx_complice_entries_duo_date ON complice_entries(duo_id, date);

-- RLS strict : AUCUN accès au contenu d'un autre utilisateur
ALTER TABLE complice_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can only access their own entries" ON complice_entries;
CREATE POLICY "Users can only access their own entries"
  ON complice_entries FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_complice_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_complice_entries_updated_at_trigger ON complice_entries;
CREATE TRIGGER update_complice_entries_updated_at_trigger
  BEFORE UPDATE ON complice_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_complice_entries_updated_at();

-- ============================================================================
-- TABLE: complice_sos_requests
-- Demandes SOS (oreille bienveillante)
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_sos_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  duo_id UUID REFERENCES complice_duos(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  acknowledged_at TIMESTAMPTZ, -- Quand le partenaire a vu la notification
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_complice_sos_duo ON complice_sos_requests(duo_id);
CREATE INDEX IF NOT EXISTS idx_complice_sos_sender ON complice_sos_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_complice_sos_created ON complice_sos_requests(created_at DESC);

-- RLS : les deux membres du duo peuvent voir les SOS
ALTER TABLE complice_sos_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Duo members can view SOS requests" ON complice_sos_requests;
CREATE POLICY "Duo members can view SOS requests"
  ON complice_sos_requests FOR SELECT
  USING (
    duo_id IN (
      SELECT id FROM complice_duos 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can create SOS for their duo" ON complice_sos_requests;
CREATE POLICY "Users can create SOS for their duo"
  ON complice_sos_requests FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    duo_id IN (
      SELECT id FROM complice_duos 
      WHERE (user1_id = auth.uid() OR user2_id = auth.uid()) AND status = 'active'
    )
  );

DROP POLICY IF EXISTS "Users can acknowledge SOS" ON complice_sos_requests;
CREATE POLICY "Users can acknowledge SOS"
  ON complice_sos_requests FOR UPDATE
  USING (
    duo_id IN (
      SELECT id FROM complice_duos 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  )
  WITH CHECK (
    duo_id IN (
      SELECT id FROM complice_duos 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- ============================================================================
-- TABLE: complice_weekly_stats
-- Statistiques hebdomadaires (générées par cron)
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_weekly_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  duo_id UUID REFERENCES complice_duos(id) ON DELETE CASCADE NOT NULL,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  user1_days_written INT DEFAULT 0,
  user1_total_words INT DEFAULT 0,
  user1_total_duration INT DEFAULT 0, -- en secondes
  user2_days_written INT DEFAULT 0,
  user2_total_words INT DEFAULT 0,
  user2_total_duration INT DEFAULT 0,
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(duo_id, week_start)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_complice_weekly_duo ON complice_weekly_stats(duo_id);
CREATE INDEX IF NOT EXISTS idx_complice_weekly_week ON complice_weekly_stats(week_start DESC);

-- RLS : les deux membres du duo peuvent voir les stats
ALTER TABLE complice_weekly_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Duo members can view weekly stats" ON complice_weekly_stats;
CREATE POLICY "Duo members can view weekly stats"
  ON complice_weekly_stats FOR SELECT
  USING (
    duo_id IN (
      SELECT id FROM complice_duos 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- ============================================================================
-- TABLE: complice_notifications_preferences
-- Préférences de notification par utilisateur
-- ============================================================================
CREATE TABLE IF NOT EXISTS complice_notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_weekly_recap BOOLEAN DEFAULT true,
  email_sos BOOLEAN DEFAULT true,
  email_inactivity_reminder BOOLEAN DEFAULT false, -- Opt-in
  inactivity_reminder_days INT DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE complice_notification_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their preferences" ON complice_notification_preferences;
CREATE POLICY "Users can manage their preferences"
  ON complice_notification_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- VUE: complice_partner_presence
-- Vue pour la présence du partenaire (SANS contenu)
-- ============================================================================
DROP VIEW IF EXISTS complice_partner_presence;
CREATE VIEW complice_partner_presence AS
SELECT 
  ce.duo_id,
  ce.date,
  ce.user_id,
  ce.mood,
  true as has_written,
  ce.created_at
FROM complice_entries ce
WHERE ce.duo_id IN (
  SELECT id FROM complice_duos 
  WHERE user1_id = auth.uid() OR user2_id = auth.uid()
);

-- ============================================================================
-- FONCTION: get_partner_id
-- Retourne l'ID du partenaire dans un duo
-- ============================================================================
CREATE OR REPLACE FUNCTION get_complice_partner_id(p_duo_id UUID)
RETURNS UUID AS $$
DECLARE
  v_user1_id UUID;
  v_user2_id UUID;
BEGIN
  SELECT user1_id, user2_id INTO v_user1_id, v_user2_id
  FROM complice_duos
  WHERE id = p_duo_id;
  
  IF auth.uid() = v_user1_id THEN
    RETURN v_user2_id;
  ELSIF auth.uid() = v_user2_id THEN
    RETURN v_user1_id;
  ELSE
    RETURN NULL;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FONCTION: check_sos_cooldown
-- Vérifie si l'utilisateur peut envoyer un SOS (1 par semaine max)
-- ============================================================================
CREATE OR REPLACE FUNCTION can_send_complice_sos(p_duo_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_last_sos TIMESTAMPTZ;
BEGIN
  SELECT MAX(created_at) INTO v_last_sos
  FROM complice_sos_requests
  WHERE duo_id = p_duo_id AND sender_id = auth.uid();
  
  IF v_last_sos IS NULL THEN
    RETURN true;
  END IF;
  
  -- Cooldown de 7 jours
  RETURN (NOW() - v_last_sos) > INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FONCTION: get_duo_by_code
-- Recherche un duo par son code (pour rejoindre)
-- ============================================================================
CREATE OR REPLACE FUNCTION get_complice_duo_by_code(p_code VARCHAR(6))
RETURNS TABLE (
  id UUID,
  status VARCHAR(20),
  user1_id UUID,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT d.id, d.status, d.user1_id, d.created_at
  FROM complice_duos d
  WHERE d.code = UPPER(p_code)
    AND d.status = 'pending'
    AND d.user2_id IS NULL
    AND d.created_at > NOW() - INTERVAL '72 hours'; -- Code expire après 72h
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TRIGGER: Mise à jour last_activity_at sur les duos
-- ============================================================================
CREATE OR REPLACE FUNCTION update_duo_last_activity()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE complice_duos
  SET last_activity_at = NOW()
  WHERE id = NEW.duo_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_duo_activity_on_entry ON complice_entries;
CREATE TRIGGER update_duo_activity_on_entry
  AFTER INSERT OR UPDATE ON complice_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_duo_last_activity();

-- ============================================================================
-- TRIGGER: Activer le duo quand user2 rejoint
-- ============================================================================
CREATE OR REPLACE FUNCTION activate_duo_on_join()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.user2_id IS NULL AND NEW.user2_id IS NOT NULL THEN
    NEW.status = 'active';
    NEW.activated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS activate_duo_trigger ON complice_duos;
CREATE TRIGGER activate_duo_trigger
  BEFORE UPDATE ON complice_duos
  FOR EACH ROW
  EXECUTE FUNCTION activate_duo_on_join();

-- ============================================================================
-- FONCTION: Nettoyage des codes expirés (appelée par cron)
-- ============================================================================
CREATE OR REPLACE FUNCTION cleanup_expired_complice_codes()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  DELETE FROM complice_duos
  WHERE status = 'pending'
    AND user2_id IS NULL
    AND created_at < NOW() - INTERVAL '72 hours';
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- Enable Realtime pour les tables pertinentes
-- ============================================================================
DO $$
BEGIN
  -- Ajouter complice_entries à la publication si pas déjà présent
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'complice_entries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE complice_entries;
  END IF;

  -- Ajouter complice_sos_requests à la publication si pas déjà présent
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'complice_sos_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE complice_sos_requests;
  END IF;

  -- Ajouter complice_duos à la publication si pas déjà présent
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'complice_duos'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE complice_duos;
  END IF;
END $$;

