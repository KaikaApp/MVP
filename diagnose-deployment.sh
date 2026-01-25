#!/bin/bash

# =====================================================
# Script de Diagnostic pour le Déploiement
# =====================================================
# 
# Usage:
#   chmod +x diagnose-deployment.sh
#   ./diagnose-deployment.sh

set -e

echo "🔍 Diagnostic du Déploiement Kaika"
echo "==================================="
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# 1. Vérifier Node.js
echo "1. Vérification de Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    success "Node.js installé: $NODE_VERSION"
else
    error "Node.js n'est pas installé"
fi

# 2. Vérifier npm
echo ""
echo "2. Vérification de npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    success "npm installé: $NPM_VERSION"
else
    error "npm n'est pas installé"
fi

# 3. Vérifier le fichier .env
echo ""
echo "3. Vérification du fichier .env..."
if [ -f ".env" ]; then
    success "Fichier .env trouvé"
    source .env 2>/dev/null || true
    
    if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
        error "NEXT_PUBLIC_SUPABASE_URL n'est pas défini"
    else
        success "NEXT_PUBLIC_SUPABASE_URL est défini"
    fi
    
    if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
        error "NEXT_PUBLIC_SUPABASE_ANON_KEY n'est pas défini"
    else
        success "NEXT_PUBLIC_SUPABASE_ANON_KEY est défini"
    fi
else
    error "Fichier .env n'existe pas"
fi

# 4. Vérifier le build
echo ""
echo "4. Vérification du build..."
if [ -d ".next/standalone" ]; then
    success "Dossier .next/standalone existe"
    
    if [ -f ".next/standalone/server.js" ]; then
        success "server.js trouvé"
    else
        error "server.js manquant dans standalone"
    fi
    
    if [ -d ".next/standalone/.next" ]; then
        success "Dossier .next trouvé dans standalone"
    else
        error "Dossier .next manquant dans standalone"
    fi
    
    if [ -d ".next/standalone/.next/static" ]; then
        success "Dossier .next/static trouvé dans standalone"
        STATIC_COUNT=$(find .next/standalone/.next/static -type f | wc -l)
        info "Nombre de fichiers statiques: $STATIC_COUNT"
    else
        warning "Dossier .next/static manquant dans standalone"
    fi
    
    if [ -d ".next/standalone/public" ]; then
        success "Dossier public trouvé dans standalone"
    else
        warning "Dossier public manquant dans standalone"
    fi
    
    if [ -f ".next/standalone/.env" ]; then
        success "Fichier .env trouvé dans standalone"
    else
        warning "Fichier .env manquant dans standalone"
    fi
else
    error "Dossier .next/standalone n'existe pas - le build n'a pas été effectué"
fi

# 5. Vérifier PM2
echo ""
echo "5. Vérification de PM2..."
if command -v pm2 &> /dev/null; then
    success "PM2 est installé"
    
    if pm2 list | grep -q "kaika-app"; then
        success "Application PM2 'kaika-app' est en cours d'exécution"
        pm2 status | grep kaika-app
    else
        warning "Application PM2 'kaika-app' n'est pas en cours d'exécution"
    fi
else
    warning "PM2 n'est pas installé"
fi

# 6. Vérifier les routes
echo ""
echo "6. Vérification des routes..."
if command -v curl &> /dev/null; then
    info "Test de la route principale..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        success "Route principale accessible (HTTP $HTTP_CODE)"
    elif [ "$HTTP_CODE" = "000" ]; then
        error "Impossible de se connecter au serveur (vérifiez que l'application tourne)"
    else
        warning "Route principale retourne HTTP $HTTP_CODE"
    fi
    
    info "Test de la route /auth/login..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/auth/login || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        success "Route /auth/login accessible (HTTP $HTTP_CODE)"
    elif [ "$HTTP_CODE" = "000" ]; then
        error "Impossible de se connecter au serveur"
    else
        warning "Route /auth/login retourne HTTP $HTTP_CODE"
    fi
    
    info "Test de la route /auth/register..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/auth/register || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        success "Route /auth/register accessible (HTTP $HTTP_CODE)"
    elif [ "$HTTP_CODE" = "000" ]; then
        error "Impossible de se connecter au serveur"
    else
        warning "Route /auth/register retourne HTTP $HTTP_CODE"
    fi
else
    warning "curl n'est pas installé - impossible de tester les routes"
fi

# 7. Vérifier les logs PM2
echo ""
echo "7. Dernières erreurs dans les logs PM2..."
if command -v pm2 &> /dev/null && pm2 list | grep -q "kaika-app"; then
    info "Dernières lignes des logs d'erreur:"
    pm2 logs kaika-app --err --lines 5 --nostream 2>/dev/null || warning "Aucune erreur récente"
fi

# 8. Vérifier les fichiers CSS/JS
echo ""
echo "8. Vérification des fichiers statiques..."
if [ -d ".next/standalone/.next/static" ]; then
    CSS_FILES=$(find .next/standalone/.next/static -name "*.css" | wc -l)
    JS_FILES=$(find .next/standalone/.next/static -name "*.js" | wc -l)
    info "Fichiers CSS trouvés: $CSS_FILES"
    info "Fichiers JS trouvés: $JS_FILES"
    
    if [ "$CSS_FILES" -eq 0 ]; then
        warning "Aucun fichier CSS trouvé - cela pourrait expliquer l'absence de styles"
    fi
    
    if [ "$JS_FILES" -eq 0 ]; then
        warning "Aucun fichier JS trouvé - cela pourrait expliquer les problèmes de fonctionnement"
    fi
fi

echo ""
echo "==================================="
echo "Diagnostic terminé!"
echo ""
echo "💡 Conseils:"
echo "   - Si les routes retournent 404, vérifiez que le build a bien été effectué"
echo "   - Si les styles ne s'affichent pas, vérifiez que .next/static a été copié"
echo "   - Si l'application ne démarre pas, vérifiez les logs: pm2 logs kaika-app"
echo ""












