-- Mise à jour du schéma pour les classeurs avancés

-- Ajout de la colonne order à binders
ALTER TABLE binders ADD COLUMN IF NOT EXISTS "order" INTEGER DEFAULT 0;

-- Création de la table folders pour la hiérarchie récursive
CREATE TABLE IF NOT EXISTS binder_folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  binder_id UUID REFERENCES binders(id) ON DELETE CASCADE NOT NULL,
  parent_id UUID REFERENCES binder_folders(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mise à jour de binder_notes
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES binder_folders(id) ON DELETE CASCADE;
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS emotions TEXT[] DEFAULT '{}';
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS media JSONB DEFAULT '[]';
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS date TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN DEFAULT FALSE;
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE;
ALTER TABLE binder_notes ADD COLUMN IF NOT EXISTS "order" INTEGER DEFAULT 0;

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_binder_folders_binder_id ON binder_folders(binder_id);
CREATE INDEX IF NOT EXISTS idx_binder_folders_parent_id ON binder_folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_binder_notes_folder_id ON binder_notes(folder_id);
CREATE INDEX IF NOT EXISTS idx_binder_notes_is_favorite ON binder_notes(is_favorite) WHERE is_favorite = TRUE;
CREATE INDEX IF NOT EXISTS idx_binder_notes_is_archived ON binder_notes(is_archived) WHERE is_archived = TRUE;

-- RLS pour binder_folders
ALTER TABLE binder_folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own binder folders" 
  ON binder_folders FOR ALL 
  USING (auth.uid() = user_id);

-- Triggers pour updated_at sur binder_folders
CREATE TRIGGER update_binder_folders_updated_at_trigger
  BEFORE UPDATE ON binder_folders
  FOR EACH ROW
  EXECUTE FUNCTION update_binders_updated_at();



