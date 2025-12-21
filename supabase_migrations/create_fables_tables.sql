-- ============================================
-- MIGRATION: Tables Fables - Kaika
-- ============================================

-- === TABLE: fables ===
CREATE TABLE IF NOT EXISTS fables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'other' CHECK (category IN ('romantic', 'fantasy', 'real', 'poetry', 'other')),
    cover_image TEXT,
    excerpt TEXT,
    is_anonymous BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT false,
    word_count INTEGER NOT NULL DEFAULT 0,
    reading_time INTEGER NOT NULL DEFAULT 0,
    likes_count INTEGER NOT NULL DEFAULT 0,
    saves_count INTEGER NOT NULL DEFAULT 0,
    views_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at TIMESTAMPTZ
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_fables_user_id ON fables(user_id);
CREATE INDEX IF NOT EXISTS idx_fables_slug ON fables(slug);
CREATE INDEX IF NOT EXISTS idx_fables_category ON fables(category);
CREATE INDEX IF NOT EXISTS idx_fables_is_published ON fables(is_published);
CREATE INDEX IF NOT EXISTS idx_fables_published_at ON fables(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_fables_likes_count ON fables(likes_count DESC);
CREATE INDEX IF NOT EXISTS idx_fables_saves_count ON fables(saves_count DESC);

-- === TABLE: fable_chapters ===
CREATE TABLE IF NOT EXISTS fable_chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fable_id UUID NOT NULL REFERENCES fables(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Chapitre sans titre',
    content TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fable_chapters_fable_id ON fable_chapters(fable_id);
CREATE INDEX IF NOT EXISTS idx_fable_chapters_order ON fable_chapters(fable_id, "order");

-- === TABLE: fable_likes ===
CREATE TABLE IF NOT EXISTS fable_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fable_id UUID NOT NULL REFERENCES fables(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, fable_id)
);

CREATE INDEX IF NOT EXISTS idx_fable_likes_user_id ON fable_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_fable_likes_fable_id ON fable_likes(fable_id);

-- === TABLE: fable_saves ===
CREATE TABLE IF NOT EXISTS fable_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fable_id UUID NOT NULL REFERENCES fables(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, fable_id)
);

CREATE INDEX IF NOT EXISTS idx_fable_saves_user_id ON fable_saves(user_id);
CREATE INDEX IF NOT EXISTS idx_fable_saves_fable_id ON fable_saves(fable_id);

-- === TABLE: fable_views ===
CREATE TABLE IF NOT EXISTS fable_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    fable_id UUID NOT NULL REFERENCES fables(id) ON DELETE CASCADE,
    chapter_id UUID REFERENCES fable_chapters(id) ON DELETE SET NULL,
    reading_progress INTEGER NOT NULL DEFAULT 0 CHECK (reading_progress >= 0 AND reading_progress <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fable_views_user_id ON fable_views(user_id);
CREATE INDEX IF NOT EXISTS idx_fable_views_fable_id ON fable_views(fable_id);

-- === TABLE: weekly_questions ===
CREATE TABLE IF NOT EXISTS weekly_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question TEXT NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT false,
    answers_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(week_start)
);

CREATE INDEX IF NOT EXISTS idx_weekly_questions_is_active ON weekly_questions(is_active);
CREATE INDEX IF NOT EXISTS idx_weekly_questions_week_start ON weekly_questions(week_start DESC);

