import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import type {
  SOSRequest,
  SOSConversation,
  SOSMessage,
  SOSListenerStatus,
  SOSUIState,
  SOSListenerUIState,
  SOSReportReason,
} from "@/lib/sos/types";
import { 
  SOS_CONFIG, 
  getAnonymousDisplayName,
  containsCriticalKeywords,
} from "@/lib/sos/types";

interface SOSState {
  // État principal
  uiState: SOSUIState;
  listenerState: SOSListenerUIState;
  loading: boolean;
  error: string | null;
  
  // Données
  currentRequest: SOSRequest | null;
  currentConversation: SOSConversation | null;
  messages: SOSMessage[];
  listenerStatus: SOSListenerStatus | null;
  
  // État du chat
  partnerDisplayName: string | null;
  conversationDuration: number; // en secondes
  showResources: boolean;
  
  // Queue info (pour affichage)
  queuePosition: number | null;
  estimatedWaitTime: number | null; // en secondes
  
  // Actions - Initialisation
  initialize: () => Promise<void>;
  reset: () => void;
  
  // Actions - Demandeur
  acceptCharter: () => void;
  createRequest: (displayName?: string) => Promise<boolean>;
  cancelRequest: () => Promise<boolean>;
  
  // Actions - Écoutant
  toggleListenerMode: () => Promise<boolean>;
  checkAndAcceptWaitingRequest: () => Promise<void>;
  acceptRequest: (requestId: string, displayName?: string) => Promise<boolean>;
  
  // Actions - Conversation
  sendMessage: (content: string) => Promise<boolean>;
  endConversation: () => Promise<boolean>;
  
  // Actions - Sécurité
  reportUser: (reason: SOSReportReason, description?: string) => Promise<boolean>;
  blockUser: () => Promise<boolean>;
  
  // Actions - Post-conversation
  rateConversation: (rating?: number, wasHelpful?: boolean) => Promise<boolean>;
  
  // Messages
  loadMessages: (conversationId: string) => Promise<void>;
  
  // Subscriptions
  subscribeToRequest: () => () => void;
  subscribeToConversation: () => () => void;
  subscribeToMessages: () => () => void;
  subscribeToNewRequests: () => () => void;
  
  // Helpers
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUIState: (state: SOSUIState) => void;
  checkForCriticalContent: (message: string) => void;
  startDurationTimer: () => () => void;
}

