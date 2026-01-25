#!/bin/bash

# =====================================================
# Script pour mettre à jour la configuration Nginx
# =====================================================

echo "🔧 Mise à jour de la Configuration Nginx"
echo "========================================="
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

error() {
    echo -e "${RED}❌ $1${NC}"
    exit 1
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Vérifier que nous sommes root
if [ "$EUID" -ne 0 ]; then 
    error "Ce script doit être exécuté en tant que root (utilisez sudo)"
fi

# Vérifier que le fichier de configuration existe
if [ ! -f "/etc/nginx/sites-available/kaika-app" ]; then
    error "Le fichier /etc/nginx/sites-available/kaika-app n'existe pas"
fi

# Créer une sauvegarde
BACKUP_FILE="/etc/nginx/sites-available/kaika-app.backup.$(date +%Y%m%d_%H%M%S)"
cp /etc/nginx/sites-available/kaika-app "$BACKUP_FILE"
success "Sauvegarde créée: $BACKUP_FILE"

# Lire le server_name actuel
SERVER_NAME=$(grep -E "^\s*server_name" /etc/nginx/sites-available/kaika-app | head -1 | sed 's/.*server_name\s*\([^;]*\);.*/\1/' | awk '{print $1}')

if [ -z "$SERVER_NAME" ]; then
    SERVER_NAME="kaika.fr www.kaika.fr _"
    warning "Server name non trouvé, utilisation de la valeur par défaut"
fi

success "Server name détecté: $SERVER_NAME"

# Créer la nouvelle configuration
cat > /tmp/kaika-app-nginx.conf << EOF
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name $SERVER_NAME;

    client_max_body_size 10M;

    # IMPORTANT: Fichiers statiques Next.js (CSS/JS) - Doit être AVANT location /
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_valid 200 60m;
        add_header Cache-Control "public, immutable";
        
        # Important: ne pas suivre les redirections
        proxy_redirect off;
    }

    # Fichiers publics (images, fonts, etc.)
    location /public {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_redirect off;
    }

    # Fonts
    location /fonts {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        add_header Cache-Control "public, max-age=31536000, immutable";
        proxy_redirect off;
    }

    # Fichiers statiques Next.js (images optimisées)
    location /_next/image {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_redirect off;
    }

    # Toutes les autres routes
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
EOF

# Copier la nouvelle configuration
cp /tmp/kaika-app-nginx.conf /etc/nginx/sites-available/kaika-app
success "Configuration mise à jour"

# Tester la configuration
echo ""
echo "🧪 Test de la configuration..."
if nginx -t; then
    success "Configuration valide"
else
    error "Configuration invalide - restauration de la sauvegarde"
    cp "$BACKUP_FILE" /etc/nginx/sites-available/kaika-app
    exit 1
fi

# Recharger Nginx
echo ""
echo "🔄 Rechargement de Nginx..."
if systemctl reload nginx; then
    success "Nginx rechargé avec succès"
else
    error "Échec du rechargement de Nginx"
fi

echo ""
echo "========================================="
success "Configuration Nginx mise à jour!"
echo ""
echo "📋 Prochaines étapes:"
echo "   1. Testez l'application: curl -I http://localhost/_next/static/css/"
echo "   2. Vérifiez les logs: sudo tail -f /var/log/nginx/error.log"
echo "   3. Redémarrez l'application si nécessaire: pm2 restart kaika-app"
echo ""












