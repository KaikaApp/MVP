# ✨ Kaika - Journal d'Écriture Émotionnelle

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
</p>

Kaika est une application d'écriture émotionnelle premium permettant d'exprimer ses pensées, émotions et réflexions dans un espace privé et élégant.

## 🎯 Fonctionnalités

- 📝 **Journal personnel** - Écris pour toi, capture tes pensées
- 🎭 **Suivi d'humeur** - 10 émotions disponibles avec emojis
- 🔒 **Authentification sécurisée** - Via Supabase Auth
- ✨ **UI Premium** - Design pastel élégant avec animations fluides
- 📱 **Mobile-first** - Responsive et optimisé pour tous les écrans
- 🌿 **Mode Story** - Dialogue guidé (Enfance → Adolescence → Aujourd’hui) + synthèse & export

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+
- Un compte [Supabase](https://supabase.com)

### 1. Installation

```bash
cd "Kaika Web App"
npm install
```

### 2. Configuration Supabase

1. Crée un nouveau projet sur [Supabase](https://supabase.com)
2. Copie le fichier `.env.local.example` en `.env.local`
3. Remplis les variables avec tes clés Supabase :

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Configuration Resend (Emails)

1. Crée un compte sur [Resend](https://resend.com)
2. Génère une clé API dans le dashboard Resend
3. Ajoute les variables suivantes à ton `.env.local` :

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@ton-domaine.com
CONTACT_EMAIL=contact@kaika.app
```

**Note :** 
- `RESEND_FROM_EMAIL` doit être un domaine vérifié dans Resend. Pour le développement, tu peux utiliser `onboarding@resend.dev` (fourni par défaut).
- `CONTACT_EMAIL` est l'adresse qui recevra les messages du formulaire de contact.

### 3bis. Configuration Gemini (Mode Story)

Le **Mode Story** peut générer ses questions via **Gemini** (côté serveur, via `POST /api/story/gemini`).

Ajoute dans ton `.env.local` :

```env
GEMINI_API_KEY=your-gemini-api-key
```

Sans cette variable, l’application utilise un **fallback local** (le chat reste fonctionnel).

### 4. Création de la table

Dans l'éditeur SQL de Supabase, exécute :

```sql
-- Création de la table journal_entries
CREATE TABLE journal_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  mood TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX idx_journal_entries_user_id ON journal_entries(user_id);
CREATE INDEX idx_journal_entries_created_at ON journal_entries(created_at DESC);

-- RLS (Row Level Security)
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

-- Politique : les utilisateurs ne voient que leurs propres entrées
CREATE POLICY "Users can only see their own entries"
  ON journal_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own entries"
  ON journal_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own entries"
  ON journal_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own entries"
  ON journal_entries FOR DELETE
  USING (auth.uid() = user_id);
```

### 5. Lancement

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000) 🎉

## 📁 Structure du projet

```
src/
├── app/
│   ├── (auth)/           # Routes d'authentification
│   │   └── auth/
│   │       ├── login/
│   │       ├── register/
│   │       └── reset-password/
│   ├── (protected)/      # Routes protégées
│   │   ├── dashboard/
│   │   └── journal/
│   │       ├── new/
│   │       └── [id]/
│   │           └── edit/
│   ├── layout.tsx
│   └── page.tsx          # Landing page
├── components/
│   ├── app/              # Composants applicatifs
│   │   ├── animated-page.tsx
│   │   ├── app-shell.tsx
│   │   ├── empty-state.tsx
│   │   ├── entry-card.tsx
│   │   ├── mood-selector.tsx
│   │   └── stats-card.tsx
│   └── ui/               # Composants UI (shadcn-style)
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       └── textarea.tsx
└── lib/
    ├── stores/           # Zustand stores
    │   ├── auth.ts
    │   └── journal.ts
    ├── supabase/         # Clients Supabase
    │   ├── client.ts
    │   ├── middleware.ts
    │   └── server.ts
    ├── types.ts
    └── utils.ts
```

## 🎨 Design System

### Palette de couleurs

| Couleur | Usage |
|---------|-------|
| **Lavender** | Primaire, accents |
| **Peach** | Chaleur, émotions positives |
| **Mint** | Calme, succès |
| **Slate** | Texte, éléments neutres |

### Typographie

Police principale : **Plus Jakarta Sans**

## 🛠️ Technologies

- **Next.js 14** - Framework React avec App Router
- **React 18** - Bibliothèque UI
- **TailwindCSS** - Styling utility-first
- **Framer Motion** - Animations fluides
- **Zustand** - State management léger
- **Supabase** - Backend as a Service (Auth + Database)
- **Resend** - Service d'envoi d'emails transactionnels
- **Lucide React** - Icônes

## 📱 Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/auth/login` | Connexion |
| `/auth/register` | Inscription |
| `/auth/reset-password` | Mot de passe oublié |
| `/dashboard` | Tableau de bord |
| `/journal/new` | Nouvelle entrée |
| `/journal/[id]` | Voir une entrée |
| `/journal/[id]/edit` | Modifier une entrée |
| `/story` | Mode Story (dialogue guidé + arbre de vie + export) |

## 📄 License

MIT © Kaika

---

<p align="center">
  Fait avec 💜 pour ton bien-être
</p>
