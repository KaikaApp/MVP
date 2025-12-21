#!/bin/bash

# =====================================================
# Script de Déploiement Automatisé pour Hostinger
# =====================================================
# 
# Usage:
#   chmod +x deploy.sh
#   ./deploy.sh
#
# Ce script :
# 1. Vérifie les prérequis
# 2. Nettoie les anciens builds
# 3. Installe les dépendances
# 4. Construit l'application
# 5. Prépare les fichiers pour le déploiement
# 6. (Optionnel) Redémarre PM2

set -e

echo "🚀 Déploiement de Kaika App sur Hostinger"
echo "=========================================="
echo ""

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les erreurs
error() {
    echo -e "${RED}❌ Erreur: $1${NC}" >&2
    exit 1
}

# Fonction pour afficher les succès
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Fonction pour afficher les avertissements
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Vérifier que Node.js est installé
if ! command -v node &> /dev/null; then
    error "Node.js n'est pas installé. Installez Node.js 18+ pour continuer."
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error "Node.js version 18+ est requis. Version actuelle: $(node -v)"
fi

success "Node.js $(node -v) détecté"

# Vérifier que npm est installé
if ! command -v npm &> /dev/null; then
    error "npm n'est pas installé."
fi

success "npm $(npm -v) détecté"

# Vérifier que le fichier .env existe
if [ ! -f ".env" ]; then
    warning "Le fichier .env n'existe pas."
    if [ -f ".env.example" ]; then
        echo "Création du fichier .env à partir de .env.example..."
        cp .env.example .env
        warning "⚠️  IMPORTANT: Modifiez le fichier .env avec vos valeurs réelles avant de continuer."
        read -p "Appuyez sur Entrée une fois que vous avez configuré le fichier .env..."
    else
        error "Le fichier .env.example n'existe pas. Créez un fichier .env manuellement."
    fi
fi

# Vérifier les variables d'environnement essentielles
source .env 2>/dev/null || true

if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
    error "Les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY doivent être définies dans .env"
fi

success "Variables d'environnement vérifiées"

# Nettoyer les anciens builds
echo ""
echo "🧹 Nettoyage des anciens builds..."
rm -rf .next
success "Anciens builds nettoyés"

# Installer les dépendances
echo ""
echo "📦 Installation des dépendances..."
npm ci --production=false || error "Échec de l'installation des dépendances"
success "Dépendances installées"

# Build de l'application
echo ""
echo "🔨 Construction de l'application en mode production..."
export NODE_ENV=production
npm run build || error "Échec du build"
success "Application construite"

# Préparer les fichiers statiques
echo ""
echo "📁 Préparation des fichiers statiques pour standalone..."
if [ ! -d ".next/standalone" ]; then
    error "Le dossier .next/standalone n'existe pas. Le build a peut-être échoué."
fi

# Copier les fichiers statiques
mkdir -p .next/standalone/.next/static
mkdir -p .next/standalone/public

if [ -d ".next/static" ]; then
    cp -r .next/static .next/standalone/.next/static || warning "Impossible de copier .next/static"
    success "Fichiers statiques Next.js copiés"
else
    warning ".next/static n'existe pas (normal si aucun asset statique)"
fi

if [ -d "public" ]; then
    cp -r public .next/standalone/public || warning "Impossible de copier public"
    success "Dossier public copié"
fi

# Créer le dossier logs
mkdir -p logs
success "Dossier logs créé"

echo ""
echo "=========================================="
success "✨ Déploiement préparé avec succès!"
echo ""
echo "📋 Prochaines étapes:"
echo ""
echo "1. Si vous utilisez PM2:"
echo "   pm2 start ecosystem.config.js --env production"
echo "   pm2 save"
echo ""
echo "2. Si vous utilisez le script start.sh:"
echo "   chmod +x start.sh"
echo "   ./start.sh"
echo ""
echo "3. Pour redémarrer une application PM2 existante:"
echo "   pm2 reload kaika-app"
echo ""
echo "4. Vérifier les logs:"
echo "   pm2 logs kaika-app"
echo ""

# Demander si on veut redémarrer PM2 (si disponible)
if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "kaika-app"; then
        read -p "Redémarrer l'application PM2 maintenant? (o/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Oo]$ ]]; then
            echo "🔄 Redémarrage de l'application PM2..."
            pm2 reload kaika-app || pm2 restart kaika-app
            success "Application redémarrée"
            pm2 status
        fi
    fi
fi











