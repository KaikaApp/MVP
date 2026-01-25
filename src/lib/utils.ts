import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatRelativeDate(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffInMs = now.getTime() - d.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return "Aujourd'hui";
  } else if (diffInDays === 1) {
    return "Hier";
  } else if (diffInDays < 7) {
    return `Il y a ${diffInDays} jours`;
  } else {
    return formatDate(d);
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

export function getMoodEmoji(mood: string): string {
  const moods: Record<string, string> = {
    happy: "😊",
    sad: "😢",
    calm: "😌",
    excited: "🤩",
    anxious: "😰",
    grateful: "🙏",
    inspired: "✨",
    reflective: "🤔",
    loved: "💕",
    peaceful: "🕊️",
  };
  return moods[mood] || "📝";
}

export function getMoodLabel(mood: string): string {
  const labels: Record<string, string> = {
    happy: "Heureux",
    sad: "Triste",
    calm: "Calme",
    excited: "Excité",
    anxious: "Anxieux",
    grateful: "Reconnaissant",
    inspired: "Inspiré",
    reflective: "Réfléchi",
    loved: "Aimé",
    peaceful: "Paisible",
  };
  return labels[mood] || mood;
}

export function getMoodColor(mood: string): string {
  const colors: Record<string, string> = {
    happy: "bg-kaika-peach-100 text-kaika-peach-700",
    sad: "bg-kaika-lavender-100 text-kaika-lavender-700",
    calm: "bg-kaika-mint-100 text-kaika-mint-700",
    excited: "bg-kaika-peach-200 text-kaika-peach-800",
    anxious: "bg-kaika-lavender-200 text-kaika-lavender-800",
    grateful: "bg-kaika-mint-200 text-kaika-mint-800",
    inspired: "bg-gradient-to-r from-kaika-lavender-100 to-kaika-peach-100 text-kaika-lavender-700",
    reflective: "bg-kaika-slate-100 text-kaika-slate-700",
    loved: "bg-kaika-peach-100 text-kaika-peach-700",
    peaceful: "bg-kaika-mint-100 text-kaika-mint-700",
  };
  return colors[mood] || "bg-kaika-slate-100 text-kaika-slate-700";
}















