#!/bin/bash

# =====================================================
# Script de Vérification des Fichiers Statiques
# =====================================================
# 
# Ce script vérifie que tous les fichiers statiques Next.js
# sont correctement servis par Nginx et l'application.
#
# Usage:
#   chmod +x verify-static-files.sh
#   ./verify-static-files.sh

set -e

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

section() {
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
}

# Variables
PROJECT_ROOT=$(pwd)
TESTS_PASSED=0
TESTS_FAILED=0

# Fonction pour tester une URL
test_url() {
    local url=$1
    local description=$2
    local expected_code=${3:-200}
    
    info "Test: $description"
    info "URL: $url"
    
    if ! command -v curl &> /dev/null; then
        warning "curl n'est pas installé, impossible de tester"
        return 1
    fi
    
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")
    CONTENT_TYPE=$(curl -s -I "$url" 2>/dev/null | grep -i "content-type" | cut -d' ' -f2- | tr -d '\r' || echo "")
    
    if [ "$HTTP_CODE" = "$expected_code" ] || [ "$HTTP_CODE" = "200" ]; then
        success "HTTP $HTTP_CODE - $description"
        if [ -n "$CONTENT_TYPE" ]; then
            info "   Content-Type: $CONTENT_TYPE"
        fi
        ((TESTS_PASSED++))
        return 0
    else
        error "HTTP $HTTP_CODE (attendu: $expected_code) - $description"
        ((TESTS_FAILED++))
        return 1
    fi
}

# =====================================================
# DÉBUT DES VÉRIFICATIONS
# =====================================================

section "🔍 Vérification des Fichiers Statiques Next.js"

# 1. Vérifier la structure des fichiers
section "1. Vérification de la structure des fichiers"

if [ -d ".next/standalone/.next/static" ]; then
    success "Dossier .next/standalone/.next/static existe"
    
    # Compter les fichiers
    CSS_COUNT=$(find .next/standalone/.next/static -name "*.css" 2>/dev/null | wc -l || echo "0")
    JS_COUNT=$(find .next/standalone/.next/static -name "*.js" 2>/dev/null | wc -l || echo "0")
    
    info "Fichiers CSS trouvés: $CSS_COUNT"
    info "Fichiers JS trouvés: $JS_COUNT"
    
    if [ "$CSS_COUNT" -gt 0 ] || [ "$JS_COUNT" -gt 0 ]; then
        success "Fichiers statiques présents"
    else
        warning "Aucun fichier CSS/JS trouvé (peut être normal si build récent)"
    fi
else
    error "Dossier .next/standalone/.next/static n'existe pas"
    info "Exécutez d'abord: npm run build"
    exit 1
fi

if [ -d ".next/standalone/public" ]; then
    success "Dossier .next/standalone/public existe"
else
    warning "Dossier .next/standalone/public n'existe pas"
fi

# 2. Vérifier que l'application Next.js est en cours d'exécution
section "2. Vérification de l'application Next.js"

