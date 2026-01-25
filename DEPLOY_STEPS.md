# 📋 Guide Pas à Pas - Déploiement Hostinger

Suivez ces étapes dans l'ordre sur votre serveur Hostinger.

## ✅ Étape 1 : Cloner votre repository

```bash
# Vous êtes déjà dans /var/www
cd /var/www

# Cloner votre repository (remplacez par votre URL GitHub)
git clone https://github.com/VOTRE-USERNAME/VOTRE-REPO.git kaika-app

# Aller dans le dossier du projet
cd kaika-app

# Vérifier que les fichiers sont bien là
ls -la
```

## ✅ Étape 2 : Installer Node.js (si pas déjà fait)

```bash
# Vérifier si Node.js est installé
node -v

# Si la commande ne fonctionne pas, installez Node.js :
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Installer Node.js 18
nvm install 18
nvm use 18
nvm alias default 18

# Vérifier
node -v  # Doit afficher v18.x.x
npm -v
```

## ✅ Étape 3 : Installer PM2 (gestionnaire de processus)

```bash
npm install -g pm2
pm2 -v  # Vérifier l'installation
```

## ✅ Étape 4 : Configurer les variables d'environnement

```bash
# Vous êtes dans /var/www/kaika-app
cd /var/www/kaika-app

# Copier le fichier d'exemple
cp .env.example .env

# Éditer le fichier .env
nano .env
```

**Dans nano, remplissez ces variables :**
```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-clé-anon-publique
NEXT_PUBLIC_APP_URL=https://votredomaine.com
NEXT_PUBLIC_SITE_URL=https://votredomaine.com
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0
```

**Pour sauvegarder dans nano :**
- Appuyez sur `Ctrl + O` (sauvegarder)
- Appuyez sur `Enter` (confirmer)
- Appuyez sur `Ctrl + X` (quitter)

## ✅ Étape 5 : Installer les dépendances et builder

**Option A : Utiliser le script automatisé (RECOMMANDÉ)**

```bash
# Rendre les scripts exécutables
chmod +x deploy.sh start.sh

# Exécuter le script de déploiement
./deploy.sh
```

**Option B : Faire manuellement**

```bash
# Installer les dépendances
npm ci --production=false

# Builder l'application
npm run build

# Préparer les fichiers statiques
npm run copy:static

# Créer le dossier logs
mkdir -p logs
```

## ✅ Étape 6 : Vérifier que le build a réussi

```bash
# Vérifier que le dossier standalone existe
ls -la .next/standalone

# Devrait afficher un dossier avec server.js dedans
```

## ✅ Étape 7 : Démarrer l'application avec PM2

```bash
# Démarrer l'application
pm2 start ecosystem.config.js --env production

# Configurer PM2 pour démarrer au boot du serveur
pm2 startup
# Exécutez la commande qui s'affiche (commence par sudo env PATH=...)

# Sauvegarder la configuration PM2
pm2 save

# Vérifier le statut
pm2 status

# Voir les logs en temps réel
pm2 logs kaika-app
```

## ✅ Étape 8 : Tester l'application localement

```bash
# Vérifier que l'application écoute sur le port 3000
curl http://localhost:3000

# Ou ouvrir un navigateur et aller sur http://VOTRE-IP:3000
```

## ✅ Étape 9 : Installer et configurer Nginx (Reverse Proxy)

### Installer Nginx

```bash
apt update
apt install -y nginx
```

### Créer la configuration Nginx

```bash
# Créer le fichier de configuration
nano /etc/nginx/sites-available/kaika-app
```

**Collez cette configuration :**

```nginx
server {
    listen 80;
    server_name votredomaine.com www.votredomaine.com;

    # Redirection HTTP vers HTTPS (optionnel pour l'instant)
    # return 301 https://$server_name$request_uri;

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

    # Optimisation pour les fichiers statiques
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache_valid 200 60m;
        add_header Cache-Control "public, immutable";
    }
}
```

**Sauvegarder** (Ctrl+O, Enter, Ctrl+X)

### Activer la configuration

```bash
# Créer un lien symbolique
ln -s /etc/nginx/sites-available/kaika-app /etc/nginx/sites-enabled/

# Tester la configuration Nginx
nginx -t

# Si OK, recharger Nginx
systemctl reload nginx

# Vérifier le statut
systemctl status nginx
```

**⚠️ Important :** Remplacez `votredomaine.com` par votre vrai domaine dans le fichier de configuration.

## ✅ Étape 10 : Configurer SSL avec Let's Encrypt (HTTPS)

```bash
# Installer Certbot
apt install -y certbot python3-certbot-nginx

# Générer le certificat SSL (remplacez par votre domaine)
certbot --nginx -d votredomaine.com -d www.votredomaine.com

# Suivez les instructions à l'écran
# Certbot configurera automatiquement HTTPS
```

**Renouvellement automatique :**
```bash
# Vérifier que le renouvellement automatique est configuré
certbot renew --dry-run
```

## ✅ Étape 11 : Configurer Supabase

Dans votre dashboard Supabase :

1. Allez dans **Settings** → **Authentication** → **URL Configuration**
2. Ajoutez dans **Redirect URLs** :
   - `https://votredomaine.com/auth/callback`
   - `https://www.votredomaine.com/auth/callback`
   - `http://votredomaine.com/auth/callback` (pour les tests)

## ✅ Vérifications finales

```bash
# Vérifier que PM2 tourne
pm2 status

# Vérifier les logs
pm2 logs kaika-app --lines 50

# Vérifier que Nginx tourne
systemctl status nginx

# Vérifier que l'application répond
curl http://localhost:3000
```

## 🔄 Pour mettre à jour l'application plus tard

```bash
cd /var/www/kaika-app

# Récupérer les dernières modifications
git pull origin main

# Redéployer
./deploy.sh

# Redémarrer PM2 (le script vous demandera, sinon manuellement)
pm2 reload kaika-app
```

## 🆘 En cas de problème

### L'application ne démarre pas
```bash
pm2 logs kaika-app --lines 100
```

### Tester manuellement
```bash
cd /var/www/kaika-app/.next/standalone
PORT=3000 node server.js
```

### Vérifier les erreurs de build
```bash
cd /var/www/kaika-app
npm run build
```

### Redémarrer PM2
```bash
pm2 restart kaika-app
```

---

🎉 **Félicitations !** Votre application devrait maintenant être accessible sur votre domaine !












