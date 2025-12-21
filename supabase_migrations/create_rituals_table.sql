-- =====================================================
-- KAIKA - Tables pour les rituels d'écriture
-- =====================================================
-- Cette migration crée les tables nécessaires pour le système
-- de rituels personnalisés et d'idées d'écriture du dashboard

-- =====================================================
-- TABLE: writing_rituals
-- Contient tous les rituels/prompts d'écriture disponibles
-- =====================================================
CREATE TABLE IF NOT EXISTS writing_rituals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Type de rituel
  type TEXT NOT NULL CHECK (type IN ('question', 'phrase', 'theme', 'starter', 'letter')),
  
  -- Contenu du rituel
  content TEXT NOT NULL,
  
  -- Catégorie émotionnelle/thématique
  category TEXT NOT NULL CHECK (category IN ('emotion', 'creativity', 'gratitude', 'reflection', 'memory', 'dream', 'relationship', 'growth')),
  
  -- Niveau de difficulté (1 = accessible, 2 = modéré, 3 = profond)
  difficulty INTEGER DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 3),
  
  -- Tags pour filtrage et personnalisation
  tags TEXT[] DEFAULT '{}',
  
  -- Emoji associé au rituel
  emoji TEXT DEFAULT '✨',
  
  -- Nombre de fois que ce rituel a été utilisé (pour stats)
  usage_count INTEGER DEFAULT 0,
  
  -- Actif ou non
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_writing_rituals_type ON writing_rituals(type);
CREATE INDEX IF NOT EXISTS idx_writing_rituals_category ON writing_rituals(category);
CREATE INDEX IF NOT EXISTS idx_writing_rituals_difficulty ON writing_rituals(difficulty);
CREATE INDEX IF NOT EXISTS idx_writing_rituals_active ON writing_rituals(is_active);

-- =====================================================
-- TABLE: user_ritual_history
-- Tracking des rituels utilisés par chaque utilisateur
-- =====================================================
CREATE TABLE IF NOT EXISTS user_ritual_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  ritual_id UUID REFERENCES writing_rituals(id) ON DELETE CASCADE NOT NULL,
  
  -- Date d'utilisation
  used_at TIMESTAMPTZ DEFAULT NOW(),
  used_date DATE DEFAULT CURRENT_DATE,
  
  -- L'utilisateur a-t-il complété le rituel (écrit quelque chose) ?
  completed BOOLEAN DEFAULT false,
  
  -- ID de l'entrée journal créée (si applicable)
  journal_entry_id UUID,
  
  -- Feedback optionnel
  rating INTEGER CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
  
  -- Un seul rituel par utilisateur par jour
  UNIQUE(user_id, ritual_id, used_date)
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_ritual_history_user ON user_ritual_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_ritual_history_ritual ON user_ritual_history(ritual_id);
CREATE INDEX IF NOT EXISTS idx_user_ritual_history_date ON user_ritual_history(used_at DESC);

-- =====================================================
-- RLS (Row Level Security)
-- =====================================================

-- writing_rituals : lecture publique, écriture admin seulement
ALTER TABLE writing_rituals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active rituals" ON writing_rituals;
CREATE POLICY "Anyone can read active rituals"
  ON writing_rituals FOR SELECT
  USING (is_active = true);

-- user_ritual_history : utilisateurs voient uniquement leurs données
ALTER TABLE user_ritual_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can see their own ritual history" ON user_ritual_history;
CREATE POLICY "Users can see their own ritual history"
  ON user_ritual_history FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own ritual history" ON user_ritual_history;
CREATE POLICY "Users can insert their own ritual history"
  ON user_ritual_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own ritual history" ON user_ritual_history;
CREATE POLICY "Users can update their own ritual history"
  ON user_ritual_history FOR UPDATE
  USING (auth.uid() = user_id);

-- =====================================================
-- TRIGGER: Mise à jour automatique de updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_writing_rituals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_writing_rituals_updated_at_trigger ON writing_rituals;
CREATE TRIGGER update_writing_rituals_updated_at_trigger
  BEFORE UPDATE ON writing_rituals
  FOR EACH ROW
  EXECUTE FUNCTION update_writing_rituals_updated_at();

-- =====================================================
-- TRIGGER: Incrémenter usage_count quand un rituel est utilisé
-- =====================================================
CREATE OR REPLACE FUNCTION increment_ritual_usage()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE writing_rituals
  SET usage_count = usage_count + 1
  WHERE id = NEW.ritual_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS increment_ritual_usage_trigger ON user_ritual_history;
