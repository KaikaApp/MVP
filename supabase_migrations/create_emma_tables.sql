-- =====================================================
-- Migration: Tables Emma - Bot émotionnel
-- Description: Table pour stocker les résumés émotionnels
--              des conversations avec Emma (pas les messages bruts)
-- =====================================================

-- =====================================================
-- TABLE: emma_emotional_summaries
-- Stocke uniquement les résumés émotionnels agrégés,
-- pas l'historique complet des conversations
-- =====================================================

CREATE TABLE IF NOT EXISTS emma_emotional_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Référence utilisateur
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Identifiant de session (pour grouper les résumés d'une même conversation)
  session_id UUID NOT NULL,
  
  -- Analyse émotionnelle
  emotion_primary TEXT CHECK (emotion_primary IN (
    'tristesse', 'stress', 'colère', 'joie', 'vide', 
    'confusion', 'peur', 'fatigue', 'espoir', 'gratitude'
  )),
  emotion_intensity INTEGER CHECK (emotion_intensity BETWEEN 1 AND 5),
  keywords TEXT[] DEFAULT '{}',
  
  -- Niveau de risque détecté
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
  
  -- Compteurs d'actions
  exercises_suggested INTEGER DEFAULT 0,
  writing_prompts_generated INTEGER DEFAULT 0,
  sos_suggested BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEX pour les requêtes courantes
-- =====================================================

-- Index pour récupérer les résumés d'un utilisateur
CREATE INDEX IF NOT EXISTS idx_emma_summaries_user_id 
  ON emma_emotional_summaries(user_id);

-- Index pour récupérer les résumés par session
CREATE INDEX IF NOT EXISTS idx_emma_summaries_session_id 
  ON emma_emotional_summaries(session_id);

-- Index pour les analyses de tendances temporelles
CREATE INDEX IF NOT EXISTS idx_emma_summaries_created_at 
  ON emma_emotional_summaries(user_id, created_at DESC);

-- Index pour détecter les utilisateurs à risque
CREATE INDEX IF NOT EXISTS idx_emma_summaries_risk_level 
  ON emma_emotional_summaries(risk_level) 
  WHERE risk_level = 'high';

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE emma_emotional_summaries ENABLE ROW LEVEL SECURITY;

-- Les utilisateurs ne peuvent voir que leurs propres résumés
CREATE POLICY "Users can view own emotional summaries"
  ON emma_emotional_summaries
  FOR SELECT
  USING (auth.uid() = user_id);

-- Les utilisateurs peuvent insérer leurs propres résumés
CREATE POLICY "Users can insert own emotional summaries"
  ON emma_emotional_summaries
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs peuvent supprimer leurs propres résumés
CREATE POLICY "Users can delete own emotional summaries"
  ON emma_emotional_summaries
  FOR DELETE
  USING (auth.uid() = user_id);

-- Pas de UPDATE autorisé (données immutables pour l'intégrité)

-- =====================================================
-- FONCTION: Nettoyer les anciens résumés
-- Garde uniquement les 90 derniers jours par utilisateur
-- =====================================================

CREATE OR REPLACE FUNCTION cleanup_old_emma_summaries()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  WITH old_summaries AS (
    SELECT id FROM emma_emotional_summaries
    WHERE created_at < NOW() - INTERVAL '90 days'
  )
  DELETE FROM emma_emotional_summaries
  WHERE id IN (SELECT id FROM old_summaries);
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- VUE: Statistiques émotionnelles par utilisateur
-- Pour le tableau de bord (optionnel)
-- =====================================================

CREATE OR REPLACE VIEW emma_user_emotional_stats AS
SELECT 
  user_id,
  COUNT(*) as total_sessions,
  MODE() WITHIN GROUP (ORDER BY emotion_primary) as most_frequent_emotion,
  AVG(emotion_intensity)::NUMERIC(3,2) as avg_intensity,
  SUM(exercises_suggested) as total_exercises_suggested,
  SUM(writing_prompts_generated) as total_prompts_generated,
  COUNT(*) FILTER (WHERE sos_suggested = TRUE) as sos_suggestions_count,
  COUNT(*) FILTER (WHERE risk_level = 'high') as high_risk_sessions,
  MIN(created_at) as first_session,
  MAX(created_at) as last_session
FROM emma_emotional_summaries
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY user_id;

-- =====================================================
-- COMMENTAIRES
-- =====================================================

COMMENT ON TABLE emma_emotional_summaries IS 
  'Résumés émotionnels agrégés des conversations Emma. Pas de stockage des messages bruts pour la confidentialité.';

COMMENT ON COLUMN emma_emotional_summaries.session_id IS 
  'Identifiant unique de session pour grouper les analyses d''une même conversation.';

COMMENT ON COLUMN emma_emotional_summaries.emotion_primary IS 
  'Émotion principale détectée par Gemini dans le message utilisateur.';

COMMENT ON COLUMN emma_emotional_summaries.keywords IS 
  'Mots-clés émotionnels extraits du message (max 5).';

COMMENT ON COLUMN emma_emotional_summaries.risk_level IS 
  'Niveau de risque: low (normal), medium (attention), high (détresse potentielle).';


