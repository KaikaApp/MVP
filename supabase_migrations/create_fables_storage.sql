-- ============================================
-- MIGRATION: Storage Fables - Kaika
-- Bucket pour les images de couverture des fables
-- ============================================

-- Créer le bucket pour les images de couverture
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'fable-covers',
    'fable-covers',
    true,  -- Public pour que les images soient accessibles
    5242880,  -- 5MB max
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- ============================================
-- POLICIES STORAGE
-- ============================================

-- Supprimer les anciennes policies si elles existent
DROP POLICY IF EXISTS "Anyone can view fable covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload fable covers" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own fable covers" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own fable covers" ON storage.objects;

-- Lecture publique des images
CREATE POLICY "Anyone can view fable covers"
ON storage.objects FOR SELECT
USING (bucket_id = 'fable-covers');

-- Upload pour les utilisateurs authentifiés
CREATE POLICY "Authenticated users can upload fable covers"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'fable-covers'
    AND auth.role() = 'authenticated'
);

-- Mise à jour : uniquement ses propres fichiers
CREATE POLICY "Users can update their own fable covers"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'fable-covers'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Suppression : uniquement ses propres fichiers
CREATE POLICY "Users can delete their own fable covers"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'fable-covers'
    AND auth.uid()::text = (storage.foldername(name))[1]
);




