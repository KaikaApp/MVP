import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import { toast } from "sonner";
import type {
  CoeditionProject,
  CoeditionProjectWithStats,
  CoeditionDocument,
  CoeditionDocumentWithStats,
  CoeditionMember,
  CoeditionMemberWithUser,
  CoeditionComment,
  CoeditionCommentWithUser,
  CoeditionSuggestion,
  CoeditionSuggestionWithUser,
  CoeditionVersion,
  CoeditionActivityLog,
  CoeditionActivityLogWithUser,
  CoeditionPresenceWithUser,
  CoeditionInvite,
  CoeditionUIState,
  EditorMode,
  CreateProjectPayload,
  UpdateProjectPayload,
  CreateDocumentPayload,
  UpdateDocumentPayload,
  CreateCommentPayload,
  UpdateCommentPayload,
  CreateSuggestionPayload,
  CreateInvitePayload,
  MemberRole,
  TiptapContent,
} from "@/lib/coedition/types";
import { getUserColor, getDisplayName, countWords, extractTextFromTiptap } from "@/lib/coedition/utils";
import { fetchPublicProfiles } from "@/lib/shared/public-profiles";

// ============================================================================
// PROFILS DES AUTRES MEMBRES
// ============================================================================

/** Forme attendue par les composants (`getDisplayName`, avatars). */
interface CoeditionUserCard {
  id: string;
  email: string;
  user_metadata: { display_name?: string; avatar_url?: string };
}

/**
 * Noms et avatars des autres membres via la RPC `public_profile_cards`
 * (la RLS de `profiles`/`user_profiles` ne laisse lire que son propre
 * profil : l'ancienne lecture directe revenait vide pour les autres). Le
 * contrat ne publie ni l'e-mail ni le nom complet : seul le prénom s'affiche.
 */
async function fetchCoeditionUsers(
  supabase: ReturnType<typeof createClient>,
  ids: string[]
): Promise<Map<string, CoeditionUserCard>> {
  const profiles = await fetchPublicProfiles(supabase, ids);
  const out = new Map<string, CoeditionUserCard>();
  profiles.forEach((p, id) => {
    out.set(id, {
      id,
      email: p.firstName ?? "Utilisateur",
      user_metadata: {
        ...(p.firstName ? { display_name: p.firstName } : {}),
        ...(p.avatarUrl ? { avatar_url: p.avatarUrl } : {}),
      },
    });
  });
  return out;
}

// ============================================================================
// TYPES DU STORE
// ============================================================================

interface CoeditionState {
  // État principal
  uiState: CoeditionUIState;
  loading: boolean;
  error: string | null;

  // Projets
  projects: CoeditionProjectWithStats[];
  currentProject: CoeditionProject | null;
  currentProjectMembers: CoeditionMemberWithUser[];
  currentProjectInvites: CoeditionInvite[];

  // Documents
  documents: CoeditionDocumentWithStats[];
  currentDocument: CoeditionDocument | null;

  // Collaboration
  comments: CoeditionCommentWithUser[];
  suggestions: CoeditionSuggestionWithUser[];
  versions: CoeditionVersion[];
  presence: CoeditionPresenceWithUser[];
  activityLog: CoeditionActivityLogWithUser[];

  // Éditeur
  editorMode: EditorMode;
  isSaving: boolean;
  lastSavedAt: Date | null;
  unsavedChanges: boolean;
  /**
   * Version du serveur modifiée par quelqu'un d'autre pendant qu'on écrivait.
   * Tant qu'elle est là, rien n'est enregistré : la personne choisit sa version
   * ou la leur (même arbitrage que `document_editing_session.dart` sur mobile).
   */
  conflict: CoeditionDocument | null;
  /** Dernier contenu envoyé par cet onglet : son retour ne remplace pas la frappe en cours. */
  lastSentJson: string | null;

  // Utilisateur courant
  currentUserId: string | null;
  currentUserRole: MemberRole | null;

  // Actions - Initialisation
  initialize: () => Promise<void>;
  reset: () => void;

  // Actions - Projets
  fetchProjects: () => Promise<void>;
  fetchProject: (projectId: string) => Promise<void>;
  createProject: (payload: CreateProjectPayload) => Promise<string | null>;
  updateProject: (projectId: string, payload: UpdateProjectPayload) => Promise<boolean>;
  deleteProject: (projectId: string) => Promise<boolean>;
  archiveProject: (projectId: string) => Promise<boolean>;

