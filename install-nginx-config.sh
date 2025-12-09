#!/bin/bash

# =====================================================
# Script d'Installation de la Configuration Nginx
# =====================================================
# 
# Ce script installe et configure Nginx pour servir
# correctement les fichiers statiques Next.js.
#
# Usage:
#   chmod +x install-nginx-config.sh
#   sudo ./install-nginx-config.sh [DOMAIN] [PROJECT_PATH]

set -e

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

error() {
    echo -e "${RED}❌ $1${NC}" >&2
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

# Vérifier que nous sommes root
if [ "$EUID" -ne 0 ]; then 
    error "Ce script doit être exécuté en tant que root (utilisez sudo)"
fi

# Paramètres
DOMAIN=${1:-"kaika.fr www.kaika.fr"}
PROJECT_PATH=${2:-$(pwd)}

# Si le script est exécuté depuis le projet, utiliser le chemin absolu
if [ "$PROJECT_PATH" = "." ] || [ "$PROJECT_PATH" = "$(pwd)" ]; then
    PROJECT_PATH=$(pwd)
fi

# Convertir en chemin absolu
PROJECT_PATH=$(realpath "$PROJECT_PATH" 2>/dev/null || echo "$PROJECT_PATH")

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔧 Installation de la Configuration Nginx"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

info "Domaine: $DOMAIN"
info "Chemin du projet: $PROJECT_PATH"
echo ""

# Vérifier que Nginx est installé
if ! command -v nginx &> /dev/null; then
    error "Nginx n'est pas installé. Installez-le d'abord: sudo apt install nginx"
fi

success "Nginx est installé"

# Vérifier que le fichier de configuration existe
# Chercher dans plusieurs emplacements possibles
CONFIG_FILE=""

# 1. Dans le chemin du projet spécifié
if [ -f "$PROJECT_PATH/nginx-kaika.conf" ]; then
    CONFIG_FILE="$PROJECT_PATH/nginx-kaika.conf"
# 2. Dans le répertoire où le script est exécuté
elif [ -f "$(pwd)/nginx-kaika.conf" ]; then
    CONFIG_FILE="$(pwd)/nginx-kaika.conf"
# 3. Dans le répertoire où se trouve le script lui-même
elif [ -f "$(dirname "$(readlink -f "$0" 2>/dev/null || echo "$0")")/nginx-kaika.conf" ]; then
    SCRIPT_DIR="$(dirname "$(readlink -f "$0" 2>/dev/null || echo "$0")")"
    CONFIG_FILE="$SCRIPT_DIR/nginx-kaika.conf"
fi

if [ -z "$CONFIG_FILE" ] || [ ! -f "$CONFIG_FILE" ]; then
    error "Le fichier nginx-kaika.conf n'a pas été trouvé. Cherché dans:
  - $PROJECT_PATH/nginx-kaika.conf
  - $(pwd)/nginx-kaika.conf
  - $(dirname "$(readlink -f "$0" 2>/dev/null || echo "$0")")/nginx-kaika.conf"
fi

info "Fichier de configuration trouvé: $CONFIG_FILE"

# Si le fichier n'est pas dans le répertoire du projet, le copier là-bas pour référence future
if [ "$CONFIG_FILE" != "$PROJECT_PATH/nginx-kaika.conf" ]; then
    if [ ! -d "$PROJECT_PATH" ]; then
        mkdir -p "$PROJECT_PATH"
        info "Répertoire du projet créé: $PROJECT_PATH"
    fi
    cp "$CONFIG_FILE" "$PROJECT_PATH/nginx-kaika.conf"
    info "Fichier de configuration copié vers $PROJECT_PATH pour référence future"
fi

# Créer une sauvegarde si la configuration existe déjà
NGINX_CONFIG="/etc/nginx/sites-available/kaika"
if [ -f "$NGINX_CONFIG" ]; then
    BACKUP_FILE="/etc/nginx/sites-available/kaika.backup.$(date +%Y%m%d_%H%M%S)"
    cp "$NGINX_CONFIG" "$BACKUP_FILE"
    success "Sauvegarde créée: $BACKUP_FILE"
fi

# Lire et modifier le fichier de configuration
info "Création de la configuration Nginx..."

# Créer la configuration avec les bonnes valeurs
sed "s|YOUR_DOMAIN|$DOMAIN|g; s|/path/to/kaika-app|$PROJECT_PATH|g" "$CONFIG_FILE" > /tmp/kaika-nginx.conf

# Copier la configuration
cp /tmp/kaika-nginx.conf "$NGINX_CONFIG"
success "Configuration copiée vers $NGINX_CONFIG"

# Activer la configuration
if [ ! -L "/etc/nginx/sites-enabled/kaika" ]; then
    # Désactiver la configuration par défaut si elle existe
    if [ -L "/etc/nginx/sites-enabled/default" ]; then
        rm /etc/nginx/sites-enabled/default
        info "Configuration par défaut désactivée"
    fi
    
    # Créer le lien symbolique
    ln -s /etc/nginx/sites-available/kaika /etc/nginx/sites-enabled/kaika
    success "Configuration activée"
else
    success "Configuration déjà activée"
fi

# Tester la configuration
info "Test de la configuration Nginx..."
if nginx -t; then
    success "Configuration valide"
else
    error "Configuration invalide - restauration de la sauvegarde si disponible"
    if [ -f "$BACKUP_FILE" ]; then
        cp "$BACKUP_FILE" "$NGINX_CONFIG"
        warning "Configuration restaurée depuis la sauvegarde"
    fi
    exit 1
fi

# Créer les répertoires de logs si nécessaire
mkdir -p /var/log/nginx
touch /var/log/nginx/kaika-access.log
touch /var/log/nginx/kaika-error.log
chown www-data:www-data /var/log/nginx/kaika-*.log 2>/dev/null || true
success "Logs Nginx configurés"

# Vérifier les permissions du projet
info "Vérification des permissions..."
if [ -d "$PROJECT_PATH/.next/standalone/.next/static" ]; then
    # S'assurer que Nginx peut lire les fichiers
    chmod -R o+r "$PROJECT_PATH/.next/standalone/.next/static" 2>/dev/null || true
    success "Permissions vérifiées"
else
    warning "Dossier .next/standalone/.next/static n'existe pas encore"
    info "Il sera créé lors du build"
fi

# Recharger Nginx
info "Rechargement de Nginx..."
if systemctl reload nginx; then
    success "Nginx rechargé avec succès"
else
    warning "Échec du rechargement, tentative de restart..."
    if systemctl restart nginx; then
        success "Nginx redémarré avec succès"
    else
        error "Impossible de redémarrer Nginx"
    fi
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
success "Configuration Nginx installée avec succès!"
echo ""
echo "📋 Prochaines étapes:"
echo ""
echo "1. Vérifiez la configuration:"
echo "   ${BLUE}sudo nginx -t${NC}"
echo ""
echo "2. Testez l'application:"
echo "   ${BLUE}curl http://localhost${NC}"
echo ""
echo "3. Vérifiez les logs:"
echo "   ${BLUE}sudo tail -f /var/log/nginx/kaika-error.log${NC}"
echo ""
echo "4. Si vous avez un domaine, configurez DNS et SSL:"
echo "   ${BLUE}sudo certbot --nginx -d $DOMAIN${NC}"
echo ""
echo "5. Vérifiez les fichiers statiques:"
echo "   ${BLUE}./verify-static-files.sh${NC}"
echo ""

success "Installation terminée! 🎉"
