import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Question de la semaine côté serveur (routes API uniquement : utilise la
 * clé service role).
 *
 * Le mobile sème les questions à l'avance (migration weekly_question :
 * week_start = lundi, date_trunc('week', now()) + n semaines) et lit « la
 * dernière question dont week_start <= aujourd'hui ». Le cron mobile
 * (kaika_weekly_question) n'envoie qu'un push, il ne crée rien.
 *
 * Le web ne fait donc que COMBLER UN TROU : si aucune question n'existe pour
 * la semaine (lundi → dimanche, en UTC comme date_trunc), il en crée une. Il
 * ne peut ainsi jamais produire deux questions la même semaine. L'ancienne
 * génération web calculait le lundi en heure locale puis le convertissait en
 * UTC (le dimanche en zone Paris) et écrivait une colonne `question` qui
 * n'existe plus : elle aurait doublé les questions semées.
 */

export function getAdminClient(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    { auth: { persistSession: false } }
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

/** Lundi et dimanche (UTC) de la semaine décalée de `offsetWeeks`. */
export function utcWeek(offsetWeeks = 0, now = new Date()): { weekStart: string; weekEnd: string } {
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const fromMonday = (base.getUTCDay() + 6) % 7;
  base.setUTCDate(base.getUTCDate() - fromMonday + offsetWeeks * 7);
  const end = new Date(base);
  end.setUTCDate(base.getUTCDate() + 6);
  return { weekStart: isoDay(base), weekEnd: isoDay(end) };
}

/** Repli quand Gemini n'est pas configuré ou échoue. */
const FALLBACK_QUESTIONS = [
  "Quel petit moment de cette semaine aimeriez-vous garder pour toujours ?",
  "Si votre journée était une saison, laquelle serait-elle et pourquoi ?",
  "Quel souvenir d'enfance vous revient quand vous fermez les yeux ?",
  "Qu'est-ce qui vous a donné du courage récemment ?",
  "À qui aimeriez-vous dire merci, sans jamais avoir osé ?",
  "Quel rêve gardez-vous encore au fond d'une poche ?",
  "Quelle rencontre a changé quelque chose en vous ?",
  "Que diriez-vous à la personne que vous étiez il y a un an ?",
  "Quel lieu vous fait vous sentir chez vous ?",
  "Quelle chose simple vous a fait sourire ces derniers jours ?",
  "Si votre cœur écrivait une lettre ce soir, à qui l'adresserait-il ?",
  "Qu'avez-vous appris de la dernière fois où tout s'est compliqué ?",
];

const GEMINI_PROMPT = `Tu es un poète et philosophe doux, spécialisé dans l'introspection créative.
Génère UNE question de la semaine pour une communauté de personnes qui écrivent des fables et des histoires personnelles.
La question doit être introspective, poétique, ouverte, bienveillante, en français, entre 10 et 25 mots, et vouvoyer le lecteur.
Réponds UNIQUEMENT avec la question, sans guillemets, sans explication.`;

async function generateQuestion(weekStart: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: GEMINI_PROMPT }] }],
            generationConfig: { temperature: 0.9, topK: 40, topP: 0.95, maxOutputTokens: 100 },
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        const text: string | undefined = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        const cleaned = text?.replace(/^["«\s]+|["»\s]+$/g, "").trim();
        if (cleaned && cleaned.length >= 10 && cleaned.length <= 300) return cleaned;
      } else {
        console.error("Erreur Gemini:", await response.text());
      }
    } catch (error) {
      console.error("Erreur Gemini:", error);
    }
  }
  // Choix stable pour une semaine donnée.
  const seed = Number(weekStart.replace(/-/g, "")) || 0;
  return FALLBACK_QUESTIONS[seed % FALLBACK_QUESTIONS.length];
}

export interface WeeklyQuestionRow {
  id: string;
  content: string;
  week_start: string;
  week_end: string | null;
  is_active: boolean;
  answers_count: number;
  created_at: string;
}

/** Question courante, même règle que le mobile. */
export async function fetchCurrentQuestion(
  supabase: SupabaseClient,
  today = isoDay(new Date())
): Promise<WeeklyQuestionRow | null> {
  const { data, error } = await supabase
    .from("weekly_questions")
    .select("*")
    .lte("week_start", today)
    .order("week_start", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as WeeklyQuestionRow | null) ?? null;
}

/**
 * Crée la question d'une semaine si (et seulement si) aucune n'existe entre
 * son lundi et son dimanche. Renvoie la question existante ou créée.
 */
export async function ensureWeekQuestion(
  supabase: SupabaseClient,
  offsetWeeks: number
): Promise<{ question: WeeklyQuestionRow | null; created: boolean }> {
  const { weekStart, weekEnd } = utcWeek(offsetWeeks);

  const { data: existing, error } = await supabase
    .from("weekly_questions")
    .select("*")
    .gte("week_start", weekStart)
    .lte("week_start", weekEnd)
    .order("week_start", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (existing) return { question: existing as WeeklyQuestionRow, created: false };

  const content = await generateQuestion(weekStart);
  // ignoreDuplicates : si le mobile (ou un autre appel) l'a créée entre-temps,
  // l'unicité de week_start garde la première.
  const { data: inserted, error: insertError } = await supabase
    .from("weekly_questions")
    .upsert(
      { content, week_start: weekStart, week_end: weekEnd, is_active: false },
      { onConflict: "week_start", ignoreDuplicates: true }
    )
    .select()
    .maybeSingle();
  if (insertError) throw insertError;
  return { question: (inserted as WeeklyQuestionRow | null) ?? null, created: Boolean(inserted) };
}

/**
 * is_active n'est plus lu par personne (web et mobile suivent week_start) ;
 * on le tient quand même à jour pour les anciens clients web.
 */
export async function syncActiveFlag(supabase: SupabaseClient, current: WeeklyQuestionRow | null) {
  if (!current) return;
  await supabase.from("weekly_questions").update({ is_active: false }).eq("is_active", true).neq("id", current.id);
  if (!current.is_active) {
    await supabase.from("weekly_questions").update({ is_active: true }).eq("id", current.id);
  }
}

/** Tâche hebdomadaire : semaine courante et suivante, puis is_active. */
export async function runWeeklyQuestionJob(supabase = getAdminClient()) {
  const current = await ensureWeekQuestion(supabase, 0);
  const next = await ensureWeekQuestion(supabase, 1);
  const active = await fetchCurrentQuestion(supabase);
  await syncActiveFlag(supabase, active);
  return { currentWeek: current, nextWeek: next, active };
}
