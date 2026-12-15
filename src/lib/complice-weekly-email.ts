import {
  EMAIL_COLORS as C,
  emailButton,
  emailParagraph,
  emailTitle,
  escapeHtml,
  footerLink,
  renderEmailLayout,
} from "./email/layout";
import { countDays, ideaForWeek, LAST_IDLE_WEEK, sharedDays } from "./complice/weekly-recap";

/**
 * Récap Complice du dimanche. Deux versions :
 * - semaine écrite : jours, mots, série, semaine des deux jour par jour ;
 * - semaine sans écriture : un rappel court, envoyé selon shouldSendRecap
 *   (1re semaine, puis toutes les 4 semaines, 3 fois au plus).
 * Jamais de contenu des entrées : seulement les jours et le nombre de mots.
 */

export type WeeklyRecap = {
  weekStart: string;
  weekEnd: string;
  firstName?: string | null;
  partnerName?: string | null;
  /** 7 cases, lundi → dimanche. */
  myDays: boolean[];
  myWords: number;
  myPrevDays: number;
  myStreak: number;
  idleWeeks: number;
  hasEverWritten: boolean;
  partnerDays: boolean[];
};

export type WeeklyLinks = {
  origin: string;
  unsubscribeUrl: string;
};

const frenchNumber = new Intl.NumberFormat("fr-FR");
const dayMonth = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const dayOnly = new Intl.DateTimeFormat("fr-FR", { day: "numeric", timeZone: "UTC" });

export function weeklyEmailOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://www.kaika.fr";
  const url = new URL(configured);
  const localPreview = process.env.NODE_ENV !== "production"
    && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if ((!localPreview && url.protocol !== "https:") || url.username || url.password) {
    throw new Error("Adresse publique Kaika invalide pour le récapitulatif Complice.");
  }
  return url.origin;
}

const plural = (n: number, one: string, many: string) => `${frenchNumber.format(n)} ${n === 1 ? one : many}`;
const days = (n: number) => plural(n, "jour", "jours");

const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/** « mardi et vendredi » quand il y a 1 à 3 jours, sinon null. */
function writtenOn(grid: readonly boolean[]): string | null {
  const names = WEEKDAYS.filter((_, i) => grid[i]);
  if (names.length === 0 || names.length > 3) return null;
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} et ${names.at(-1)}`;
}

function period(weekStart: string, weekEnd: string): string {
  const start = new Date(`${weekStart}T00:00:00Z`);
  const end = new Date(`${weekEnd}T00:00:00Z`);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  return `${sameMonth ? dayOnly.format(start) : dayMonth.format(start)} – ${dayMonth.format(end)}`;
}

function cleanName(name?: string | null): string | null {
  const trimmed = name?.trim();
  return trimmed ? trimmed.slice(0, 40) : null;
}

function statCell(value: string, label: string, note: string, bg: string): string {
  return `<td valign="top" style="padding:12px;background:${bg};border-radius:12px;line-height:1.35">
<strong style="display:block;font:normal 26px Georgia,serif;color:${C.ink}">${value}</strong>
<span style="font-size:13px">${label}</span>${note ? `<br><span style="font-size:12px;color:${C.good}">${note}</span>` : ""}
</td>`;
}

function weekRows(me: boolean[], partner: boolean[], partnerLabel: string): string {
  const cell = (on: boolean, color: string) =>
    `<td style="padding:2px"><div style="height:22px;border-radius:6px;background:${on ? color : C.empty}"></div></td>`;
  const label = (text: string) =>
    `<td width="74" style="font-size:13px;padding-right:6px;color:${C.ink}">${escapeHtml(text)}</td>`;
  const head = ["L", "M", "M", "J", "V", "S", "D"]
    .map((d) => `<td align="center" style="font-size:11px;color:${C.muted}">${d}</td>`).join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:6px 0 18px;table-layout:fixed">
<tr><td width="74"></td>${head}</tr>
<tr>${label("Toi")}${me.map((on) => cell(on, C.me)).join("")}</tr>
<tr>${label(partnerLabel)}${partner.map((on) => cell(on, C.partner)).join("")}</tr>
</table>`;
}