-- === TABLE: weekly_answers ===
CREATE TABLE IF NOT EXISTS weekly_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES weekly_questions(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (char_length(content) >= 10 AND char_length(content) <= 500),
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    reports_count INTEGER NOT NULL DEFAULT 0,
    reactions_heart INTEGER NOT NULL DEFAULT 0,
    reactions_sparkle INTEGER NOT NULL DEFAULT 0,
    reactions_seedling INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_weekly_answers_question_id ON weekly_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_weekly_answers_user_id ON weekly_answers(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_answers_is_hidden ON weekly_answers(is_hidden);

-- === TABLE: weekly_user_reactions ===
CREATE TABLE IF NOT EXISTS weekly_user_reactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    answer_id UUID NOT NULL REFERENCES weekly_answers(id) ON DELETE CASCADE,
    reaction_type TEXT NOT NULL CHECK (reaction_type IN ('heart', 'sparkle', 'seedling')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, answer_id, reaction_type)
);

CREATE INDEX IF NOT EXISTS idx_weekly_user_reactions_answer_id ON weekly_user_reactions(answer_id);
CREATE INDEX IF NOT EXISTS idx_weekly_user_reactions_user_id ON weekly_user_reactions(user_id);

-- === TABLE: fable_reports ===
CREATE TABLE IF NOT EXISTS fable_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fable_id UUID REFERENCES fables(id) ON DELETE CASCADE,
    answer_id UUID REFERENCES weekly_answers(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK (reason IN ('inappropriate', 'harassment', 'spam', 'hate_speech', 'other')),
    details TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed', 'action_taken')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ,
    CHECK (fable_id IS NOT NULL OR answer_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_fable_reports_status ON fable_reports(status);
CREATE INDEX IF NOT EXISTS idx_fable_reports_fable_id ON fable_reports(fable_id);
CREATE INDEX IF NOT EXISTS idx_fable_reports_answer_id ON fable_reports(answer_id);

-- ============================================
-- TRIGGERS & FONCTIONS
-- ============================================

-- Trigger pour mettre à jour les compteurs de likes
CREATE OR REPLACE FUNCTION update_fable_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE fables SET likes_count = likes_count + 1 WHERE id = NEW.fable_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE fables SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.fable_id;
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_fable_likes_count ON fable_likes;
CREATE TRIGGER trigger_update_fable_likes_count
AFTER INSERT OR DELETE ON fable_likes
FOR EACH ROW
EXECUTE FUNCTION update_fable_likes_count();

-- Trigger pour mettre à jour les compteurs de saves
CREATE OR REPLACE FUNCTION update_fable_saves_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE fables SET saves_count = saves_count + 1 WHERE id = NEW.fable_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE fables SET saves_count = GREATEST(0, saves_count - 1) WHERE id = OLD.fable_id;
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_fable_saves_count ON fable_saves;
CREATE TRIGGER trigger_update_fable_saves_count
AFTER INSERT OR DELETE ON fable_saves
FOR EACH ROW
EXECUTE FUNCTION update_fable_saves_count();

-- Trigger pour mettre à jour les compteurs de réponses
CREATE OR REPLACE FUNCTION update_weekly_answers_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE weekly_questions SET answers_count = answers_count + 1 WHERE id = NEW.question_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE weekly_questions SET answers_count = GREATEST(0, answers_count - 1) WHERE id = OLD.question_id;
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_weekly_answers_count ON weekly_answers;
CREATE TRIGGER trigger_update_weekly_answers_count
AFTER INSERT OR DELETE ON weekly_answers
FOR EACH ROW
EXECUTE FUNCTION update_weekly_answers_count();

-- Trigger pour mettre à jour les compteurs de réactions
CREATE OR REPLACE FUNCTION update_weekly_reactions_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.reaction_type = 'heart' THEN
            UPDATE weekly_answers SET reactions_heart = reactions_heart + 1 WHERE id = NEW.answer_id;
        ELSIF NEW.reaction_type = 'sparkle' THEN
            UPDATE weekly_answers SET reactions_sparkle = reactions_sparkle + 1 WHERE id = NEW.answer_id;
        ELSIF NEW.reaction_type = 'seedling' THEN
            UPDATE weekly_answers SET reactions_seedling = reactions_seedling + 1 WHERE id = NEW.answer_id;
        END IF;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        IF OLD.reaction_type = 'heart' THEN
            UPDATE weekly_answers SET reactions_heart = GREATEST(0, reactions_heart - 1) WHERE id = OLD.answer_id;
        ELSIF OLD.reaction_type = 'sparkle' THEN
            UPDATE weekly_answers SET reactions_sparkle = GREATEST(0, reactions_sparkle - 1) WHERE id = OLD.answer_id;
        ELSIF OLD.reaction_type = 'seedling' THEN
            UPDATE weekly_answers SET reactions_seedling = GREATEST(0, reactions_seedling - 1) WHERE id = OLD.answer_id;
        END IF;
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_weekly_reactions_count ON weekly_user_reactions;
CREATE TRIGGER trigger_update_weekly_reactions_count
AFTER INSERT OR DELETE ON weekly_user_reactions
FOR EACH ROW
EXECUTE FUNCTION update_weekly_reactions_count();

-- Trigger pour masquer automatiquement après X signalements
CREATE OR REPLACE FUNCTION auto_hide_reported_content()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.fable_id IS NOT NULL THEN
        IF (SELECT COUNT(*) FROM fable_reports WHERE fable_id = NEW.fable_id AND status = 'pending') >= 5 THEN
            UPDATE fables SET is_published = false WHERE id = NEW.fable_id;
        END IF;
    ELSIF NEW.answer_id IS NOT NULL THEN
        IF (SELECT COUNT(*) FROM fable_reports WHERE answer_id = NEW.answer_id AND status = 'pending') >= 3 THEN
            UPDATE weekly_answers SET is_hidden = true, reports_count = reports_count + 1 WHERE id = NEW.answer_id;
        ELSE
            UPDATE weekly_answers SET reports_count = reports_count + 1 WHERE id = NEW.answer_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_auto_hide_reported_content ON fable_reports;
CREATE TRIGGER trigger_auto_hide_reported_content
AFTER INSERT ON fable_reports
FOR EACH ROW
EXECUTE FUNCTION auto_hide_reported_content();

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_fables_updated_at ON fables;
CREATE TRIGGER trigger_fables_updated_at
BEFORE UPDATE ON fables
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS trigger_fable_chapters_updated_at ON fable_chapters;
CREATE TRIGGER trigger_fable_chapters_updated_at
BEFORE UPDATE ON fable_chapters
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS trigger_weekly_answers_updated_at ON weekly_answers;
CREATE TRIGGER trigger_weekly_answers_updated_at
BEFORE UPDATE ON weekly_answers
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS trigger_fable_views_updated_at ON fable_views;
CREATE TRIGGER trigger_fable_views_updated_at
BEFORE UPDATE ON fable_views
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Activer RLS
ALTER TABLE fables ENABLE ROW LEVEL SECURITY;
ALTER TABLE fable_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE fable_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fable_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE fable_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_user_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fable_reports ENABLE ROW LEVEL SECURITY;

-- === POLICIES: fables ===
-- Lecture : tout le monde peut voir les fables publiées, ou ses propres fables
CREATE POLICY "fables_select_policy" ON fables
FOR SELECT USING (
    is_published = true 
    OR auth.uid() = user_id
);

-- Création : utilisateurs authentifiés
CREATE POLICY "fables_insert_policy" ON fables
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Modification : propriétaire uniquement
CREATE POLICY "fables_update_policy" ON fables
FOR UPDATE USING (auth.uid() = user_id);

-- Suppression : propriétaire uniquement
CREATE POLICY "fables_delete_policy" ON fables
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: fable_chapters ===
-- Lecture : si la fable est visible
CREATE POLICY "fable_chapters_select_policy" ON fable_chapters
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM fables 
        WHERE fables.id = fable_chapters.fable_id 
        AND (fables.is_published = true OR fables.user_id = auth.uid())
    )
);

-- CUD : propriétaire de la fable
CREATE POLICY "fable_chapters_insert_policy" ON fable_chapters
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM fables 
        WHERE fables.id = fable_chapters.fable_id 
        AND fables.user_id = auth.uid()
    )
);

