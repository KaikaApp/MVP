# 🚀 Guide de Déploiement Kaika App sur Hostinger

## 📋 Prérequis

- Compte Hostinger avec un plan **VPS** ou **Cloud Hosting** (Node.js requis)
- Accès SSH à votre serveur
- Node.js 18+ installé sur le serveur
- Git installé sur le serveur

### Vérification rapide

Avant de commencer, vous pouvez vérifier que tout est prêt localement :

```bash
chmod +x check-deploy.sh
./check-deploy.sh
```

Ce script vérifie :
- ✅ Node.js et npm installés
- ✅ Fichiers de configuration présents
- ✅ Variables d'environnement configurées
- ✅ Dépendances installées

---

## 🔧 Variables d'Environnement Requises

Configurez ces variables dans le panneau Hostinger ou dans un fichier `.env` :

```bash
# SUPABASE - Configuration requise
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-clé-anon-publique

# APPLICATION
NEXT_PUBLIC_APP_URL=https://votredomaine.com
NODE_ENV=production
PORT=3000

# OPTIONNEL - Désactiver l'optimisation d'images si problèmes de mémoire
# DISABLE_IMAGE_OPTIMIZATION=true
```

---

## 📦 Option 1 : Déploiement VPS Hostinger (Recommandé)

### Étape 0 : Configuration du VPS

**Lors de la création du VPS, choisissez :**
- ✅ **OS : Ubuntu 22.04 LTS** ou **Debian 12** (recommandé)
- ✅ **Onglet : Plain OS** (pas besoin de panel de contrôle pour une app Next.js)
- ❌ Évitez les images avec panels (cPanel, Plesk) pour cette application

**Après la création du VPS, vous recevrez :**
- L'adresse IP du serveur
- Le nom d'utilisateur root (ou un utilisateur avec sudo)
- Le mot de passe root (ou une clé SSH)

### Étape 1 : Connexion SSH

```bash
# Connectez-vous avec les identifiants fournis par Hostinger
ssh root@votre-ip-hostinger
# ou
ssh votre-utilisateur@votre-ip-hostinger
```

**Première connexion :** Mettez à jour le système
```bash
# Pour Ubuntu/Debian
apt update && apt upgrade -y

# Installation des outils de base
apt install -y curl wget git build-essential
```

### Étape 2 : Installation de Node.js

```bash
# Installer NVM (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recharger le profil bash
source ~/.bashrc
# ou si ça ne fonctionne pas, reconnectez-vous en SSH

# Installer Node.js 18 LTS (recommandé)
nvm install 18
nvm use 18
nvm alias default 18  # Pour que Node.js soit disponible par défaut

# Vérifier l'installation
node -v  # Devrait afficher v18.x.x
npm -v   # Devrait afficher 9.x.x ou 10.x.x

# Installer PM2 globalement (gestionnaire de processus)
npm install -g pm2

# Vérifier PM2
pm2 -v
```

### Étape 3 : Cloner et configurer le projet

**Choisissez un emplacement pour votre application :**

**Option A : Créer /var/www (recommandé pour production)**
```bash
# Créer le répertoire
mkdir -p /var/www
cd /var/www

# Cloner le projet
git clone votre-repo-git kaika-app
cd kaika-app
```

**Option B : Utiliser le répertoire home (plus simple pour débuter)**
```bash
# Si /var/www n'existe pas, utilisez votre répertoire home
cd ~
mkdir -p projects  # Créer un dossier projets
cd projects

# Cloner le projet
git clone votre-repo-git kaika-app
cd kaika-app
```

**Note :** Si vous utilisez `/var/www`, vous devrez peut-être ajuster les permissions :
```bash
# Si nécessaire, donner les permissions à votre utilisateur
sudo chown -R $USER:$USER /var/www
```

# Copier le fichier d'exemple des variables d'environnement
cp .env.example .env

# Éditer le fichier .env avec vos valeurs
nano .env
# Remplissez toutes les variables (voir section Variables d'Environnement ci-dessus)
```

### Étape 4 : Déploiement automatisé (Recommandé)

Utilisez le script de déploiement qui fait tout automatiquement :

```bash
# Rendre le script exécutable
chmod +x deploy.sh

