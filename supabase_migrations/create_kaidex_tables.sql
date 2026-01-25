-- ============================================
-- MIGRATION: Tables Kaidex (Bestiaire Symbolique) - Kaika
-- ============================================

-- === TABLE: kaidex_animals ===
-- Catalogue de tous les animaux disponibles dans le bestiaire
CREATE TABLE IF NOT EXISTS kaidex_animals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
    symbolism TEXT NOT NULL, -- Symbolique émotionnelle (ex: courage, renaissance)
    story TEXT NOT NULL, -- Petite histoire/légende poétique
    illustration_url TEXT, -- URL de l'illustration colorée
    silhouette_url TEXT, -- URL de la silhouette (pour animaux non découverts)
    emotion_affinity TEXT NOT NULL, -- Émotion principale associée
    discovery_rules JSONB NOT NULL DEFAULT '[]'::jsonb, -- Règles pour débloquer l'animal
    "order" INTEGER NOT NULL DEFAULT 0, -- Ordre d'affichage dans la collection
    is_active BOOLEAN NOT NULL DEFAULT true, -- Pour désactiver temporairement un animal
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_kaidex_animals_slug ON kaidex_animals(slug);
CREATE INDEX IF NOT EXISTS idx_kaidex_animals_rarity ON kaidex_animals(rarity);
CREATE INDEX IF NOT EXISTS idx_kaidex_animals_emotion ON kaidex_animals(emotion_affinity);
CREATE INDEX IF NOT EXISTS idx_kaidex_animals_order ON kaidex_animals("order");
CREATE INDEX IF NOT EXISTS idx_kaidex_animals_active ON kaidex_animals(is_active);

