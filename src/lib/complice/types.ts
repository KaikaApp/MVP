// Types pour la fonctionnalité Complice

// Modèle commun web / mobile : duos, duo_members, duo_entries (+ mood),
// duo_signals ; RPC create_duo / join_duo. Plus aucun chiffrement local :
// la RLS ne révèle l'entrée du complice qu'une fois qu'on a écrit le même jour.

export type DuoStatus = 'pending' | 'active';

export interface CompliceDuo {
  id: string;
  /** Code d'invitation (null une fois le duo complet). */
  code: string | null;
  /** Créateur du duo (duos.created_by) ; sert de « user1 » pour les récaps. */
  user1_id: string | null;
  /** Le complice, une fois qu'il a rejoint. */
  user2_id: string | null;
  status: DuoStatus;
  week_start_day: number; // 1 = lundi (fixe : comme le mobile)
  created_at: string;
  /** Arrivée du second membre. */
  activated_at: string | null;
  /** Prénom public du complice. */
  partnerName: string | null;
}

export interface CompliceEntry {
  id: string;
  duo_id: string;
  /** Auteur (duo_entries.owner_id). */
  user_id: string;
  /** Jour local `yyyy-MM-dd` (duo_entries.day). */
  date: string;
  content: string;
  word_count: number;
  writing_duration_seconds: number;
  mood?: string;
  created_at: string;
  updated_at: string;
}

/** Conservé pour compatibilité : les entrées ne sont plus chiffrées. */
export type CompliceEntryDecrypted = CompliceEntry;

/** Signal envoyé au complice (duo_signals). */
export interface CompliceSOSRequest {
  id: string;
  duo_id: string;
  sender_id: string;
  kind: 'sos' | 'thinking_of_you';
  message: string | null;
  /** Lu sur cet appareil (duo_signals n'a pas de colonne de lecture). */
  acknowledged_at: string | null;
  created_at: string;
}

/** Récap d'une semaine, calculé depuis duo_entries (plus de table dédiée). */
export interface CompliceWeeklyStats {
  id: string;
  duo_id: string;
  week_start: string;
  week_end: string;
  user1_days_written: number;
  user1_total_words: number;
  user1_total_duration: number;
  user2_days_written: number;
  user2_total_words: number;
  user2_total_duration: number;
  email_sent_at: string | null;
  created_at: string;
}

export interface CompliceNotificationPreferences {
  user_id: string;
  email_weekly_recap: boolean;
  email_sos: boolean;
  email_inactivity_reminder: boolean;
  inactivity_reminder_days: number;
  created_at: string;
  updated_at: string;
}

// Jours d'écriture du complice (RPC duo_partner_days, sans contenu)
export interface PartnerPresence {
  date: string;
  has_written: boolean;
}

// États UI
export type CompliceUIState = 
  | 'loading'
  | 'no_duo'
  | 'pending'
  | 'active'
  | 'partner_inactive'
  | 'sos_received'
  | 'dissolved';

// Payload pour créer une entrée
export interface CreateEntryPayload {
  content: string;
  mood?: string;
  writing_duration_seconds?: number;
}

// Payload pour le récap hebdo (affiché à l'utilisateur)
export interface WeeklyRecapDisplay {
  weekStart: string;
  weekEnd: string;
  myStats: {
    daysWritten: number;
    totalWords: number;
    totalDuration: number; // en minutes
    regularityPercent: number;
  };
  partnerStats: {
    daysWritten: number;
    regularityPercent: number;
  };
}

// Informations sur le partenaire (limitées)
export interface PartnerInfo {
  hasWrittenToday: boolean;
  lastWrittenDate: string | null;
  daysSinceLastWrite: number | null;
}

// Stats de la semaine en cours
export interface CurrentWeekStats {
  daysRemaining: number;
  weekProgress: number; // 0-100
  myDaysWritten: number;
  partnerDaysWritten: number;
  weekStartDate: string;
  weekEndDate: string;
}






