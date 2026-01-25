# 🌟 Configuration de la Question de la Semaine avec Gemini

## 📋 Vue d'ensemble

Le système génère automatiquement une question introspective chaque semaine grâce à l'IA Gemini de Google.

## 🔧 Configuration

### 1. Variables d'environnement

Ajoutez ces variables dans `.env.local` :

```bash
# Clé API Gemini (Google AI Studio)
GEMINI_API_KEY=votre-clé-gemini

# Secret pour sécuriser les appels cron
CRON_SECRET=un-secret-aléatoire-long

# Service Role Key Supabase (pour les opérations admin)
SUPABASE_SERVICE_ROLE_KEY=votre-service-role-key
```

### 2. Obtenir la clé Gemini

1. Allez sur [Google AI Studio](https://aistudio.google.com/)
2. Connectez-vous avec votre compte Google
3. Cliquez sur "Get API Key" > "Create API key"
4. Copiez la clé générée

### 3. Générer un CRON_SECRET

```bash
# Générer un secret aléatoire
openssl rand -base64 32
```

---

## 🚀 Utilisation

### Génération manuelle

```bash
# Rendre le script exécutable
chmod +x scripts/generate-weekly-question.sh

# Générer et activer pour CETTE semaine
./scripts/generate-weekly-question.sh current

# Générer pour la semaine prochaine
./scripts/generate-weekly-question.sh next

# Activer la question de cette semaine (si déjà existante)
./scripts/generate-weekly-question.sh activate

# Simuler le cron job complet
./scripts/generate-weekly-question.sh cron
```

### API Endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/fables/weekly-question` | Récupérer la question active |
| `POST` | `/api/fables/weekly-question` | Générer une nouvelle question |
| `PUT` | `/api/fables/weekly-question` | Activer la question de la semaine |
| `POST` | `/api/cron/weekly-question` | Cron job complet (activer + générer) |

---

## ⏰ Automatisation

### Option A : Vercel Cron (Recommandé si déployé sur Vercel)

Le fichier `vercel.json` est déjà configuré pour exécuter le cron chaque lundi à 00:00 UTC :

```json
{
  "crons": [
    {
      "path": "/api/cron/weekly-question",
      "schedule": "0 0 * * 1"
    }
  ]
}
```

### Option B : cron-job.org (Gratuit)

1. Créez un compte sur [cron-job.org](https://cron-job.org/)
2. Créez un nouveau cron job :
   - **URL** : `https://votre-domaine.com/api/cron/weekly-question`
   - **Méthode** : POST
   - **Headers** : `Authorization: Bearer <CRON_SECRET>`
   - **Schedule** : Chaque lundi à 00:00

### Option C : GitHub Actions

Créez `.github/workflows/weekly-question.yml` :

```yaml
name: Weekly Question
on:
  schedule:
    - cron: '0 0 * * 1'  # Chaque lundi à 00:00 UTC
  workflow_dispatch:  # Permet l'exécution manuelle

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger weekly question
        run: |
          curl -X POST "${{ secrets.APP_URL }}/api/cron/weekly-question" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" \
            -H "Content-Type: application/json"
```

---

## 🤖 Fonctionnement de Gemini

Le prompt utilisé génère des questions :
- **Introspectives** et émotionnelles
- **Poétiques** et inspirantes
- **Ouvertes** à l'interprétation créative
- **Bienveillantes** et non-jugeantes

### Thèmes couverts :
- L'amour et les relations
- Le temps qui passe
- Les rêves et aspirations
- La nature et les saisons
- Les souvenirs d'enfance
- La créativité et l'imagination
- La résilience et la force intérieure
- La gratitude et les petits bonheurs
- Les chemins non empruntés
- L'acceptation de soi

### Exemples de questions générées :
- "Si l'amour devait te parler aujourd'hui, que dirait-il ?"
- "Quelle couleur a ton silence intérieur ?"
- "Si tes rêves d'enfant te voyaient aujourd'hui, que penseraient-ils ?"
- "Quel objet garde le secret de ton cœur ?"

---

## 🔄 Flow de la semaine

```
Lundi 00:00 UTC
    │
    ▼
┌──────────────────────────────┐
│  1. Désactiver l'ancienne    │
│     question                 │
└──────────────────────────────┘
    │
    ▼
┌──────────────────────────────┐
│  2. Activer la question      │
│     de cette semaine         │
│     (ou en créer une si      │
│     elle n'existe pas)       │
└──────────────────────────────┘
    │
    ▼
┌──────────────────────────────┐
│  3. Générer la question      │
│     pour la semaine          │
│     prochaine (avec Gemini)  │
└──────────────────────────────┘
    │
    ▼
Nouvelle question visible pour la communauté ✨
```

---

## 🐛 Dépannage

### "GEMINI_API_KEY non configurée"
Vérifiez que la variable est bien définie dans `.env.local`

### "Non autorisé" (401)
Le header `Authorization` est manquant ou incorrect

### "Une question existe déjà pour cette semaine" (409)
Normal si vous essayez de générer deux fois pour la même semaine

### Aucune question active
Exécutez `./scripts/generate-weekly-question.sh current` pour en créer une




