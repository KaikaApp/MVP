#!/bin/bash

# =====================================================
# Script de Déploiement Automatisé via Git
# =====================================================
# 
# Usage sur le serveur:
#   chmod +x deploy-from-git.sh
#   ./deploy-from-git.sh
#
# Ou utiliser comme hook git post-receive
# Ce script :
# 1. Récupère les dernières modifications depuis git
# 2. Installe les nouvelles dépendances
# 3. Construit l'application
# 4. Redémarre PM2

set -e

echo "🚀 Déploiement automatique via Git"
echo "===================================="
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

# Vérifier que nous sommes dans un repository git
if [ ! -d ".git" ]; then
    error "Ce script doit être exécuté dans un repository git"
fi

# Vérifier que Node.js est installé
if ! command -v node &> /dev/null; then
    error "Node.js n'est pas installé. Installez Node.js 18+ pour continuer."
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error "Node.js version 18+ est requis. Version actuelle: $(node -v)"
fi

success "Node.js $(node -v) détecté"

# Étape 1 : Récupérer les dernières modifications
echo ""
echo "📥 Récupération des dernières modifications depuis git..."
git fetch origin main || warning "Impossible de récupérer depuis git (peut-être déjà à jour)"
git pull origin main || error "Échec du git pull"

# Vérifier s'il y a eu des changements
if [ -n "$(git diff HEAD@{1} HEAD --name-only 2>/dev/null)" ]; then
    success "Nouvelles modifications récupérées"
    git diff HEAD@{1} HEAD --name-only 2>/dev/null | head -10
    echo ""
else
    warning "Aucune nouvelle modification détectée"
fi

# Vérifier que le fichier .env existe
if [ ! -f ".env" ]; then
    warning "Le fichier .env n'existe pas."
    if [ -f ".env.example" ]; then
        echo "Création du fichier .env à partir de .env.example..."
        cp .env.example .env
        warning "⚠️  IMPORTANT: Modifiez le fichier .env avec vos valeurs réelles."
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

# Étape 2 : Nettoyer les anciens builds
echo ""
echo "🧹 Nettoyage des anciens builds..."
rm -rf .next
success "Anciens builds nettoyés"

# Étape 3 : Installer les dépendances
echo ""
echo "📦 Installation des dépendances..."
npm ci --production=false || error "Échec de l'installation des dépendances"
success "Dépendances installées"

# Étape 4 : Build de l'application
echo ""
echo "🔨 Construction de l'application en mode production..."
export NODE_ENV=production
npm run build || error "Échec du build"
success "Application construite"

# Étape 5 : Préparer les fichiers statiques pour standalone
echo ""
echo "📁 Préparation des fichiers statiques pour standalone..."
if [ ! -d ".next/standalone" ]; then
    error "Le dossier .next/standalone n'existe pas. Le build a peut-être échoué."
fi

# Copier les fichiers statiques Next.js
if [ -d ".next/static" ]; then
    mkdir -p .next/standalone/.next/static
    cp -r .next/static/* .next/standalone/.next/static/ || warning "Impossible de copier .next/static"
    success "Fichiers statiques Next.js copiés"
else
    warning ".next/static n'existe pas (normal si aucun asset statique)"
fi

# Copier le dossier public
if [ -d "public" ]; then
    mkdir -p .next/standalone/public
    cp -r public/* .next/standalone/public/ || warning "Impossible de copier public"
    success "Dossier public copié"
fi

# IMPORTANT: Copier le fichier .env dans le dossier standalone
if [ -f ".env" ]; then
    cp .env .next/standalone/.env || warning "Impossible de copier .env"
    success "Fichier .env copié dans standalone"
fi

# IMPORTANT: Copier node_modules si nécessaire (pour les dépendances natives)
# Next.js standalone devrait déjà les inclure, mais on vérifie
if [ ! -d ".next/standalone/node_modules" ]; then
    warning "node_modules manquant dans standalone, vérification..."
    # Next.js devrait gérer cela automatiquement
fi

# Créer le dossier logs
mkdir -p logs
success "Dossier logs créé"

# Vérifier la structure du dossier standalone
echo ""
echo "🔍 Vérification de la structure standalone..."
if [ -f ".next/standalone/server.js" ]; then
    success "server.js trouvé dans standalone"
else
    error "server.js manquant dans .next/standalone"
fi

if [ -d ".next/standalone/.next" ]; then
    success "Dossier .next trouvé dans standalone"
else
    error "Dossier .next manquant dans standalone"
fi

# Étape 6 : Redémarrer PM2 (si disponible)
echo ""
if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "kaika-app"; then
        echo "🔄 Redémarrage de l'application PM2..."
        pm2 reload kaika-app || pm2 restart kaika-app
        success "Application redémarrée"
        pm2 status
    else
        warning "L'application PM2 'kaika-app' n'est pas en cours d'exécution"
        echo "Pour démarrer l'application:"
        echo "  pm2 start ecosystem.config.js --env production"
        echo "  pm2 save"
    fi
else
    warning "PM2 n'est pas installé. L'application n'a pas été redémarrée automatiquement."
fi

echo ""
echo "===================================="
success "✨ Déploiement terminé avec succès!"
echo ""
echo "📋 Vérifications:"
echo "   - Vérifiez les logs: pm2 logs kaika-app"
echo "   - Vérifiez le statut: pm2 status"
echo "   - Testez l'application: curl http://localhost:3000"
echo "   - Vérifiez les routes: curl http://localhost:3000/auth/login"
echo ""