  // Actions - Documents
  fetchDocuments: (projectId: string) => Promise<void>;
  fetchDocument: (documentId: string) => Promise<void>;
  createDocument: (payload: CreateDocumentPayload) => Promise<string | null>;
  updateDocument: (documentId: string, payload: UpdateDocumentPayload) => Promise<boolean>;
  deleteDocument: (documentId: string) => Promise<boolean>;
  saveDocumentContent: (content: TiptapContent, options?: { force?: boolean }) => Promise<boolean>;
  keepMyVersion: (content: TiptapContent) => Promise<boolean>;
  takeTheirVersion: () => void;

  // Actions - Membres
  fetchMembers: (projectId: string) => Promise<void>;
  updateMemberRole: (memberId: string, role: MemberRole) => Promise<boolean>;
  removeMember: (memberId: string) => Promise<boolean>;
  leaveProject: (projectId: string) => Promise<boolean>;

  // Actions - Invitations
  fetchInvites: (projectId: string) => Promise<void>;
  createInvite: (payload: CreateInvitePayload) => Promise<CoeditionInvite | null>;
  revokeInvite: (inviteId: string) => Promise<boolean>;
  joinProject: (token: string) => Promise<{ success: boolean; projectId?: string; error?: string }>;

  // Actions - Commentaires
  fetchComments: (documentId: string) => Promise<void>;
  createComment: (payload: CreateCommentPayload) => Promise<boolean>;
  updateComment: (commentId: string, payload: UpdateCommentPayload) => Promise<boolean>;
  deleteComment: (commentId: string) => Promise<boolean>;
  resolveComment: (commentId: string) => Promise<boolean>;

  // Actions - Suggestions
  fetchSuggestions: (documentId: string) => Promise<void>;
  createSuggestion: (payload: CreateSuggestionPayload) => Promise<boolean>;
  acceptSuggestion: (suggestionId: string) => Promise<boolean>;
  rejectSuggestion: (suggestionId: string) => Promise<boolean>;

  // Actions - Versions
  fetchVersions: (documentId: string) => Promise<void>;
  createVersion: (title?: string) => Promise<boolean>;
  restoreVersion: (versionId: string) => Promise<boolean>;

  // Actions - Présence
  updatePresence: (cursorPosition: { from: number; to: number } | null) => Promise<void>;
  subscribeToPresence: (documentId: string) => () => void;
  subscribeToDocumentChanges: (documentId: string) => () => void;

  // Actions - Activité
  fetchActivityLog: (projectId: string) => Promise<void>;

  // Actions - Éditeur
  setEditorMode: (mode: EditorMode) => void;
  setUnsavedChanges: (hasChanges: boolean) => void;

  // Helpers
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUIState: (state: CoeditionUIState) => void;
}

// ============================================================================
// STORE
// ============================================================================

