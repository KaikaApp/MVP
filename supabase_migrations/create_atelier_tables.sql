-- =====================================================
-- KAIKA - Tables pour l'Atelier de personnalisation
-- =====================================================
-- Cette migration crée les tables nécessaires pour le système
-- de personnalisation visuelle, stickers, totems et packs saisonniers

-- =====================================================
-- TABLE: user_subscriptions
-- Gestion des abonnements Kaika+
-- =====================================================
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  
  -- Type de plan
  plan_type TEXT NOT NULL DEFAULT 'free' CHECK (plan_type IN ('free', 'kaika_plus_monthly', 'kaika_plus_yearly', 'kaika_plus_lifetime')),
  
  -- Dates de validité
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  
  -- Statut
  is_active BOOLEAN DEFAULT false,
  auto_renew BOOLEAN DEFAULT true,
  
  -- Métadonnées de paiement (optionnel, pour intégration future)
  payment_provider TEXT, -- 'stripe', 'apple', 'google', etc.
  payment_id TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_active ON user_subscriptions(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_expires ON user_subscriptions(expires_at);

-- =====================================================
-- TABLE: atelier_items
-- Catalogue de tous les items de personnalisation
-- =====================================================
CREATE TABLE IF NOT EXISTS atelier_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Type d'item
  type TEXT NOT NULL CHECK (type IN ('theme', 'paper', 'frame', 'ambiance', 'sticker', 'totem')),
  
  -- Identifiants
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  
  -- Description et symbolique
  description TEXT,
  symbolism TEXT, -- Pour les totems principalement
  emotion_link TEXT, -- Émotion associée (joy, peace, courage, etc.)
  
  -- Rareté
  rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  
  -- Visuels
  preview_url TEXT, -- URL vers SVG ou image de prévisualisation
  icon_svg TEXT, -- SVG inline pour icône
  css_class TEXT, -- Classe CSS associée (pour les thèmes)
  
  -- Métadonnées flexibles (couleurs, propriétés CSS, etc.)
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Accès
  is_free BOOLEAN DEFAULT false,
  requires_kaika_plus BOOLEAN DEFAULT false,
  
  -- Ordre d'affichage
  display_order INTEGER DEFAULT 0,
  
  -- Actif ou non
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_atelier_items_type ON atelier_items(type);
CREATE INDEX IF NOT EXISTS idx_atelier_items_slug ON atelier_items(slug);
CREATE INDEX IF NOT EXISTS idx_atelier_items_rarity ON atelier_items(rarity);
CREATE INDEX IF NOT EXISTS idx_atelier_items_active ON atelier_items(is_active);
CREATE INDEX IF NOT EXISTS idx_atelier_items_free ON atelier_items(is_free) WHERE is_free = true;

-- =====================================================
-- TABLE: atelier_packs
-- Collections saisonnières et thématiques
-- =====================================================
CREATE TABLE IF NOT EXISTS atelier_packs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Identifiants
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  
  -- Saison/Thème
  season TEXT, -- 'winter', 'spring', 'summer', 'autumn', 'special'
  theme TEXT, -- 'love', 'nature', 'night', 'renaissance', etc.
  
  -- Rareté du pack
  rarity TEXT NOT NULL DEFAULT 'rare' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  
  -- Visuels
  cover_url TEXT,
  banner_url TEXT,
  color_primary TEXT, -- Couleur principale du pack (hex)
  color_secondary TEXT, -- Couleur secondaire (hex)
  
  -- Disponibilité temporelle
  available_from TIMESTAMPTZ,
  available_until TIMESTAMPTZ,
  is_limited_time BOOLEAN DEFAULT false,
  
  -- Accès
  requires_kaika_plus BOOLEAN DEFAULT false,
  
  -- Actif
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_atelier_packs_slug ON atelier_packs(slug);
CREATE INDEX IF NOT EXISTS idx_atelier_packs_season ON atelier_packs(season);
CREATE INDEX IF NOT EXISTS idx_atelier_packs_active ON atelier_packs(is_active);
CREATE INDEX IF NOT EXISTS idx_atelier_packs_available ON atelier_packs(available_from, available_until);

-- =====================================================
-- TABLE: pack_items
-- Liaison entre packs et items
-- =====================================================
CREATE TABLE IF NOT EXISTS pack_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pack_id UUID REFERENCES atelier_packs(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES atelier_items(id) ON DELETE CASCADE NOT NULL,
  
  -- Un item peut être exclusif à ce pack
  is_exclusive BOOLEAN DEFAULT false,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(pack_id, item_id)
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_pack_items_pack ON pack_items(pack_id);
CREATE INDEX IF NOT EXISTS idx_pack_items_item ON pack_items(item_id);

-- =====================================================
-- TABLE: user_inventory
-- Items acquis par chaque utilisateur
-- =====================================================
CREATE TABLE IF NOT EXISTS user_inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES atelier_items(id) ON DELETE CASCADE NOT NULL,
  
  -- Date d'acquisition
  acquired_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Source d'acquisition
  acquisition_source TEXT DEFAULT 'free' CHECK (acquisition_source IN ('free', 'pack', 'kaika_plus', 'gift', 'event', 'achievement')),
  
  -- Pack source si applicable
  source_pack_id UUID REFERENCES atelier_packs(id) ON DELETE SET NULL,
  
  -- Favori
  is_favorite BOOLEAN DEFAULT false,
  
  -- Nombre d'utilisations (pour stats)
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, item_id)
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_inventory_user ON user_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_user_inventory_item ON user_inventory(item_id);
CREATE INDEX IF NOT EXISTS idx_user_inventory_acquired ON user_inventory(acquired_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_inventory_favorite ON user_inventory(user_id, is_favorite) WHERE is_favorite = true;

-- =====================================================
-- TABLE: user_active_customization
-- Personnalisation active de l'utilisateur
-- =====================================================
CREATE TABLE IF NOT EXISTS user_active_customization (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  
  -- Items actifs par type
  active_theme_id UUID REFERENCES atelier_items(id) ON DELETE SET NULL,
  active_paper_id UUID REFERENCES atelier_items(id) ON DELETE SET NULL,
  active_frame_id UUID REFERENCES atelier_items(id) ON DELETE SET NULL,
  active_ambiance_id UUID REFERENCES atelier_items(id) ON DELETE SET NULL,
  active_totem_id UUID REFERENCES atelier_items(id) ON DELETE SET NULL,
  
  -- Stickers actifs (tableau d'IDs car plusieurs possibles)
  active_sticker_ids UUID[] DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_active_customization_user ON user_active_customization(user_id);

-- =====================================================
-- RLS (Row Level Security)
-- =====================================================

-- user_subscriptions : utilisateurs voient uniquement leurs données
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own subscription" ON user_subscriptions;
CREATE POLICY "Users can view their own subscription"
  ON user_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own subscription" ON user_subscriptions;
CREATE POLICY "Users can insert their own subscription"
  ON user_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own subscription" ON user_subscriptions;
CREATE POLICY "Users can update their own subscription"
  ON user_subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

-- atelier_items : lecture publique pour les items actifs
ALTER TABLE atelier_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active items" ON atelier_items;
CREATE POLICY "Anyone can read active items"
  ON atelier_items FOR SELECT
  USING (is_active = true);

-- atelier_packs : lecture publique pour les packs actifs
ALTER TABLE atelier_packs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active packs" ON atelier_packs;
CREATE POLICY "Anyone can read active packs"
  ON atelier_packs FOR SELECT
  USING (is_active = true);

-- pack_items : lecture publique
ALTER TABLE pack_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read pack items" ON pack_items;
CREATE POLICY "Anyone can read pack items"
  ON pack_items FOR SELECT
  USING (true);

-- user_inventory : utilisateurs voient uniquement leurs données
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own inventory" ON user_inventory;
CREATE POLICY "Users can view their own inventory"
  ON user_inventory FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own inventory" ON user_inventory;
CREATE POLICY "Users can insert their own inventory"
  ON user_inventory FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own inventory" ON user_inventory;
CREATE POLICY "Users can update their own inventory"
  ON user_inventory FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own inventory" ON user_inventory;
CREATE POLICY "Users can delete their own inventory"
  ON user_inventory FOR DELETE
  USING (auth.uid() = user_id);

-- user_active_customization : utilisateurs voient uniquement leurs données
ALTER TABLE user_active_customization ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own customization" ON user_active_customization;
CREATE POLICY "Users can view their own customization"
  ON user_active_customization FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own customization" ON user_active_customization;
CREATE POLICY "Users can insert their own customization"
  ON user_active_customization FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own customization" ON user_active_customization;
CREATE POLICY "Users can update their own customization"
  ON user_active_customization FOR UPDATE
  USING (auth.uid() = user_id);

-- =====================================================
-- TRIGGERS: Mise à jour automatique de updated_at
-- =====================================================

DROP TRIGGER IF EXISTS update_user_subscriptions_updated_at ON user_subscriptions;
CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_atelier_items_updated_at ON atelier_items;
CREATE TRIGGER update_atelier_items_updated_at
  BEFORE UPDATE ON atelier_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_atelier_packs_updated_at ON atelier_packs;
CREATE TRIGGER update_atelier_packs_updated_at
  BEFORE UPDATE ON atelier_packs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_active_customization_updated_at ON user_active_customization;
CREATE TRIGGER update_user_active_customization_updated_at
  BEFORE UPDATE ON user_active_customization
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FONCTION: Vérifier le statut Kaika+
-- =====================================================
CREATE OR REPLACE FUNCTION check_kaika_plus_status(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_is_active BOOLEAN;
  v_expires_at TIMESTAMPTZ;
BEGIN
  SELECT is_active, expires_at
  INTO v_is_active, v_expires_at
  FROM user_subscriptions
  WHERE user_id = p_user_id;
  
  -- Pas d'abonnement trouvé
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Vérifier si actif et non expiré
  IF v_is_active AND (v_expires_at IS NULL OR v_expires_at > NOW()) THEN
    RETURN true;
  END IF;
  
  -- Si expiré, désactiver automatiquement
  IF v_expires_at IS NOT NULL AND v_expires_at <= NOW() THEN
    UPDATE user_subscriptions
    SET is_active = false
    WHERE user_id = p_user_id;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- FONCTION: Acquérir un item gratuit
-- =====================================================
CREATE OR REPLACE FUNCTION acquire_free_item(p_user_id UUID, p_item_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_is_free BOOLEAN;
  v_requires_plus BOOLEAN;
  v_has_plus BOOLEAN;
BEGIN
  -- Vérifier si l'item existe et est gratuit
  SELECT is_free, requires_kaika_plus
  INTO v_is_free, v_requires_plus
  FROM atelier_items
  WHERE id = p_item_id AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Vérifier les conditions d'accès
  IF v_requires_plus THEN
    v_has_plus := check_kaika_plus_status(p_user_id);
    IF NOT v_has_plus THEN
      RETURN false;
    END IF;
  END IF;
  
  IF NOT v_is_free AND NOT v_requires_plus THEN
    RETURN false;
  END IF;
  
  -- Ajouter à l'inventaire
  INSERT INTO user_inventory (user_id, item_id, acquisition_source)
  VALUES (p_user_id, p_item_id, CASE WHEN v_is_free THEN 'free' ELSE 'kaika_plus' END)
  ON CONFLICT (user_id, item_id) DO NOTHING;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- FONCTION: Acquérir tous les items d'un pack
-- =====================================================
CREATE OR REPLACE FUNCTION acquire_pack_items(p_user_id UUID, p_pack_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_pack_requires_plus BOOLEAN;
  v_has_plus BOOLEAN;
  v_available_from TIMESTAMPTZ;
  v_available_until TIMESTAMPTZ;
  v_items_acquired INTEGER := 0;
  v_item_record RECORD;
BEGIN
  -- Vérifier le pack
  SELECT requires_kaika_plus, available_from, available_until
  INTO v_pack_requires_plus, v_available_from, v_available_until
  FROM atelier_packs
  WHERE id = p_pack_id AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Vérifier la disponibilité temporelle
  IF v_available_from IS NOT NULL AND v_available_from > NOW() THEN
    RETURN 0;
  END IF;
  
  IF v_available_until IS NOT NULL AND v_available_until < NOW() THEN
    RETURN 0;
  END IF;
  
  -- Vérifier Kaika+ si requis
  IF v_pack_requires_plus THEN
    v_has_plus := check_kaika_plus_status(p_user_id);
    IF NOT v_has_plus THEN
      RETURN 0;
    END IF;
  END IF;
  
  -- Acquérir tous les items du pack
  FOR v_item_record IN
    SELECT pi.item_id
    FROM pack_items pi
    JOIN atelier_items ai ON ai.id = pi.item_id
    WHERE pi.pack_id = p_pack_id AND ai.is_active = true
  LOOP
    INSERT INTO user_inventory (user_id, item_id, acquisition_source, source_pack_id)
    VALUES (p_user_id, v_item_record.item_id, 'pack', p_pack_id)
    ON CONFLICT (user_id, item_id) DO NOTHING;
    
    IF FOUND THEN
      v_items_acquired := v_items_acquired + 1;
    END IF;
  END LOOP;
  
  RETURN v_items_acquired;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- GRANT pour les fonctions RPC
-- =====================================================
GRANT EXECUTE ON FUNCTION check_kaika_plus_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION acquire_free_item(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION acquire_pack_items(UUID, UUID) TO authenticated;

-- =====================================================
-- SEEDS: Items de base gratuits
-- =====================================================

-- Nettoyer les données existantes (pour permettre re-exécution)
DELETE FROM pack_items WHERE id IS NOT NULL;
DELETE FROM user_inventory WHERE id IS NOT NULL;
DELETE FROM atelier_packs WHERE id IS NOT NULL;
DELETE FROM atelier_items WHERE id IS NOT NULL;

-- === THÈMES DE BASE (gratuits) ===
INSERT INTO atelier_items (type, slug, name, description, rarity, css_class, is_free, display_order, metadata) VALUES
('theme', 'papier-cream', 'Papier Crème', 'Le thème classique Kaika, doux et chaleureux', 'common', 'journal-theme-paper-cream', true, 1, '{"background": "#fefdfb", "textColor": "#3d3028"}'::jsonb),
('theme', 'papier-rose', 'Papier Rose', 'Une touche de douceur rosée pour vos écrits', 'common', 'journal-theme-paper-rose', true, 2, '{"background": "#fff5f6", "textColor": "#3d3028"}'::jsonb),
('theme', 'papier-lilas', 'Papier Lilas', 'Des teintes lavande apaisantes', 'common', 'journal-theme-paper-lilas', true, 3, '{"background": "#f8f5ff", "textColor": "#3d3028"}'::jsonb),
('theme', 'minimal', 'Minimal', 'Épuré et moderne, pour se concentrer sur l''essentiel', 'common', 'journal-theme-minimal', true, 4, '{"background": "#ffffff", "textColor": "#1a1a1a"}'::jsonb);

-- === PAPIERS PREMIUM (Kaika+) ===
INSERT INTO atelier_items (type, slug, name, description, rarity, css_class, requires_kaika_plus, display_order, metadata) VALUES
('paper', 'parchemin-ancien', 'Parchemin Ancien', 'Texture de papier vieilli, comme un manuscrit d''autrefois', 'rare', 'journal-paper-parchemin', true, 10, '{"texture": "parchment", "opacity": 0.15}'::jsonb),
('paper', 'kraft-naturel', 'Kraft Naturel', 'Papier kraft authentique aux tons chauds', 'rare', 'journal-paper-kraft', true, 11, '{"texture": "kraft", "warmth": 0.2}'::jsonb),
('paper', 'floral-subtil', 'Floral Subtil', 'Délicats motifs floraux en filigrane', 'epic', 'journal-paper-floral', true, 12, '{"pattern": "floral", "opacity": 0.08}'::jsonb),
('paper', 'nocturne-profond', 'Nocturne Profond', 'Un fond sombre étoilé pour écrire sous les étoiles', 'epic', 'journal-paper-nocturne', true, 13, '{"background": "#1a1a2e", "textColor": "#e8e8e8", "stars": true}'::jsonb),
('paper', 'manuscrit-encre', 'Manuscrit à l''Encre', 'Lignes fines comme dans un carnet ancien', 'rare', 'journal-paper-manuscrit', true, 14, '{"lines": true, "lineColor": "#d4c4b0"}'::jsonb);

-- === CADRES (certains gratuits, certains premium) ===
INSERT INTO atelier_items (type, slug, name, description, rarity, css_class, is_free, display_order, metadata) VALUES
('frame', 'none', 'Sans Cadre', 'Aucun cadre, simplicité maximale', 'common', 'journal-frame-none', true, 20, '{}'::jsonb),
('frame', 'simple-rose', 'Cadre Rose', 'Une fine bordure rosée délicate', 'common', 'journal-frame-rose', true, 21, '{"borderColor": "#fdd5dc", "borderWidth": 2}'::jsonb),
('frame', 'simple-gold', 'Cadre Doré', 'Une touche d''élégance dorée', 'common', 'journal-frame-gold', true, 22, '{"borderColor": "#d4b06c", "borderWidth": 2}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, rarity, css_class, requires_kaika_plus, display_order, metadata) VALUES
('frame', 'vintage-coins', 'Coins Vintage', 'Coins décorés façon album photo ancien', 'rare', 'journal-frame-vintage', true, 23, '{"corners": true, "style": "vintage"}'::jsonb),
('frame', 'art-nouveau', 'Art Nouveau', 'Courbes élégantes inspirées de l''Art Nouveau', 'epic', 'journal-frame-art-nouveau', true, 24, '{"pattern": "art-nouveau", "color": "#b38b94"}'::jsonb),
('frame', 'floral-border', 'Bordure Florale', 'Fleurs délicates encadrant vos mots', 'legendary', 'journal-frame-floral', true, 25, '{"pattern": "floral-border"}'::jsonb);

-- === AMBIANCES ===
INSERT INTO atelier_items (type, slug, name, description, rarity, css_class, requires_kaika_plus, display_order, metadata) VALUES
('ambiance', 'sepia-doux', 'Sépia Doux', 'Une teinte sépia nostalgique et chaleureuse', 'rare', 'journal-ambiance-sepia', true, 30, '{"filter": "sepia(0.15)", "warmth": 0.1}'::jsonb),
('ambiance', 'lumiere-doree', 'Lumière Dorée', 'Comme baigné dans la lumière du soir', 'rare', 'journal-ambiance-golden', true, 31, '{"filter": "contrast(1.05) saturate(1.1)", "warmth": 0.15}'::jsonb),
('ambiance', 'brume-matinale', 'Brume Matinale', 'Une douceur brumeuse et apaisante', 'epic', 'journal-ambiance-mist', true, 32, '{"filter": "brightness(1.02) contrast(0.95)", "softness": 0.1}'::jsonb),
('ambiance', 'clair-de-lune', 'Clair de Lune', 'Des tons froids et mystérieux', 'epic', 'journal-ambiance-moonlight', true, 33, '{"filter": "saturate(0.9) hue-rotate(10deg)", "coolness": 0.1}'::jsonb);

-- === STICKERS GRATUITS ===
INSERT INTO atelier_items (type, slug, name, description, rarity, is_free, display_order, icon_svg, metadata) VALUES
('sticker', 'sticker-star', 'Étoile', 'Une étoile scintillante', 'common', true, 40, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>', '{"emoji": "⭐", "position": "inline"}'::jsonb),
('sticker', 'sticker-heart', 'Cœur', 'Un cœur plein d''amour', 'common', true, 41, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>', '{"emoji": "❤️", "position": "inline"}'::jsonb),
('sticker', 'sticker-sparkle', 'Étincelle', 'Des étincelles magiques', 'common', true, 42, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.59 8.41 23 11 14.59 13.59 12 22 9.41 13.59 1 11 9.41 8.41 12 0z"/></svg>', '{"emoji": "✨", "position": "inline"}'::jsonb),
('sticker', 'sticker-moon', 'Lune', 'Un croissant de lune rêveur', 'common', true, 43, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>', '{"emoji": "🌙", "position": "corner"}'::jsonb),
('sticker', 'sticker-leaf', 'Feuille', 'Une feuille naturelle', 'common', true, 44, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/></svg>', '{"emoji": "🌿", "position": "inline"}'::jsonb);

-- === STICKERS PREMIUM ===
INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('sticker', 'sticker-feather', 'Plume d''Écriture', 'Une plume élégante pour vos inspirations', 'rare', true, 50, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.24 12.24a6 6 0 00-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8L2 22"/><path d="M17.5 15H9"/></svg>', '{"position": "corner", "rotation": -15}'::jsonb),
('sticker', 'sticker-butterfly', 'Papillon', 'Un papillon symbole de transformation', 'epic', true, 51, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2s2 .9 2 2v12c0 1.1-.9 2-2 2zm-5-9c-2.2 0-4-1.8-4-4s1.8-4 4-4c1.5 0 2.7.8 3.4 2 .7-1.2 1.9-2 3.4-2 2.2 0 4 1.8 4 4s-1.8 4-4 4c-1.5 0-2.7-.8-3.4-2-.7 1.2-1.9 2-3.4 2z"/></svg>', '{"position": "header"}'::jsonb),
('sticker', 'sticker-rose', 'Rose', 'Une rose romantique', 'rare', true, 52, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>', '{"position": "corner"}'::jsonb),
('sticker', 'sticker-crystal', 'Cristal', 'Un cristal lumineux et précieux', 'legendary', true, 53, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 15 10-15-10-5zM2 7l10 6M22 7l-10 6"/></svg>', '{"position": "corner", "glow": true}'::jsonb);

-- === TOTEMS ===
INSERT INTO atelier_items (type, slug, name, description, symbolism, emotion_link, rarity, is_free, display_order, icon_svg, metadata) VALUES
('totem', 'totem-plume', 'Plume d''Encre', 'La plume qui danse sur le papier, symbole de créativité et de flow', 'Créativité, inspiration, légèreté d''esprit', 'creativity', 'common', true, 60, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.24 12.24a6 6 0 00-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8L2 22"/></svg>', '{"color": "#b38b94"}'::jsonb),
('totem', 'totem-pierre-lune', 'Pierre de Lune', 'Gardienne des rêves et de l''intuition nocturne', 'Intuition, rêves, mystère intérieur', 'mystery', 'rare', false, 61, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>', '{"color": "#bfa3e6", "glow": true}'::jsonb),
('totem', 'totem-flamme', 'Flamme Vive', 'L''étincelle qui embrase l''âme et nourrit la passion', 'Passion, énergie, détermination', 'courage', 'epic', false, 62, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c-4.97 0-9-4.03-9-9 0-4.42 3.58-8 8-8 .83 0 1.5.67 1.5 1.5 0 .83-.67 1.5-1.5 1.5-2.76 0-5 2.24-5 5 0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.22-.44-2.34-1.17-3.21.21-.45.34-.94.34-1.46A3.5 3.5 0 0011.17 5C15.17 5 21 7.03 21 13c0 4.97-4.03 9-9 9z"/></svg>', '{"color": "#f0607a", "animated": true}'::jsonb),
('totem', 'totem-graine', 'Graine Ancienne', 'Le potentiel infini qui sommeille et attend son heure', 'Croissance, patience, renouveau', 'growth', 'rare', false, 63, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c4.97 0 9-4.03 9-9 0-3.87-2.44-7.17-5.87-8.44C14.22 4.22 13.17 4 12 4c-4.97 0-9 4.03-9 9 0 4.97 4.03 9 9 9zm0-16c.55 0 1 .45 1 1v4c0 .55-.45 1-1 1s-1-.45-1-1V7c0-.55.45-1 1-1z"/></svg>', '{"color": "#88c9a0"}'::jsonb),
('totem', 'totem-etoile-filante', 'Étoile Filante', 'Le vœu secret qui traverse le ciel de l''âme', 'Espoir, souhaits, moments fugaces', 'hope', 'legendary', false, 64, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/><path d="M1 1l4 4M23 1l-4 4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>', '{"color": "#d4b06c", "animated": true, "trail": true}'::jsonb),
('totem', 'totem-lotus', 'Lotus Éternel', 'La fleur qui s''élève pure au-dessus des eaux troubles', 'Sérénité, pureté, renaissance', 'peace', 'epic', false, 65, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20c-4.41 0-8-3.59-8-8 0-2.21.9-4.21 2.34-5.66l.71.71C5.78 8.32 5 10.08 5 12c0 3.86 3.14 7 7 7s7-3.14 7-7c0-1.92-.78-3.68-2.05-4.95l.71-.71C19.1 7.79 20 9.79 20 12c0 4.41-3.59 8-8 8z"/><path d="M12 4a4 4 0 014 4c0 2.21-1.79 4-4 4s-4-1.79-4-4a4 4 0 014-4z"/></svg>', '{"color": "#f78da1"}'::jsonb);

-- Activer les totems premium comme nécessitant Kaika+
UPDATE atelier_items SET requires_kaika_plus = true WHERE type = 'totem' AND is_free = false;

-- === PACK SAISONNIER: Hiver Doux ===
INSERT INTO atelier_packs (slug, name, description, season, theme, rarity, color_primary, color_secondary, available_from, available_until, is_limited_time, requires_kaika_plus) VALUES
('pack-hiver-doux', 'Hiver Doux', 'Une collection chaleureuse pour les jours froids, avec des tons neige et des éléments réconfortants', 'winter', 'cozy', 'rare', '#e8f4fc', '#b8d4e8', '2024-12-01', '2025-02-28', true, true);

-- Items spécifiques au pack Hiver (à créer)
INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, css_class, metadata) VALUES
('paper', 'neige-douce', 'Neige Douce', 'Un fond blanc cristallin comme la première neige', 'rare', true, 100, 'journal-paper-snow', '{"background": "#f8fbff", "snowflakes": true}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('sticker', 'sticker-flocon', 'Flocon de Neige', 'Un flocon unique et délicat', 'rare', true, 101, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>', '{"color": "#b8d4e8"}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, symbolism, emotion_link, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('totem', 'totem-renard-hiver', 'Renard des Neiges', 'Le rusé compagnon des forêts enneigées', 'Adaptabilité, intelligence, survie', 'wisdom', 'epic', true, 102, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 9v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V9l-9-7zm0 11c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>', '{"color": "#d4a373", "fur": true}'::jsonb);

-- Lier les items au pack
INSERT INTO pack_items (pack_id, item_id, is_exclusive)
SELECT 
  (SELECT id FROM atelier_packs WHERE slug = 'pack-hiver-doux'),
  id,
  true
FROM atelier_items 
WHERE slug IN ('neige-douce', 'sticker-flocon', 'totem-renard-hiver');

-- === PACK SAISONNIER: Renaissance ===
INSERT INTO atelier_packs (slug, name, description, season, theme, rarity, color_primary, color_secondary, available_from, available_until, is_limited_time, requires_kaika_plus) VALUES
('pack-renaissance', 'Renaissance', 'Célébrez le renouveau avec des tons floraux et des symboles de transformation', 'spring', 'nature', 'epic', '#f8fff5', '#c8e6c9', '2025-03-01', '2025-05-31', true, true);

-- Items spécifiques au pack Renaissance
INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, css_class, metadata) VALUES
('paper', 'prairie-fleurie', 'Prairie Fleurie', 'Des fleurs sauvages parsemées comme dans une prairie au printemps', 'epic', true, 110, 'journal-paper-meadow', '{"pattern": "wildflowers", "opacity": 0.06}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('sticker', 'sticker-bourgeon', 'Bourgeon', 'Le bourgeon prêt à éclore', 'rare', true, 111, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c4.97 0 9-4.03 9-9 0-3-1.5-5.5-3.5-7-2 1.5-3.5 4-3.5 7 0-3-1.5-5.5-3.5-7C8.5 7.5 7 10 7 13c0 4.97 4.03 9 5 9z"/></svg>', '{"color": "#a5d6a7"}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, symbolism, emotion_link, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('totem', 'totem-phenix', 'Phénix Renaissant', 'L''oiseau légendaire qui renaît de ses cendres', 'Renaissance, résilience, immortalité de l''esprit', 'resilience', 'legendary', true, 112, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8 2 4 6 4 10c0 3 2 6 4 8l4 4 4-4c2-2 4-5 4-8 0-4-4-8-8-8zm0 14c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/></svg>', '{"color": "#ff7043", "flames": true, "animated": true}'::jsonb);

-- Lier les items au pack
INSERT INTO pack_items (pack_id, item_id, is_exclusive)
SELECT 
  (SELECT id FROM atelier_packs WHERE slug = 'pack-renaissance'),
  id,
  true
FROM atelier_items 
WHERE slug IN ('prairie-fleurie', 'sticker-bourgeon', 'totem-phenix');

-- === PACK: Nuit Étoilée (disponible toute l'année pour Kaika+) ===
INSERT INTO atelier_packs (slug, name, description, season, theme, rarity, color_primary, color_secondary, is_limited_time, requires_kaika_plus) VALUES
('pack-nuit-etoilee', 'Nuit Étoilée', 'Écrivez sous les étoiles avec cette collection nocturne et mystérieuse', 'special', 'night', 'legendary', '#1a1a2e', '#4a4a6a', false, true);

-- Items spécifiques au pack Nuit Étoilée
INSERT INTO atelier_items (type, slug, name, description, rarity, requires_kaika_plus, display_order, css_class, metadata) VALUES
('paper', 'ciel-etoile', 'Ciel Étoilé', 'Un ciel nocturne parsemé d''étoiles scintillantes', 'legendary', true, 120, 'journal-paper-starry', '{"background": "#0d1b2a", "textColor": "#e8e8e8", "stars": true, "animated": true}'::jsonb),
('ambiance', 'voie-lactee', 'Voie Lactée', 'L''atmosphère cosmique de notre galaxie', 'legendary', true, 121, 'journal-ambiance-milkyway', '{"filter": "saturate(0.8) contrast(1.1)", "cosmic": true}'::jsonb);

INSERT INTO atelier_items (type, slug, name, description, symbolism, emotion_link, rarity, requires_kaika_plus, display_order, icon_svg, metadata) VALUES
('totem', 'totem-hibou', 'Hibou Sage', 'Le gardien silencieux de la nuit et de la sagesse', 'Sagesse, vision nocturne, secrets', 'wisdom', 'legendary', true, 122, '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm-2.5 8c-.83 0-1.5-.67-1.5-1.5S8.67 8 9.5 8s1.5.67 1.5 1.5S10.33 11 9.5 11zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 8 14.5 8s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM12 18c-2.21 0-4-1.79-4-4h8c0 2.21-1.79 4-4 4z"/></svg>', '{"color": "#9575cd", "eyes_glow": true}'::jsonb);

-- Lier les items au pack
INSERT INTO pack_items (pack_id, item_id, is_exclusive)
SELECT 
  (SELECT id FROM atelier_packs WHERE slug = 'pack-nuit-etoilee'),
  id,
  true
FROM atelier_items 
WHERE slug IN ('ciel-etoile', 'voie-lactee', 'totem-hibou');


