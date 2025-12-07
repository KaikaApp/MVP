-- Création de la table user_profiles pour stocker les informations de profil
-- Cette table est plus flexible que user_metadata et permet de faire des requêtes SQL

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  first_name TEXT,
  last_name TEXT,
  display_name TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- RLS (Row Level Security)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Note: Les politiques RLS ci-dessous s'appliquent aux requêtes directes des utilisateurs.
-- La fonction handle_new_user() utilise SECURITY DEFINER et contourne automatiquement RLS.

-- Supprimer les politiques existantes si elles existent (pour permettre la mise à jour)
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can delete their own profile" ON user_profiles;

-- Politique : les utilisateurs ne voient que leur propre profil
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Politique : les utilisateurs peuvent créer leur propre profil
-- (utilisée par la route API /api/auth/create-profile)
CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own profile"
  ON user_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Supprimer le trigger s'il existe déjà (pour permettre la mise à jour)
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;

-- Trigger pour mettre à jour updated_at automatiquement
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Fonction pour créer automatiquement un profil lors de l'inscription
-- SECURITY DEFINER permet à la fonction de s'exécuter avec les privilèges du propriétaire
-- ce qui contourne les politiques RLS
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_first_name TEXT;
  v_last_name TEXT;
  v_display_name TEXT;
BEGIN
  -- Extraire le prénom et le nom depuis les métadonnées
  v_first_name := NEW.raw_user_meta_data->>'first_name';
  v_last_name := NEW.raw_user_meta_data->>'last_name';
  
  -- Déterminer le nom d'affichage
  v_display_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    CASE 
      WHEN v_first_name IS NOT NULL AND v_last_name IS NOT NULL THEN v_first_name || ' ' || v_last_name
      WHEN v_first_name IS NOT NULL THEN v_first_name
      WHEN v_last_name IS NOT NULL THEN v_last_name
      ELSE NEW.email
    END
  );

  -- Essayer d'insérer le profil utilisateur
  -- Utiliser ON CONFLICT pour éviter les erreurs si le profil existe déjà
  INSERT INTO public.user_profiles (user_id, first_name, last_name, display_name)
  VALUES (NEW.id, NULLIF(v_first_name, ''), NULLIF(v_last_name, ''), v_display_name)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Logger l'erreur mais ne pas bloquer la création de l'utilisateur
    -- L'erreur sera gérée par la route API si nécessaire
    RAISE WARNING 'Erreur lors de la création du profil utilisateur pour %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Supprimer le trigger s'il existe déjà (pour permettre la mise à jour)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Trigger pour créer un profil automatiquement lors de l'inscription
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

