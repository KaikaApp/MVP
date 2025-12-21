// Utilitaires pour la fonctionnalité Co-édition

import { CURSOR_COLORS, type MemberRole, type Permission } from './types';

/**
 * Génère une couleur unique pour un utilisateur basée sur son ID
 */
export function getUserColor(userId: string): string {
  // Utiliser un hash simple de l'ID pour obtenir un index de couleur
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  const index = Math.abs(hash) % CURSOR_COLORS.length;
  return CURSOR_COLORS[index];
}

/**
 * Obtient les initiales d'un nom
 */
export function getInitials(name: string): string {
  if (!name) return '?';
  
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Obtient le nom d'affichage d'un utilisateur
 */
export function getDisplayName(user: {
  email?: string;
  user_metadata?: {
    full_name?: string;
    display_name?: string;
  };
}): string {
  if (user.user_metadata?.display_name) {
    return user.user_metadata.display_name;
  }
  if (user.user_metadata?.full_name) {
    return user.user_metadata.full_name;
  }
  if (user.email) {
    return user.email.split('@')[0];
  }
  return 'Utilisateur';
}

/**
 * Vérifie si un rôle a une permission minimale
 */
export function hasMinimumRole(userRole: MemberRole, minRole: MemberRole): boolean {
  const roleHierarchy: Record<MemberRole, number> = {
    owner: 4,
    editor: 3,
    commenter: 2,
    viewer: 1,
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[minRole];
}

/**
 * Convertit une permission en rôle
 */
export function permissionToRole(permission: Permission): MemberRole {
  switch (permission) {
    case 'edit':
      return 'editor';
    case 'comment':
      return 'commenter';
    default:
      return 'viewer';
  }
}

/**
 * Vérifie si un utilisateur peut effectuer une action
 */
export function canPerformAction(
  userRole: MemberRole,
  action: 'view' | 'comment' | 'edit' | 'manage'
): boolean {
  switch (action) {
    case 'view':
      return true; // Tous les rôles peuvent voir
    case 'comment':
      return hasMinimumRole(userRole, 'commenter');
    case 'edit':
      return hasMinimumRole(userRole, 'editor');
    case 'manage':
      return userRole === 'owner';
    default:
      return false;
  }
}

/**
 * Formate une date relative
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSec < 60) {
    return 'À l\'instant';
  }
  if (diffMin < 60) {
    return `Il y a ${diffMin} min`;
  }
  if (diffHours < 24) {
    return `Il y a ${diffHours}h`;
  }
  if (diffDays < 7) {
    return `Il y a ${diffDays}j`;
  }
  
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

/**
 * Formate une date complète
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Compte les mots dans un texte
 */
export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Extrait le texte brut d'un contenu Tiptap
 */
export function extractTextFromTiptap(content: { content?: Array<{ text?: string; content?: unknown[] }> }): string {
  if (!content || !content.content) return '';
  
  function extractFromNodes(nodes: Array<{ text?: string; content?: unknown[] }>): string {
    return nodes.map(node => {
      if (node.text) return node.text;
      if (node.content) return extractFromNodes(node.content as Array<{ text?: string; content?: unknown[] }>);
      return '';
    }).join(' ');
  }
  
  return extractFromNodes(content.content).trim();
}

/**
 * Génère un slug URL-friendly
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
    .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères spéciaux par des tirets
    .replace(/(^-|-$)/g, ''); // Supprime les tirets en début/fin
}

/**
 * Tronque un texte avec ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Génère une URL d'invitation
 */
export function generateInviteUrl(token: string): string {
  if (typeof window === 'undefined') {
    return `/coedition/join/${token}`;
  }
  return `${window.location.origin}/coedition/join/${token}`;
}

/**
 * Parse un contenu JSON Tiptap de manière sécurisée
 */
export function parseTiptapContent(json: unknown): { type: 'doc'; content: unknown[] } {
  const defaultContent = { type: 'doc' as const, content: [{ type: 'paragraph' }] };
  
  if (!json || typeof json !== 'object') {
    return defaultContent;
  }
  
  const content = json as { type?: string; content?: unknown[] };
  
  if (content.type !== 'doc') {
    return defaultContent;
  }
  
  return {
    type: 'doc',
    content: Array.isArray(content.content) ? content.content : [{ type: 'paragraph' }],
  };
}

/**
 * Débounce une fonction
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

/**
 * Throttle une fonction
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Compare deux versions de contenu pour détecter les changements
 */
export function hasContentChanged(
  oldContent: unknown,
  newContent: unknown
): boolean {
  return JSON.stringify(oldContent) !== JSON.stringify(newContent);
}

/**
 * Génère un ID unique court
 */
export function generateShortId(): string {
  return Math.random().toString(36).substring(2, 10);
}

