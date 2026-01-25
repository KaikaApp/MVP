# 📚 Guide : user_metadata dans Supabase

## 🔍 Où trouver user_metadata ?

### Option 1 : Via l'interface Supabase Dashboard

1. **Connecte-toi à ton projet Supabase**
2. Va dans **Authentication** → **Users**
3. Clique sur un utilisateur
4. Dans l'onglet **Metadata**, tu verras :
   - `user_metadata` : Données personnalisées (JSON)
   - `app_metadata` : Données système (JSON)

### Option 2 : Via l'API JavaScript

```typescript
const supabase = createClient();
const { data: { user } } = await supabase.auth.getUser();

console.log(user?.user_metadata); // Affiche les métadonnées
```

### Option 3 : Via SQL (limité)

La table `auth.users` n'est pas directement accessible via SQL Editor pour des raisons de sécurité. Tu peux créer une fonction SQL pour y accéder :

```sql
-- Fonction pour voir les métadonnées (à exécuter dans SQL Editor)
CREATE OR REPLACE FUNCTION get_user_metadata(user_uuid UUID)
RETURNS JSONB AS $$
  SELECT raw_user_meta_data FROM auth.users WHERE id = user_uuid;
$$ LANGUAGE sql SECURITY DEFINER;
```

## 🎯 Recommandation : Créer une table `user_profiles`

Pour plus de flexibilité et de contrôle, il est recommandé de créer une table dédiée :

### Avantages :
- ✅ Requêtes SQL plus faciles
- ✅ Indexation possible
- ✅ Relations avec d'autres tables
- ✅ Validation des données
- ✅ Meilleure performance

### Création de la table

Exécute le script SQL dans **Supabase Dashboard** → **SQL Editor** :

```sql
-- Voir le fichier : supabase_migrations/create_user_profiles_table.sql
```

## 🔄 Mise à jour du code

### Option A : Utiliser user_metadata (actuel)

Le code actuel utilise `user_metadata` via :
```typescript
await supabase.auth.updateUser({
  data: {
    first_name: firstName,
    last_name: lastName,
    // ...
  }
});
```

### Option B : Utiliser la table user_profiles (recommandé)

Mets à jour la fonction `handleSaveProfile` pour utiliser la table :

```typescript
const handleSaveProfile = async () => {
  setSavingProfile(true);
  
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setSavingProfile(false);
      return;
    }
    
    // Upsert dans la table user_profiles
    const { error } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: user.id,
        first_name: firstName,
        last_name: lastName,
        display_name: displayName,
        phone: phone,
        address: address,
        city: city,
        postal_code: postalCode,
        country: country,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id'
      });
    
    if (error) {
      console.error('Erreur:', error);
      setSavingProfile(false);
      return;
    }
    
    setSavingProfile(false);
    setSavedProfile(true);
    setTimeout(() => setSavedProfile(false), 2000);
  } catch (error) {
    console.error('Erreur:', error);
    setSavingProfile(false);
  }
};
```

## 📊 Comparaison

| Critère | user_metadata | Table user_profiles |
|---------|---------------|---------------------|
| **Accès SQL** | ❌ Limité | ✅ Complet |
| **Indexation** | ❌ Non | ✅ Oui |
| **Relations** | ❌ Non | ✅ Oui |
| **Validation** | ❌ Non | ✅ Oui |
| **Performance** | ⚠️ Moyen | ✅ Excellent |
| **Simplicité** | ✅ Simple | ⚠️ Plus de code |

## 🚀 Prochaines étapes

1. **Exécute le script SQL** dans Supabase pour créer la table `user_profiles`
2. **Mets à jour le code** pour utiliser la table (Option B)
3. **Teste la sauvegarde** des données de profil













