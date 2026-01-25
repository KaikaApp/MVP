// Types pour la fonctionnalité Complice

export type DuoStatus = 'pending' | 'active' | 'dissolved' | 'dormant';

export interface CompliceDuo {
  id: string;
  code: string;
  user1_id: string | null;
  user2_id: string | null;
  status: DuoStatus;
  week_start_day: number; // 0=dimanche, 1=lundi, etc.
  created_at: string;
  activated_at: string | null;
  dissolved_at: string | null;
  last_activity_at: string;
}

export interface CompliceEntry {
  id: string;
  duo_id: string;
  user_id: string;
  date: string; // Format YYYY-MM-DD
  encrypted_content: string;
  encryption_iv: string;
  word_count: number;
  writing_duration_seconds: number;
  mood?: string;
  created_at: string;
  updated_at: string;
}

export interface CompliceEntryDecrypted extends Omit<CompliceEntry, 'encrypted_content' | 'encryption_iv'> {
  content: string;
}

export interface CompliceSOSRequest {
  id: string;
  duo_id: string;
  sender_id: string;
  acknowledged_at: string | null;
  created_at: string;
}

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

export interface CompliceEncryptionKey {
  user_id: string;
  encrypted_key: string;
  key_hash: string;
  created_at: string;
  rotated_at: string | null;
}

// Vue pour la présence du partenaire
export interface PartnerPresence {
  duo_id: string;
  date: string;
  user_id: string;
  mood: string | null;
  has_written: boolean;
  created_at: string;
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

// Résultat de la recherche de duo par code
export interface DuoCodeSearchResult {
  id: string;
  status: DuoStatus;
  user1_id: string;
  created_at: string;
}




