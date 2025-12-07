export interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  created_at: string;
}

// Journal quotidien - Une entrée par jour
export interface DailyEntry {
  id: string;
  user_id: string;
  date: string; // Format YYYY-MM-DD
  content: string;
  mood?: string;
  created_at: string;
  updated_at: string;
}

// Classeurs (dossiers)
export interface Binder {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

// Notes dans les classeurs
export interface BinderNote {
  id: string;
  user_id: string;
  binder_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export type Mood =
  | "happy"
  | "sad"
  | "calm"
  | "excited"
  | "anxious"
  | "grateful"
  | "inspired"
  | "reflective"
  | "loved"
  | "peaceful";

export const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: "happy", label: "Heureux", emoji: "😊" },
  { value: "sad", label: "Triste", emoji: "😢" },
  { value: "calm", label: "Calme", emoji: "😌" },
  { value: "excited", label: "Excité", emoji: "🤩" },
  { value: "anxious", label: "Anxieux", emoji: "😰" },
  { value: "grateful", label: "Reconnaissant", emoji: "🙏" },
  { value: "inspired", label: "Inspiré", emoji: "✨" },
  { value: "reflective", label: "Réfléchi", emoji: "🤔" },
  { value: "loved", label: "Aimé", emoji: "💕" },
  { value: "peaceful", label: "Paisible", emoji: "🕊️" },
];

