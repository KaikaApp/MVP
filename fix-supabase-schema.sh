#!/bin/bash

# =====================================================
# Script pour corriger l'erreur de schéma Supabase
# =====================================================

echo "🔧 Correction de l'erreur de schéma Supabase"
echo "============================================="
echo ""

warning() {
    echo -e "\033[1;33m⚠️  $1\033[0m"
}

info() {
    echo -e "\033[0;34mℹ️  $1\033[0m"
}

error() {
    echo -e "\033[0;31m❌ $1\033[0m"
}

success() {
    echo -e "\033[0;32m✅ $1\033[0m"
}

warning "Ce script nécessite un accès à votre dashboard Supabase"
echo ""
info "L'erreur 'Could not find the display_name column' indique que:"
echo "   1. Le cache du schéma Supabase n'est pas à jour"
echo "   2. La colonne display_name n'existe pas dans la table user_profiles"
echo ""
info "Solutions:"
echo ""
echo "Option 1: Rafraîchir le cache du schéma (Recommandé)"
echo "  1. Allez dans votre dashboard Supabase"
echo "  2. Table Editor → user_profiles"
echo "  3. Vérifiez que la colonne 'display_name' existe"
echo "  4. Si elle n'existe pas, exécutez cette migration SQL:"
echo ""
cat << 'SQL'
-- Ajouter la colonne display_name si elle n'existe pas
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' 
        AND column_name = 'display_name'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN display_name TEXT;
        RAISE NOTICE 'Colonne display_name ajoutée';
    ELSE
        RAISE NOTICE 'Colonne display_name existe déjà';
    END IF;
END $$;
SQL

echo ""
echo "Option 2: Réinitialiser le cache PostgREST"
echo "  1. Allez dans votre dashboard Supabase"
echo "  2. Settings → API → Rebuild Schema Cache"
echo "  3. Ou redémarrez votre projet Supabase"
echo ""
echo "Option 3: Vérifier la migration complète"
echo "  Exécutez le fichier: supabase_migrations/create_user_profiles_table.sql"
echo "  dans l'éditeur SQL de Supabase"
echo ""

success "Après avoir corrigé le schéma, redémarrez l'application:"
echo "  pm2 restart kaika-app"
echo ""