export const useSOSStore = create<SOSState>((set, get) => ({
  // État initial
  uiState: 'idle',
  listenerState: 'offline',
  loading: false,
  error: null,
  
  currentRequest: null,
  currentConversation: null,
  messages: [],
  listenerStatus: null,
  
  partnerDisplayName: null,
  conversationDuration: 0,
  showResources: false,
  
  queuePosition: null,
  estimatedWaitTime: null,
  
  // Setters
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setUIState: (uiState) => set({ uiState }),
  
  // Initialisation
  initialize: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ loading: false });
        return;
      }
      
      // Vérifier si l'utilisateur a une conversation active
      const { data: activeConv } = await supabase
        .from('sos_conversations')
        .select('*')
        .or(`requester_id.eq.${user.id},listener_id.eq.${user.id}`)
        .eq('status', 'active')
        .single();
      
      if (activeConv) {
        const isListener = activeConv.listener_id === user.id;
        set({
          currentConversation: activeConv,
          uiState: 'in_conversation',
          listenerState: isListener ? 'in_conversation' : 'offline',
          partnerDisplayName: isListener 
            ? activeConv.requester_display_name 
            : activeConv.listener_display_name,
        });
        
        // Charger les messages
        await get().loadMessages(activeConv.id);
        set({ loading: false });
        return;
      }
      
      // Vérifier si l'utilisateur a une demande en attente
      const { data: pendingRequest } = await supabase
        .from('sos_requests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'waiting')
        .single();
      
      if (pendingRequest) {
        set({
          currentRequest: pendingRequest,
          uiState: 'waiting',
        });
        set({ loading: false });
        return;
      }
      
      // Vérifier le statut d'écoutant
      const { data: listenerStatus } = await supabase
        .from('sos_listener_status')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (listenerStatus) {
        set({ listenerStatus });
        if (listenerStatus.is_available) {
          set({ listenerState: 'available' });
        }
      }
      
      set({ loading: false });
      
    } catch (error) {
      console.error('Failed to initialize SOS:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur d\'initialisation',
        loading: false,
      });
    }
  },
  
  loadMessages: async (conversationId: string) => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('sos_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    
    if (!error && data) {
      set({ messages: data });
    }
  },
  
  reset: () => {
    set({
      uiState: 'idle',
      currentRequest: null,
      currentConversation: null,
      messages: [],
      partnerDisplayName: null,
      conversationDuration: 0,
      showResources: false,
      queuePosition: null,
      estimatedWaitTime: null,
      error: null,
    });
  },
  
  // === Actions Demandeur ===
  
  acceptCharter: () => {
    set({ uiState: 'accepting_charter' });
  },
  
  createRequest: async (displayName?: string) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      const response = await fetch('/api/sos/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          displayName: displayName || getAnonymousDisplayName(user.user_metadata?.full_name)
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création de la demande');
      }
      
      // Vérifier si un match a été fait immédiatement
      if (result.matched && result.conversation) {
        set({
          currentRequest: result.data,
          currentConversation: result.conversation,
          partnerDisplayName: result.partnerDisplayName,
          uiState: 'matched',
          loading: false,
        });
        
        // Charger les messages
        await get().loadMessages(result.conversation.id);
        
        // Transition vers in_conversation après un court délai
        setTimeout(() => {
          set({ uiState: 'in_conversation' });
        }, 2000);
      } else {
        // Pas de match immédiat, en attente
        set({
          currentRequest: result.data,
          uiState: 'waiting',
          loading: false,
        });
      }
      
      return true;
    } catch (error) {
      console.error('Failed to create request:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  cancelRequest: async () => {
    set({ loading: true });
    const { currentRequest } = get();
    
    if (!currentRequest) {
      set({ loading: false });
      return false;
    }
    
    try {
      const response = await fetch(`/api/sos/request?id=${currentRequest.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de l\'annulation');
      }
      
      get().reset();
      return true;
    } catch (error) {
      console.error('Failed to cancel request:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  // === Actions Écoutant ===
  
  toggleListenerMode: async () => {
    set({ loading: true });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      const { listenerState } = get();
      const newAvailable = listenerState === 'offline';
      
      const { data, error } = await supabase
        .from('sos_listener_status')
        .upsert({
          user_id: user.id,
          is_available: newAvailable,
        }, { onConflict: 'user_id' })
        .select()
        .single();
      
      if (error) throw error;
      
      set({
        listenerStatus: data,
        listenerState: newAvailable ? 'available' : 'offline',
        loading: false,
      });
      
      // Si on active le mode écoute, chercher des demandes en attente
      if (newAvailable) {
        await get().checkAndAcceptWaitingRequest();
      }
      
      return true;
    } catch (error) {
      console.error('Failed to toggle listener mode:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  // Vérifier et accepter automatiquement une demande en attente
  checkAndAcceptWaitingRequest: async () => {
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      // Récupérer les blocages
      const { data: blocks } = await supabase
        .from('sos_blocks')
        .select('blocked_id, blocker_id')
        .or(`blocker_id.eq.${user.id},blocked_id.eq.${user.id}`);
      
      const blockedIds = new Set<string>();
      blocks?.forEach(block => {
        blockedIds.add(block.blocked_id);
        blockedIds.add(block.blocker_id);
      });
      blockedIds.delete(user.id);
      
      // Chercher la demande la plus ancienne en attente
      const { data: waitingRequests } = await supabase
        .from('sos_requests')
        .select('*')
        .eq('status', 'waiting')
        .neq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(10);
      
      if (!waitingRequests || waitingRequests.length === 0) return;
      
      // Filtrer les utilisateurs bloqués
      const validRequest = waitingRequests.find(req => !blockedIds.has(req.user_id));
      
      if (validRequest) {
        // Accepter la demande automatiquement
        const displayName = getAnonymousDisplayName(user.user_metadata?.full_name);
        await get().acceptRequest(validRequest.id, displayName);
      }
    } catch (error) {
      console.error('Failed to check waiting requests:', error);
    }
  },
  
  acceptRequest: async (requestId: string, displayName?: string) => {
    set({ loading: true });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      const response = await fetch('/api/sos/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          displayName: displayName || getAnonymousDisplayName(user.user_metadata?.full_name),
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise en relation');
      }
      
      set({
        currentConversation: result.data.conversation,
        partnerDisplayName: result.data.partnerDisplayName,
        uiState: 'in_conversation',
        listenerState: 'in_conversation',
        loading: false,
      });
      
      return true;
    } catch (error) {
      console.error('Failed to accept request:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  // === Actions Conversation ===
  
  sendMessage: async (content: string) => {
    const { currentConversation } = get();
    if (!currentConversation) return false;
    
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      // Vérifier les mots-clés critiques
      get().checkForCriticalContent(content);
      
      const { data, error } = await supabase
        .from('sos_messages')
        .insert({
          conversation_id: currentConversation.id,
          sender_id: user.id,
          content,
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // Le message sera ajouté via la subscription realtime
      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  },
  
  endConversation: async () => {
    const { currentConversation } = get();
    if (!currentConversation) return false;
    
    set({ loading: true });
    
    try {
      const response = await fetch('/api/sos/conversation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation.id,
          action: 'end',
        }),
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de la fin de conversation');
      }
      
      set({
        uiState: 'ended',
        loading: false,
      });
      
      return true;
    } catch (error) {
      console.error('Failed to end conversation:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  // === Actions Sécurité ===
  
  reportUser: async (reason: SOSReportReason, description?: string) => {
    const { currentConversation } = get();
    if (!currentConversation) return false;
    
    set({ loading: true, uiState: 'reporting' });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      const reportedUserId = currentConversation.requester_id === user.id
        ? currentConversation.listener_id
        : currentConversation.requester_id;
      
      const response = await fetch('/api/sos/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation.id,
          reportedUserId,
          reason,
          description,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors du signalement');
      }
      
      // Terminer la conversation automatiquement
      await get().endConversation();
      
      set({ loading: false });
      return true;
    } catch (error) {
      console.error('Failed to report user:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
        uiState: 'in_conversation',
      });
      return false;
    }
  },
  
  blockUser: async () => {
    const { currentConversation } = get();
    if (!currentConversation) return false;
    
    set({ loading: true });
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      const blockedId = currentConversation.requester_id === user.id
        ? currentConversation.listener_id
        : currentConversation.requester_id;
      
      const { error } = await supabase
        .from('sos_blocks')
        .insert({
          blocker_id: user.id,
          blocked_id: blockedId,
          conversation_id: currentConversation.id,
        });
      
      if (error) throw error;
      
      // Terminer la conversation
      await get().endConversation();
      
      return true;
    } catch (error) {
      console.error('Failed to block user:', error);
      set({
        error: error instanceof Error ? error.message : 'Erreur',
        loading: false,
      });
      return false;
    }
  },
  
  // === Post-conversation ===
  
  rateConversation: async (rating?: number, wasHelpful?: boolean) => {
    const { currentConversation } = get();
    if (!currentConversation) return false;
    
    const supabase = createClient();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');
      
      // Seul le demandeur peut évaluer
      if (currentConversation.requester_id !== user.id) {
        get().reset();
        return true;
      }
      
      const { error } = await supabase
        .from('sos_conversation_ratings')
        .insert({
          conversation_id: currentConversation.id,
          rater_id: user.id,
          rating,
          was_helpful: wasHelpful,
        });
      
      if (error && error.code !== '23505') { // Ignore duplicate
        throw error;
      }
      
      get().reset();
      return true;
    } catch (error) {
      console.error('Failed to rate conversation:', error);
      get().reset();
      return false;
    }
  },
  
  // === Subscriptions ===
  
  subscribeToRequest: () => {
    const { currentRequest } = get();
    if (!currentRequest) return () => {};
    
    const supabase = createClient();
    
    const channel = supabase
      .channel(`sos-request-${currentRequest.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sos_requests',
          filter: `id=eq.${currentRequest.id}`,
        },
        async (payload) => {
          const updated = payload.new as SOSRequest;
          set({ currentRequest: updated });
          
          if (updated.status === 'matched') {
            // Chercher la conversation créée
            const { data: conv } = await supabase
              .from('sos_conversations')
              .select('*')
              .eq('request_id', updated.id)
              .single();
            
            if (conv) {
              set({
                currentConversation: conv,
                partnerDisplayName: conv.listener_display_name,
                uiState: 'matched',
              });
              
              // Transition vers in_conversation après un court délai
              setTimeout(() => {
                set({ uiState: 'in_conversation' });
              }, 2000);
            }
          } else if (updated.status === 'expired' || updated.status === 'cancelled') {
            get().reset();
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  },
  
  subscribeToConversation: () => {
    const { currentConversation } = get();
    if (!currentConversation) return () => {};
    
    const supabase = createClient();
    
    const channel = supabase
      .channel(`sos-conversation-${currentConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sos_conversations',
          filter: `id=eq.${currentConversation.id}`,
        },
        (payload) => {
          const updated = payload.new as SOSConversation;
          set({ currentConversation: updated });
          
          if (updated.status === 'ended' || updated.status === 'reported') {
            set({ uiState: 'ended' });
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  },
  
  subscribeToMessages: () => {
    const { currentConversation } = get();
    if (!currentConversation) return () => {};
    
    const supabase = createClient();
    
    const channel = supabase
      .channel(`sos-messages-${currentConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'sos_messages',
          filter: `conversation_id=eq.${currentConversation.id}`,
        },
        (payload) => {
          const newMessage = payload.new as SOSMessage;
          set((state) => ({
            messages: [...state.messages, newMessage],
          }));
          
          // Vérifier le contenu pour les ressources
          get().checkForCriticalContent(newMessage.content);
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  },
  
  // Subscription pour les écoutants : écouter les nouvelles demandes
  subscribeToNewRequests: () => {
    const { listenerState } = get();
    if (listenerState !== 'available') return () => {};
    
    const supabase = createClient();
    
    const channel = supabase
      .channel('sos-new-requests')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'sos_requests',
        },
        async () => {
          // Une nouvelle demande a été créée, vérifier si on peut l'accepter
          const { listenerState: currentState, currentConversation } = get();
          
          // Ne pas accepter si on est déjà en conversation ou plus disponible
          if (currentState !== 'available' || currentConversation) return;
          
          // Attendre un petit délai pour laisser le matching côté serveur se faire
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Vérifier et accepter la demande
          await get().checkAndAcceptWaitingRequest();
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  },
  
  // === Helpers ===
  
  checkForCriticalContent: (message: string) => {
    if (containsCriticalKeywords(message)) {
      set({ showResources: true });
    }
  },
  
  startDurationTimer: () => {
    const interval = setInterval(() => {
      set((state) => ({
        conversationDuration: state.conversationDuration + 1,
      }));
    }, 1000);
    
    return () => clearInterval(interval);
  },
}));

// === Selectors optimisés ===

export const useSOSUIState = () => useSOSStore((state) => state.uiState);
export const useSOSListenerState = () => useSOSStore((state) => state.listenerState);
export const useSOSLoading = () => useSOSStore((state) => state.loading);

export const useSOSData = () =>
  useSOSStore(
    useShallow((state) => ({
      uiState: state.uiState,
      listenerState: state.listenerState,
      loading: state.loading,
      error: state.error,
      currentRequest: state.currentRequest,
      currentConversation: state.currentConversation,
      partnerDisplayName: state.partnerDisplayName,
      conversationDuration: state.conversationDuration,
      showResources: state.showResources,
    }))
  );

export const useSOSMessages = () => useSOSStore((state) => state.messages);

export const useSOSActions = () =>
  useSOSStore(
    useShallow((state) => ({
      initialize: state.initialize,
      reset: state.reset,
      acceptCharter: state.acceptCharter,
      createRequest: state.createRequest,
      cancelRequest: state.cancelRequest,
      toggleListenerMode: state.toggleListenerMode,
      acceptRequest: state.acceptRequest,
      sendMessage: state.sendMessage,
      endConversation: state.endConversation,
      reportUser: state.reportUser,
      blockUser: state.blockUser,
      rateConversation: state.rateConversation,
      subscribeToRequest: state.subscribeToRequest,
      subscribeToConversation: state.subscribeToConversation,
      subscribeToMessages: state.subscribeToMessages,
      startDurationTimer: state.startDurationTimer,
    }))
  );

