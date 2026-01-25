# 🔧 Guide de Dépannage - Déploiement Kaika

## Problèmes Courants et Solutions

### ❌ Problème : Le header ne s'affiche pas / Styles manquants

**Causes possibles :**
1. Les fichiers statiques CSS/JS ne sont pas copiés correctement
2. Le build standalone ne contient pas tous les fichiers nécessaires
3. Les variables d'environnement ne sont pas chargées

**Solutions :**

1. **Vérifier que les fichiers statiques sont copiés :**
   ```bash
   ls -la .next/standalone/.next/static
   ls -la .next/standalone/public
   ```

2. **Reconstruire complètement :**
   ```bash
   cd /var/www/web
   rm -rf .next node_modules
   npm ci
   npm run build
   ./deploy-from-git.sh
   ```

3. **Vérifier que le fichier .env est dans standalone :**
   ```bash
   ls -la .next/standalone/.env
   ```

4. **Vérifier les logs PM2 pour les erreurs :**
   ```bash
   pm2 logs kaika-app --lines 50
   ```

---

### ❌ Problème : Impossible d'accéder aux pages /auth/login et /auth/register

**Causes possibles :**
1. Le middleware bloque l'accès
2. Les routes ne sont pas correctement buildées
3. Erreur dans le middleware

**Solutions :**

1. **Vérifier que les routes existent dans le build :**
   ```bash
   ls -la .next/standalone/.next/server/app/(auth)/auth/login/
   ```

2. **Tester directement avec curl :**
   ```bash
   curl -I http://localhost:3000/auth/login
   curl -I http://localhost:3000/auth/register
   ```

3. **Vérifier les variables d'environnement dans le middleware :**
   Le middleware a besoin de `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Vérifiez qu'elles sont bien définies dans `.env` et copiées dans `.next/standalone/.env`

4. **Désactiver temporairement le middleware pour tester :**
   Renommez temporairement `src/middleware.ts` en `src/middleware.ts.bak` et redéployez.

---

### ❌ Problème : Erreur 404 sur toutes les routes

**Causes possibles :**
1. Le serveur Next.js ne démarre pas correctement
2. Les fichiers du build sont corrompus
3. Le port n'est pas le bon

**Solutions :**

1. **Vérifier que PM2 tourne :**
   ```bash
   pm2 status
   pm2 logs kaika-app
   ```

2. **Tester le serveur manuellement :**
   ```bash
   cd .next/standalone
   PORT=3000 node server.js
   ```

3. **Vérifier que le port 3000 est libre :**
   ```bash
   netstat -tulpn | grep 3000
   ```

4. **Vérifier la configuration PM2 :**
   ```bash
   cat ecosystem.config.js
   ```

---

### ❌ Problème : Erreurs de variables d'environnement

**Solutions :**

1. **Vérifier que .env existe et contient les bonnes variables :**
   ```bash
   cat .env
   ```

2. **Vérifier que .env est copié dans standalone :**
   ```bash
   cat .next/standalone/.env
   ```

3. **Redémarrer PM2 après modification de .env :**
   ```bash
   pm2 restart kaika-app
   ```

---

### ❌ Problème : L'application ne démarre pas avec PM2

**Solutions :**

1. **Vérifier les logs d'erreur :**
   ```bash
   pm2 logs kaika-app --err --lines 100
   ```

2. **Vérifier que le chemin dans ecosystem.config.js est correct :**
   Le script doit pointer vers `.next/standalone/server.js` depuis la racine du projet.

3. **Démarrer manuellement pour voir l'erreur :**
   ```bash
   cd .next/standalone
   NODE_ENV=production PORT=3000 node server.js
   ```

4. **Réinstaller PM2 :**
   ```bash
   pm2 delete kaika-app
   pm2 start ecosystem.config.js --env production
   pm2 save
   ```

---

## 🔍 Script de Diagnostic

Utilisez le script de diagnostic pour identifier les problèmes :

```bash
./diagnose-deployment.sh
```

Ce script vérifie :
- ✅ Node.js et npm
- ✅ Fichier .env et variables
- ✅ Structure du build standalone
- ✅ PM2 et statut de l'application
- ✅ Accessibilité des routes
- ✅ Fichiers statiques CSS/JS

---

## 📋 Checklist de Déploiement

Avant de déployer, vérifiez :

- [ ] Le fichier `.env` existe et contient toutes les variables nécessaires
- [ ] `NEXT_PUBLIC_SUPABASE_URL` est défini
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` est défini
- [ ] `NEXT_PUBLIC_SITE_URL` est défini (optionnel mais recommandé)
- [ ] Le build se termine sans erreur
- [ ] Le dossier `.next/standalone` existe après le build
- [ ] Les fichiers statiques sont copiés dans `.next/standalone/.next/static`
- [ ] Le fichier `.env` est copié dans `.next/standalone/.env`
- [ ] PM2 démarre l'application sans erreur
- [ ] Les routes répondent avec HTTP 200

---

## 🆘 Commandes Utiles

```bash
# Voir les logs en temps réel
pm2 logs kaika-app

# Redémarrer l'application
pm2 restart kaika-app

# Voir le statut
pm2 status

# Tester une route
curl http://localhost:3000/auth/login

# Vérifier les processus
ps aux | grep node

# Vérifier les ports
netstat -tulpn | grep 3000

# Nettoyer et reconstruire
rm -rf .next node_modules
npm ci
npm run build
```

---

## 📞 Support

Si le problème persiste après avoir suivi ces étapes :

1. Exécutez le script de diagnostic : `./diagnose-deployment.sh`
2. Copiez les logs PM2 : `pm2 logs kaika-app --lines 100 > logs.txt`
3. Vérifiez les erreurs dans la console du navigateur (F12)
4. Vérifiez les erreurs dans les logs du serveur












