// Types pour la fonctionnalité Co-édition

// ============================================================================
// ENUMS ET TYPES DE BASE
// ============================================================================

export type ProjectStatus = 'draft' | 'active' | 'archived';
export type MemberRole = 'owner' | 'editor' | 'commenter' | 'viewer';
export type Permission = 'view' | 'comment' | 'edit';
export type SuggestionStatus = 'pending' | 'accepted' | 'rejected';
export type ActivityAction = 
  | 'project_created'
  | 'project_updated'
  | 'project_archived'
  | 'document_created'
  | 'document_updated'
  | 'document_deleted'
  | 'member_joined'
  | 'member_left'
  | 'member_role_changed'
  | 'comment_added'
  | 'comment_replied'
  | 'comment_resolved'
  | 'suggestion_created'
  | 'suggestion_accepted'
  | 'suggestion_rejected'
  | 'version_created'
  | 'version_restored';

// ============================================================================
// MODÈLES PRINCIPAUX
// ============================================================================

/**
 * Projet collaboratif
 */
export interface CoeditionProject {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  default_permission: Permission;
  cover_color: string;
  created_at: string;
  updated_at: string;
}

/**
 * Projet avec statistiques (vue)
 */
export interface CoeditionProjectWithStats extends CoeditionProject {
  document_count: number;
  member_count: number;
  last_document_update: string | null;
}

/**
 * Document dans un projet
 */
export interface CoeditionDocument {
  id: string;
  project_id: string;
  title: string;
  content_json: TiptapContent;
  y_state: string | null; // Base64 encoded
  word_count: number;
  last_edited_by: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Document avec statistiques (vue)
 */
export interface CoeditionDocumentWithStats extends CoeditionDocument {
  pending_comments: number;
  pending_suggestions: number;
}

/**
 * Membre d'un projet
 */
export interface CoeditionMember {
  id: string;
  project_id: string;
  user_id: string;
  role: MemberRole;
  invited_by: string | null;
  invite_id: string | null;
  joined_at: string;
}

/**
 * Membre avec informations utilisateur
 */
export interface CoeditionMemberWithUser extends CoeditionMember {
  user: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      avatar_url?: string;
      display_name?: string;
    };
  };
}

/**
 * Lien d'invitation
 */
export interface CoeditionInvite {
  id: string;
  project_id: string;
  token: string;
  permission: Permission;
  expires_at: string | null;
  max_uses: number | null;
  uses: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

/**
 * Commentaire sur un document
 */
export interface CoeditionComment {
  id: string;
  document_id: string;
  user_id: string;
  selection_json: SelectionRange | null;
  content: string;
  parent_id: string | null;
  is_resolved: boolean;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Commentaire avec informations utilisateur et réponses
 */
export interface CoeditionCommentWithUser extends CoeditionComment {
  user: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      avatar_url?: string;
      display_name?: string;
    };
  };
  replies?: CoeditionCommentWithUser[];
}

/**
 * Suggestion de modification
 */
export interface CoeditionSuggestion {
  id: string;
  document_id: string;
  user_id: string;
  original_content: string | null;
  suggested_content: string;
  selection_json: SelectionRange;
  status: SuggestionStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

/**
 * Suggestion avec informations utilisateur
 */
export interface CoeditionSuggestionWithUser extends CoeditionSuggestion {
  user: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      avatar_url?: string;
      display_name?: string;
    };
  };
}

/**
 * Version d'un document
 */
export interface CoeditionVersion {
  id: string;
  document_id: string;
  user_id: string | null;
  version_number: number;
  title: string | null;
  content_json: TiptapContent;
  y_state_snapshot: string | null; // Base64 encoded
  word_count: number;
  created_at: string;
}

/**
 * Entrée du journal d'activité
 */
export interface CoeditionActivityLog {
  id: string;
  project_id: string;
  document_id: string | null;
  user_id: string | null;
  action: ActivityAction;
  metadata: Record<string, unknown>;
  created_at: string;
}

/**
 * Activité avec informations utilisateur
 */
export interface CoeditionActivityLogWithUser extends CoeditionActivityLog {
  user: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      avatar_url?: string;
    };
  } | null;
}

/**
 * Présence en temps réel
 */
export interface CoeditionPresence {
  id: string;
  document_id: string;
  user_id: string;
  cursor_position: CursorPosition | null;
  selection_json: SelectionRange | null;
  last_seen_at: string;
}

/**
 * Présence avec informations utilisateur
 */
export interface CoeditionPresenceWithUser extends CoeditionPresence {
  user: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      avatar_url?: string;
      display_name?: string;
    };
  };
  color: string; // Couleur assignée pour les curseurs
}

// ============================================================================
// TYPES POUR L'ÉDITEUR
// ============================================================================

/**
 * Contenu Tiptap/ProseMirror
 */