export function buildWeeklyEmail(data: WeeklyRecap, links: WeeklyLinks) {
  const me = countDays(data.myDays);
  const partnerCount = countDays(data.partnerDays);
  const shared = sharedDays(data.myDays, data.partnerDays);
  const active = me > 0;
  const firstName = cleanName(data.firstName);
  const partnerName = cleanName(data.partnerName);
  const Partner = partnerName ?? "Ton complice";
  const idea = ideaForWeek(data.weekStart);
  const when = period(data.weekStart, data.weekEnd);
  const journalUrl = new URL("/complice", links.origin).href;
  const settingsUrl = new URL("/complice/settings", links.origin).href;

  // Ligne sur le complice : seulement des jours, jamais de contenu.
  const partnerWhen = writtenOn(data.partnerDays);
  let partnerLine: string;
  if (partnerCount === 0) {
    partnerLine = active ? `${Partner} n’a pas écrit cette semaine.` : `${Partner} non plus.`;
  } else if (active && shared > 0) {
    partnerLine = `${Partner} a écrit ${days(partnerCount)}, dont ${shared} les mêmes jours que toi.`;
  } else {
    partnerLine = `${Partner} a écrit ${partnerWhen ?? days(partnerCount)}.`;
  }

  let subject: string;
  let preheader: string;
  let title: string;
  let intro = "";
  let note: string;

  if (active) {
    subject = `Ta semaine Complice : ${me} jour${me === 1 ? "" : "s"} sur 7`;
    preheader = data.myStreak >= 2
      ? `${frenchNumber.format(data.myStreak)} semaines de suite que tu écris.`
      : partnerCount > 0 ? `${Partner} a écrit ${days(partnerCount)}.` : "Le récap de ta semaine.";
    title = `${firstName ? `${firstName}, tu` : "Tu"} as écrit ${days(me)} cette semaine.`;
    note = "Tu reçois ce récap chaque dimanche soir.";
  } else {
    subject = partnerCount > 0 ? `${Partner} a écrit cette semaine` : "Ta semaine Complice";
    preheader = data.hasEverWritten ? "Tu n’as pas écrit cette semaine." : "Tu n’as pas encore écrit dans ton carnet.";
    title = data.hasEverWritten
      ? `${firstName ? `${firstName}, tu` : "Tu"} n’as pas écrit cette semaine.`
      : `${firstName ? `${firstName}, tu` : "Tu"} n’as pas encore écrit dans ton carnet.`;
    if (data.hasEverWritten && data.idleWeeks > 1) {
      intro = `Ta dernière page date d’il y a ${frenchNumber.format(data.idleWeeks)} semaines.`;
    }
    note = data.idleWeeks >= LAST_IDLE_WEEK
      ? "C’est le dernier mail de ce genre. On ne t’écrira plus tant que tu n’auras pas repris."
      : "Si tu n’écris pas d’ici là, le prochain mail arrivera dans 4 semaines.";
  }
  const cta = "Ouvrir mon carnet";

  let stats = "";
  if (active) {
    const delta = me - data.myPrevDays;
    const deltaNote = delta > 0 ? `${delta} de plus que la semaine dernière` : "";
    stats = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 16px"><tr>
${statCell(`${me} / 7`, "jours", deltaNote, C.rose)}<td width="8"></td>
${statCell(frenchNumber.format(data.myWords), data.myWords === 1 ? "mot écrit" : "mots écrits", "", C.lilac)}<td width="8"></td>
${statCell(frenchNumber.format(data.myStreak), data.myStreak === 1 ? "semaine d’affilée" : "semaines d’affilée", "", C.sand)}
</tr></table>`;
  }

  const content = `<p style="margin:0 0 8px;color:${C.muted};font-size:13px">${escapeHtml(when)}</p>
${emailTitle(title)}
${intro ? emailParagraph(escapeHtml(intro)) : ""}
${stats}
${weekRows(data.myDays, data.partnerDays, partnerName ?? "Complice")}
${emailParagraph(escapeHtml(partnerLine))}
<div style="border-top:1px solid ${C.line};padding-top:16px;margin-top:4px">
  <p style="margin:0;color:${C.muted};font-size:13px">Si tu ne sais pas quoi écrire :</p>
  <p style="margin:6px 0 20px;font:italic 20px/1.4 Georgia,serif;color:${C.ink}">${escapeHtml(idea)}</p>
</div>
${emailButton(journalUrl, cta)}`;

  const footer = `${escapeHtml(note)}<br>${footerLink(settingsUrl, "Gérer mes e-mails")} · ${footerLink(links.unsubscribeUrl, "Me désabonner")}`;

  const html = renderEmailLayout({
    title: subject,
    preheader,
    origin: links.origin,
    badge: "Complice",
    content,
    footer,
  });

  const grid = (d: boolean[]) => d.map((on) => (on ? "●" : "○")).join(" ");
  const text = [
    `Kaika · Complice · ${when}`,
    "",
    title,
    intro,
    active
      ? `${me} / 7 jours · ${frenchNumber.format(data.myWords)} ${data.myWords === 1 ? "mot" : "mots"} · ${plural(data.myStreak, "semaine", "semaines")} d’affilée`
      : "",
    "",
    "           L M M J V S D",
    `Toi        ${grid(data.myDays)}`,
    `${(partnerName ?? "Complice").slice(0, 10).padEnd(11)}${grid(data.partnerDays)}`,
    "",
    partnerLine,
    "",
    "Si tu ne sais pas quoi écrire :", idea,
    "",
    `${cta} : ${journalUrl}`,
    "",
    "—",
    note,
    `Gérer mes e-mails : ${settingsUrl}`,
    `Me désabonner : ${links.unsubscribeUrl}`,
  ]
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");

  return { subject, preheader, html, text };
}
