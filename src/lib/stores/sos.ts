import { create } from "zustand";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  SOS_CHARTER_VERSION,
  SOS_MESSAGE_COLUMNS,
  SOS_ROOM_COLUMNS,
  inheritRole,
  secondsLeft,
  sosErrorMessage,
  toSOSMessage,
  toSOSRoom,
  type SOSIntent,
  type SOSListener,
  type SOSMessage,
  type SOSRoom,
} from "@/lib/sos/types";
import { blockAuthorOf, isUniqueViolation } from "@/lib/shared/moderation";

// ============================================
// SOS STORE
// Même modèle que le mobile (sos_repository.dart) ; atouts du web conservés :
// temps réel (sos_rooms, sos_messages), notation (sos_room_ratings),
// signalement (sos_reports) et blocage (block_author_of 'sos_room').
//
// Anonymat : ce fichier ne lit ni n'envoie jamais owner_id ni listener_id
// pour sos_rooms et sos_messages. Les salons et les messages passent par
// sos_my_room, sos_waiting_requests et sos_room_messages, qui donnent le
// rôle de l'utilisateur (my_role, is_mine) ; le serveur remplit owner_id et
// author_role à l'insertion (migration 20261217100000).
// ============================================

type SupabaseBrowserClient = ReturnType<typeof createClient>;

export type SOSView = "home" | "waiting" | "room" | "ended";

interface SOSState {
  userId: string | null;
  view: SOSView;
  loading: boolean;
  busy: boolean;
  error: string | null;

  /** Échange courant (le mien en tant que demandeur ou écoutant). */
  room: SOSRoom | null;
  /** Dernier échange terminé (écran de fin). */
  endedRoom: SOSRoom | null;
  messages: SOSMessage[];

  // Écoutant
  listener: SOSListener | null;
  suspendedUntil: string | null;
  waitingRequests: SOSRoom[];

  initialize: () => Promise<void>;
  openRequest: (intent: SOSIntent) => Promise<boolean>;
  cancelRequest: () => Promise<void>;
  sendMessage: (content: string) => Promise<boolean>;
  closeRoom: () => Promise<void>;
  /** Ferme l'échange expiré (30 min) sans action de l'utilisateur. */
  expireRoom: () => Promise<void>;
  rateRoom: (rating: number, comment?: string) => Promise<boolean>;
  reportRoom: (reason: string, details?: string) => Promise<boolean>;
  blockPartner: () => Promise<boolean>;
  leaveEnded: () => void;

  acceptCharter: () => Promise<boolean>;
  setAvailability: (available: boolean) => Promise<boolean>;
  withdrawListener: () => Promise<boolean>;
  fetchWaitingRequests: () => Promise<void>;
  claimRoom: (roomId: string) => Promise<boolean>;

  /** Abonnements temps réel ; renvoient la fonction de désabonnement. */
  subscribeToRoom: () => () => void;
  subscribeToWaitingRequests: () => () => void;
}

/** Vrai si l'écoutant a signé la charte courante et n'est pas suspendu. */
export function isEngagedListener(state: Pick<SOSState, "listener" | "suspendedUntil">): boolean {
  return (
    !!state.listener &&
    state.listener.charter_version >= SOS_CHARTER_VERSION &&
    !isSuspended(state.suspendedUntil)
  );
}

export function isSuspended(until: string | null): boolean {
  return !!until && new Date(until).getTime() > Date.now();
}

function viewFor(room: SOSRoom | null): SOSView {
  if (!room) return "home";
  return room.status === "waiting" ? "waiting" : room.status === "active" ? "room" : "home";
}

