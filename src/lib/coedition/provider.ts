/**
 * Provider Y.js pour Supabase Realtime
 * 
 * Ce provider synchronise un document Y.js via Supabase Broadcast.
 * Il gère la synchronisation, la présence et la persistance.
 * 
 * Note: Ce fichier est un squelette pour l'implémentation complète.
 * Pour l'activer, installer: npm install yjs y-websocket
 */

import { createClient } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

// Types pour Y.js (seront importés de 'yjs' une fois installé)
interface YDoc {
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback: (...args: unknown[]) => void): void;
  destroy(): void;
}

interface Awareness {
  setLocalState(state: unknown): void;
  setLocalStateField(field: string, value: unknown): void;
  getStates(): Map<number, unknown>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback: (...args: unknown[]) => void): void;
  destroy(): void;
}

export interface SupabaseProviderConfig {
  documentId: string;
  userId: string;
  userName: string;
  userColor: string;
  userAvatar?: string;
  onSync?: () => void;
  onDisconnect?: () => void;
  onAwarenessChange?: (states: Map<number, unknown>) => void;
}

/**
 * Provider Supabase pour Y.js
 * 
 * Utilise Supabase Realtime Broadcast pour synchroniser les documents.
 */
export class SupabaseProvider {
  private supabase = createClient();
  private channel: RealtimeChannel | null = null;
  private config: SupabaseProviderConfig;
  private doc: YDoc | null = null;
  private awareness: Awareness | null = null;
  private connected = false;
  private synced = false;

  constructor(config: SupabaseProviderConfig) {
    this.config = config;
  }

  /**
   * Connecte le provider au document
   */
  async connect(doc: YDoc, awareness: Awareness) {
    this.doc = doc;
    this.awareness = awareness;

    // Configurer l'awareness local
    awareness.setLocalStateField("user", {
      id: this.config.userId,
      name: this.config.userName,
      color: this.config.userColor,
      avatar: this.config.userAvatar,
    });

    // Créer le canal Supabase
    this.channel = this.supabase.channel(`coedition:${this.config.documentId}`, {
      config: {
        broadcast: { self: true },
        presence: { key: this.config.userId },
      },
    });

    // Gérer les mises à jour du document
    this.channel.on("broadcast", { event: "sync" }, (payload) => {
      this.handleRemoteUpdate(payload.payload);
    });

    // Gérer la présence
    this.channel.on("presence", { event: "sync" }, () => {
      this.handlePresenceSync();
    });

    this.channel.on("presence", { event: "join" }, ({ key, newPresences }) => {
      console.log("[YJS] User joined:", key);
    });

    this.channel.on("presence", { event: "leave" }, ({ key, leftPresences }) => {
      console.log("[YJS] User left:", key);
    });

    // Écouter les changements locaux du document
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    doc.on("update", this.handleLocalUpdate.bind(this) as any);

    // Écouter les changements d'awareness
    awareness.on("change", this.handleAwarenessChange.bind(this));

    // S'abonner au canal
    await this.channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        this.connected = true;
        
        // Annoncer la présence
        await this.channel?.track({
          id: this.config.userId,
          name: this.config.userName,
          color: this.config.userColor,
          online_at: new Date().toISOString(),
        });

        // Demander l'état initial
        this.requestInitialState();
      }
    });
  }

  /**
   * Demande l'état initial aux autres clients
   */
  private requestInitialState() {
    this.channel?.send({
      type: "broadcast",
      event: "request_state",
      payload: { userId: this.config.userId },
    });
  }

  /**
   * Gère une mise à jour locale du document
   */
  private handleLocalUpdate(update: Uint8Array, origin: unknown) {
    // Ne pas renvoyer les mises à jour distantes
    if (origin === "remote") return;

    // Diffuser la mise à jour
    this.channel?.send({
      type: "broadcast",
      event: "sync",
      payload: {
        update: Array.from(update),
        userId: this.config.userId,
      },
    });
  }

  /**
   * Gère une mise à jour distante
   */
  private handleRemoteUpdate(payload: { update: number[]; userId: string }) {
    if (payload.userId === this.config.userId) return;

    // Appliquer la mise à jour au document
    // Y.applyUpdate(this.doc, new Uint8Array(payload.update), 'remote');
    
    if (!this.synced) {
      this.synced = true;
      this.config.onSync?.();
    }
  }

  /**
   * Gère les changements d'awareness
   */
  private handleAwarenessChange(changes: unknown) {
    const states = this.awareness?.getStates();
    if (states) {
      this.config.onAwarenessChange?.(states);
    }
  }

  /**
   * Gère la synchronisation de présence
   */
  private handlePresenceSync() {
    const presences = this.channel?.presenceState();
    console.log("[YJS] Presence state:", presences);
  }

  /**
   * Met à jour la position du curseur
   */
  updateCursor(position: { from: number; to: number } | null) {
    this.awareness?.setLocalStateField("cursor", position);
  }

  /**
   * Met à jour la sélection
   */
  updateSelection(selection: { from: number; to: number; text?: string } | null) {
    this.awareness?.setLocalStateField("selection", selection);
  }

  /**
   * Déconnecte le provider
   */
  async disconnect() {
    if (this.channel) {
      await this.channel.untrack();
      await this.supabase.removeChannel(this.channel);
      this.channel = null;
    }

    if (this.doc) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.doc.off("update", this.handleLocalUpdate as any);
      this.doc = null;
    }

    if (this.awareness) {
      this.awareness.off("change", this.handleAwarenessChange);
      this.awareness = null;
    }

    this.connected = false;
    this.synced = false;
    this.config.onDisconnect?.();
  }

  /**
   * Vérifie si le provider est connecté
   */
  get isConnected() {
    return this.connected;
  }

  /**
   * Vérifie si le document est synchronisé
   */
  get isSynced() {
    return this.synced;
  }
}

/**
 * Hook pour utiliser le provider Y.js
 * 
 * Usage:
 * const { provider, isConnected, isSynced } = useYjsProvider({
 *   documentId: 'xxx',
 *   userId: 'yyy',
 *   userName: 'John',
 *   userColor: '#ff0000',
 * });
 */
export function createYjsProvider(config: SupabaseProviderConfig): SupabaseProvider {
  return new SupabaseProvider(config);
}

/**
 * Couleurs par défaut pour les curseurs
 */
export const CURSOR_COLORS = [
  "#F87171", // Red
  "#FB923C", // Orange
  "#FBBF24", // Amber
  "#A3E635", // Lime
  "#34D399", // Emerald
  "#22D3EE", // Cyan
  "#60A5FA", // Blue
  "#A78BFA", // Violet
  "#F472B6", // Pink
  "#94A3B8", // Slate
];

/**
 * Obtient une couleur unique basée sur l'ID utilisateur
 */
export function getCursorColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length];
}

