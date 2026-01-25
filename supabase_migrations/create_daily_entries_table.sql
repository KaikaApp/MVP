-- Création de la table daily_entries pour le journal quotidien (une entrée par jour et par utilisateur)

CREATE TABLE IF NOT EXISTS daily_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  mood TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contrainte unique nécessaire pour l'upsert (onConflict: "user_id,date")
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'daily_entries_user_id_date_key'
  ) THEN
    ALTER TABLE daily_entries
      ADD CONSTRAINT daily_entries_user_id_date_key UNIQUE (user_id, date);
  END IF;
END $$;

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_daily_entries_user_id ON daily_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_entries_date ON daily_entries(date DESC);

-- RLS (Row Level Security)
ALTER TABLE daily_entries ENABLE ROW LEVEL SECURITY;

-- Supprimer les politiques existantes si elles existent (pour permettre la mise à jour)
DROP POLICY IF EXISTS "Users can only see their own daily entries" ON daily_entries;
DROP POLICY IF EXISTS "Users can insert their own daily entries" ON daily_entries;
DROP POLICY IF EXISTS "Users can update their own daily entries" ON daily_entries;
DROP POLICY IF EXISTS "Users can delete their own daily entries" ON daily_entries;

-- Politique : les utilisateurs ne voient que leurs propres entrées
CREATE POLICY "Users can only see their own daily entries"
  ON daily_entries FOR SELECT
  USING (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent insérer leurs propres entrées
CREATE POLICY "Users can insert their own daily entries"
  ON daily_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent modifier leurs propres entrées
CREATE POLICY "Users can update their own daily entries"
  ON daily_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent supprimer leurs propres entrées
CREATE POLICY "Users can delete their own daily entries"
  ON daily_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_daily_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at automatiquement
DROP TRIGGER IF EXISTS update_daily_entries_updated_at_trigger ON daily_entries;
CREATE TRIGGER update_daily_entries_updated_at_trigger
  BEFORE UPDATE ON daily_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_entries_updated_at();