export const useSOSStore = create<SOSState>((set, get) => ({
  userId: null,
  view: "home",
  loading: true,
  busy: false,
  error: null,
  room: null,
  endedRoom: null,
  messages: [],
  listener: null,
  suspendedUntil: null,
  waitingRequests: [],

  initialize: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      set({ loading: false, userId: null });
      return;
    }

    const [initialRoom, listenerRes, suspensionRes] = await Promise.all([
      // Mon salon en cours, comme demandeur ou comme écoutant.
      fetchMyRoom(supabase, null),
      supabase
        .from("sos_listeners")
        .select("charter_accepted_at, is_available, charter_version")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase.from("sos_suspensions").select("suspended_until").eq("user_id", user.id).maybeSingle(),
    ]);

    let room = initialRoom;
    // Un échange actif dont les 30 minutes sont écoulées est fermé.
    if (room && room.status === "active" && secondsLeft(room) === 0) {
      await supabase.rpc("close_sos_room", { p_room: room.id });
      room = null;
    }

    set({
      userId: user.id,
      room,
      view: viewFor(room),
      messages: [],
      listener: (listenerRes.data as SOSListener | null) ?? null,
      suspendedUntil:
        (suspensionRes.data as { suspended_until: string } | null)?.suspended_until ?? null,
      loading: false,
    });

    if (room?.status === "active") await loadMessages(room.id);
    if (isEngagedListener(get()) && get().listener?.is_available) await get().fetchWaitingRequests();
  },

  openRequest: async (intent) => {
    const { userId } = get();
    if (!userId) return false;
    set({ busy: true, error: null });
    // owner_id est rempli par le serveur (auth.uid()).
    const { data, error } = await createClient()
      .from("sos_rooms")
      .insert({ intent, status: "waiting" })
      .select(SOS_ROOM_COLUMNS)
      .single();
    const room = toSOSRoom(data, "requester");
    if (error || !room) {
      set({ busy: false, error: sosErrorMessage(error) });
      return false;
    }
    set({ busy: false, room, view: "waiting", messages: [] });
    return true;
  },

  cancelRequest: async () => {
    const { room } = get();
    if (!room) return;
    set({ busy: true });
    // Le demandeur peut fermer sa propre demande (policy « Requester closes »).
    await createClient().rpc("close_sos_room", { p_room: room.id });
    set({ busy: false, room: null, view: "home", messages: [] });
  },

  sendMessage: async (content) => {
    const { room, userId } = get();
    const text = content.trim();
    if (!room || !userId || !text) return false;
    // owner_id et author_role sont remplis par le serveur.
    const { data, error } = await createClient()
      .from("sos_messages")
      .insert({ room_id: room.id, content: text })
      .select(SOS_MESSAGE_COLUMNS)
      .single();
    if (error || !data) {
      set({ error: sosErrorMessage(error) });
      return false;
    }
    const message = toSOSMessage({ ...data, is_mine: true }, room.my_role);
    if (message) appendMessage(message);
    return true;
  },

  closeRoom: async () => {
    const { room } = get();
    if (!room) return;
    set({ busy: true });
    const { error } = await createClient().rpc("close_sos_room", { p_room: room.id });
    if (error) {
      set({ busy: false, error: sosErrorMessage(error) });
      return;
    }
    set({ busy: false, endedRoom: { ...room, status: "closed" }, room: null, view: "ended" });
  },

  expireRoom: async () => {
    const { room } = get();
    if (!room) return;
    await createClient().rpc("close_sos_room", { p_room: room.id });
    set({ endedRoom: { ...room, status: "closed" }, room: null, view: "ended" });
  },

  rateRoom: async (rating, comment) => {
    const { endedRoom, userId } = get();
    if (!endedRoom || !userId) return false;
    const { error } = await createClient()
      .from("sos_room_ratings")
      .insert({
        room_id: endedRoom.id,
        rater_id: userId,
        rating,
        comment: comment?.trim() ? comment.trim().slice(0, 500) : null,
      });
    return !error || isUniqueViolation(error);
  },

  reportRoom: async (reason, details) => {
    const target = get().room ?? get().endedRoom;
    const { userId } = get();
    if (!target || !userId) return false;
    const text = details?.trim() ? `${reason} : ${details.trim()}` : reason;
    const { error } = await createClient()
      .from("sos_reports")
      .insert({ room_id: target.id, reporter_id: userId, reason: text.slice(0, 500) });
    return !error || isUniqueViolation(error);
  },

  blockPartner: async () => {
    const target = get().room ?? get().endedRoom;
    if (!target) return false;
    const supabase = createClient();
    try {
      await blockAuthorOf(supabase, "sos_room", target.id);
    } catch (error) {
      set({ error: sosErrorMessage(error) });
      return false;
    }
    if (target.status !== "closed") {
      await supabase.rpc("close_sos_room", { p_room: target.id });
    }
    set({ endedRoom: { ...target, status: "closed" }, room: null, view: "ended" });
    return true;
  },

  leaveEnded: () => set({ endedRoom: null, view: "home", messages: [] }),

  acceptCharter: async () => {
    const { userId } = get();
    if (!userId) return false;
    set({ busy: true, error: null });
    const { data, error } = await createClient()
      .from("sos_listeners")
      .upsert(
        { user_id: userId, is_available: true, charter_version: SOS_CHARTER_VERSION },
        { onConflict: "user_id" }
      )
      .select("charter_accepted_at, is_available, charter_version")
      .single();
    if (error || !data) {
      set({ busy: false, error: sosErrorMessage(error) });
      return false;
    }
    set({ busy: false, listener: data as SOSListener });
    await get().fetchWaitingRequests();
    return true;
  },

  setAvailability: async (available) => {
    const { userId, listener } = get();
    if (!userId || !listener) return false;
    set({ listener: { ...listener, is_available: available } });
    const { error } = await createClient()
      .from("sos_listeners")
      .update({ is_available: available })
      .eq("user_id", userId);
    if (error) {
      set({ listener, error: sosErrorMessage(error) });
      return false;
    }
    if (available) await get().fetchWaitingRequests();
    else set({ waitingRequests: [] });
    return true;
  },

  withdrawListener: async () => {
    const { userId } = get();
    if (!userId) return false;
    const { error } = await createClient().from("sos_listeners").delete().eq("user_id", userId);
    if (error) {
      set({ error: sosErrorMessage(error) });
      return false;
    }
    set({ listener: null, waitingRequests: [] });
    return true;
  },

  fetchWaitingRequests: async () => {
    const { userId } = get();
    if (!userId) return;
    // Le serveur ne montre les demandes en attente qu'aux écoutants engagés,
    // jamais les siennes ni celles d'une personne bloquée (dans un sens ou
    // dans l'autre).
    const { data, error } = await createClient().rpc("sos_waiting_requests");
    if (error) return;
    set({ waitingRequests: toSOSRooms(data) });
  },

  claimRoom: async (roomId) => {
    set({ busy: true, error: null });
    const supabase = createClient();
    const { error } = await supabase.rpc("claim_sos_room", { p_room: roomId });
    if (error) {
      set({ busy: false, error: sosErrorMessage(error) });
      await get().fetchWaitingRequests();
      return false;
    }
    const room = await fetchMyRoom(supabase, roomId);
    if (!room) {
      set({ busy: false, error: "Cette demande n'existe plus." });
      await get().fetchWaitingRequests();
      return false;
    }
    set({ busy: false, room, view: "room", messages: [], waitingRequests: [] });
    await loadMessages(roomId);
    return true;
  },

  subscribeToRoom: () => {
    const { room } = get();
    if (!room) return () => {};
    const supabase = createClient();
    const channel: RealtimeChannel = supabase
      .channel(`sos-room-${room.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "sos_rooms", filter: `id=eq.${room.id}` },
        (payload) => {
          const current = get().room;
          const received = toSOSRoom(payload.new);
          if (!current || !received || current.id !== received.id) return;
          // La ligne du temps réel ne porte pas my_role : on garde le rôle connu.
          const updated = inheritRole(received, current);
          if (updated.status === "closed") {
            set({ endedRoom: updated, room: null, view: "ended" });
          } else {
            set({ room: updated, view: viewFor(updated) });
            if (updated.status === "active" && current.status === "waiting") {
              void loadMessages(updated.id);
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sos_messages", filter: `room_id=eq.${room.id}` },
        (payload) => {
          const message = toSOSMessage(payload.new, get().room?.my_role ?? null);
          if (message) appendMessage(message);
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  },

  subscribeToWaitingRequests: () => {
    const supabase = createClient();
    const channel = supabase
      .channel("sos-waiting-requests")
      .on("postgres_changes", { event: "*", schema: "public", table: "sos_rooms" }, () => {
        void get().fetchWaitingRequests();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  },
}));

/** Ajoute un message sans doublon (insertion locale + écho temps réel). */
function appendMessage(message: SOSMessage) {
  const { messages, room } = useSOSStore.getState();
  if (!room || message.room_id !== room.id) return;
  if (messages.some((m) => m.id === message.id)) return;
  useSOSStore.setState({
    messages: [...messages, message].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  });
}

async function loadMessages(roomId: string) {
  const { data, error } = await createClient().rpc("sos_room_messages", { p_room: roomId });
  if (error) return;
  const room = useSOSStore.getState().room;
  if (room?.id !== roomId) return;
  const rows: unknown[] = Array.isArray(data) ? data : [];
  const messages = rows
    .map((row) => toSOSMessage(row, room.my_role))
    .filter((m): m is SOSMessage => m !== null);
  useSOSStore.setState({ messages });
}

/** Un salon dont je suis participant : le salon en cours (null) ou un salon précis, clos compris. */
async function fetchMyRoom(supabase: SupabaseBrowserClient, roomId: string | null): Promise<SOSRoom | null> {
  const { data, error } = await supabase.rpc("sos_my_room", { p_room: roomId });
  if (error) return null;
  return toSOSRooms(data)[0] ?? null;
}

function toSOSRooms(data: unknown): SOSRoom[] {
  const rows: unknown[] = Array.isArray(data) ? data : [];
  return rows.map((row) => toSOSRoom(row)).filter((r): r is SOSRoom => r !== null);
}