export const useCoeditionStore = create<CoeditionState>((set, get) => ({
  // État initial
  uiState: "loading",
  loading: true,
  error: null,

  projects: [],
  currentProject: null,
  currentProjectMembers: [],
  currentProjectInvites: [],

  documents: [],
  currentDocument: null,

  comments: [],
  suggestions: [],
  versions: [],
  presence: [],
  activityLog: [],

  editorMode: "edit",
  isSaving: false,
  lastSavedAt: null,
  unsavedChanges: false,
  conflict: null,
  lastSentJson: null,

  currentUserId: null,
  currentUserRole: null,

  // Setters
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setUIState: (uiState) => set({ uiState }),
  setEditorMode: (editorMode) => set({ editorMode }),
  setUnsavedChanges: (unsavedChanges) => set({ unsavedChanges }),

  // ============================================================================
  // INITIALISATION
  // ============================================================================

  initialize: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ uiState: "error", loading: false, error: "Non authentifié" });
        return;
      }

      set({ currentUserId: user.id });
      await get().fetchProjects();

      const { projects } = get();
      set({
        uiState: projects.length > 0 ? "project_list" : "no_projects",
        loading: false,
      });
    } catch (error) {
      console.error("Failed to initialize Co-edition:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur d'initialisation",
        uiState: "error",
        loading: false,
      });
    }
  },

  reset: () => {
    set({
      uiState: "loading",
      loading: false,
      error: null,
      projects: [],
      currentProject: null,
      currentProjectMembers: [],
      currentProjectInvites: [],
      documents: [],
      currentDocument: null,
      comments: [],
      suggestions: [],
      versions: [],
      presence: [],
      activityLog: [],
      editorMode: "edit",
      isSaving: false,
      lastSavedAt: null,
      unsavedChanges: false,
      conflict: null,
      lastSentJson: null,
      currentUserRole: null,
    });
  },

  // ============================================================================
  // PROJETS
  // ============================================================================

  fetchProjects: async () => {
    const supabase = createClient();
    const { currentUserId } = get();

    if (!currentUserId) return;

    try {
      // Récupérer les projets où l'utilisateur est membre
      const { data: memberProjects, error: memberError } = await supabase
        .from("coedition_members")
        .select("project_id")
        .eq("user_id", currentUserId);

      if (memberError) throw memberError;

      const projectIds = memberProjects?.map((m) => m.project_id) || [];

      if (projectIds.length === 0) {
        set({ projects: [] });
        return;
      }

      // Récupérer les détails des projets
      const { data: projects, error: projectsError } = await supabase
        .from("coedition_projects")
        .select("*")
        .in("id", projectIds)
        .order("updated_at", { ascending: false });

      if (projectsError) throw projectsError;

      // Ajouter les statistiques
      const projectsWithStats: CoeditionProjectWithStats[] = await Promise.all(
        (projects || []).map(async (project) => {
          const [docsResult, membersResult] = await Promise.all([
            supabase
              .from("coedition_documents")
              .select("id, updated_at")
              .eq("project_id", project.id),
            supabase
              .from("coedition_members")
              .select("id")
              .eq("project_id", project.id),
          ]);

          const docs = docsResult.data || [];
          const members = membersResult.data || [];
          const lastDocUpdate = docs.length > 0
            ? docs.reduce((latest, doc) => 
                doc.updated_at > latest ? doc.updated_at : latest, docs[0].updated_at)
            : null;

          return {
            ...project,
            document_count: docs.length,
            member_count: members.length,
            last_document_update: lastDocUpdate,
          };
        })
      );

      set({ projects: projectsWithStats });
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : typeof error === 'object' && error !== null && 'message' in error
          ? (error as { message: string }).message
          : "Erreur inconnue";
      console.error("Failed to fetch projects:", errorMessage, error);
      
      // Si la table n'existe pas, donner un message plus clair
      if (
        errorMessage.includes("does not exist") || 
        errorMessage.includes("relation") ||
        errorMessage.includes("Could not find the table") ||
        errorMessage.includes("schema cache")
      ) {
        set({ error: "Les tables de co-édition n'existent pas encore. Veuillez exécuter la migration SQL dans Supabase." });
      } else {
        set({ error: "Erreur lors du chargement des projets" });
      }
    }
  },

  fetchProject: async (projectId: string) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      // Récupérer le projet
      const { data: project, error: projectError } = await supabase
        .from("coedition_projects")
        .select("*")
        .eq("id", projectId)
        .single();

      if (projectError) throw projectError;

      // Récupérer le rôle de l'utilisateur
      const { data: member } = await supabase
        .from("coedition_members")
        .select("role")
        .eq("project_id", projectId)
        .eq("user_id", currentUserId!)
        .single();

      set({
        currentProject: project,
        currentUserRole: member?.role || null,
        uiState: "project_view",
      });

      // Charger les données associées
      await Promise.all([
        get().fetchDocuments(projectId),
        get().fetchMembers(projectId),
        get().fetchInvites(projectId),
      ]);
    } catch (error) {
      console.error("Failed to fetch project:", error);
      set({ error: "Projet non trouvé" });
    }
  },

  createProject: async (payload: CreateProjectPayload) => {
    const supabase = createClient();
    const { currentUserId } = get();

    if (!currentUserId) return null;

    try {
      const { data, error } = await supabase
        .from("coedition_projects")
        .insert({
          ...payload,
          owner_id: currentUserId,
        })
        .select()
        .single();

      if (error) throw error;

      // Rafraîchir la liste
      await get().fetchProjects();

      return data.id;
    } catch (error) {
      console.error("Failed to create project:", error);
      set({ error: "Erreur lors de la création du projet" });
      return null;
    }
  },

  updateProject: async (projectId: string, payload: UpdateProjectPayload) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_projects")
        .update(payload)
        .eq("id", projectId);

      if (error) throw error;

      // Mettre à jour le state
      set((state) => ({
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, ...payload }
          : state.currentProject,
        projects: state.projects.map((p) =>
          p.id === projectId ? { ...p, ...payload } : p
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to update project:", error);
      set({ error: "Erreur lors de la mise à jour" });
      return false;
    }
  },

  deleteProject: async (projectId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_projects")
        .delete()
        .eq("id", projectId);

      if (error) throw error;

      set((state) => ({
        projects: state.projects.filter((p) => p.id !== projectId),
        currentProject: state.currentProject?.id === projectId ? null : state.currentProject,
      }));

      return true;
    } catch (error) {
      console.error("Failed to delete project:", error);
      set({ error: "Erreur lors de la suppression" });
      return false;
    }
  },

  archiveProject: async (projectId: string) => {
    return get().updateProject(projectId, { status: "archived" });
  },

  // ============================================================================
  // DOCUMENTS
  // ============================================================================

  fetchDocuments: async (projectId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_documents")
        .select("*")
        .eq("project_id", projectId)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      // Ajouter les statistiques (commentaires et suggestions en attente)
      const docsWithStats: CoeditionDocumentWithStats[] = await Promise.all(
        (data || []).map(async (doc) => {
          const [commentsResult, suggestionsResult] = await Promise.all([
            supabase
              .from("coedition_comments")
              .select("id")
              .eq("document_id", doc.id)
              .eq("is_resolved", false),
            supabase
              .from("coedition_suggestions")
              .select("id")
              .eq("document_id", doc.id)
              .eq("status", "pending"),
          ]);

          return {
            ...doc,
            pending_comments: commentsResult.data?.length || 0,
            pending_suggestions: suggestionsResult.data?.length || 0,
          };
        })
      );

      set({ documents: docsWithStats });
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    }
  },

  fetchDocument: async (documentId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_documents")
        .select("*")
        .eq("id", documentId)
        .single();

      if (error) throw error;

      set({
        currentDocument: data,
        uiState: "document_edit",
      });

      // Charger commentaires, suggestions et versions
      await Promise.all([
        get().fetchComments(documentId),
        get().fetchSuggestions(documentId),
        get().fetchVersions(documentId),
      ]);
    } catch (error) {
      console.error("Failed to fetch document:", error);
      set({ error: "Document non trouvé" });
    }
  },

  createDocument: async (payload: CreateDocumentPayload) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_documents")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;

      // Rafraîchir la liste
      await get().fetchDocuments(payload.project_id);

      return data.id;
    } catch (error) {
      console.error("Failed to create document:", error);
      set({ error: "Erreur lors de la création du document" });
      return null;
    }
  },

  updateDocument: async (documentId: string, payload: UpdateDocumentPayload) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { error } = await supabase
        .from("coedition_documents")
        .update({
          ...payload,
          last_edited_by: currentUserId,
        })
        .eq("id", documentId);

      if (error) throw error;

      set((state) => ({
        currentDocument: state.currentDocument?.id === documentId
          ? { ...state.currentDocument, ...payload, last_edited_by: currentUserId }
          : state.currentDocument,
      }));

      return true;
    } catch (error) {
      console.error("Failed to update document:", error);
      return false;
    }
  },

  deleteDocument: async (documentId: string) => {
    const supabase = createClient();
    const { currentProject } = get();

    try {
      const { error } = await supabase
        .from("coedition_documents")
        .delete()
        .eq("id", documentId);

      if (error) throw error;

      set((state) => ({
        documents: state.documents.filter((d) => d.id !== documentId),
        currentDocument: state.currentDocument?.id === documentId ? null : state.currentDocument,
      }));

      if (currentProject) {
        await get().fetchDocuments(currentProject.id);
      }

      return true;
    } catch (error) {
      console.error("Failed to delete document:", error);
      return false;
    }
  },

  saveDocumentContent: async (content: TiptapContent, options?: { force?: boolean }) => {
    const { currentDocument, currentUserId, conflict } = get();
    if (!currentDocument) return false;
    // En attente d'arbitrage : on n'écrase pas la version de l'autre.
    if (conflict && !options?.force) return false;

    const supabase = createClient();
    set({ isSaving: true, lastSentJson: JSON.stringify(content) });

    try {
      const text = extractTextFromTiptap(content);
      const wordCount = countWords(text);
      let base = options?.force && conflict ? conflict.updated_at : currentDocument.updated_at;

      // Enregistrement conditionnel : seulement si personne n'a écrit depuis
      // la version chargée. Deux essais : si seul `updated_at` a bougé
      // (renommage, même contenu), on repart de la nouvelle date.
      for (let attempt = 0; attempt < 2; attempt++) {
        let query = supabase
          .from("coedition_documents")
          .update({ content_json: content, word_count: wordCount, last_edited_by: currentUserId })
          .eq("id", currentDocument.id);
        if (base) query = query.eq("updated_at", base);
        const { data: rows, error } = await query.select("*");
        if (error) throw error;

        if (rows && rows.length > 0) {
          const saved = rows[0] as CoeditionDocument;
          set({
            lastSavedAt: new Date(),
            unsavedChanges: false,
            conflict: null,
            currentDocument: { ...get().currentDocument!, ...saved },
          });
          return true;
        }

        // Rien d'écrit : le document a changé, ou la RLS a refusé.
        const { data: remote, error: remoteError } = await supabase
          .from("coedition_documents")
          .select("*")
          .eq("id", currentDocument.id)
          .single();
        if (remoteError || !remote) throw remoteError ?? new Error("Document introuvable");
        const remoteDoc = remote as CoeditionDocument;
        if (!base || Date.parse(remoteDoc.updated_at) === Date.parse(base)) {
          toast.error("Enregistrement refusé : ton rôle ne permet pas de modifier ce document.");
          return false;
        }
        const sameContent =
          JSON.stringify(remoteDoc.content_json) === JSON.stringify(get().currentDocument?.content_json);
        if (!sameContent) {
          set({ conflict: remoteDoc });
          return false;
        }
        base = remoteDoc.updated_at;
      }
      return false;
    } catch (error) {
      console.error("Failed to save document content:", error);
      return false;
    } finally {
      set({ isSaving: false });
    }
  },

  keepMyVersion: async (content: TiptapContent) => {
    if (!get().conflict) return false;
    return get().saveDocumentContent(content, { force: true });
  },

  takeTheirVersion: () => {
    const { conflict, currentDocument } = get();
    if (!conflict || !currentDocument) return;
    set({
      currentDocument: { ...currentDocument, ...conflict },
      conflict: null,
      unsavedChanges: false,
      lastSentJson: null,
    });
  },

  // ============================================================================
  // MEMBRES
  // ============================================================================

  fetchMembers: async (projectId: string) => {
    const supabase = createClient();

    try {
      const { data: members, error } = await supabase
        .from("coedition_members")
        .select("*")
        .eq("project_id", projectId)
        .order("joined_at", { ascending: true });

      if (error) throw error;

      // Récupérer les infos utilisateurs
      const userIds = members?.map((m) => m.user_id) || [];
      const usersMap = await fetchCoeditionUsers(supabase, userIds);

      const membersWithUsers: CoeditionMemberWithUser[] = (members || []).map((m) => ({
        ...m,
        user: usersMap.get(m.user_id) || {
          id: m.user_id,
          email: "Utilisateur",
          user_metadata: {},
        },
      }));

      set({ currentProjectMembers: membersWithUsers });
    } catch (error) {
      console.error("Failed to fetch members:", error);
    }
  },

  updateMemberRole: async (memberId: string, role: MemberRole) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_members")
        .update({ role })
        .eq("id", memberId);

      if (error) throw error;

      set((state) => ({
        currentProjectMembers: state.currentProjectMembers.map((m) =>
          m.id === memberId ? { ...m, role } : m
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to update member role:", error);
      return false;
    }
  },

  removeMember: async (memberId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_members")
        .delete()
        .eq("id", memberId);

      if (error) throw error;

      set((state) => ({
        currentProjectMembers: state.currentProjectMembers.filter((m) => m.id !== memberId),
      }));

      return true;
    } catch (error) {
      console.error("Failed to remove member:", error);
      return false;
    }
  },

  leaveProject: async (projectId: string) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { error } = await supabase
        .from("coedition_members")
        .delete()
        .eq("project_id", projectId)
        .eq("user_id", currentUserId!);

      if (error) throw error;

      set((state) => ({
        projects: state.projects.filter((p) => p.id !== projectId),
        currentProject: state.currentProject?.id === projectId ? null : state.currentProject,
      }));

      return true;
    } catch (error) {
      console.error("Failed to leave project:", error);
      return false;
    }
  },

  // ============================================================================
  // INVITATIONS
  // ============================================================================

  fetchInvites: async (projectId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_invites")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      set({ currentProjectInvites: data || [] });
    } catch (error) {
      console.error("Failed to fetch invites:", error);
    }
  },

  createInvite: async (payload: CreateInvitePayload) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      // Générer un token via la fonction SQL
      const { data: tokenData } = await supabase.rpc("generate_invite_token");
      const token = tokenData || Math.random().toString(36).substring(2, 34);

      const { data, error } = await supabase
        .from("coedition_invites")
        .insert({
          ...payload,
          token,
          created_by: currentUserId,
        })
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        currentProjectInvites: [data, ...state.currentProjectInvites],
      }));

      return data;
    } catch (error) {
      console.error("Failed to create invite:", error);
      return null;
    }
  },

  revokeInvite: async (inviteId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_invites")
        .update({ is_active: false })
        .eq("id", inviteId);

      if (error) throw error;

      set((state) => ({
        currentProjectInvites: state.currentProjectInvites.map((i) =>
          i.id === inviteId ? { ...i, is_active: false } : i
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to revoke invite:", error);
      return false;
    }
  },

  joinProject: async (token: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase.rpc("join_project_via_invite", {
        p_token: token,
      });

      if (error) throw error;

      const result = data as { success: boolean; project_id?: string; error?: string };

      if (result.success && result.project_id) {
        await get().fetchProjects();
        return { success: true, projectId: result.project_id };
      }

      return { success: false, error: result.error || "Erreur inconnue" };
    } catch (error) {
      console.error("Failed to join project:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur lors de la jonction",
      };
    }
  },

  // ============================================================================
  // COMMENTAIRES
  // ============================================================================

  fetchComments: async (documentId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_comments")
        .select("*")
        .eq("document_id", documentId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Récupérer les infos utilisateurs
      const userIds = [...new Set(data?.map((c) => c.user_id) || [])];
      const usersMap = await fetchCoeditionUsers(supabase, userIds);

      // Organiser en threads
      const commentsWithUsers: CoeditionCommentWithUser[] = (data || [])
        .filter((c) => !c.parent_id)
        .map((comment) => ({
          ...comment,
          user: usersMap.get(comment.user_id) || {
            id: comment.user_id,
            email: "Utilisateur",
            user_metadata: {},
          },
          replies: (data || [])
            .filter((c) => c.parent_id === comment.id)
            .map((reply) => ({
              ...reply,
              user: usersMap.get(reply.user_id) || {
                id: reply.user_id,
                email: "Utilisateur",
                user_metadata: {},
              },
            })),
        }));

      set({ comments: commentsWithUsers });
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    }
  },

  createComment: async (payload: CreateCommentPayload) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { data, error } = await supabase
        .from("coedition_comments")
        .insert({
          ...payload,
          user_id: currentUserId,
        })
        .select()
        .single();

      if (error) throw error;

      // Rafraîchir les commentaires
      await get().fetchComments(payload.document_id);

      return true;
    } catch (error) {
      console.error("Failed to create comment:", error);
      return false;
    }
  },

  updateComment: async (commentId: string, payload: UpdateCommentPayload) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_comments")
        .update(payload)
        .eq("id", commentId);

      if (error) throw error;

      // Rafraîchir si on a un document courant
      const { currentDocument } = get();
      if (currentDocument) {
        await get().fetchComments(currentDocument.id);
      }

      return true;
    } catch (error) {
      console.error("Failed to update comment:", error);
      return false;
    }
  },

  deleteComment: async (commentId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("coedition_comments")
        .delete()
        .eq("id", commentId);

      if (error) throw error;

      set((state) => ({
        comments: state.comments.filter((c) => c.id !== commentId),
      }));

      return true;
    } catch (error) {
      console.error("Failed to delete comment:", error);
      return false;
    }
  },

  resolveComment: async (commentId: string) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { error } = await supabase
        .from("coedition_comments")
        .update({
          is_resolved: true,
          resolved_by: currentUserId,
          resolved_at: new Date().toISOString(),
        })
        .eq("id", commentId);

      if (error) throw error;

      set((state) => ({
        comments: state.comments.map((c) =>
          c.id === commentId
            ? {
                ...c,
                is_resolved: true,
                resolved_by: currentUserId,
                resolved_at: new Date().toISOString(),
              }
            : c
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to resolve comment:", error);
      return false;
    }
  },

  // ============================================================================
  // SUGGESTIONS
  // ============================================================================

  fetchSuggestions: async (documentId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_suggestions")
        .select("*")
        .eq("document_id", documentId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Récupérer les infos utilisateurs
      const userIds = [...new Set(data?.map((s) => s.user_id) || [])];
      const usersMap = await fetchCoeditionUsers(supabase, userIds);

      const suggestionsWithUsers: CoeditionSuggestionWithUser[] = (data || []).map((s) => ({
        ...s,
        user: usersMap.get(s.user_id) || {
          id: s.user_id,
          email: "Utilisateur",
          user_metadata: {},
        },
      }));

      set({ suggestions: suggestionsWithUsers });
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
    }
  },

  createSuggestion: async (payload: CreateSuggestionPayload) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { error } = await supabase
        .from("coedition_suggestions")
        .insert({
          ...payload,
          user_id: currentUserId,
        });

      if (error) throw error;

      await get().fetchSuggestions(payload.document_id);

      return true;
    } catch (error) {
      console.error("Failed to create suggestion:", error);
      return false;
    }
  },

  acceptSuggestion: async (suggestionId: string) => {
    const supabase = createClient();
    const { currentUserId, currentDocument } = get();

    try {
      const { error } = await supabase
        .from("coedition_suggestions")
        .update({
          status: "accepted",
          reviewed_by: currentUserId,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", suggestionId);

      if (error) throw error;

      set((state) => ({
        suggestions: state.suggestions.map((s) =>
          s.id === suggestionId
            ? {
                ...s,
                status: "accepted" as const,
                reviewed_by: currentUserId,
                reviewed_at: new Date().toISOString(),
              }
            : s
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to accept suggestion:", error);
      return false;
    }
  },

  rejectSuggestion: async (suggestionId: string) => {
    const supabase = createClient();
    const { currentUserId } = get();

    try {
      const { error } = await supabase
        .from("coedition_suggestions")
        .update({
          status: "rejected",
          reviewed_by: currentUserId,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", suggestionId);

      if (error) throw error;

      set((state) => ({
        suggestions: state.suggestions.map((s) =>
          s.id === suggestionId
            ? {
                ...s,
                status: "rejected" as const,
                reviewed_by: currentUserId,
                reviewed_at: new Date().toISOString(),
              }
            : s
        ),
      }));

      return true;
    } catch (error) {
      console.error("Failed to reject suggestion:", error);
      return false;
    }
  },

  // ============================================================================
  // VERSIONS
  // ============================================================================

  fetchVersions: async (documentId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_versions")
        .select("*")
        .eq("document_id", documentId)
        .order("version_number", { ascending: false });

      if (error) throw error;

      set({ versions: data || [] });
    } catch (error) {
      console.error("Failed to fetch versions:", error);
    }
  },

  createVersion: async (title?: string) => {
    const supabase = createClient();
    const { currentDocument, currentUserId } = get();

    if (!currentDocument) return false;

    try {
      // Obtenir le prochain numéro de version
      const { data: nextVersion } = await supabase.rpc("get_next_version_number", {
        p_document_id: currentDocument.id,
      });

      const { error } = await supabase
        .from("coedition_versions")
        .insert({
          document_id: currentDocument.id,
          user_id: currentUserId,
          version_number: nextVersion || 1,
          title,
          content_json: currentDocument.content_json,
          y_state_snapshot: currentDocument.y_state,
          word_count: currentDocument.word_count,
        });

      if (error) throw error;

      await get().fetchVersions(currentDocument.id);

      return true;
    } catch (error) {
      console.error("Failed to create version:", error);
      return false;
    }
  },

  restoreVersion: async (versionId: string) => {
    const supabase = createClient();
    const { currentDocument, versions } = get();

    if (!currentDocument) return false;

    const version = versions.find((v) => v.id === versionId);
    if (!version) return false;

    try {
      // Sauvegarder la version actuelle d'abord
      await get().createVersion("Avant restauration");

      // Restaurer le contenu
      const success = await get().updateDocument(currentDocument.id, {
        content_json: version.content_json,
        y_state: version.y_state_snapshot || undefined,
        word_count: version.word_count,
      });

      if (success) {
        set({
          currentDocument: {
            ...currentDocument,
            content_json: version.content_json,
            y_state: version.y_state_snapshot,
            word_count: version.word_count,
          },
        });
      }

      return success;
    } catch (error) {
      console.error("Failed to restore version:", error);
      return false;
    }
  },

  // ============================================================================
  // PRÉSENCE
  // ============================================================================

  updatePresence: async (cursorPosition) => {
    const supabase = createClient();
    const { currentDocument, currentUserId } = get();

    if (!currentDocument || !currentUserId) return;

    try {
      await supabase
        .from("coedition_presence")
        .upsert({
          document_id: currentDocument.id,
          user_id: currentUserId,
          cursor_position: cursorPosition,
          last_seen_at: new Date().toISOString(),
        }, {
          onConflict: "document_id,user_id",
        });
    } catch (error) {
      // Erreur silencieuse pour la présence
      console.debug("Presence update failed:", error);
    }
  },

  subscribeToPresence: (documentId: string) => {
    const supabase = createClient();
    const { currentUserId } = get();

    const channel = supabase
      .channel(`presence-${documentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "coedition_presence",
          filter: `document_id=eq.${documentId}`,
        },
        async () => {
          // Rafraîchir la liste de présence
          const { data } = await supabase
            .from("coedition_presence")
            .select("*")
            .eq("document_id", documentId)
            .neq("user_id", currentUserId!)
            .gte("last_seen_at", new Date(Date.now() - 5 * 60 * 1000).toISOString());

          if (data) {
            // Récupérer les infos utilisateurs
            const userIds = data.map((p) => p.user_id);
            const usersMap = await fetchCoeditionUsers(supabase, userIds);

            const presenceWithUsers: CoeditionPresenceWithUser[] = data.map((p) => {
              const user = usersMap.get(p.user_id);
              return {
                ...p,
                user: user || {
                  id: p.user_id,
                  email: "Utilisateur",
                  user_metadata: {},
                },
                color: getUserColor(p.user_id),
              };
            });

            set({ presence: presenceWithUsers });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeToDocumentChanges: (documentId: string) => {
    const supabase = createClient();

    const channel = supabase
      .channel(`document-${documentId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "coedition_documents",
          filter: `id=eq.${documentId}`,
        },
        (payload) => {
          const { currentDocument, currentUserId } = get();
          
          // Ne pas mettre à jour si c'est notre propre modification
          if (payload.new.last_edited_by === currentUserId) return;

          if (currentDocument?.id === documentId) {
            const remote = { ...currentDocument, ...payload.new } as CoeditionDocument;
            const { unsavedChanges, conflict } = get();
            // On écrivait : on ne remplace pas la frappe en cours, on demande.
            if (unsavedChanges || conflict) {
              const changed = JSON.stringify(remote.content_json) !== JSON.stringify(currentDocument.content_json);
              if (changed || conflict) set({ conflict: remote });
              return;
            }
            set({ currentDocument: remote });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // ============================================================================
  // ACTIVITÉ
  // ============================================================================

  fetchActivityLog: async (projectId: string) => {
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("coedition_activity_log")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      // Récupérer les infos utilisateurs
      const userIds = [...new Set(data?.filter((a) => a.user_id).map((a) => a.user_id!) || [])];
      const usersMap = await fetchCoeditionUsers(supabase, userIds);

      const activityWithUsers: CoeditionActivityLogWithUser[] = (data || []).map((a) => ({
        ...a,
        user: a.user_id
          ? usersMap.get(a.user_id) || {
              id: a.user_id,
              email: "Utilisateur",
              user_metadata: {},
            }
          : null,
      }));

      set({ activityLog: activityWithUsers });
    } catch (error) {
      console.error("Failed to fetch activity log:", error);
    }
  },
}));

// ============================================================================
// SELECTORS
// ============================================================================

export const useCoeditionProjects = () =>
  useCoeditionStore((state) => state.projects);

export const useCoeditionCurrentProject = () =>
  useCoeditionStore((state) => state.currentProject);

export const useCoeditionDocuments = () =>
  useCoeditionStore((state) => state.documents);

export const useCoeditionCurrentDocument = () =>
  useCoeditionStore((state) => state.currentDocument);

export const useCoeditionPresence = () =>
  useCoeditionStore((state) => state.presence);

export const useCoeditionComments = () =>
  useCoeditionStore((state) => state.comments);

export const useCoeditionSuggestions = () =>
  useCoeditionStore((state) => state.suggestions);

export const useCoeditionEditor = () =>
  useCoeditionStore(
    useShallow((state) => ({
      editorMode: state.editorMode,
      isSaving: state.isSaving,
      lastSavedAt: state.lastSavedAt,
      unsavedChanges: state.unsavedChanges,
      conflict: state.conflict,
      setEditorMode: state.setEditorMode,
      setUnsavedChanges: state.setUnsavedChanges,
      saveDocumentContent: state.saveDocumentContent,
      keepMyVersion: state.keepMyVersion,
      takeTheirVersion: state.takeTheirVersion,
    }))
  );

export const useCoeditionActions = () =>
  useCoeditionStore(
    useShallow((state) => ({
      initialize: state.initialize,
      reset: state.reset,
      fetchProjects: state.fetchProjects,
      fetchProject: state.fetchProject,
      createProject: state.createProject,
      updateProject: state.updateProject,
      deleteProject: state.deleteProject,
      createDocument: state.createDocument,
      fetchDocument: state.fetchDocument,
      deleteDocument: state.deleteDocument,
      createComment: state.createComment,
      resolveComment: state.resolveComment,
      createSuggestion: state.createSuggestion,
      acceptSuggestion: state.acceptSuggestion,
      rejectSuggestion: state.rejectSuggestion,
      createVersion: state.createVersion,
      restoreVersion: state.restoreVersion,
      createInvite: state.createInvite,
      joinProject: state.joinProject,
      leaveProject: state.leaveProject,
      updateMemberRole: state.updateMemberRole,
      removeMember: state.removeMember,
    }))
  );

export const useCoeditionPermissions = () =>
  useCoeditionStore(
    useShallow((state) => ({
      currentUserRole: state.currentUserRole,
      currentUserId: state.currentUserId,
      isOwner: state.currentUserRole === "owner",
      canEdit: state.currentUserRole === "owner" || state.currentUserRole === "editor",
      canComment:
        state.currentUserRole === "owner" ||
        state.currentUserRole === "editor" ||
        state.currentUserRole === "commenter",
    }))
  );

