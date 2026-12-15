/**
 * Base commune des e-mails Kaika : fond beige, en-tête au logo, titres en
 * Georgia, pied de page. Tout est en tableaux et en styles en ligne pour
 * tenir dans Gmail, Outlook et Apple Mail.
 *
 * Module pur (aucun import d'alias) : les tests le chargent directement.
 */

export const EMAIL_COLORS = {
  page: "#fcfaf6",
  card: "#fffefb",
  line: "#efe7da",
  ink: "#3d3028",
  muted: "#756354",
  rose: "#fff5f6",
  lilac: "#f8f5ff",
  sand: "#f3f0e8",
  button: "#553c43",
  me: "#b38b94",
  partner: "#a59bc7",
  empty: "#f1ebe2",
  good: "#3f6b4f",
} as const;

const SERIF = "Georgia,'Times New Roman',serif";

export function escapeHtml(text: string): string {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/** Bouton plein largeur (le seul style de bouton des mails Kaika). */
export function emailButton(url: string, label: string): string {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
<td bgcolor="${EMAIL_COLORS.button}" align="center" style="border-radius:10px">
<a href="${escapeHtml(url)}" style="display:block;padding:15px 18px;color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;border-radius:10px">${escapeHtml(label)}</a>
</td></tr></table>`;
}

export function emailTitle(text: string): string {
  return `<h1 style="margin:0 0 14px;font:normal 32px/1.15 ${SERIF};color:${EMAIL_COLORS.ink}">${escapeHtml(text)}</h1>`;
}

export function emailParagraph(html: string, style = ""): string {
  return `<p style="margin:0 0 16px;${style}">${html}</p>`;
}

export interface EmailLayoutOptions {
  /** Titre du document (onglet du navigateur, lecteurs d'écran). */
  title: string;
  /** Texte d'aperçu affiché après l'objet dans la boîte de réception. */
  preheader: string;
  /** Origine publique du site (https://www.kaika.fr) pour le logo. */
  origin: string;
  /** Petite étiquette à droite du logo, facultative. */
  badge?: string;
  /** Contenu principal, déjà en HTML. */
  content: string;
  /** Pied de page, déjà en HTML. */
  footer: string;
}

export function renderEmailLayout(o: EmailLayoutOptions): string {
  const c = EMAIL_COLORS;
  const logoUrl = new URL("/email/kaika-plume.png", o.origin).href;
  const badge = o.badge
    ? `<td align="right" style="font-size:12px"><span style="background:${c.lilac};padding:6px 10px;border-radius:12px;color:${c.ink}">${escapeHtml(o.badge)}</span></td>`
    : "";
  // Espaces insécables invisibles : empêchent le client mail de compléter
  // l'aperçu avec le début du contenu.
  const preheaderPad = "&#847;&zwnj;&nbsp;".repeat(40);

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${escapeHtml(o.title)}</title></head>
<body style="margin:0;padding:0;background:${c.page};color:${c.ink};font:16px/1.6 Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${c.page}">${escapeHtml(o.preheader)}${preheaderPad}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${c.page}">
<tr><td align="center" style="padding:16px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${c.card}" style="max-width:560px;border:1px solid ${c.line};border-radius:16px;color:${c.ink}">
<tr><td style="padding:20px;border-bottom:1px solid ${c.line}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td width="44"><img src="${logoUrl}" alt="" width="44" height="44" style="display:block"></td>
    <td style="padding-left:8px;font:26px ${SERIF};color:${c.ink}">Kaika</td>
    ${badge}
  </tr></table>
</td></tr>
<tr><td style="padding:24px 20px">
${o.content}
</td></tr>
<tr><td align="center" style="padding:18px 20px;border-top:1px solid ${c.line};font-size:12px;line-height:1.6;color:${c.muted}">
${o.footer}
</td></tr></table>
</td></tr></table></body></html>`;
}

/** Lien discret du pied de page. */
export function footerLink(url: string, label: string): string {
  return `<a href="${escapeHtml(url)}" style="color:${EMAIL_COLORS.muted}">${escapeHtml(label)}</a>`;
}
