# Correction de la procédure d'inscription

## Problème identifié

L'erreur "Database error saving new user" se produisait lors de l'inscription via le formulaire `/auth/register`. Le problème venait de la création du profil utilisateur dans la table `user_profiles`.

## Solutions mises en place

### 1. Route API pour créer le profil (`/api/auth/create-profile`)

Une nouvelle route API a été créée pour gérer la création du profil utilisateur côté serveur. Cette route :
- Vérifie que l'utilisateur est authentifié
- Vérifie si le profil existe déjà
- Crée le profil si nécessaire
- Gère les erreurs de conflit (profil déjà existant)

**Fichier créé :** `src/app/api/auth/create-profile/route.ts`

### 2. Amélioration de la fonction `signUp`

La fonction `signUp` dans `src/lib/stores/auth.ts` a été améliorée pour :
- Attendre que le trigger Supabase s'exécute (500ms)
- Vérifier si le profil utilisateur existe
- Appeler la route API `/api/auth/create-profile` si le profil n'existe pas
- Ne pas bloquer l'inscription si la création du profil échoue (non critique)

### 3. Amélioration de la migration SQL

La migration `supabase_migrations/create_user_profiles_table.sql` a été améliorée :
- La fonction `handle_new_user()` utilise `SECURITY DEFINER` pour contourner RLS
- Gestion d'erreur avec bloc `EXCEPTION`
- Utilisation de `ON CONFLICT DO NOTHING` pour éviter les doublons
- Le trigger peut être recréé sans erreur (`DROP TRIGGER IF EXISTS`)

### 4. Amélioration du callback OAuth

Le callback OAuth (`src/app/(auth)/auth/callback/route.ts`) vérifie maintenant et crée le profil si nécessaire, au cas où le trigger n'aurait pas fonctionné pour les utilisateurs OAuth.

## Architecture de la solution

```
Inscription utilisateur
    ↓
Supabase auth.signUp()
    ↓
Trigger handle_new_user() (automatique)
    ↓
Vérification côté client (après 500ms)
    ↓
Si profil n'existe pas → Route API /api/auth/create-profile
    ↓
Profil créé avec succès
```

## Prochaines étapes

1. **Réexécuter la migration SQL dans Supabase :**
   - Aller dans l'éditeur SQL de Supabase
   - Exécuter le contenu de `supabase_migrations/create_user_profiles_table.sql`
   - Cela mettra à jour le trigger et la fonction

2. **Tester l'inscription :**
   - Aller sur `/auth/register`
   - Créer un nouveau compte
   - Vérifier dans la console du navigateur qu'il n'y a pas d'erreurs
   - Vérifier dans Supabase que le profil a été créé dans la table `user_profiles`

3. **Vérifier les logs :**
   - Console du navigateur : messages de log pour le suivi
   - Logs Supabase : vérifier les warnings éventuels du trigger

## Points importants

- **Double sécurité :** Le trigger crée automatiquement le profil, mais si cela échoue, la route API prend le relais
- **Non bloquant :** Si la création du profil échoue, l'inscription réussit quand même (le profil pourra être créé plus tard)
- **RLS :** Les politiques RLS sont respectées, mais la fonction `handle_new_user()` les contourne grâce à `SECURITY DEFINER`
- **OAuth :** Les utilisateurs OAuth bénéficient aussi de cette vérification dans le callback

## Dépannage

Si l'erreur persiste :

1. Vérifier que la table `user_profiles` existe dans Supabase
2. Vérifier que le trigger `on_auth_user_created` existe et est actif
3. Vérifier les logs Supabase pour voir les warnings du trigger
4. Vérifier la console du navigateur pour les erreurs détaillées
5. Vérifier que les variables d'environnement Supabase sont correctement configurées












