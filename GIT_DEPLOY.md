# 🚀 Déploiement via Git

Ce guide explique comment déployer votre application Kaika en utilisant Git directement sur le serveur.

## 📋 Méthode 1 : Déploiement manuel via Git Pull (Recommandé)

### Sur votre serveur Hostinger

1. **Connectez-vous en SSH** :
   ```bash
   ssh votre-utilisateur@votre-serveur
   ```

2. **Allez dans le dossier de l'application** :
   ```bash
   cd /var/www/kaika-app
   # ou
   cd ~/kaika-app
   ```

3. **Exécutez le script de déploiement automatique** :
   ```bash
   ./deploy-from-git.sh
   ```

   Ce script va automatiquement :
   - ✅ Faire un `git pull` pour récupérer les dernières modifications
   - ✅ Installer les nouvelles dépendances
   - ✅ Builder l'application
   - ✅ Redémarrer PM2

### Workflow complet

**Sur votre machine locale** (après avoir fait vos modifications) :
```bash
git add .
git commit -m "Votre message de commit"
git push origin main
```

**Sur le serveur** :
```bash
cd /var/www/kaika-app
./deploy-from-git.sh
```

C'est tout ! 🎉

---

## 📋 Méthode 2 : Déploiement automatique avec Git Hook

Si vous voulez que le déploiement se fasse automatiquement à chaque `git push`, vous pouvez configurer un hook git.

### Configuration du hook post-receive

**Sur le serveur** :

1. **Créer un repository bare (optionnel, pour un workflow plus avancé)** :
   ```bash
   cd /var/www
   git clone --bare https://github.com/KaikaApp/web.git kaika-app.git
   ```

2. **Cloner le repository de travail** :
   ```bash
   git clone /var/www/kaika-app.git kaika-app
   cd kaika-app
   ```

3. **Créer le hook post-receive** :
   ```bash
   cd /var/www/kaika-app.git/hooks
   nano post-receive
   ```

4. **Ajouter ce contenu** :
   ```bash
   #!/bin/bash
   cd /var/www/kaika-app
   unset GIT_DIR
   ./deploy-from-git.sh
   ```

5. **Rendre le hook exécutable** :
   ```bash
   chmod +x post-receive
   ```

6. **Configurer le remote sur votre machine locale** :
   ```bash
   git remote add production ssh://votre-utilisateur@votre-serveur/var/www/kaika-app.git
   ```

7. **Déployer** :
   ```bash
   git push production main
   ```

---

## 📋 Méthode 3 : Simple Git Pull + Deploy

Si vous préférez garder le contrôle manuel :

```bash
# Sur le serveur
cd /var/www/kaika-app
git pull origin main
./deploy.sh
pm2 reload kaika-app
```

---

## 🔍 Vérifications après déploiement

```bash
# Vérifier le statut PM2
pm2 status

# Voir les logs
pm2 logs kaika-app --lines 50

# Tester l'application
curl http://localhost:3000

# Vérifier les erreurs
pm2 logs kaika-app --err --lines 20
```

---

## 🆘 En cas de problème

### Le script ne s'exécute pas
```bash
chmod +x deploy-from-git.sh
```

### Erreur de permissions git
```bash
# Vérifier les permissions
ls -la .git

# Si nécessaire, corriger
chown -R $USER:$USER .git
```

### Le build échoue
```bash
# Vérifier les logs de build
npm run build

# Vérifier les dépendances
npm install
```

### PM2 ne redémarre pas
```bash
# Redémarrer manuellement
pm2 restart kaika-app

# Ou relancer complètement
pm2 delete kaika-app
pm2 start ecosystem.config.js --env production
pm2 save
```

---

## 💡 Astuce : Alias Git

Vous pouvez créer un alias pour simplifier le déploiement :

```bash
# Sur le serveur
echo 'alias deploy="cd /var/www/kaika-app && ./deploy-from-git.sh"' >> ~/.bashrc
source ~/.bashrc

# Ensuite, vous pouvez simplement taper :
deploy
```












