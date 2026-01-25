#!/bin/bash

# =====================================================
# Script de Vérification avant Déploiement
# =====================================================
# 
# Usage:
#   chmod +x check-deploy.sh
#   ./check-deploy.sh
#
# Ce script vérifie que tout est prêt pour le déploiement

set -e

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

echo -e "${BLUE}🔍 Vérification de la configuration pour Hostinger${NC}"
echo "=========================================="
echo ""

# Fonctions
error() {
    echo -e "${RED}❌ $1${NC}"
    ((ERRORS++))
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Vérifier Node.js
if ! command -v node &> /dev/null; then
    error "Node.js n'est pas installé"
else
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        error "Node.js 18+ requis (version actuelle: $(node -v))"
    else
        success "Node.js $(node -v) installé"
    fi
fi

# Vérifier npm
if ! command -v npm &> /dev/null; then
    error "npm n'est pas installé"
else
    success "npm $(npm -v) installé"
fi

# Vérifier Git
if ! command -v git &> /dev/null; then
    warning "Git n'est pas installé (optionnel mais recommandé)"
else
    success "Git $(git --version | cut -d' ' -f3) installé"
fi

echo ""
info "Vérification des fichiers..."

# Vérifier package.json
if [ ! -f "package.json" ]; then
    error "package.json manquant"
else
    success "package.json présent"
fi

# Vérifier next.config.mjs
if [ ! -f "next.config.mjs" ]; then
    error "next.config.mjs manquant"
else
    success "next.config.mjs présent"
fi

# Vérifier ecosystem.config.js
if [ ! -f "ecosystem.config.js" ]; then
    error "ecosystem.config.js manquant"
else
    success "ecosystem.config.js présent"
fi

# Vérifier .env.example
if [ ! -f ".env.example" ]; then
    warning ".env.example manquant"
else
    success ".env.example présent"
fi

# Vérifier .env
if [ ! -f ".env" ]; then
    warning ".env manquant (sera créé depuis .env.example lors du déploiement)"
else
    success ".env présent"
    
    # Charger les variables d'environnement
    source .env 2>/dev/null || true
    
    # Vérifier les variables essentielles
    echo ""
    info "Vérification des variables d'environnement..."
    
    if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
        error "NEXT_PUBLIC_SUPABASE_URL non défini dans .env"
    elif [[ "$NEXT_PUBLIC_SUPABASE_URL" == *"votre-projet"* ]]; then
        error "NEXT_PUBLIC_SUPABASE_URL contient la valeur d'exemple"
    else
        success "NEXT_PUBLIC_SUPABASE_URL configuré"
    fi
    
    if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
        error "NEXT_PUBLIC_SUPABASE_ANON_KEY non défini dans .env"
    elif [[ "$NEXT_PUBLIC_SUPABASE_ANON_KEY" == *"votre-clé"* ]]; then
        error "NEXT_PUBLIC_SUPABASE_ANON_KEY contient la valeur d'exemple"
    else
        success "NEXT_PUBLIC_SUPABASE_ANON_KEY configuré"
    fi
    
    if [ -z "$NEXT_PUBLIC_APP_URL" ]; then
        warning "NEXT_PUBLIC_APP_URL non défini (utilisez votre domaine)"
    elif [[ "$NEXT_PUBLIC_APP_URL" == *"votredomaine"* ]]; then
        warning "NEXT_PUBLIC_APP_URL contient la valeur d'exemple"
    else
        success "NEXT_PUBLIC_APP_URL configuré: $NEXT_PUBLIC_APP_URL"
    fi
    
    if [ -z "$RESEND_API_KEY" ] || [[ "$RESEND_API_KEY" == *"xxxxx"* ]]; then
        warning "RESEND_API_KEY non configuré (emails désactivés)"
    else
        success "RESEND_API_KEY configuré"
    fi
fi

# Vérifier que les dépendances sont installées
echo ""
info "Vérification des dépendances..."

if [ ! -d "node_modules" ]; then
    warning "node_modules manquant (exécutez: npm install)"
else
    success "node_modules présent"
    
    # Vérifier quelques dépendances clés
    if [ -d "node_modules/next" ]; then
        success "Next.js installé"
    else
        error "Next.js non installé"
    fi
    
    if [ -d "node_modules/@supabase" ]; then
        success "Supabase installé"
    else
        error "Supabase non installé"
    fi
fi

# Vérifier les scripts dans package.json
echo ""
info "Vérification des scripts npm..."

if grep -q '"build"' package.json; then
    success "Script 'build' présent"
else
    error "Script 'build' manquant dans package.json"
fi

if grep -q '"start"' package.json; then
    success "Script 'start' présent"
else
    error "Script 'start' manquant dans package.json"
fi

# Vérifier les permissions des scripts
echo ""
info "Vérification des permissions..."

if [ -f "deploy.sh" ]; then
    if [ -x "deploy.sh" ]; then
        success "deploy.sh est exécutable"
    else
        warning "deploy.sh n'est pas exécutable (exécutez: chmod +x deploy.sh)"
    fi
else
    warning "deploy.sh manquant"
fi

if [ -f "start.sh" ]; then
    if [ -x "start.sh" ]; then
        success "start.sh est exécutable"
    else
        warning "start.sh n'est pas exécutable (exécutez: chmod +x start.sh)"
    fi
else
    warning "start.sh manquant"
fi

# Résumé
echo ""
echo "=========================================="
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✨ Tout est prêt pour le déploiement!${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  $WARNINGS avertissement(s) - Vous pouvez continuer${NC}"
    exit 0
else
    echo -e "${RED}❌ $ERRORS erreur(s) trouvée(s)${NC}"
    if [ $WARNINGS -gt 0 ]; then
        echo -e "${YELLOW}   et $WARNINGS avertissement(s)${NC}"
    fi
    echo ""
    echo "Corrigez les erreurs avant de déployer."
    exit 1
fi












