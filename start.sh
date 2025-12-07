#!/bin/bash

# =====================================================
# Script de démarrage pour Hostinger
# =====================================================

set -e

echo "🚀 Démarrage de Kaika App..."

# Charger les variables d'environnement depuis .env si disponible
if [ -f ".env" ]; then
    echo "📝 Chargement des variables d'environnement depuis .env..."
    export $(grep -v '^#' .env | xargs)
fi

# Vérifier que le build existe
if [ ! -d ".next/standalone" ]; then
    echo "❌ Erreur: Le dossier .next/standalone n'existe pas."
    echo "   Exécutez d'abord: npm run build ou ./deploy.sh"
    exit 1
fi

# Copier les fichiers statiques (nécessaire pour standalone)
echo "📁 Vérification des fichiers statiques..."
if [ ! -d ".next/standalone/.next/static" ] && [ -d ".next/static" ]; then
    echo "   Copie de .next/static..."
    cp -r .next/static .next/standalone/.next/static 2>/dev/null || true
fi

if [ ! -d ".next/standalone/public" ] && [ -d "public" ]; then
    echo "   Copie de public..."
    cp -r public .next/standalone/public 2>/dev/null || true
fi

# Créer le dossier logs s'il n'existe pas
mkdir -p logs

# Définir le port et l'hostname (utiliser les variables d'environnement ou valeurs par défaut)
export PORT=${PORT:-3000}
export HOSTNAME=${HOSTNAME:-0.0.0.0}
export NODE_ENV=${NODE_ENV:-production}

echo "✅ Configuration:"
echo "   - Port: $PORT"
echo "   - Hostname: $HOSTNAME"
echo "   - Environment: $NODE_ENV"
echo ""
echo "🌐 Serveur prêt sur http://${HOSTNAME}:${PORT}"
echo ""

# Démarrer le serveur
cd .next/standalone
exec node server.js



