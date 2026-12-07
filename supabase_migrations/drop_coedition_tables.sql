-- ============================================================================
-- NETTOYAGE - Supprimer toutes les tables et fonctions de co-édition
-- Exécuter AVANT de réexécuter create_coedition_tables.sql
-- ============================================================================

-- Supprimer les vues
DROP VIEW IF EXISTS coedition_projects_with_stats CASCADE;
DROP VIEW IF EXISTS coedition_documents_with_author CASCADE;

-- Supprimer les tables (CASCADE supprime les dépendances)
DROP TABLE IF EXISTS coedition_presence CASCADE;
DROP TABLE IF EXISTS coedition_activity_log CASCADE;
DROP TABLE IF EXISTS coedition_versions CASCADE;
DROP TABLE IF EXISTS coedition_suggestions CASCADE;
DROP TABLE IF EXISTS coedition_comments CASCADE;
DROP TABLE IF EXISTS coedition_invites CASCADE;
DROP TABLE IF EXISTS coedition_documents CASCADE;
DROP TABLE IF EXISTS coedition_members CASCADE;
DROP TABLE IF EXISTS coedition_projects CASCADE;

-- Supprimer les fonctions
DROP FUNCTION IF EXISTS coedition_has_access(UUID, VARCHAR) CASCADE;
DROP FUNCTION IF EXISTS coedition_get_project_from_document(UUID) CASCADE;
DROP FUNCTION IF EXISTS coedition_is_member(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS coedition_is_owner(UUID) CASCADE;
DROP FUNCTION IF EXISTS update_coedition_projects_updated_at() CASCADE;
DROP FUNCTION IF EXISTS update_coedition_documents_updated_at() CASCADE;
DROP FUNCTION IF EXISTS update_coedition_comments_updated_at() CASCADE;
DROP FUNCTION IF EXISTS create_initial_document() CASCADE;
DROP FUNCTION IF EXISTS add_owner_as_member() CASCADE;
DROP FUNCTION IF EXISTS log_coedition_activity() CASCADE;
DROP FUNCTION IF EXISTS generate_invite_token() CASCADE;
DROP FUNCTION IF EXISTS join_project_via_invite(VARCHAR) CASCADE;
DROP FUNCTION IF EXISTS get_next_version_number(UUID) CASCADE;
DROP FUNCTION IF EXISTS cleanup_stale_presence() CASCADE;

-- Message de succès
DO $$
BEGIN
  RAISE NOTICE 'Toutes les tables et fonctions de co-édition ont été supprimées.';
END $$;


