-- ============================================================================
-- CO-ÉDITION - Tables et politiques RLS
-- Fonctionnalité d'écriture collaborative en temps réel
-- ============================================================================

-- ============================================================================
-- ÉTAPE 1: CRÉER TOUTES LES TABLES (sans RLS policies)
-- ============================================================================

-- TABLE: coedition_projects
CREATE TABLE IF NOT EXISTS coedition_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  default_permission VARCHAR(20) DEFAULT 'view' CHECK (default_permission IN ('view', 'comment', 'edit')),
  cover_color VARCHAR(7) DEFAULT '#6366F1',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_projects_owner ON coedition_projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_coedition_projects_status ON coedition_projects(status);
CREATE INDEX IF NOT EXISTS idx_coedition_projects_created ON coedition_projects(created_at DESC);

-- TABLE: coedition_members
CREATE TABLE IF NOT EXISTS coedition_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES coedition_projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role VARCHAR(20) DEFAULT 'viewer' CHECK (role IN ('owner', 'editor', 'commenter', 'viewer')),
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  invite_id UUID,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_coedition_members_project ON coedition_members(project_id);
CREATE INDEX IF NOT EXISTS idx_coedition_members_user ON coedition_members(user_id);

-- TABLE: coedition_documents
CREATE TABLE IF NOT EXISTS coedition_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES coedition_projects(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(255) NOT NULL DEFAULT 'Sans titre',
  content_json JSONB DEFAULT '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
  y_state BYTEA,
  word_count INT DEFAULT 0,
  last_edited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_documents_project ON coedition_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_coedition_documents_updated ON coedition_documents(updated_at DESC);

-- TABLE: coedition_invites
CREATE TABLE IF NOT EXISTS coedition_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES coedition_projects(id) ON DELETE CASCADE NOT NULL,
  token VARCHAR(32) UNIQUE NOT NULL,
  permission VARCHAR(20) DEFAULT 'view' CHECK (permission IN ('view', 'comment', 'edit')),
  expires_at TIMESTAMPTZ,
  max_uses INT DEFAULT NULL,
  uses INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_invites_token ON coedition_invites(token);
CREATE INDEX IF NOT EXISTS idx_coedition_invites_project ON coedition_invites(project_id);

-- TABLE: coedition_comments
CREATE TABLE IF NOT EXISTS coedition_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES coedition_documents(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  selection_json JSONB,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES coedition_comments(id) ON DELETE CASCADE,
  is_resolved BOOLEAN DEFAULT false,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_comments_document ON coedition_comments(document_id);
CREATE INDEX IF NOT EXISTS idx_coedition_comments_parent ON coedition_comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_coedition_comments_user ON coedition_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_coedition_comments_resolved ON coedition_comments(is_resolved);

-- TABLE: coedition_suggestions
CREATE TABLE IF NOT EXISTS coedition_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES coedition_documents(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  original_content TEXT,
  suggested_content TEXT NOT NULL,
  selection_json JSONB NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_suggestions_document ON coedition_suggestions(document_id);
CREATE INDEX IF NOT EXISTS idx_coedition_suggestions_user ON coedition_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_coedition_suggestions_status ON coedition_suggestions(status);

-- TABLE: coedition_versions
CREATE TABLE IF NOT EXISTS coedition_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES coedition_documents(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  version_number INT NOT NULL,
  title VARCHAR(255),
  content_json JSONB NOT NULL,
  y_state_snapshot BYTEA,
  word_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(document_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_coedition_versions_document ON coedition_versions(document_id);
CREATE INDEX IF NOT EXISTS idx_coedition_versions_created ON coedition_versions(created_at DESC);

-- TABLE: coedition_activity_log
CREATE TABLE IF NOT EXISTS coedition_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES coedition_projects(id) ON DELETE CASCADE NOT NULL,
  document_id UUID REFERENCES coedition_documents(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coedition_activity_project ON coedition_activity_log(project_id);
CREATE INDEX IF NOT EXISTS idx_coedition_activity_document ON coedition_activity_log(document_id);
CREATE INDEX IF NOT EXISTS idx_coedition_activity_created ON coedition_activity_log(created_at DESC);

-- TABLE: coedition_presence
CREATE TABLE IF NOT EXISTS coedition_presence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES coedition_documents(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cursor_position JSONB,
  selection_json JSONB,
  last_seen_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(document_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_coedition_presence_document ON coedition_presence(document_id);
CREATE INDEX IF NOT EXISTS idx_coedition_presence_user ON coedition_presence(user_id);
CREATE INDEX IF NOT EXISTS idx_coedition_presence_last_seen ON coedition_presence(last_seen_at);

-- ============================================================================
-- ÉTAPE 2: FONCTIONS HELPER
-- ============================================================================

-- Fonction helper pour vérifier les permissions
-- SECURITY DEFINER permet de bypasser les RLS lors de l'exécution interne
CREATE OR REPLACE FUNCTION coedition_has_access(p_project_id UUID, p_min_role VARCHAR DEFAULT 'viewer')
RETURNS BOOLEAN AS $$
DECLARE
  v_owner_id UUID;
  v_user_role VARCHAR;
  v_role_level INT;
  v_min_level INT;
  v_current_user UUID;
BEGIN
  v_current_user := auth.uid();
  
  IF v_current_user IS NULL THEN
    RETURN false;
  END IF;

  -- Vérifier si l'utilisateur est le propriétaire (requête directe sans RLS)
  SELECT owner_id INTO v_owner_id FROM coedition_projects WHERE id = p_project_id;
  IF v_owner_id = v_current_user THEN
    RETURN true;
  END IF;
  
  -- Obtenir le rôle de l'utilisateur (SECURITY DEFINER bypass RLS)
  SELECT role INTO v_user_role 
  FROM coedition_members 
  WHERE project_id = p_project_id AND user_id = v_current_user;
  
  IF v_user_role IS NULL THEN
    RETURN false;
  END IF;
  
  -- Définir les niveaux de rôle
  v_role_level := CASE v_user_role
    WHEN 'owner' THEN 4
    WHEN 'editor' THEN 3
    WHEN 'commenter' THEN 2
    WHEN 'viewer' THEN 1
    ELSE 0
  END;
  
  v_min_level := CASE p_min_role
    WHEN 'owner' THEN 4
    WHEN 'editor' THEN 3
    WHEN 'commenter' THEN 2
    WHEN 'viewer' THEN 1
    ELSE 0
  END;
  
  RETURN v_role_level >= v_min_level;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fonction pour obtenir le project_id d'un document
CREATE OR REPLACE FUNCTION coedition_get_project_from_document(p_document_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT project_id FROM coedition_documents WHERE id = p_document_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fonction pour vérifier si un utilisateur est membre d'un projet (bypass RLS)
CREATE OR REPLACE FUNCTION coedition_is_member(p_project_id UUID, p_user_id UUID DEFAULT NULL)
RETURNS BOOLEAN AS $$
DECLARE
  v_user UUID;
BEGIN
  v_user := COALESCE(p_user_id, auth.uid());
  IF v_user IS NULL THEN
    RETURN false;
  END IF;
  
  -- Vérifier si propriétaire
  IF EXISTS (SELECT 1 FROM coedition_projects WHERE id = p_project_id AND owner_id = v_user) THEN
    RETURN true;
  END IF;
  
  -- Vérifier si membre
  RETURN EXISTS (SELECT 1 FROM coedition_members WHERE project_id = p_project_id AND user_id = v_user);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fonction pour vérifier si l'utilisateur connecté est propriétaire (bypass RLS)
-- Utilisée dans les policies pour éviter la récursion projects <-> members
CREATE OR REPLACE FUNCTION coedition_is_owner(p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM coedition_projects
    WHERE id = p_project_id AND owner_id = auth.uid()
  );
$$;

-- ============================================================================
-- ÉTAPE 3: ACTIVER RLS SUR TOUTES LES TABLES
-- ============================================================================

ALTER TABLE coedition_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE coedition_presence ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ÉTAPE 4: POLITIQUES RLS
-- ============================================================================

-- === coedition_projects ===
DROP POLICY IF EXISTS "Owners can do everything on their projects" ON coedition_projects;
CREATE POLICY "Owners can do everything on their projects"
  ON coedition_projects FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Members can view projects" ON coedition_projects;
CREATE POLICY "Members can view projects"
  ON coedition_projects FOR SELECT
  USING (
    coedition_is_member(id)
  );

-- === coedition_members ===
-- IMPORTANT: les vérifications croisées projects <-> members passent par
-- coedition_is_owner / coedition_is_member (SECURITY DEFINER) pour éviter la récursion

-- Les utilisateurs peuvent voir leur propre enregistrement de membre
DROP POLICY IF EXISTS "Users can view own membership" ON coedition_members;
CREATE POLICY "Users can view own membership"
  ON coedition_members FOR SELECT
  USING (user_id = auth.uid());

-- Les propriétaires de projet peuvent voir tous les membres de leurs projets
DROP POLICY IF EXISTS "Owners can view all members" ON coedition_members;
CREATE POLICY "Owners can view all members"
  ON coedition_members FOR SELECT
  USING (
    coedition_is_owner(project_id)
  );

-- Les membres voient les autres membres de leurs projets
DROP POLICY IF EXISTS "Members can view co-members" ON coedition_members;
CREATE POLICY "Members can view co-members"
  ON coedition_members FOR SELECT
  USING (coedition_is_member(project_id));

-- Les propriétaires peuvent gérer les membres (INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "Owners can insert members" ON coedition_members;
CREATE POLICY "Owners can insert members"
  ON coedition_members FOR INSERT
  WITH CHECK (
    coedition_is_owner(project_id)
  );

DROP POLICY IF EXISTS "Owners can update members" ON coedition_members;
CREATE POLICY "Owners can update members"
  ON coedition_members FOR UPDATE
  USING (
    coedition_is_owner(project_id)
  )
  WITH CHECK (
    coedition_is_owner(project_id)
  );

DROP POLICY IF EXISTS "Owners can delete members" ON coedition_members;
CREATE POLICY "Owners can delete members"
  ON coedition_members FOR DELETE
  USING (
    coedition_is_owner(project_id)
  );

-- Les utilisateurs peuvent se retirer eux-mêmes (sauf le propriétaire)
DROP POLICY IF EXISTS "Users can leave projects" ON coedition_members;
CREATE POLICY "Users can leave projects"
  ON coedition_members FOR DELETE
  USING (user_id = auth.uid() AND role != 'owner');

-- === coedition_documents ===
DROP POLICY IF EXISTS "Members can view documents" ON coedition_documents;
CREATE POLICY "Members can view documents"
  ON coedition_documents FOR SELECT
  USING (coedition_has_access(project_id, 'viewer'));

DROP POLICY IF EXISTS "Editors can create documents" ON coedition_documents;
CREATE POLICY "Editors can create documents"
  ON coedition_documents FOR INSERT
  WITH CHECK (coedition_has_access(project_id, 'editor'));

DROP POLICY IF EXISTS "Editors can update documents" ON coedition_documents;
CREATE POLICY "Editors can update documents"
  ON coedition_documents FOR UPDATE
  USING (coedition_has_access(project_id, 'editor'))
  WITH CHECK (coedition_has_access(project_id, 'editor'));

DROP POLICY IF EXISTS "Editors can delete documents" ON coedition_documents;
CREATE POLICY "Editors can delete documents"
  ON coedition_documents FOR DELETE
  USING (coedition_has_access(project_id, 'editor'));

-- === coedition_invites ===
DROP POLICY IF EXISTS "Members can view invites" ON coedition_invites;
CREATE POLICY "Members can view invites"
  ON coedition_invites FOR SELECT
  USING (coedition_has_access(project_id, 'viewer'));

DROP POLICY IF EXISTS "Owners can manage invites" ON coedition_invites;
CREATE POLICY "Owners can manage invites"
  ON coedition_invites FOR ALL
  USING (
    coedition_is_owner(project_id)
  )
  WITH CHECK (
    coedition_is_owner(project_id)
  );

DROP POLICY IF EXISTS "Anyone can view valid invites by token" ON coedition_invites;
CREATE POLICY "Anyone can view valid invites by token"
  ON coedition_invites FOR SELECT
  USING (
    is_active = true 
    AND (expires_at IS NULL OR expires_at > NOW())
    AND (max_uses IS NULL OR uses < max_uses)
  );

-- === coedition_comments ===
DROP POLICY IF EXISTS "Members can view comments" ON coedition_comments;
CREATE POLICY "Members can view comments"
  ON coedition_comments FOR SELECT
  USING (coedition_has_access(coedition_get_project_from_document(document_id), 'viewer'));

DROP POLICY IF EXISTS "Commenters can create comments" ON coedition_comments;
CREATE POLICY "Commenters can create comments"
  ON coedition_comments FOR INSERT
  WITH CHECK (
    auth.uid() = user_id 
    AND coedition_has_access(coedition_get_project_from_document(document_id), 'commenter')
  );

DROP POLICY IF EXISTS "Authors can update their comments" ON coedition_comments;
CREATE POLICY "Authors can update their comments"
  ON coedition_comments FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Authors and editors can delete comments" ON coedition_comments;
CREATE POLICY "Authors and editors can delete comments"
  ON coedition_comments FOR DELETE
  USING (
    user_id = auth.uid() 
    OR coedition_has_access(coedition_get_project_from_document(document_id), 'editor')
  );

-- === coedition_suggestions ===
DROP POLICY IF EXISTS "Members can view suggestions" ON coedition_suggestions;
CREATE POLICY "Members can view suggestions"
  ON coedition_suggestions FOR SELECT
  USING (coedition_has_access(coedition_get_project_from_document(document_id), 'viewer'));

DROP POLICY IF EXISTS "Commenters can create suggestions" ON coedition_suggestions;
CREATE POLICY "Commenters can create suggestions"
  ON coedition_suggestions FOR INSERT
  WITH CHECK (
    auth.uid() = user_id 
    AND coedition_has_access(coedition_get_project_from_document(document_id), 'commenter')
  );

DROP POLICY IF EXISTS "Editors can review suggestions" ON coedition_suggestions;
CREATE POLICY "Editors can review suggestions"
  ON coedition_suggestions FOR UPDATE
  USING (coedition_has_access(coedition_get_project_from_document(document_id), 'editor'))
  WITH CHECK (coedition_has_access(coedition_get_project_from_document(document_id), 'editor'));

-- === coedition_versions ===
DROP POLICY IF EXISTS "Members can view versions" ON coedition_versions;
CREATE POLICY "Members can view versions"
  ON coedition_versions FOR SELECT
  USING (coedition_has_access(coedition_get_project_from_document(document_id), 'viewer'));

DROP POLICY IF EXISTS "Editors can create versions" ON coedition_versions;
CREATE POLICY "Editors can create versions"
  ON coedition_versions FOR INSERT
  WITH CHECK (coedition_has_access(coedition_get_project_from_document(document_id), 'editor'));

-- === coedition_activity_log ===
DROP POLICY IF EXISTS "Members can view activity" ON coedition_activity_log;
CREATE POLICY "Members can view activity"
  ON coedition_activity_log FOR SELECT
  USING (coedition_has_access(project_id, 'viewer'));

-- Permettre l'insertion via les triggers (SECURITY DEFINER bypass)
DROP POLICY IF EXISTS "System can log activity" ON coedition_activity_log;
CREATE POLICY "System can log activity"
  ON coedition_activity_log FOR INSERT
  WITH CHECK (true);

-- === coedition_presence ===
DROP POLICY IF EXISTS "Members can view presence" ON coedition_presence;
CREATE POLICY "Members can view presence"
  ON coedition_presence FOR SELECT
  USING (coedition_has_access(coedition_get_project_from_document(document_id), 'viewer'));

DROP POLICY IF EXISTS "Users can update their presence" ON coedition_presence;
CREATE POLICY "Users can update their presence"
  ON coedition_presence FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- ÉTAPE 5: TRIGGERS
-- ============================================================================

-- Trigger pour updated_at sur les projets
CREATE OR REPLACE FUNCTION update_coedition_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_coedition_projects_updated_at_trigger ON coedition_projects;
CREATE TRIGGER update_coedition_projects_updated_at_trigger
  BEFORE UPDATE ON coedition_projects
  FOR EACH ROW
  EXECUTE FUNCTION update_coedition_projects_updated_at();

-- Trigger pour updated_at sur les documents
CREATE OR REPLACE FUNCTION update_coedition_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_coedition_documents_updated_at_trigger ON coedition_documents;
CREATE TRIGGER update_coedition_documents_updated_at_trigger
  BEFORE UPDATE ON coedition_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_coedition_documents_updated_at();

-- Trigger pour updated_at sur les commentaires
CREATE OR REPLACE FUNCTION update_coedition_comments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_coedition_comments_updated_at_trigger ON coedition_comments;
CREATE TRIGGER update_coedition_comments_updated_at_trigger
  BEFORE UPDATE ON coedition_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_coedition_comments_updated_at();

-- Trigger pour créer automatiquement un document initial dans un projet
CREATE OR REPLACE FUNCTION create_initial_document()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO coedition_documents (project_id, title)
  VALUES (NEW.id, 'Document principal');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS create_initial_document_trigger ON coedition_projects;
CREATE TRIGGER create_initial_document_trigger
  AFTER INSERT ON coedition_projects
  FOR EACH ROW
  EXECUTE FUNCTION create_initial_document();

-- Trigger pour ajouter le propriétaire comme membre
CREATE OR REPLACE FUNCTION add_owner_as_member()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO coedition_members (project_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS add_owner_as_member_trigger ON coedition_projects;
CREATE TRIGGER add_owner_as_member_trigger
  AFTER INSERT ON coedition_projects
  FOR EACH ROW
  EXECUTE FUNCTION add_owner_as_member();

-- Trigger pour logger les activités importantes
CREATE OR REPLACE FUNCTION log_coedition_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'coedition_documents' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO coedition_activity_log (project_id, document_id, user_id, action, metadata)
      VALUES (NEW.project_id, NEW.id, auth.uid(), 'document_created', jsonb_build_object('title', NEW.title));
    END IF;
  ELSIF TG_TABLE_NAME = 'coedition_members' THEN
    IF TG_OP = 'INSERT' AND NEW.role != 'owner' THEN
      INSERT INTO coedition_activity_log (project_id, user_id, action, metadata)
      VALUES (NEW.project_id, NEW.user_id, 'member_joined', jsonb_build_object('role', NEW.role));
    ELSIF TG_OP = 'DELETE' THEN
      INSERT INTO coedition_activity_log (project_id, user_id, action, metadata)
      VALUES (OLD.project_id, OLD.user_id, 'member_left', jsonb_build_object('role', OLD.role));
    END IF;
  ELSIF TG_TABLE_NAME = 'coedition_comments' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO coedition_activity_log (project_id, document_id, user_id, action, metadata)
      VALUES (
        coedition_get_project_from_document(NEW.document_id), 
        NEW.document_id, 
        NEW.user_id, 
        CASE WHEN NEW.parent_id IS NULL THEN 'comment_added' ELSE 'comment_replied' END,
        jsonb_build_object('comment_id', NEW.id)
      );
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS log_document_activity ON coedition_documents;
CREATE TRIGGER log_document_activity
  AFTER INSERT ON coedition_documents
  FOR EACH ROW
  EXECUTE FUNCTION log_coedition_activity();

DROP TRIGGER IF EXISTS log_member_activity ON coedition_members;
CREATE TRIGGER log_member_activity
  AFTER INSERT OR DELETE ON coedition_members
  FOR EACH ROW
  EXECUTE FUNCTION log_coedition_activity();

DROP TRIGGER IF EXISTS log_comment_activity ON coedition_comments;
CREATE TRIGGER log_comment_activity
  AFTER INSERT ON coedition_comments
  FOR EACH ROW
  EXECUTE FUNCTION log_coedition_activity();

-- ============================================================================
-- ÉTAPE 6: FONCTIONS UTILITAIRES
-- ============================================================================

-- Fonction pour générer un token d'invitation
CREATE OR REPLACE FUNCTION generate_invite_token()
RETURNS VARCHAR(32) AS $$
DECLARE
  chars VARCHAR := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  result VARCHAR := '';
  i INT;
BEGIN
  FOR i IN 1..32 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour rejoindre un projet via token
CREATE OR REPLACE FUNCTION join_project_via_invite(p_token VARCHAR)
RETURNS JSONB AS $$
DECLARE
  v_invite coedition_invites%ROWTYPE;
  v_role VARCHAR;
  v_member_id UUID;
BEGIN
  -- Récupérer l'invitation
  SELECT * INTO v_invite
  FROM coedition_invites
  WHERE token = p_token
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > NOW())
    AND (max_uses IS NULL OR uses < max_uses);
  
  IF v_invite.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invitation invalide ou expirée');
  END IF;
  
  -- Vérifier si l'utilisateur est déjà membre
  IF EXISTS (
    SELECT 1 FROM coedition_members 
    WHERE project_id = v_invite.project_id AND user_id = auth.uid()
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Vous êtes déjà membre de ce projet');
  END IF;
  
  -- Convertir permission en rôle
  v_role := CASE v_invite.permission
    WHEN 'edit' THEN 'editor'
    WHEN 'comment' THEN 'commenter'
    ELSE 'viewer'
  END;
  
  -- Ajouter comme membre
  INSERT INTO coedition_members (project_id, user_id, role, invited_by, invite_id)
  VALUES (v_invite.project_id, auth.uid(), v_role, v_invite.created_by, v_invite.id)
  RETURNING id INTO v_member_id;
  
  -- Incrémenter le compteur d'utilisations
  UPDATE coedition_invites
  SET uses = uses + 1
  WHERE id = v_invite.id;
  
  RETURN jsonb_build_object(
    'success', true, 
    'project_id', v_invite.project_id,
    'role', v_role,
    'member_id', v_member_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fonction pour obtenir le prochain numéro de version
CREATE OR REPLACE FUNCTION get_next_version_number(p_document_id UUID)
RETURNS INT AS $$
DECLARE
  v_max INT;
BEGIN
  SELECT COALESCE(MAX(version_number), 0) + 1 INTO v_max
  FROM coedition_versions
  WHERE document_id = p_document_id;
  RETURN v_max;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour nettoyer les présences obsolètes
CREATE OR REPLACE FUNCTION cleanup_stale_presence()
RETURNS INT AS $$
DECLARE
  v_count INT;
BEGIN
  DELETE FROM coedition_presence
  WHERE last_seen_at < NOW() - INTERVAL '5 minutes';
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- ÉTAPE 7: VUES
-- ============================================================================

DROP VIEW IF EXISTS coedition_projects_with_stats;
CREATE VIEW coedition_projects_with_stats
WITH (security_invoker = true) AS
SELECT 
  p.*,
  (SELECT COUNT(*) FROM coedition_documents WHERE project_id = p.id) as document_count,
  (SELECT COUNT(*) FROM coedition_members WHERE project_id = p.id) as member_count,
  (SELECT MAX(updated_at) FROM coedition_documents WHERE project_id = p.id) as last_document_update
FROM coedition_projects p;

DROP VIEW IF EXISTS coedition_documents_with_author;
CREATE VIEW coedition_documents_with_author
WITH (security_invoker = true) AS
SELECT 
  d.*,
  (SELECT COUNT(*) FROM coedition_comments WHERE document_id = d.id AND NOT is_resolved) as pending_comments,
  (SELECT COUNT(*) FROM coedition_suggestions WHERE document_id = d.id AND status = 'pending') as pending_suggestions
FROM coedition_documents d;

-- ============================================================================
-- ÉTAPE 8: Enable Realtime
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'coedition_documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE coedition_documents;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'coedition_presence'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE coedition_presence;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'coedition_comments'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE coedition_comments;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'coedition_suggestions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE coedition_suggestions;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'coedition_members'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE coedition_members;
  END IF;
END $$;