# Exécuter le script de déploiement
./deploy.sh
```

Ce script va :
- ✅ Vérifier les prérequis (Node.js, npm)
- ✅ Nettoyer les anciens builds
- ✅ Installer les dépendances
- ✅ Construire l'application
- ✅ Préparer les fichiers pour standalone
- ✅ (Optionnel) Redémarrer PM2

### Étape 4 Alternative : Déploiement manuel

Si vous préférez déployer manuellement :

```bash
# Installer les dépendances
npm ci --production=false

# Build en mode production
npm run build

# Préparer les fichiers statiques pour standalone
npm run copy:static

# Créer le dossier logs
mkdir -p logs
```

### Étape 5 : Démarrer avec PM2

```bash
# Démarrer l'application
pm2 start ecosystem.config.js --env production

# Configurer le démarrage automatique
pm2 startup
pm2 save

# Vérifier le statut
pm2 status
pm2 logs kaika-app
```

### Étape 6 : Configurer Nginx (Reverse Proxy)

Créez `/etc/nginx/sites-available/kaika-app` :

```nginx
server {
    listen 80;
    server_name votredomaine.com www.votredomaine.com;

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
    }
}
```

Activez la configuration :

```bash
sudo ln -s /etc/nginx/sites-available/kaika-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Étape 7 : SSL avec Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d votredomaine.com -d www.votredomaine.com
```

---

## 📦 Option 2 : Hostinger Node.js Hosting

Si vous avez un plan Business ou supérieur avec support Node.js :

### Via le panneau hPanel

1. Accédez à **hPanel** → **Avancé** → **Node.js**
2. Créez une nouvelle application Node.js
3. Configurez :
   - **Version Node.js** : 18.x
   - **Point d'entrée** : `start.sh` ou `.next/standalone/server.js`
   - **Port** : 3000

### Upload des fichiers

1. Buildez localement : `npm run build`
2. Préparez les fichiers :
   ```bash
   cp -r .next/static .next/standalone/.next/static
   cp -r public .next/standalone/public
   ```
3. Uploadez via FTP/SFTP :
   - `.next/standalone/` (tout le dossier)
   - `package.json`
   - `start.sh`
   - `.env` (avec vos variables)

---

## 🔄 Mise à Jour de l'Application

### Méthode Automatisée (Recommandée)

```bash
# Sur le serveur VPS
cd /var/www/kaika-app

# Récupérer les dernières modifications
git pull origin main

# Exécuter le script de déploiement (fait tout automatiquement)
./deploy.sh
```

Le script vous demandera si vous voulez redémarrer PM2 automatiquement.

### Méthode Manuelle

```bash
# Sur le serveur VPS
cd /var/www/kaika-app

# Récupérer les dernières modifications
git pull origin main

# Réinstaller les dépendances si nécessaire
npm ci --production=false

# Rebuild
npm run build

# Préparer standalone
npm run copy:static

# Redémarrer
pm2 reload kaika-app
```

---

## 🔍 Commandes Utiles

```bash
# Voir les logs
pm2 logs kaika-app

# Voir le statut
pm2 status

# Redémarrer
pm2 restart kaika-app

# Arrêter
pm2 stop kaika-app

# Monitorer en temps réel
pm2 monit
```

---

## ⚠️ Dépannage

### Erreur de mémoire
Ajoutez `DISABLE_IMAGE_OPTIMIZATION=true` à vos variables d'environnement.

### L'application ne démarre pas
```bash
# Vérifier les logs
pm2 logs kaika-app --lines 100

# Tester manuellement
cd .next/standalone
PORT=3000 node server.js
```

### Problèmes de build
```bash
# Nettoyer et rebuilder
rm -rf .next node_modules
npm ci
npm run build
```

### Problèmes Supabase
Vérifiez que vos variables d'environnement Supabase sont correctes et que votre projet Supabase autorise les requêtes depuis votre domaine Hostinger.

---

## 📞 Support

- [Documentation Hostinger VPS](https://support.hostinger.com/en/collections/2681867-vps)
- [Documentation Next.js Standalone](https://nextjs.org/docs/app/api-reference/config/next-config-js/output#automatically-copying-traced-files)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/usage/quick-start/)



