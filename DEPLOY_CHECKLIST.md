# ✅ Checklist de Déploiement Hostinger

Utilisez cette checklist pour vous assurer que tout est prêt avant et après le déploiement.

## 🔴 Avant le Déploiement

### Prérequis Serveur
- [ ] Compte Hostinger VPS ou Cloud Hosting avec Node.js activé
- [ ] Accès SSH au serveur
- [ ] Node.js 18+ installé sur le serveur (`node -v`)
- [ ] npm installé (`npm -v`)
- [ ] PM2 installé globalement (`npm install -g pm2`)
- [ ] Git installé sur le serveur

### Configuration Supabase
- [ ] Projet Supabase créé
- [ ] URL du projet copiée (`NEXT_PUBLIC_SUPABASE_URL`)
- [ ] Clé anonyme copiée (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- [ ] Tables créées (journal_entries, user_profiles, binders)
- [ ] Politiques RLS configurées
- [ ] URL de redirection autorisée dans Supabase Auth Settings :
  - [ ] `https://votredomaine.com/auth/callback`
  - [ ] `https://www.votredomaine.com/auth/callback` (si vous utilisez www)

### Configuration Email (Optionnel)
- [ ] Compte Resend créé
- [ ] Domaine vérifié dans Resend (ou utiliser `onboarding@resend.dev` pour tests)
- [ ] Clé API Resend générée (`RESEND_API_KEY`)
- [ ] Email d'expéditeur configuré (`RESEND_FROM_EMAIL`)
- [ ] Email de contact configuré (`CONTACT_EMAIL`)

### Configuration Domaine
- [ ] Domaine pointé vers l'IP du serveur Hostinger
- [ ] DNS configuré correctement (A record)

## 🟡 Déploiement

### Sur le Serveur
- [ ] Projet cloné depuis Git
- [ ] Fichier `.env` créé à partir de `.env.example`
- [ ] Toutes les variables d'environnement remplies dans `.env`
- [ ] Script `deploy.sh` rendu exécutable (`chmod +x deploy.sh`)
- [ ] Script exécuté : `./deploy.sh`
- [ ] Build réussi sans erreurs
- [ ] Dossier `.next/standalone` créé

### Démarrage de l'Application
- [ ] PM2 démarré : `pm2 start ecosystem.config.js --env production`
- [ ] PM2 sauvegardé : `pm2 save`
- [ ] Démarrage automatique configuré : `pm2 startup`
- [ ] Application accessible sur le port 3000 (test local)

### Configuration Nginx (Reverse Proxy)
- [ ] Nginx installé
- [ ] Fichier de configuration créé : `/etc/nginx/sites-available/kaika-app`
- [ ] Configuration activée : `ln -s /etc/nginx/sites-available/kaika-app /etc/nginx/sites-enabled/`
- [ ] Configuration testée : `nginx -t`
- [ ] Nginx rechargé : `systemctl reload nginx`

### Configuration SSL
- [ ] Certbot installé
- [ ] Certificat SSL généré : `certbot --nginx -d votredomaine.com`
- [ ] Certificat renouvelé automatiquement configuré (cron job)
- [ ] Site accessible en HTTPS

## 🟢 Vérifications Post-Déploiement

### Fonctionnalités de Base
- [ ] Site accessible via le domaine
- [ ] HTTPS fonctionne (cadenas vert)
- [ ] Landing page s'affiche correctement
- [ ] Redirection vers Supabase fonctionne

### Authentification
- [ ] Page de connexion accessible
- [ ] Page d'inscription accessible
- [ ] Inscription d'un nouveau compte fonctionne
- [ ] Connexion avec compte existant fonctionne
- [ ] Redirection après connexion fonctionne
- [ ] Déconnexion fonctionne

### Application (après connexion)
- [ ] Dashboard s'affiche
- [ ] Navigation fonctionne
- [ ] Création d'une entrée de journal fonctionne
- [ ] Lecture des entrées fonctionne
- [ ] Modification d'une entrée fonctionne
- [ ] Suppression d'une entrée fonctionne
- [ ] Suivi d'humeur fonctionne

### Emails (si configuré)
- [ ] Email de bienvenue reçu après inscription
- [ ] Email de confirmation de contact reçu
- [ ] Email de notification de connexion reçu (si activé)

### Performance
- [ ] Chargement des pages rapide (< 2s)
- [ ] Images chargées correctement
- [ ] Pas d'erreurs dans la console navigateur
- [ ] Logs PM2 sans erreurs : `pm2 logs kaika-app`

### Sécurité
- [ ] Headers de sécurité présents (X-Frame-Options, etc.)
- [ ] Variables d'environnement ne sont pas exposées
- [ ] Fichier `.env` n'est pas accessible publiquement
- [ ] Base de données Supabase accessible uniquement via API

## 🔧 Maintenance

### Surveillance
- [ ] Monitoring PM2 configuré : `pm2 monit`
- [ ] Logs régulièrement vérifiés : `pm2 logs kaika-app`
- [ ] Utilisation mémoire surveillée
- [ ] Backups de base de données planifiés (via Supabase)

### Mises à Jour
- [ ] Processus de mise à jour documenté
- [ ] Script de mise à jour testé : `./deploy.sh`

## 📝 Notes

Date de déploiement : _______________
Version déployée : _______________
Domaine : _______________
Email de contact technique : _______________

---

**En cas de problème**, consultez le fichier `DEPLOY.md` pour le dépannage.