export interface TiptapContent {
  type: 'doc';
  content?: TiptapNode[];
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/**
 * Position du curseur dans le document
 */
export interface CursorPosition {
  from: number;
  to: number;
}

/**
 * Plage de sélection dans le document
 */
export interface SelectionRange {
  from: number;
  to: number;
  // Pour les commentaires/suggestions, on peut aussi stocker le texte
  text?: string;
}

/**
 * État de l'awareness Y.js
 */
export interface AwarenessState {
  user: {
    id: string;
    name: string;
    color: string;
    avatar?: string;
  };
  cursor?: CursorPosition;
  selection?: SelectionRange;
}

// ============================================================================
// PAYLOADS API
// ============================================================================

/**
 * Création de projet
 */
export interface CreateProjectPayload {
  title: string;
  description?: string;
  status?: ProjectStatus;
  default_permission?: Permission;
  cover_color?: string;
}

/**
 * Mise à jour de projet
 */
export interface UpdateProjectPayload {
  title?: string;
  description?: string | null;
  status?: ProjectStatus;
  default_permission?: Permission;
  cover_color?: string;
}

/**
 * Création de document
 */
export interface CreateDocumentPayload {
  project_id: string;
  title?: string;
  content_json?: TiptapContent;
}

/**
 * Mise à jour de document
 */
export interface UpdateDocumentPayload {
  title?: string;
  content_json?: TiptapContent;
  y_state?: string;
  word_count?: number;
}

/**
 * Création d'invitation
 */
export interface CreateInvitePayload {
  project_id: string;
  permission: Permission;
  expires_at?: string;
  max_uses?: number;
}

/**
 * Création de commentaire
 */
export interface CreateCommentPayload {
  document_id: string;
  content: string;
  selection_json?: SelectionRange;
  parent_id?: string;
}

/**
 * Mise à jour de commentaire
 */
export interface UpdateCommentPayload {
  content?: string;
  is_resolved?: boolean;
}

/**
 * Création de suggestion
 */
export interface CreateSuggestionPayload {
  document_id: string;
  original_content?: string;
  suggested_content: string;
  selection_json: SelectionRange;
}

/**
 * Revue de suggestion
 */
export interface ReviewSuggestionPayload {
  status: 'accepted' | 'rejected';
}

/**
 * Création de version
 */
export interface CreateVersionPayload {
  document_id: string;
  title?: string;
  content_json: TiptapContent;
  y_state_snapshot?: string;
  word_count?: number;
}

/**
 * Mise à jour de membre
 */
export interface UpdateMemberPayload {
  role: MemberRole;
}

// ============================================================================
// ÉTATS UI
// ============================================================================

export type CoeditionUIState =
  | 'loading'
  | 'no_projects'
  | 'project_list'
  | 'project_view'
  | 'document_edit'
  | 'error';

export type EditorMode = 'edit' | 'suggest' | 'view';

// ============================================================================
// RÉPONSES API
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface JoinProjectResponse {
  success: boolean;
  project_id?: string;
  role?: MemberRole;
  member_id?: string;
  error?: string;
}

// ============================================================================
// CONSTANTES
// ============================================================================

/**
 * Couleurs disponibles pour les projets
 */
export const PROJECT_COLORS = [
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
] as const;

/**
 * Couleurs pour les curseurs des utilisateurs
 */
export const CURSOR_COLORS = [
  '#F87171', // Red
  '#FB923C', // Orange
  '#FBBF24', // Amber
  '#A3E635', // Lime
  '#34D399', // Emerald
  '#22D3EE', // Cyan
  '#60A5FA', // Blue
  '#A78BFA', // Violet
  '#F472B6', // Pink
  '#94A3B8', // Slate
] as const;

/**
 * Labels pour les rôles
 */
export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: 'Propriétaire',
  editor: 'Éditeur',
  commenter: 'Commentateur',
  viewer: 'Lecteur',
};

/**
 * Labels pour les permissions
 */
export const PERMISSION_LABELS: Record<Permission, string> = {
  view: 'Lecture',
  comment: 'Commentaire',
  edit: 'Édition',
};

/**
 * Labels pour les statuts de projet
 */
export const STATUS_LABELS: Record<ProjectStatus, string> = {
  draft: 'Brouillon',
  active: 'Actif',
  archived: 'Archivé',
};

/**
 * Labels pour les actions d'activité
 */
export const ACTIVITY_LABELS: Record<ActivityAction, string> = {
  project_created: 'a créé le projet',
  project_updated: 'a modifié le projet',
  project_archived: 'a archivé le projet',
  document_created: 'a créé un document',
  document_updated: 'a modifié un document',
  document_deleted: 'a supprimé un document',
  member_joined: 'a rejoint le projet',
  member_left: 'a quitté le projet',
  member_role_changed: 'a changé de rôle',
  comment_added: 'a ajouté un commentaire',
  comment_replied: 'a répondu à un commentaire',
  comment_resolved: 'a résolu un commentaire',
  suggestion_created: 'a fait une suggestion',
  suggestion_accepted: 'a accepté une suggestion',
  suggestion_rejected: 'a refusé une suggestion',
  version_created: 'a créé une version',
  version_restored: 'a restauré une version',
};


