# Guide de Déploiement avec Nginx pour Next.js Standalone

Ce guide explique comment configurer Nginx pour servir correctement les fichiers statiques Next.js en mode standalone.

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Installation de la configuration Nginx](#installation-de-la-configuration-nginx)
3. [Script de déploiement complet](#script-de-déploiement-complet)
4. [Vérification des fichiers statiques](#vérification-des-fichiers-statiques)
5. [Dépannage](#dépannage)

## 🎯 Vue d'ensemble

L'application Next.js est déployée en mode **standalone**, ce qui signifie que :
- Le serveur Node.js écoute sur le port `3000`
- Les fichiers statiques sont dans `.next/standalone/.next/static`
- Nginx sert de reverse proxy et sert directement les fichiers statiques pour de meilleures performances

### Structure des fichiers

```
.next/standalone/
├── server.js              # Serveur Next.js
├── .next/
│   └── static/           # Fichiers CSS, JS, etc.
└── public/               # Fichiers publics (images, fonts, etc.)
```

## 🔧 Installation de la configuration Nginx

### Étape 1 : Installer la configuration

```bash
# Rendre le script exécutable
chmod +x install-nginx-config.sh

# Installer la configuration (remplacez par votre domaine et chemin)
sudo ./install-nginx-config.sh "kaika.fr www.kaika.fr" "/var/www/kaika-app"
```

**Paramètres :**
- Premier paramètre : Votre domaine (par défaut: `kaika.fr www.kaika.fr`)
- Deuxième paramètre : Chemin absolu vers votre projet (par défaut: répertoire actuel)

### Étape 2 : Vérifier la configuration

```bash
# Tester la syntaxe
sudo nginx -t

# Vérifier le statut
sudo systemctl status nginx
```

### Étape 3 : Configuration manuelle (alternative)

Si vous préférez configurer manuellement :

1. **Copier le fichier de configuration :**
   ```bash
   sudo cp nginx-kaika.conf /etc/nginx/sites-available/kaika
   ```

2. **Modifier la configuration :**
   ```bash
   sudo nano /etc/nginx/sites-available/kaika
   ```
   
   Remplacez :
   - `YOUR_DOMAIN` par votre domaine réel
   - `/path/to/kaika-app` par le chemin absolu de votre projet

3. **Activer la configuration :**
   ```bash
   sudo ln -s /etc/nginx/sites-available/kaika /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

## 🚀 Script de déploiement complet

Le script `deploy-complete.sh` automatise tout le processus de déploiement :

### Utilisation de base

```bash
# Rendre exécutable
chmod +x deploy-complete.sh

# Déploiement complet
./deploy-complete.sh
```

### Options disponibles

```bash
# Ignorer le git pull
./deploy-complete.sh --skip-git

# Ignorer le build (utile pour tests)
./deploy-complete.sh --skip-build

# Ne pas redémarrer PM2
./deploy-complete.sh --skip-pm2

# Ne pas redémarrer Nginx
./deploy-complete.sh --skip-nginx

# Ne pas vérifier la santé après déploiement
./deploy-complete.sh --no-verify

# Combinaison d'options
./deploy-complete.sh --skip-git --skip-nginx
```

### Ce que fait le script

1. ✅ **Git Pull** : Récupère les dernières modifications
2. ✅ **Installation des dépendances** : `npm ci`
3. ✅ **Build** : `npm run build` (mode standalone)
4. ✅ **Copie des fichiers statiques** : Vers `.next/standalone/.next/static`
5. ✅ **Redémarrage PM2** : Reload zero-downtime de l'application
6. ✅ **Redémarrage Nginx** : Recharge la configuration
7. ✅ **Vérification** : Teste que l'application répond correctement

## ✅ Vérification des fichiers statiques

### Utilisation

```bash
# Rendre exécutable
chmod +x verify-static-files.sh

# Exécuter les vérifications
./verify-static-files.sh
```

### Ce que vérifie le script

1. ✅ Structure des fichiers statiques
2. ✅ Application Next.js en cours d'exécution
3. ✅ Accès aux fichiers CSS/JS via Next.js (port 3000)
4. ✅ Accès aux fichiers CSS/JS via Nginx (port 80)
5. ✅ Headers de cache corrects
6. ✅ Fichiers publics (favicon, manifest, etc.)
7. ✅ Configuration Nginx valide

### Exemple de sortie

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 Vérification des Fichiers Statiques Next.js
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Dossier .next/standalone/.next/static existe
✅ Application PM2 en ligne
✅ Application répond sur le port 3000
✅ HTTP 200 - Fichier CSS via Next.js
✅ HTTP 200 - Fichier JS via Next.js
✅ Nginx est actif
✅ HTTP 200 - Fichier CSS via Nginx
✅ Headers de cache présents

📊 Résumé des tests
Tests réussis: 8
Tests échoués: 0

✅ Tous les tests sont passés! 🎉
```

## 🔍 Dépannage

### Les fichiers statiques ne se chargent pas

1. **Vérifier que les fichiers existent :**
   ```bash
   ls -la .next/standalone/.next/static/
   ```

2. **Vérifier les permissions :**
   ```bash
   # Nginx doit pouvoir lire les fichiers
   chmod -R o+r .next/standalone/.next/static
   ```

3. **Vérifier les logs Nginx :**
   ```bash
   sudo tail -f /var/log/nginx/kaika-error.log
   ```

4. **Tester directement via Next.js :**
   ```bash
   curl http://localhost:3000/_next/static/css/
   ```

5. **Tester via Nginx :**
   ```bash
   curl http://localhost/_next/static/css/
   ```

### Erreur 404 sur les fichiers statiques

**Problème :** Les fichiers statiques retournent 404

**Solutions :**

1. **Vérifier que les fichiers sont copiés :**
   ```bash
   # Après le build, les fichiers doivent être copiés
   npm run build
   # Vérifier que copy:static a été exécuté
   ls .next/standalone/.next/static/
   ```

2. **Vérifier le chemin dans la configuration Nginx :**
   ```bash
   sudo nano /etc/nginx/sites-available/kaika
   # Vérifier que $project_root pointe vers le bon chemin
   ```

3. **Vérifier que Nginx peut accéder au dossier :**
   ```bash
   sudo -u www-data ls /path/to/kaika-app/.next/standalone/.next/static/
   ```

### Erreur 403 Forbidden

**Problème :** Nginx retourne 403 Forbidden

**Solution :**
```bash
# Donner les permissions de lecture à Nginx
chmod -R o+r .next/standalone/.next/static
chmod -R o+r .next/standalone/public
```

### Les fichiers sont servis mais sans cache

**Problème :** Les headers de cache ne sont pas présents

**Solution :**
1. Vérifier la configuration Nginx pour les headers `Cache-Control`
2. Vérifier que la directive `add_header` est correctement placée

### L'application ne démarre pas après le déploiement

1. **Vérifier les logs PM2 :**
   ```bash
   pm2 logs kaika-app
   ```

2. **Vérifier que le build a réussi :**
   ```bash
   ls -la .next/standalone/server.js
   ```

3. **Vérifier les variables d'environnement :**
   ```bash
   # Le fichier .env doit être copié dans standalone
   ls -la .next/standalone/.env
   ```

### Nginx ne se recharge pas

```bash
# Tester la configuration
sudo nginx -t

# Si valide, forcer le reload
sudo systemctl reload nginx

# Si le reload échoue, redémarrer
sudo systemctl restart nginx
```

## 📝 Checklist de déploiement

Avant chaque déploiement :

- [ ] Vérifier que Git est à jour
- [ ] Vérifier que le fichier `.env` est configuré
- [ ] Vérifier que PM2 est installé et configuré
- [ ] Vérifier que Nginx est installé et configuré
- [ ] Exécuter `./deploy-complete.sh`
- [ ] Vérifier avec `./verify-static-files.sh`
- [ ] Tester l'application dans le navigateur
- [ ] Vérifier les logs : `pm2 logs kaika-app`

## 🔐 Configuration SSL (optionnel)

Pour ajouter HTTPS avec Let's Encrypt :

```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx

# Obtenir un certificat
sudo certbot --nginx -d kaika.fr -d www.kaika.fr

# Le certificat sera renouvelé automatiquement
```

## 📚 Ressources supplémentaires

- [Documentation Next.js Standalone](https://nextjs.org/docs/pages/api-reference/next-config-js/output#standalone)
- [Documentation Nginx](https://nginx.org/en/docs/)
- [Documentation PM2](https://pm2.keymetrics.io/docs/usage/quick-start/)

## 🆘 Support

Si vous rencontrez des problèmes :

1. Vérifiez les logs : `pm2 logs kaika-app` et `sudo tail -f /var/log/nginx/kaika-error.log`
2. Exécutez le script de vérification : `./verify-static-files.sh`
3. Vérifiez la configuration : `sudo nginx -t`