if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "kaika-app"; then
        PM2_STATUS=$(pm2 jlist | grep -o '"status":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "unknown")
        if [ "$PM2_STATUS" = "online" ]; then
            success "Application PM2 en ligne"
        else
            error "Application PM2 n'est pas en ligne (statut: $PM2_STATUS)"
            exit 1
        fi
    else
        warning "Application PM2 'kaika-app' non trouvée"
    fi
fi

# Tester l'application directement
info "Test de l'application sur le port 3000..."
if curl -s -f http://localhost:3000 > /dev/null 2>&1; then
    success "Application répond sur le port 3000"
else
    error "Application ne répond pas sur le port 3000"
    info "Vérifiez: pm2 logs kaika-app"
    exit 1
fi

# 3. Tester les fichiers statiques via l'application Next.js
section "3. Test des fichiers statiques via Next.js (port 3000)"

# Trouver un fichier CSS réel pour le test
CSS_FILE=$(find .next/standalone/.next/static -name "*.css" -type f 2>/dev/null | head -1)
if [ -n "$CSS_FILE" ]; then
    # Extraire le chemin relatif
    RELATIVE_PATH=${CSS_FILE#.next/standalone/.next/static/}
    BUILD_ID=$(echo "$RELATIVE_PATH" | cut -d'/' -f1)
    CSS_NAME=$(basename "$RELATIVE_PATH")
    
    if [ -n "$BUILD_ID" ] && [ -n "$CSS_NAME" ]; then
        CSS_URL="http://localhost:3000/_next/static/$BUILD_ID/$CSS_NAME"
        test_url "$CSS_URL" "Fichier CSS via Next.js" "200"
    fi
fi

# Trouver un fichier JS réel
JS_FILE=$(find .next/standalone/.next/static -name "*.js" -type f 2>/dev/null | head -1)
if [ -n "$JS_FILE" ]; then
    RELATIVE_PATH=${JS_FILE#.next/standalone/.next/static/}
    BUILD_ID=$(echo "$RELATIVE_PATH" | cut -d'/' -f1)
    JS_NAME=$(basename "$RELATIVE_PATH")
    
    if [ -n "$BUILD_ID" ] && [ -n "$JS_NAME" ]; then
        JS_URL="http://localhost:3000/_next/static/$BUILD_ID/$JS_NAME"
        test_url "$JS_URL" "Fichier JS via Next.js" "200"
    fi
fi

# Test de la route générale
test_url "http://localhost:3000/_next/static/" "Route /_next/static/ via Next.js" "200"

# 4. Tester via Nginx (si configuré)
section "4. Test des fichiers statiques via Nginx (port 80)"

if command -v nginx &> /dev/null && systemctl is-active --quiet nginx 2>/dev/null; then
    success "Nginx est actif"
    
    # Tester la route générale
    test_url "http://localhost/_next/static/" "Route /_next/static/ via Nginx" "200"
    
    # Tester avec un fichier réel si disponible
    if [ -n "$CSS_FILE" ] && [ -n "$BUILD_ID" ] && [ -n "$CSS_NAME" ]; then
        CSS_URL_NGINX="http://localhost/_next/static/$BUILD_ID/$CSS_NAME"
        test_url "$CSS_URL_NGINX" "Fichier CSS via Nginx" "200"
    fi
    
    # Vérifier les headers de cache
    if [ -n "$CSS_URL_NGINX" ]; then
        info "Vérification des headers de cache..."
        CACHE_HEADER=$(curl -s -I "$CSS_URL_NGINX" 2>/dev/null | grep -i "cache-control" || echo "")
        if echo "$CACHE_HEADER" | grep -q "immutable\|max-age"; then
            success "Headers de cache présents: $CACHE_HEADER"
        else
            warning "Headers de cache manquants ou incorrects"
        fi
    fi
else
    warning "Nginx n'est pas actif ou non installé"
    info "Les tests via Nginx sont ignorés"
fi

# 5. Vérifier les fichiers publics
section "5. Test des fichiers publics"

if [ -d ".next/standalone/public" ]; then
    # Tester favicon
    if [ -f ".next/standalone/public/favicon.ico" ] || [ -f ".next/standalone/public/icon.svg" ]; then
        test_url "http://localhost:3000/favicon.ico" "Favicon via Next.js" "200"
        
        if systemctl is-active --quiet nginx 2>/dev/null; then
            test_url "http://localhost/favicon.ico" "Favicon via Nginx" "200"
        fi
    fi
    
    # Tester manifest
    if [ -f ".next/standalone/public/manifest.json" ]; then
        test_url "http://localhost:3000/manifest.json" "Manifest via Next.js" "200"
    fi
fi

# 6. Vérifier la configuration Nginx
section "6. Vérification de la configuration Nginx"

if [ -f "/etc/nginx/sites-available/kaika" ] || [ -f "/etc/nginx/sites-available/kaika-app" ]; then
    success "Configuration Nginx trouvée"
    
    # Vérifier si elle est activée
    if [ -L "/etc/nginx/sites-enabled/kaika" ] || [ -L "/etc/nginx/sites-enabled/kaika-app" ]; then
        success "Configuration Nginx activée"
    else
        warning "Configuration Nginx non activée"
        info "Activez avec: sudo ln -s /etc/nginx/sites-available/kaika /etc/nginx/sites-enabled/"
    fi
    
    # Vérifier la syntaxe
    if sudo nginx -t 2>/dev/null; then
        success "Configuration Nginx valide"
    else
        error "Configuration Nginx invalide"
        sudo nginx -t || true
    fi
else
    warning "Configuration Nginx non trouvée"
    info "Créez la configuration avec: sudo ./install-nginx-config.sh"
fi

# =====================================================
# RÉSUMÉ
# =====================================================

section "📊 Résumé des tests"

echo "Tests réussis: $TESTS_PASSED"
echo "Tests échoués: $TESTS_FAILED"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    success "Tous les tests sont passés! 🎉"
    echo ""
    echo "Les fichiers statiques sont correctement configurés et accessibles."
else
    warning "Certains tests ont échoué"
    echo ""
    echo "Vérifiez:"
    echo "  1. Que l'application est en cours d'exécution: pm2 status"
    echo "  2. Que Nginx est configuré correctement: sudo nginx -t"
    echo "  3. Les logs de l'application: pm2 logs kaika-app"
    echo "  4. Les logs Nginx: sudo tail -f /var/log/nginx/error.log"
fi

exit $TESTS_FAILED