CREATE POLICY "fable_chapters_update_policy" ON fable_chapters
FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM fables 
        WHERE fables.id = fable_chapters.fable_id 
        AND fables.user_id = auth.uid()
    )
);

CREATE POLICY "fable_chapters_delete_policy" ON fable_chapters
FOR DELETE USING (
    EXISTS (
        SELECT 1 FROM fables 
        WHERE fables.id = fable_chapters.fable_id 
        AND fables.user_id = auth.uid()
    )
);

-- === POLICIES: fable_likes ===
CREATE POLICY "fable_likes_select_policy" ON fable_likes
FOR SELECT USING (true);

CREATE POLICY "fable_likes_insert_policy" ON fable_likes
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "fable_likes_delete_policy" ON fable_likes
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: fable_saves ===
CREATE POLICY "fable_saves_select_policy" ON fable_saves
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "fable_saves_insert_policy" ON fable_saves
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "fable_saves_delete_policy" ON fable_saves
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: fable_views ===
CREATE POLICY "fable_views_select_policy" ON fable_views
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "fable_views_insert_policy" ON fable_views
FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "fable_views_update_policy" ON fable_views
FOR UPDATE USING (auth.uid() = user_id);

-- === POLICIES: weekly_questions ===
CREATE POLICY "weekly_questions_select_policy" ON weekly_questions
FOR SELECT USING (true);

-- Insertion/modification réservée aux admins (via service role)

-- === POLICIES: weekly_answers ===
CREATE POLICY "weekly_answers_select_policy" ON weekly_answers
FOR SELECT USING (is_hidden = false OR auth.uid() = user_id);

CREATE POLICY "weekly_answers_insert_policy" ON weekly_answers
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "weekly_answers_update_policy" ON weekly_answers
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "weekly_answers_delete_policy" ON weekly_answers
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: weekly_user_reactions ===
CREATE POLICY "weekly_user_reactions_select_policy" ON weekly_user_reactions
FOR SELECT USING (true);

CREATE POLICY "weekly_user_reactions_insert_policy" ON weekly_user_reactions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "weekly_user_reactions_delete_policy" ON weekly_user_reactions
FOR DELETE USING (auth.uid() = user_id);

-- === POLICIES: fable_reports ===
CREATE POLICY "fable_reports_select_policy" ON fable_reports
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "fable_reports_insert_policy" ON fable_reports
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- POLITIQUE RLS POUR PROFILS AUTEURS
-- ============================================

-- Permettre la lecture des profils des auteurs de fables publiées
DROP POLICY IF EXISTS "Anyone can view fable authors profiles" ON user_profiles;
CREATE POLICY "Anyone can view fable authors profiles"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM fables 
      WHERE fables.user_id = user_profiles.user_id 
      AND fables.is_published = true
      AND fables.is_anonymous = false
    )
  );

-- ============================================
-- DONNÉES INITIALES (Question de la semaine exemple)
-- ============================================

-- Insérer une question de la semaine par défaut
INSERT INTO weekly_questions (question, week_start, week_end, is_active)
VALUES (
    'Si l''amour devait te parler aujourd''hui, que dirait-il ?',
    date_trunc('week', CURRENT_DATE)::date,
    (date_trunc('week', CURRENT_DATE) + interval '6 days')::date,
    true
)
ON CONFLICT (week_start) DO NOTHING;