-- === TABLE: user_kaidex ===
-- Animaux découverts par chaque utilisateur
CREATE TABLE IF NOT EXISTS user_kaidex (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES kaidex_animals(id) ON DELETE CASCADE,
    discovered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    discovery_trigger TEXT, -- Ce qui a déclenché la découverte (ex: "10 notes écrites")
    times_associated INTEGER NOT NULL DEFAULT 0, -- Nombre de fois associé à une note
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, animal_id)
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_kaidex_user_id ON user_kaidex(user_id);
CREATE INDEX IF NOT EXISTS idx_user_kaidex_animal_id ON user_kaidex(animal_id);
CREATE INDEX IF NOT EXISTS idx_user_kaidex_discovered_at ON user_kaidex(discovered_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_kaidex_favorite ON user_kaidex(user_id, is_favorite) WHERE is_favorite = true;

-- === TABLE: note_animal_links ===
-- Associations entre notes et animaux
CREATE TABLE IF NOT EXISTS note_animal_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES kaidex_animals(id) ON DELETE CASCADE,
    note_id UUID NOT NULL, -- ID de la note (peut être daily_entry, binder_note, ou journal_entry)
    note_type TEXT NOT NULL CHECK (note_type IN ('daily_entry', 'binder_note', 'journal_entry')),
    linked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(note_id, note_type) -- Une note ne peut avoir qu'un seul animal associé
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_note_animal_links_user_id ON note_animal_links(user_id);
CREATE INDEX IF NOT EXISTS idx_note_animal_links_animal_id ON note_animal_links(animal_id);
CREATE INDEX IF NOT EXISTS idx_note_animal_links_note ON note_animal_links(note_id, note_type);

-- === TABLE: user_kaidex_stats ===
-- Statistiques utilisateur pour le calcul des découvertes
CREATE TABLE IF NOT EXISTS user_kaidex_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    total_notes INTEGER NOT NULL DEFAULT 0,
    current_streak INTEGER NOT NULL DEFAULT 0, -- Jours consécutifs d'écriture
    longest_streak INTEGER NOT NULL DEFAULT 0, -- Plus longue série
    last_writing_date DATE, -- Dernière date d'écriture
    emotion_counts JSONB NOT NULL DEFAULT '{}'::jsonb, -- Compteur par émotion {"happy": 5, "sad": 3}
    first_note_at TIMESTAMPTZ, -- Date de la première note
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_kaidex_stats_user_id ON user_kaidex_stats(user_id);

-- ============================================
-- TRIGGERS & FONCTIONS
-- ============================================

-- Trigger pour mettre à jour times_associated quand on lie un animal à une note
CREATE OR REPLACE FUNCTION update_animal_association_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE user_kaidex 
        SET times_associated = times_associated + 1,
            updated_at = now()
        WHERE user_id = NEW.user_id AND animal_id = NEW.animal_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE user_kaidex 
        SET times_associated = GREATEST(0, times_associated - 1),
            updated_at = now()
        WHERE user_id = OLD.user_id AND animal_id = OLD.animal_id;
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_animal_association_count ON note_animal_links;
CREATE TRIGGER trigger_update_animal_association_count
AFTER INSERT OR DELETE ON note_animal_links
FOR EACH ROW
EXECUTE FUNCTION update_animal_association_count();

-- Trigger pour updated_at sur kaidex_animals
DROP TRIGGER IF EXISTS trigger_kaidex_animals_updated_at ON kaidex_animals;
CREATE TRIGGER trigger_kaidex_animals_updated_at
BEFORE UPDATE ON kaidex_animals
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger pour updated_at sur user_kaidex
DROP TRIGGER IF EXISTS trigger_user_kaidex_updated_at ON user_kaidex;
CREATE TRIGGER trigger_user_kaidex_updated_at
BEFORE UPDATE ON user_kaidex
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger pour updated_at sur user_kaidex_stats
DROP TRIGGER IF EXISTS trigger_user_kaidex_stats_updated_at ON user_kaidex_stats;
CREATE TRIGGER trigger_user_kaidex_stats_updated_at
BEFORE UPDATE ON user_kaidex_stats
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Activer RLS
ALTER TABLE kaidex_animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_kaidex ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_animal_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_kaidex_stats ENABLE ROW LEVEL SECURITY;

-- === POLICIES: kaidex_animals ===
-- Lecture : tout le monde peut voir les animaux actifs
CREATE POLICY "kaidex_animals_select_policy" ON kaidex_animals
FOR SELECT USING (is_active = true);

-- Modification : réservé aux admins (via service role)

-- === POLICIES: user_kaidex ===
-- Lecture : uniquement ses propres animaux découverts
CREATE POLICY "user_kaidex_select_policy" ON user_kaidex
FOR SELECT USING (auth.uid() = user_id);

-- Insertion : uniquement pour soi-même
CREATE POLICY "user_kaidex_insert_policy" ON user_kaidex
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Modification : uniquement ses propres enregistrements
CREATE POLICY "user_kaidex_update_policy" ON user_kaidex
FOR UPDATE USING (auth.uid() = user_id);

-- Suppression : uniquement ses propres enregistrements
CREATE POLICY "user_kaidex_delete_policy" ON user_kaidex
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: note_animal_links ===
-- Lecture : uniquement ses propres associations
CREATE POLICY "note_animal_links_select_policy" ON note_animal_links
FOR SELECT USING (auth.uid() = user_id);

-- Insertion : uniquement pour soi-même
CREATE POLICY "note_animal_links_insert_policy" ON note_animal_links
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Suppression : uniquement ses propres associations
CREATE POLICY "note_animal_links_delete_policy" ON note_animal_links
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: user_kaidex_stats ===
-- Lecture : uniquement ses propres stats
CREATE POLICY "user_kaidex_stats_select_policy" ON user_kaidex_stats
FOR SELECT USING (auth.uid() = user_id);

-- Insertion : uniquement pour soi-même
CREATE POLICY "user_kaidex_stats_insert_policy" ON user_kaidex_stats
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Modification : uniquement ses propres stats
CREATE POLICY "user_kaidex_stats_update_policy" ON user_kaidex_stats
FOR UPDATE USING (auth.uid() = user_id);

-- ============================================
-- FONCTION: Calcul des statistiques utilisateur
-- ============================================

CREATE OR REPLACE FUNCTION calculate_user_kaidex_stats(p_user_id UUID)
RETURNS void AS $$
DECLARE
    v_total_notes INTEGER;
    v_emotion_counts JSONB;
    v_first_note TIMESTAMPTZ;
    v_last_date DATE;
    v_current_streak INTEGER;
    v_longest_streak INTEGER;
BEGIN
    -- Compter les notes des différentes tables
    SELECT 
        COALESCE(
            (SELECT COUNT(*) FROM daily_entries WHERE user_id = p_user_id), 0
        ) +
        COALESCE(
            (SELECT COUNT(*) FROM binder_notes WHERE user_id = p_user_id), 0
        ) +
        COALESCE(
            (SELECT COUNT(*) FROM journal_entries WHERE user_id = p_user_id), 0
        )
    INTO v_total_notes;
    
    -- Compter les émotions (depuis daily_entries qui ont un champ mood)
    SELECT COALESCE(
        jsonb_object_agg(mood, cnt),
        '{}'::jsonb
    )
    INTO v_emotion_counts
    FROM (
        SELECT mood, COUNT(*) as cnt
        FROM daily_entries
        WHERE user_id = p_user_id AND mood IS NOT NULL
        GROUP BY mood
    ) t;
    
    -- Première note
    SELECT MIN(created_at)
    INTO v_first_note
    FROM (
        SELECT created_at FROM daily_entries WHERE user_id = p_user_id
        UNION ALL
        SELECT created_at FROM binder_notes WHERE user_id = p_user_id
        UNION ALL
        SELECT created_at FROM journal_entries WHERE user_id = p_user_id
    ) all_notes;
    
    -- Dernière date d'écriture
    SELECT MAX(date)::date
    INTO v_last_date
    FROM (
        SELECT date FROM daily_entries WHERE user_id = p_user_id
        UNION ALL
        SELECT created_at::date as date FROM binder_notes WHERE user_id = p_user_id
        UNION ALL
        SELECT created_at::date as date FROM journal_entries WHERE user_id = p_user_id
    ) all_dates;
    
    -- Calcul du streak (simplifié - jours consécutifs)
    -- On vérifie si l'utilisateur a écrit hier ou aujourd'hui
    IF v_last_date >= CURRENT_DATE - INTERVAL '1 day' THEN
        -- Compter les jours consécutifs en arrière
        WITH RECURSIVE streak_days AS (
            SELECT CURRENT_DATE as day, 0 as streak
            UNION ALL
            SELECT sd.day - 1, sd.streak + 1
            FROM streak_days sd
            WHERE EXISTS (
                SELECT 1 FROM daily_entries 
                WHERE user_id = p_user_id AND date = sd.day - 1
            )
            AND sd.streak < 365 -- Limite de sécurité
        )
        SELECT MAX(streak) INTO v_current_streak FROM streak_days;
    ELSE
        v_current_streak := 0;
    END IF;
    
    -- Longest streak (on garde le max entre l'existant et le courant)
    SELECT GREATEST(COALESCE(longest_streak, 0), v_current_streak)
    INTO v_longest_streak
    FROM user_kaidex_stats
    WHERE user_id = p_user_id;
    
    IF v_longest_streak IS NULL THEN
        v_longest_streak := v_current_streak;
    END IF;
    
    -- Upsert des stats
    INSERT INTO user_kaidex_stats (
        user_id, 
        total_notes, 
        current_streak, 
        longest_streak,
        last_writing_date,
        emotion_counts,
        first_note_at
    )
    VALUES (
        p_user_id,
        v_total_notes,
        v_current_streak,
        v_longest_streak,
        v_last_date,
        v_emotion_counts,
        v_first_note
    )
    ON CONFLICT (user_id) DO UPDATE SET
        total_notes = EXCLUDED.total_notes,
        current_streak = EXCLUDED.current_streak,
        longest_streak = GREATEST(user_kaidex_stats.longest_streak, EXCLUDED.longest_streak),
        last_writing_date = EXCLUDED.last_writing_date,
        emotion_counts = EXCLUDED.emotion_counts,
        first_note_at = COALESCE(user_kaidex_stats.first_note_at, EXCLUDED.first_note_at),
        updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- FONCTION: Vérifier les découvertes d'animaux
-- ============================================

CREATE OR REPLACE FUNCTION check_kaidex_discoveries(p_user_id UUID)
RETURNS TABLE(animal_id UUID, animal_name TEXT, animal_rarity TEXT) AS $$
DECLARE
    v_stats RECORD;
    v_animal RECORD;
    v_rule JSONB;
    v_should_discover BOOLEAN;
BEGIN
    -- D'abord, mettre à jour les stats
    PERFORM calculate_user_kaidex_stats(p_user_id);
    
    -- Récupérer les stats de l'utilisateur
    SELECT * INTO v_stats
    FROM user_kaidex_stats
    WHERE user_id = p_user_id;
    
    -- Si pas de stats, sortir
    IF v_stats IS NULL THEN
        RETURN;
    END IF;
    
    -- Parcourir les animaux non découverts
    FOR v_animal IN 
        SELECT ka.*
        FROM kaidex_animals ka
        WHERE ka.is_active = true
        AND NOT EXISTS (
            SELECT 1 FROM user_kaidex uk 
            WHERE uk.user_id = p_user_id AND uk.animal_id = ka.id
        )
    LOOP
        v_should_discover := false;
        
        -- Vérifier chaque règle de l'animal
        FOR v_rule IN SELECT * FROM jsonb_array_elements(v_animal.discovery_rules)
        LOOP
            CASE v_rule->>'type'
                WHEN 'notes_count' THEN
                    IF v_stats.total_notes >= (v_rule->>'threshold')::int THEN
                        v_should_discover := true;
                    END IF;
                    
                WHEN 'daily_streak' THEN
                    IF v_stats.current_streak >= (v_rule->>'threshold')::int THEN
                        v_should_discover := true;
                    END IF;
                    
                WHEN 'specific_emotion' THEN
                    IF (v_stats.emotion_counts->>v_rule->>'emotion')::int >= (v_rule->>'threshold')::int THEN
                        v_should_discover := true;
                    END IF;
                    
                WHEN 'milestone' THEN
                    -- Milestones basés sur le temps depuis la première note
                    IF v_stats.first_note_at IS NOT NULL THEN
                        CASE v_rule->>'milestone'
                            WHEN 'first_week' THEN
                                IF v_stats.first_note_at <= now() - INTERVAL '7 days' THEN
                                    v_should_discover := true;
                                END IF;
                            WHEN 'first_month' THEN
                                IF v_stats.first_note_at <= now() - INTERVAL '30 days' THEN
                                    v_should_discover := true;
                                END IF;
                            WHEN 'first_year' THEN
                                IF v_stats.first_note_at <= now() - INTERVAL '365 days' THEN
                                    v_should_discover := true;
                                END IF;
                            ELSE
                                NULL;
                        END CASE;
                    END IF;
                    
                ELSE
                    NULL;
            END CASE;
            
            -- Si une règle est satisfaite, on peut débloquer
            IF v_should_discover THEN
                EXIT;
            END IF;
        END LOOP;
        
        -- Si l'animal doit être découvert
        IF v_should_discover THEN
            -- Insérer la découverte
            INSERT INTO user_kaidex (user_id, animal_id, discovery_trigger)
            VALUES (p_user_id, v_animal.id, v_rule->>'type' || ': ' || v_rule->>'threshold')
            ON CONFLICT (user_id, animal_id) DO NOTHING;
            
            -- Retourner l'animal découvert
            animal_id := v_animal.id;
            animal_name := v_animal.name;
            animal_rarity := v_animal.rarity;
            RETURN NEXT;
        END IF;
    END LOOP;
    
    RETURN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- GRANT pour les fonctions RPC
-- ============================================

GRANT EXECUTE ON FUNCTION calculate_user_kaidex_stats(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION check_kaidex_discoveries(UUID) TO authenticated;




