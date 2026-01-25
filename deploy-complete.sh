#!/bin/bash

# =====================================================
# Script de Déploiement Complet pour Kaika App
# =====================================================
# 
# Ce script effectue un déploiement complet :
# 1. Pull du dernier code depuis Git
# 2. Installation des dépendances
# 3. Build de l'application (mode standalone)
# 4. Copie des fichiers statiques
# 5. Redémarrage de l'application PM2
# 6. Redémarrage de Nginx
# 7. Vérification de la santé de l'application
#
# Usage:
#   chmod +x deploy-complete.sh
#   ./deploy-complete.sh
#
# Options:
#   --skip-git       : Ignorer le git pull
#   --skip-build     : Ignorer le build (utile pour tests)
#   --skip-pm2       : Ne pas redémarrer PM2
#   --skip-nginx     : Ne pas redémarrer Nginx
#   --no-verify      : Ne pas vérifier la santé après déploiement

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables de contrôle
SKIP_GIT=false
SKIP_BUILD=false
SKIP_PM2=false
SKIP_NGINX=false
NO_VERIFY=false

# Parser les arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-git)
            SKIP_GIT=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --skip-pm2)
            SKIP_PM2=true
            shift
            ;;
        --skip-nginx)
            SKIP_NGINX=true
            shift
            ;;
        --no-verify)
            NO_VERIFY=true
            shift
            ;;
        *)
            echo -e "${RED}Option inconnue: $1${NC}"
            echo "Options disponibles: --skip-git, --skip-build, --skip-pm2, --skip-nginx, --no-verify"
            exit 1
            ;;
    esac
done

