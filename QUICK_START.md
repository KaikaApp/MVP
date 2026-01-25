# 🚀 Guide de Démarrage Rapide - Déploiement Nginx

## 📦 Fichiers créés

1. **`nginx-kaika.conf`** - Configuration Nginx optimisée
2. **`deploy-complete.sh`** - Script de déploiement complet
3. **`verify-static-files.sh`** - Script de vérification
4. **`install-nginx-config.sh`** - Script d'installation Nginx

## ⚡ Démarrage rapide

### 1. Installer la configuration Nginx

```bash
sudo ./install-nginx-config.sh "votre-domaine.com" "/chemin/vers/votre/projet"
```

### 2. Déployer l'application

```bash
./deploy-complete.sh
```

### 3. Vérifier que tout fonctionne

```bash
./verify-static-files.sh
```

## 📋 Commandes essentielles

```bash
# Déploiement complet
./deploy-complete.sh

# Déploiement sans git pull
./deploy-complete.sh --skip-git

# Vérifier les fichiers statiques
./verify-static-files.sh

# Voir les logs
pm2 logs kaika-app
sudo tail -f /var/log/nginx/kaika-error.log

# Redémarrer manuellement
pm2 reload kaika-app
sudo systemctl reload nginx
```

## 🔧 Configuration

La configuration Nginx sert directement les fichiers statiques depuis :
- `/_next/static/*` → `.next/standalone/.next/static/*`
- `/fonts/*` → `.next/standalone/public/fonts/*`
- `/favicon.ico`, `/manifest.json`, etc. → `.next/standalone/public/*`

Tous les autres chemins sont proxifiés vers Next.js sur le port 3000.

## 📚 Documentation complète

Voir `DEPLOY_NGINX_GUIDE.md` pour la documentation détaillée.











