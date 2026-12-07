-- ============================================================================
-- CORRECTIF - Récursion infinie dans les policies RLS de co-édition
-- ============================================================================
-- Erreur : "infinite recursion detected in policy for relation coedition_members"
--
-- Cause : la policy SELECT de coedition_members lisait coedition_projects, dont
-- la policy "Members can view projects" relisait coedition_members, etc.
--
-- Correctif : les vérifications croisées passent par des fonctions
-- SECURITY DEFINER (qui lisent les tables sans déclencher leur RLS).
-- Les vues passent aussi en security_invoker pour respecter le RLS
-- (sinon elles exposent tous les projets à n'importe quel utilisateur).
--
-- Idempotent : peut être exécuté plusieurs fois.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Helper : l'utilisateur connecté est-il propriétaire du projet ?
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION coedition_is_owner(p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM coedition_projects
    WHERE id = p_project_id AND owner_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- 2. coedition_projects
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Members can view projects" ON coedition_projects;
CREATE POLICY "Members can view projects"
  ON coedition_projects FOR SELECT
  USING (coedition_is_member(id));

-- ---------------------------------------------------------------------------
-- 3. coedition_members
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Owners can view all members" ON coedition_members;
CREATE POLICY "Owners can view all members"
  ON coedition_members FOR SELECT
  USING (coedition_is_owner(project_id));

-- Les membres voient les autres membres de leurs projets (liste des membres,
-- compteur sur les cartes projet)
DROP POLICY IF EXISTS "Members can view co-members" ON coedition_members;
CREATE POLICY "Members can view co-members"
  ON coedition_members FOR SELECT
  USING (coedition_is_member(project_id));

DROP POLICY IF EXISTS "Owners can insert members" ON coedition_members;
CREATE POLICY "Owners can insert members"
  ON coedition_members FOR INSERT
  WITH CHECK (coedition_is_owner(project_id));

DROP POLICY IF EXISTS "Owners can update members" ON coedition_members;
CREATE POLICY "Owners can update members"
  ON coedition_members FOR UPDATE
  USING (coedition_is_owner(project_id))
  WITH CHECK (coedition_is_owner(project_id));

DROP POLICY IF EXISTS "Owners can delete members" ON coedition_members;
CREATE POLICY "Owners can delete members"
  ON coedition_members FOR DELETE
  USING (coedition_is_owner(project_id));

-- ---------------------------------------------------------------------------
-- 4. coedition_invites
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Owners can manage invites" ON coedition_invites;
CREATE POLICY "Owners can manage invites"
  ON coedition_invites FOR ALL
  USING (coedition_is_owner(project_id))
  WITH CHECK (coedition_is_owner(project_id));

-- ---------------------------------------------------------------------------
-- 5. Vues : respecter le RLS de l'utilisateur
-- ---------------------------------------------------------------------------
ALTER VIEW IF EXISTS coedition_projects_with_stats SET (security_invoker = true);
ALTER VIEW IF EXISTS coedition_documents_with_author SET (security_invoker = true);

-- Recharger le cache de schéma PostgREST
NOTIFY pgrst, 'reload schema';