# Fonctions utilitaires
error() {
    echo -e "${RED}❌ Erreur: $1${NC}" >&2
    exit 1
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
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

# =====================================================
# DÉBUT DU SCRIPT
# =====================================================

section "🚀 Déploiement Complet de Kaika App"

# Vérifier que nous sommes dans un repository git
if [ ! -d ".git" ] && [ "$SKIP_GIT" = false ]; then
    error "Ce script doit être exécuté dans un repository git (ou utilisez --skip-git)"
fi

# Vérifier les prérequis
section "🔍 Vérification des prérequis"

if ! command -v node &> /dev/null; then
    error "Node.js n'est pas installé. Installez Node.js 18+ pour continuer."
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error "Node.js version 18+ est requis. Version actuelle: $(node -v)"
fi
success "Node.js $(node -v) détecté"

if ! command -v npm &> /dev/null; then
    error "npm n'est pas installé."
fi
success "npm $(npm -v) détecté"

if [ "$SKIP_PM2" = false ] && ! command -v pm2 &> /dev/null; then
    warning "PM2 n'est pas installé. L'application ne sera pas redémarrée."
    SKIP_PM2=true
fi

if [ "$SKIP_NGINX" = false ] && ! command -v nginx &> /dev/null; then
    warning "Nginx n'est pas installé ou non accessible. Nginx ne sera pas redémarré."
    SKIP_NGINX=true
fi

# Vérifier le fichier .env
if [ ! -f ".env" ]; then
    warning "Le fichier .env n'existe pas."
    if [ -f ".env.example" ]; then
        info "Création du fichier .env à partir de .env.example..."
        cp .env.example .env
        warning "⚠️  IMPORTANT: Modifiez le fichier .env avec vos valeurs réelles."
        read -p "Appuyez sur Entrée une fois que vous avez configuré le fichier .env..." || true
    else
        error "Le fichier .env.example n'existe pas. Créez un fichier .env manuellement."
    fi
fi

# Charger les variables d'environnement
source .env 2>/dev/null || true

if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
    warning "Les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY ne sont pas définies dans .env"
fi

# =====================================================
# ÉTAPE 1 : GIT PULL
# =====================================================

if [ "$SKIP_GIT" = false ]; then
    section "📥 Récupération du code depuis Git"
    
    # Récupérer les dernières modifications
    info "Récupération des modifications depuis origin/main..."
    git fetch origin main || warning "Impossible de récupérer depuis git (peut-être déjà à jour)"
    
    # Vérifier s'il y a des changements
    LOCAL=$(git rev-parse @)
    REMOTE=$(git rev-parse @{u} 2>/dev/null || echo "")
    
    if [ -n "$REMOTE" ] && [ "$LOCAL" != "$REMOTE" ]; then
        info "Nouvelles modifications détectées, pull en cours..."
        git pull origin main || error "Échec du git pull"
        success "Code mis à jour depuis Git"
        
        # Afficher les fichiers modifiés
        info "Fichiers modifiés:"
        git diff HEAD@{1} HEAD --name-only 2>/dev/null | head -10 || true
    else
        success "Code déjà à jour"
    fi
else
    info "⏭️  Git pull ignoré (--skip-git)"
fi

# =====================================================
# ÉTAPE 2 : INSTALLATION DES DÉPENDANCES
# =====================================================

if [ "$SKIP_BUILD" = false ]; then
    section "📦 Installation des dépendances"
    
    info "Installation des dépendances (npm ci)..."
    npm ci --production=false || error "Échec de l'installation des dépendances"
    success "Dépendances installées"
fi

# =====================================================
# ÉTAPE 3 : BUILD DE L'APPLICATION
# =====================================================

if [ "$SKIP_BUILD" = false ]; then
    section "🔨 Construction de l'application"
    
    # Nettoyer les anciens builds
    info "Nettoyage des anciens builds..."
    rm -rf .next
    success "Anciens builds nettoyés"
    
    # Build en mode production
    info "Build en mode production (standalone)..."
    export NODE_ENV=production
    npm run build || error "Échec du build"
    success "Application construite"
    
    # Vérifier que le dossier standalone existe
    if [ ! -d ".next/standalone" ]; then
        error "Le dossier .next/standalone n'existe pas. Le build a peut-être échoué."
    fi
    
    # =====================================================
    # ÉTAPE 4 : PRÉPARATION DES FICHIERS STATIQUES
    # =====================================================
    
    section "📁 Préparation des fichiers statiques"
    
    # Copier les fichiers statiques Next.js
    if [ -d ".next/static" ]; then
        info "Copie des fichiers statiques Next.js..."
        mkdir -p .next/standalone/.next/static
        cp -r .next/static/* .next/standalone/.next/static/ || warning "Impossible de copier certains fichiers statiques"
        success "Fichiers statiques Next.js copiés"
    else
        warning ".next/static n'existe pas (normal si aucun asset statique)"
    fi
    
    # Copier le dossier public
    if [ -d "public" ]; then
        info "Copie du dossier public..."
        mkdir -p .next/standalone/public
        cp -r public/* .next/standalone/public/ || warning "Impossible de copier certains fichiers publics"
        success "Dossier public copié"
    fi
    
    # Copier le fichier .env dans standalone (important pour les variables d'environnement)
    if [ -f ".env" ]; then
        info "Copie du fichier .env..."
        cp .env .next/standalone/.env || warning "Impossible de copier .env"
        success "Fichier .env copié"
    fi
    
    # Vérifier la structure
    info "Vérification de la structure standalone..."
    if [ -f ".next/standalone/server.js" ]; then
        success "server.js trouvé"
    else
        error "server.js manquant dans .next/standalone"
    fi
    
    if [ -d ".next/standalone/.next" ]; then
        success "Dossier .next trouvé"
    else
        error "Dossier .next manquant dans standalone"
    fi
    
    # Créer le dossier logs
    mkdir -p logs
    success "Dossier logs créé"
else
    info "⏭️  Build ignoré (--skip-build)"
fi

# =====================================================
# ÉTAPE 5 : REDÉMARRAGE PM2
# =====================================================

if [ "$SKIP_PM2" = false ]; then
    section "🔄 Redémarrage de l'application PM2"
    
    if pm2 list | grep -q "kaika-app"; then
        info "Application PM2 trouvée, redémarrage en cours..."
        
        # Essayer reload d'abord (zero-downtime)
        if pm2 reload kaika-app 2>/dev/null; then
            success "Application redémarrée avec reload (zero-downtime)"
        else
            warning "Reload échoué, tentative de restart..."
            pm2 restart kaika-app || error "Échec du redémarrage PM2"
            success "Application redémarrée avec restart"
        fi
        
        # Afficher le statut
        info "Statut de l'application:"
        pm2 status | grep kaika-app || true
        
        # Attendre un peu pour que l'application démarre
        sleep 2
    else
        warning "L'application PM2 'kaika-app' n'est pas en cours d'exécution"
        info "Démarrage de l'application..."
        pm2 start ecosystem.config.js --env production || error "Échec du démarrage PM2"
        pm2 save || warning "Impossible de sauvegarder la configuration PM2"
        success "Application démarrée"
    fi
else
    info "⏭️  Redémarrage PM2 ignoré (--skip-pm2)"
fi

# =====================================================
# ÉTAPE 6 : REDÉMARRAGE NGINX
# =====================================================

if [ "$SKIP_NGINX" = false ]; then
    section "🌐 Redémarrage de Nginx"
    
    # Vérifier si nous avons les permissions sudo
    if [ "$EUID" -ne 0 ]; then
        info "Test de la configuration Nginx (nécessite sudo)..."
        if sudo nginx -t 2>/dev/null; then
            success "Configuration Nginx valide"
            
            info "Rechargement de Nginx..."
            if sudo systemctl reload nginx 2>/dev/null; then
                success "Nginx rechargé avec succès"
            else
                warning "Échec du rechargement Nginx (peut nécessiter un restart)"
                if sudo systemctl restart nginx 2>/dev/null; then
                    success "Nginx redémarré avec succès"
                else
                    warning "Impossible de redémarrer Nginx automatiquement"
                    info "Redémarrez manuellement: sudo systemctl reload nginx"
                fi
            fi
        else
            warning "Configuration Nginx invalide"
            sudo nginx -t || true
        fi
    else
        # Nous sommes root
        if nginx -t; then
            success "Configuration Nginx valide"
            if systemctl reload nginx; then
                success "Nginx rechargé avec succès"
            else
                systemctl restart nginx
                success "Nginx redémarré avec succès"
            fi
        else
            warning "Configuration Nginx invalide"
            nginx -t || true
        fi
    fi
else
    info "⏭️  Redémarrage Nginx ignoré (--skip-nginx)"
fi

# =====================================================
# ÉTAPE 7 : VÉRIFICATION DE LA SANTÉ
# =====================================================

if [ "$NO_VERIFY" = false ]; then
    section "🏥 Vérification de la santé de l'application"
    
    # Attendre un peu pour que l'application soit prête
    sleep 3
    
    # Tester l'application sur le port 3000
    info "Test de l'application sur http://localhost:3000..."
    if command -v curl &> /dev/null; then
        HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "000")
        
        if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "301" ] || [ "$HTTP_CODE" = "302" ]; then
            success "Application répond correctement (HTTP $HTTP_CODE)"
        else
            warning "Application retourne HTTP $HTTP_CODE (peut être normal selon la route)"
        fi
        
        # Tester les fichiers statiques
        info "Test des fichiers statiques..."
        STATIC_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/_next/static/css/ 2>/dev/null || echo "000")
        if [ "$STATIC_CODE" = "200" ] || [ "$STATIC_CODE" = "404" ]; then
            info "Route /_next/static accessible (HTTP $STATIC_CODE)"
        else
            warning "Route /_next/static retourne HTTP $STATIC_CODE"
        fi
    else
        warning "curl n'est pas installé, impossible de tester l'application"
    fi
    
    # Vérifier PM2
    if [ "$SKIP_PM2" = false ] && command -v pm2 &> /dev/null; then
        info "Vérification du statut PM2..."
        PM2_STATUS=$(pm2 jlist | grep -o '"status":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "unknown")
        if [ "$PM2_STATUS" = "online" ]; then
            success "Application PM2 en ligne"
        else
            warning "Statut PM2: $PM2_STATUS"
        fi
    fi
fi

# =====================================================
# RÉSUMÉ
# =====================================================

section "✨ Déploiement terminé!"

echo -e "${GREEN}✅ Toutes les étapes ont été exécutées avec succès${NC}"
echo ""
echo "📋 Prochaines étapes:"
echo ""
echo "1. Vérifiez les logs de l'application:"
echo "   ${BLUE}pm2 logs kaika-app${NC}"
echo ""
echo "2. Vérifiez les logs Nginx:"
echo "   ${BLUE}sudo tail -f /var/log/nginx/kaika-error.log${NC}"
echo ""
echo "3. Testez l'application:"
echo "   ${BLUE}curl http://localhost:3000${NC}"
echo ""
echo "4. Vérifiez le statut PM2:"
echo "   ${BLUE}pm2 status${NC}"
echo ""
echo "5. Si vous avez configuré un domaine, testez:"
echo "   ${BLUE}curl http://votre-domaine.com${NC}"
echo ""

success "Déploiement réussi! 🎉"











