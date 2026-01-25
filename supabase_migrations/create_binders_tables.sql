-- Création des tables binders et binder_notes pour organiser les notes par thèmes
-- Les classeurs permettent de regrouper des notes par catégories

-- Table des classeurs
CREATE TABLE IF NOT EXISTS binders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table des notes dans les classeurs
CREATE TABLE IF NOT EXISTS binder_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  binder_id UUID REFERENCES binders(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_binders_user_id ON binders(user_id);
CREATE INDEX IF NOT EXISTS idx_binders_created_at ON binders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_binder_notes_user_id ON binder_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_binder_notes_binder_id ON binder_notes(binder_id);
CREATE INDEX IF NOT EXISTS idx_binder_notes_created_at ON binder_notes(created_at DESC);

-- RLS (Row Level Security) pour binders
ALTER TABLE binders ENABLE ROW LEVEL SECURITY;

-- Supprimer les politiques existantes si elles existent (pour permettre la mise à jour)
DROP POLICY IF EXISTS "Users can view their own binders" ON binders;
DROP POLICY IF EXISTS "Users can insert their own binders" ON binders;
DROP POLICY IF EXISTS "Users can update their own binders" ON binders;
DROP POLICY IF EXISTS "Users can delete their own binders" ON binders;

-- Politique : les utilisateurs ne voient que leurs propres classeurs
CREATE POLICY "Users can view their own binders"
  ON binders FOR SELECT
  USING (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent créer leurs propres classeurs
CREATE POLICY "Users can insert their own binders"
  ON binders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent modifier leurs propres classeurs
CREATE POLICY "Users can update their own binders"
  ON binders FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent supprimer leurs propres classeurs
CREATE POLICY "Users can delete their own binders"
  ON binders FOR DELETE
  USING (auth.uid() = user_id);

-- RLS (Row Level Security) pour binder_notes
ALTER TABLE binder_notes ENABLE ROW LEVEL SECURITY;

-- Supprimer les politiques existantes si elles existent (pour permettre la mise à jour)
DROP POLICY IF EXISTS "Users can view their own binder notes" ON binder_notes;
DROP POLICY IF EXISTS "Users can insert their own binder notes" ON binder_notes;
DROP POLICY IF EXISTS "Users can update their own binder notes" ON binder_notes;
DROP POLICY IF EXISTS "Users can delete their own binder notes" ON binder_notes;

-- Politique : les utilisateurs ne voient que leurs propres notes
CREATE POLICY "Users can view their own binder notes"
  ON binder_notes FOR SELECT
  USING (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent créer leurs propres notes
CREATE POLICY "Users can insert their own binder notes"
  ON binder_notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent modifier leurs propres notes
CREATE POLICY "Users can update their own binder notes"
  ON binder_notes FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent supprimer leurs propres notes
CREATE POLICY "Users can delete their own binder notes"
  ON binder_notes FOR DELETE
  USING (auth.uid() = user_id);

-- Fonction pour mettre à jour automatiquement updated_at pour binders
CREATE OR REPLACE FUNCTION update_binders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at automatiquement pour binders
DROP TRIGGER IF EXISTS update_binders_updated_at_trigger ON binders;
CREATE TRIGGER update_binders_updated_at_trigger
  BEFORE UPDATE ON binders
  FOR EACH ROW
  EXECUTE FUNCTION update_binders_updated_at();

-- Fonction pour mettre à jour automatiquement updated_at pour binder_notes
CREATE OR REPLACE FUNCTION update_binder_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at automatiquement pour binder_notes
DROP TRIGGER IF EXISTS update_binder_notes_updated_at_trigger ON binder_notes;
CREATE TRIGGER update_binder_notes_updated_at_trigger
  BEFORE UPDATE ON binder_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_binder_notes_updated_at();