CREATE TRIGGER increment_ritual_usage_trigger
  AFTER INSERT ON user_ritual_history
  FOR EACH ROW
  EXECUTE FUNCTION increment_ritual_usage();

-- =====================================================
-- SEEDS: Rituels initiaux
-- =====================================================

-- Nettoyer les données existantes (pour permettre re-exécution)
DELETE FROM writing_rituals WHERE id IS NOT NULL;

-- Questions douces (type: question)
INSERT INTO writing_rituals (type, content, category, difficulty, tags, emoji) VALUES
('question', 'Qu''est-ce qui t''a fait sourire aujourd''hui, même furtivement ?', 'gratitude', 1, ARRAY['quotidien', 'positif'], '😊'),
('question', 'Si tu pouvais revivre un moment de cette semaine, lequel choisirais-tu ?', 'memory', 1, ARRAY['semaine', 'souvenir'], '💫'),
('question', 'Quelle émotion te traverse en ce moment, sans la juger ?', 'emotion', 1, ARRAY['présent', 'sentiment'], '💭'),
('question', 'De quoi es-tu reconnaissant(e) en ce moment précis ?', 'gratitude', 1, ARRAY['gratitude', 'présent'], '🙏'),
('question', 'Qu''est-ce que tu aimerais te dire à toi-même aujourd''hui ?', 'growth', 2, ARRAY['introspection', 'bienveillance'], '💝'),
('question', 'Quel petit geste d''amour pourrais-tu t''accorder cette semaine ?', 'growth', 1, ARRAY['self-care', 'intention'], '🌸'),
('question', 'Qu''est-ce qui te préoccupe en ce moment, et comment pourrais-tu l''alléger ?', 'reflection', 2, ARRAY['inquiétude', 'solution'], '🌿'),
('question', 'Quel rêve as-tu fait récemment qui t''a marqué(e) ?', 'dream', 2, ARRAY['rêve', 'inconscient'], '🌙'),
('question', 'À qui aimerais-tu dire merci, et pourquoi ?', 'relationship', 1, ARRAY['gratitude', 'relation'], '💕'),
('question', 'Quelle qualité admires-tu chez quelqu''un de ton entourage ?', 'relationship', 1, ARRAY['admiration', 'relation'], '✨'),

-- Phrases à compléter (type: phrase)
('phrase', 'Aujourd''hui, je me sens...', 'emotion', 1, ARRAY['quotidien', 'sentiment'], '📝'),
('phrase', 'Ce qui me donne de l''énergie, c''est...', 'growth', 1, ARRAY['énergie', 'motivation'], '⚡'),
('phrase', 'J''aimerais qu''on me dise plus souvent...', 'relationship', 2, ARRAY['besoin', 'communication'], '💬'),
('phrase', 'La chose la plus douce que je puisse faire pour moi, c''est...', 'growth', 1, ARRAY['self-care', 'douceur'], '🧸'),
('phrase', 'Si j''écoutais vraiment mon cœur, je...', 'reflection', 2, ARRAY['intuition', 'désir'], '❤️'),
('phrase', 'Ce que j''ai appris sur moi récemment, c''est...', 'growth', 2, ARRAY['apprentissage', 'conscience'], '🌱'),
('phrase', 'Mon refuge intérieur ressemble à...', 'creativity', 2, ARRAY['imagination', 'sécurité'], '🏡'),
('phrase', 'La personne que je deviens me rend...', 'growth', 2, ARRAY['évolution', 'fierté'], '🦋'),
('phrase', 'Ce qui m''inspire le plus en ce moment, c''est...', 'creativity', 1, ARRAY['inspiration', 'créativité'], '💡'),
('phrase', 'Je me sens en paix quand...', 'emotion', 1, ARRAY['calme', 'sérénité'], '🕊️'),

-- Thèmes émotionnels (type: theme)
('theme', 'La légèreté : Écris sur un moment où tu t''es senti(e) léger(e) comme une plume.', 'emotion', 1, ARRAY['légèreté', 'joie'], '🪶'),
('theme', 'La douceur : Décris quelque chose de doux que tu as vécu ou ressenti.', 'emotion', 1, ARRAY['tendresse', 'sensation'], '☁️'),
('theme', 'Le courage silencieux : Raconte un moment où tu as été brave sans que personne ne le sache.', 'growth', 2, ARRAY['courage', 'introspection'], '🦁'),
('theme', 'Les petits bonheurs : Liste 5 petites choses qui t''apportent de la joie.', 'gratitude', 1, ARRAY['liste', 'positif'], '🌈'),
('theme', 'L''imperfection : Écris sur quelque chose d''imparfait que tu as appris à aimer.', 'growth', 2, ARRAY['acceptation', 'vulnérabilité'], '💎'),
('theme', 'La nostalgie douce : Décris un souvenir qui te réchauffe le cœur.', 'memory', 1, ARRAY['souvenir', 'chaleur'], '🍂'),
('theme', 'Les mots non-dits : Qu''aimerais-tu dire à quelqu''un mais n''oses pas ?', 'relationship', 3, ARRAY['communication', 'vulnérabilité'], '🤐'),
('theme', 'La transformation : Comment as-tu changé cette année ?', 'growth', 2, ARRAY['évolution', 'bilan'], '🌻'),

