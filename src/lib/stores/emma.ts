import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type {
  EmmaMessage,
  EmmaUIState,
  EmmaGeminiResponse,
  EmotionalAnalysis,
  EmmaExercise,
  UserState,
} from "@/lib/emma/types";
import { 
  generateSessionId, 
  summarizeHistory,
  EMMA_CONFIG,
} from "@/lib/emma/types";
import { EMMA_WELCOME_MESSAGES } from "@/lib/emma/prompts";

interface EmmaState {
  // État UI
  uiState: EmmaUIState;
  isLoading: boolean;
  error: string | null;
  
  // Session
  sessionId: string;
  sessionStartedAt: Date | null;
  
  // Messages
  messages: EmmaMessage[];
  
  // Analyse courante
  currentAnalysis: EmotionalAnalysis | null;
  currentExercise: EmmaExercise | null;
  currentWritingPrompts: string[];
  
  // État utilisateur
  userState: UserState;
  declaredMood: string | null;
  
  // Actions UI
  open: () => void;
  close: () => void;
  minimize: () => void;
  showExercise: () => void;
  showWritingPrompts: () => void;
  
  // Actions Chat
  sendMessage: (text: string) => Promise<void>;
  startNewSession: () => void;
  clearMessages: () => void;
  
  // Actions État
  setUserState: (state: UserState) => void;
  setDeclaredMood: (mood: string | null) => void;
  dismissExercise: () => void;
  dismissWritingPrompts: () => void;
  
  // Helpers
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useEmmaStore = create<EmmaState>((set, get) => ({
  // État initial
  uiState: "minimized",
  isLoading: false,
  error: null,
  
  sessionId: generateSessionId(),
  sessionStartedAt: null,
  
  messages: [],
  
  currentAnalysis: null,
  currentExercise: null,
  currentWritingPrompts: [],
  
  userState: "idle",
  declaredMood: null,
  
  // === Actions UI ===
  
  open: () => {
    const { messages, sessionStartedAt } = get();
    
    // Si c'est la première ouverture de session, ajouter le message de bienvenue
    if (!sessionStartedAt) {
      const welcomeMessage: EmmaMessage = {
        id: `emma_welcome_${Date.now()}`,
        role: "emma",
        content: EMMA_WELCOME_MESSAGES.first_time,
        timestamp: new Date(),
      };
      
      set({
        uiState: "open",
        sessionStartedAt: new Date(),
        messages: [welcomeMessage],
      });
    } else {
      set({ uiState: "open" });
    }
  },
  
  close: () => {
    set({ uiState: "closed" });
  },
  
  minimize: () => {
    set({ uiState: "minimized" });
  },
  
  showExercise: () => {
    set({ uiState: "exercise" });
  },
  
  showWritingPrompts: () => {
    set({ uiState: "writing_prompts" });
  },
  
  // === Actions Chat ===
  
  sendMessage: async (text: string) => {
    const { 
      sessionId, 
      messages, 
      userState, 
      declaredMood,
    } = get();
    
    // Ajouter le message utilisateur
    const userMessage: EmmaMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    
    set({
      messages: [...messages, userMessage],
      isLoading: true,
      error: null,
    });
    
    try {
      // Construire le contexte
      const context = {
        feature: "Emma" as const,
        user_state: userState,
        history_summary: summarizeHistory(messages),
      };
      
      // Appeler l'API
      const response = await fetch("/api/emma/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-emma-session": sessionId,
        },
        body: JSON.stringify({
          user_text: text,
          declared_mood: declaredMood,
          context,
        }),
      });
      
      if (!response.ok) {
        throw new Error("Erreur de communication avec Emma");
      }
      
      const data: EmmaGeminiResponse = await response.json();
      
      // Créer le message d'Emma
      const emmaMessage: EmmaMessage = {
        id: `emma_${Date.now()}`,
        role: "emma",
        content: data.response,
        timestamp: new Date(),
        analysis: data.analysis,
        exercise: data.exercise,
        writing_prompts: data.writing_prompts,
      };
      
      set((state) => ({
        messages: [...state.messages, emmaMessage],
        currentAnalysis: data.analysis,
        currentExercise: data.exercise || null,
        currentWritingPrompts: data.writing_prompts || [],
        isLoading: false,
      }));
      
    } catch (error) {
      console.error("[Emma Store] Erreur envoi message:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur inconnue",
        isLoading: false,
      });
    }
  },
  
  startNewSession: () => {
    const welcomeMessage: EmmaMessage = {
      id: `emma_welcome_${Date.now()}`,
      role: "emma",
      content: EMMA_WELCOME_MESSAGES.returning,
      timestamp: new Date(),
    };
    
    set({
      sessionId: generateSessionId(),
      sessionStartedAt: new Date(),
      messages: [welcomeMessage],
      currentAnalysis: null,
      currentExercise: null,
      currentWritingPrompts: [],
      error: null,
    });
  },
  
  clearMessages: () => {
    set({
      messages: [],
      currentAnalysis: null,
      currentExercise: null,
      currentWritingPrompts: [],
    });
  },
  
  // === Actions État ===
  
  setUserState: (userState: UserState) => {
    set({ userState });
  },
  
  setDeclaredMood: (mood: string | null) => {
    set({ declaredMood: mood });
  },
  
  dismissExercise: () => {
    set({ 
      currentExercise: null,
      uiState: "open",
    });
  },
  
  dismissWritingPrompts: () => {
    set({ 
      currentWritingPrompts: [],
      uiState: "open",
    });
  },
  
  // === Helpers ===
  
  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },
  
  setError: (error: string | null) => {
    set({ error });
  },
}));

// === Selectors optimisés ===

export const useEmmaUIState = () => useEmmaStore((state) => state.uiState);
export const useEmmaIsOpen = () => useEmmaStore((state) => state.uiState === "open");
export const useEmmaLoading = () => useEmmaStore((state) => state.isLoading);

export const useEmmaMessages = () => useEmmaStore((state) => state.messages);

export const useEmmaCurrentState = () =>
  useEmmaStore(
    useShallow((state) => ({
      currentAnalysis: state.currentAnalysis,
      currentExercise: state.currentExercise,
      currentWritingPrompts: state.currentWritingPrompts,
    }))
  );

export const useEmmaActions = () =>
  useEmmaStore(
    useShallow((state) => ({
      open: state.open,
      close: state.close,
      minimize: state.minimize,
      showExercise: state.showExercise,
      showWritingPrompts: state.showWritingPrompts,
      sendMessage: state.sendMessage,
      startNewSession: state.startNewSession,
      dismissExercise: state.dismissExercise,
      dismissWritingPrompts: state.dismissWritingPrompts,
      setUserState: state.setUserState,
      setDeclaredMood: state.setDeclaredMood,
    }))
  );


