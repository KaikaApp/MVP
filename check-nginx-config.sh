#!/bin/bash

# =====================================================
# Script de Vérification de la Configuration Nginx
# =====================================================

echo "🔍 Vérification de la Configuration Nginx"
echo "=========================================="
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

# 1. Vérifier si Nginx est installé
echo "1. Vérification de Nginx..."
if command -v nginx &> /dev/null; then
    success "Nginx est installé"
    nginx -v
else
    warning "Nginx n'est pas installé"
fi

# 2. Vérifier la configuration Nginx
echo ""
echo "2. Vérification de la configuration..."
if [ -f "/etc/nginx/sites-available/kaika-app" ]; then
    success "Fichier de configuration trouvé"
    echo ""
    info "Contenu de la configuration:"
    cat /etc/nginx/sites-available/kaika-app
    echo ""
    
    # Vérifier si le lien symbolique existe
    if [ -L "/etc/nginx/sites-enabled/kaika-app" ]; then
        success "Configuration activée (lien symbolique existe)"
    else
        error "Configuration non activée (lien symbolique manquant)"
        info "Pour activer: sudo ln -s /etc/nginx/sites-available/kaika-app /etc/nginx/sites-enabled/"
    fi
else
    warning "Fichier de configuration Nginx non trouvé"
    info "Création d'une configuration recommandée..."
    
    cat > /tmp/kaika-app-nginx.conf << 'EOF'
server {
    listen 80;
    server_name _;  # Remplacez par votre domaine

    # Taille maximale des uploads
    client_max_body_size 10M;

    # Fichiers statiques Next.js - IMPORTANT pour le CSS/JS
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Cache pour les fichiers statiques
        proxy_cache_valid 200 60m;
        add_header Cache-Control "public, immutable";
    }

    # Fichiers publics (images, fonts, etc.)
    location /public {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    # Fonts
    location /fonts {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Toutes les autres routes
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts pour les longues requêtes
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
EOF
    
    info "Configuration recommandée créée dans /tmp/kaika-app-nginx.conf"
    info "Pour l'installer:"
    echo "  sudo cp /tmp/kaika-app-nginx.conf /etc/nginx/sites-available/kaika-app"
    echo "  sudo ln -s /etc/nginx/sites-available/kaika-app /etc/nginx/sites-enabled/"
    echo "  sudo nginx -t"
    echo "  sudo systemctl reload nginx"
fi

# 3. Tester la configuration Nginx
echo ""
echo "3. Test de la configuration Nginx..."
if command -v nginx &> /dev/null; then
    if sudo nginx -t 2>&1 | grep -q "successful"; then
        success "Configuration Nginx valide"
    else
        error "Configuration Nginx invalide"
        sudo nginx -t
    fi
fi

# 4. Vérifier le statut de Nginx
echo ""
echo "4. Statut de Nginx..."
if systemctl is-active --quiet nginx; then
    success "Nginx est actif"
else
    warning "Nginx n'est pas actif"
    info "Pour démarrer: sudo systemctl start nginx"
fi

# 5. Tester l'accès aux fichiers statiques
echo ""
echo "5. Test de l'accès aux fichiers statiques..."
if command -v curl &> /dev/null; then
    # Tester depuis localhost
    info "Test depuis localhost (port 3000)..."
    CSS_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/_next/static/css/ 2>/dev/null || echo "000")
    if [ "$CSS_RESPONSE" = "200" ] || [ "$CSS_RESPONSE" = "404" ]; then
        info "Route /_next/static accessible (HTTP $CSS_RESPONSE)"
    else
        warning "Route /_next/static retourne HTTP $CSS_RESPONSE"
    fi
    
    # Tester via Nginx si configuré
    if systemctl is-active --quiet nginx; then
        info "Test via Nginx (port 80)..."
        NGINX_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/_next/static/css/ 2>/dev/null || echo "000")
        if [ "$NGINX_RESPONSE" = "200" ] || [ "$NGINX_RESPONSE" = "404" ]; then
            info "Nginx sert les fichiers statiques (HTTP $NGINX_RESPONSE)"
        else
            warning "Nginx retourne HTTP $NGINX_RESPONSE pour les fichiers statiques"
        fi
    fi
fi

# 6. Vérifier les permissions
echo ""
echo "6. Vérification des permissions..."
if [ -d ".next/standalone/.next/static" ]; then
    PERMS=$(stat -c "%a" .next/standalone/.next/static 2>/dev/null || stat -f "%OLp" .next/standalone/.next/static 2>/dev/null)
    info "Permissions du dossier static: $PERMS"
    if [ "$PERMS" = "755" ] || [ "$PERMS" = "775" ] || [ "$PERMS" = "777" ]; then
        success "Permissions correctes"
    else
        warning "Permissions peuvent être restrictives"
    fi
fi

echo ""
echo "=========================================="
echo "Vérification terminée!"
echo ""
echo "💡 Si les fichiers statiques ne se chargent pas:"
echo "   1. Vérifiez que Nginx sert correctement /_next/static"
echo "   2. Vérifiez les logs Nginx: sudo tail -f /var/log/nginx/error.log"
echo "   3. Vérifiez les logs PM2: pm2 logs kaika-app"
echo "   4. Testez directement: curl http://localhost:3000/_next/static/css/"
echo ""