-- Débuts de texte (type: starter)
('starter', 'Ce matin, en ouvrant les yeux, la première chose que j''ai ressentie...', 'emotion', 1, ARRAY['matin', 'réveil'], '🌅'),
('starter', 'Il y a des jours où je voudrais simplement...', 'reflection', 1, ARRAY['désir', 'repos'], '💤'),
('starter', 'Si je pouvais envoyer un message à mon moi d''il y a un an, je dirais...', 'growth', 2, ARRAY['passé', 'conseil'], '📮'),
('starter', 'Dans mon jardin secret, il y a...', 'creativity', 2, ARRAY['imagination', 'intimité'], '🌺'),
('starter', 'La dernière fois que j''ai pleuré de joie, c''était...', 'emotion', 2, ARRAY['joie', 'émotion forte'], '😭'),
('starter', 'Je me souviens de cette odeur qui me ramène à...', 'memory', 1, ARRAY['sens', 'souvenir'], '🌸'),
('starter', 'Si demain était un jour parfait, il ressemblerait à...', 'dream', 1, ARRAY['rêve', 'idéal'], '✨'),
('starter', 'Il y a quelque chose que je n''ai jamais dit à personne...', 'reflection', 3, ARRAY['secret', 'confiance'], '🤫'),

-- Lettres (type: letter)
('letter', 'Écris une lettre à ton toi de 5 ans.', 'memory', 2, ARRAY['enfance', 'tendresse'], '👶'),
('letter', 'Écris une lettre que tu n''enverras jamais.', 'relationship', 3, ARRAY['libération', 'non-dit'], '💌'),
('letter', 'Écris une lettre à ton corps.', 'growth', 2, ARRAY['corps', 'bienveillance'], '💪'),
('letter', 'Écris une lettre à ta peur.', 'emotion', 3, ARRAY['peur', 'dialogue'], '😨'),
('letter', 'Écris une lettre à quelqu''un qui t''a marqué(e).', 'relationship', 2, ARRAY['gratitude', 'relation'], '🙋'),
('letter', 'Écris une lettre à ton futur toi.', 'dream', 2, ARRAY['futur', 'espoir'], '🔮'),
('letter', 'Écris une lettre à un objet qui compte pour toi.', 'memory', 1, ARRAY['objet', 'attachement'], '🧸'),
('letter', 'Écris une lettre à un lieu qui t''est cher.', 'memory', 1, ARRAY['lieu', 'nostalgie'], '🏠');

-- Ajouter quelques rituels supplémentaires pour plus de variété
INSERT INTO writing_rituals (type, content, category, difficulty, tags, emoji) VALUES
('question', 'Quelle musique décrirait ton humeur d''aujourd''hui ?', 'creativity', 1, ARRAY['musique', 'humeur'], '🎵'),
('question', 'Si ta journée était une couleur, laquelle serait-elle ?', 'creativity', 1, ARRAY['couleur', 'métaphore'], '🎨'),
('question', 'Qu''as-tu fait de bien pour toi cette semaine ?', 'growth', 1, ARRAY['self-care', 'bilan'], '💆'),
('phrase', 'Le mot qui me définit aujourd''hui est...', 'reflection', 1, ARRAY['mot', 'identité'], '📖'),
('phrase', 'Je suis fier(e) de moi parce que...', 'growth', 1, ARRAY['fierté', 'accomplissement'], '🏆'),
('theme', 'L''attente : Décris quelque chose que tu attends avec impatience ou appréhension.', 'emotion', 1, ARRAY['attente', 'anticipation'], '⏳'),
('starter', 'Aujourd''hui, j''ai besoin de...', 'emotion', 1, ARRAY['besoin', 'présent'], '🌟'),
('letter', 'Écris une lettre de pardon à toi-même.', 'growth', 3, ARRAY['pardon', 'bienveillance'], '🤍');


