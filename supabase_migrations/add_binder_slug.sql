-- Ajout de la colonne slug aux classeurs pour une sécurité accrue
-- Les slugs remplacent les UUIDs dans les URLs (ex: /binders/mon-classeur-a7x3)

-- Ajout de la colonne slug
ALTER TABLE binders ADD COLUMN IF NOT EXISTS slug TEXT;

-- Créer un index unique sur slug
CREATE UNIQUE INDEX IF NOT EXISTS idx_binders_slug ON binders(slug) WHERE slug IS NOT NULL;

-- Fonction pour générer un slug unique à partir d'un nom
CREATE OR REPLACE FUNCTION generate_binder_slug(name TEXT) 
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  suffix TEXT;
BEGIN
  -- Convertir en slug basique
  base_slug := lower(regexp_replace(
    regexp_replace(
      unaccent(name),
      '[^a-z0-9\s-]', '', 'gi'
    ),
    '\s+', '-', 'g'
  ));
  
  -- Limiter à 50 caractères
  base_slug := left(base_slug, 50);
  
  -- Ajouter un suffixe aléatoire
  suffix := substr(md5(random()::text), 1, 4);
  final_slug := base_slug || '-' || suffix;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Générer des slugs pour les classeurs existants qui n'en ont pas
UPDATE binders 
SET slug = generate_binder_slug(name) 
WHERE slug IS NULL;

-- Rendre la colonne NOT NULL maintenant que tous les classeurs ont un slug
-- (Commenté car peut échouer si la table est vide ou si l'extension unaccent n'est pas installée)
-- ALTER TABLE binders ALTER COLUMN slug SET NOT NULL;

-- Note: Si vous n'avez pas l'extension unaccent, installez-la d'abord:
-- CREATE EXTENSION IF NOT EXISTS unaccent;




