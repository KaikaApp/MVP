# 🔧 Correction de l'Erreur de Schéma Supabase

## Problème

L'erreur suivante apparaît dans les logs :
```
Could not find the 'display_name' column of 'user_profiles' in the schema cache
```

Cela signifie que le cache du schéma PostgREST de Supabase n'est pas à jour.

## Solution 1 : Rebuild Schema Cache (Recommandé)

### Via le Dashboard Supabase

1. **Connectez-vous à votre dashboard Supabase** : https://supabase.com/dashboard

2. **Allez dans Settings → API**

3. **Trouvez la section "Schema Cache"** ou **"PostgREST"**

4. **Cliquez sur "Rebuild Schema Cache"** ou **"Refresh Schema"**

5. Attendez quelques secondes que le cache soit reconstruit

### Via l'API (Alternative)

Si vous avez accès à l'API Supabase, vous pouvez forcer le rafraîchissement :

```bash
# Remplacer YOUR_PROJECT_REF et YOUR_SERVICE_ROLE_KEY
curl -X POST \
  'https://YOUR_PROJECT_REF.supabase.co/rest/v1/rpc/refresh_schema_cache' \
  -H 'apikey: YOUR_SERVICE_ROLE_KEY' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY'
```

## Solution 2 : Vérifier que la colonne existe

### Vérification dans Supabase

1. **Allez dans Table Editor → user_profiles**

2. **Vérifiez que la colonne `display_name` existe**

3. **Si elle n'existe pas**, exécutez cette migration SQL dans l'éditeur SQL :

```sql
-- Vérifier si la colonne existe
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
AND column_name = 'display_name';

-- Si la colonne n'existe pas, l'ajouter
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' 
        AND column_name = 'display_name'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN display_name TEXT;
        RAISE NOTICE 'Colonne display_name ajoutée';
    ELSE
        RAISE NOTICE 'Colonne display_name existe déjà';
    END IF;
END $$;
```

## Solution 3 : Exécuter la migration complète

Si la table `user_profiles` n'a pas été créée correctement, exécutez la migration complète :

1. **Allez dans l'éditeur SQL de Supabase**

2. **Copiez-collez le contenu du fichier** `supabase_migrations/create_user_profiles_table.sql`

3. **Exécutez la migration**

4. **Rebuild Schema Cache** (Solution 1)

## Solution 4 : Redémarrer le projet Supabase

Parfois, un simple redémarrage du projet peut résoudre le problème :

1. **Allez dans Settings → General**

2. **Cliquez sur "Restart Project"** (si disponible)

3. Attendez que le projet redémarre

## Vérification après correction

Après avoir appliqué une des solutions :

1. **Redémarrez votre application** :
   ```bash
   pm2 restart kaika-app
   ```

2. **Vérifiez les logs** :
   ```bash
   pm2 logs kaika-app --lines 20
   ```

3. **L'erreur ne devrait plus apparaître**

## Note sur Node.js 18

L'avertissement concernant Node.js 18 est informatif. Vous pouvez continuer à utiliser Node.js 18, mais il est recommandé de migrer vers Node.js 20+ dans le futur.

Pour mettre à jour Node.js sur votre serveur :

```bash
# Installer Node.js 20 avec NVM
nvm install 20
nvm use 20
nvm alias default 20

# Redémarrer PM2
pm2 restart kaika-app
```

---

**Important** : Après avoir corrigé le schéma, n'oubliez pas de **rebuild le schema cache** dans Supabase, sinon l'erreur persistera.












