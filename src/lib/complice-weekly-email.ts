type WeeklyRecap = {
  weekStart: string;
  weekEnd: string;
  myDaysWritten: number;
  myTotalWords: number;
  partnerDaysWritten: number;
};

const frenchNumber = new Intl.NumberFormat("fr-FR");
const frenchDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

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

function daysLabel(days: number) {
  return `${days} jour${days === 1 ? "" : "s"}`;
}

function percentage(days: number) {
  return Math.round(days * 100 / 7);
}

function personalStats(days: number, words: number) {
  if (days === 0) {
    return `<div style="padding:24px;background:#fff5f6;border-radius:12px">
      <h2 style="margin:0 0 10px;font:normal 24px Georgia,serif">Il suffit d’un début.</h2>
      <p style="margin:0">Aucune écriture Complice enregistrée cette semaine. Quelques mots suffisent pour reprendre.</p>
    </div>`;
  }

  const regularity = percentage(days);
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr><td valign="top" style="width:55%;padding:16px;background:#fff5f6;border-radius:12px">
      <div>Ton rythme</div><strong style="font:normal 28px Georgia,serif">${days} / 7</strong> jours
      <div style="height:5px;margin:12px 0;background:#ffffff">
        <div style="height:5px;width:${regularity}%;background:#b38b94"></div>
      </div>
      <span style="font-size:13px">${regularity} % de régularité</span>
    </td><td width="8"></td><td valign="top" style="padding:16px;background:#f8f5ff;border-radius:12px">
      <strong style="font:normal 26px Georgia,serif;overflow-wrap:anywhere">${frenchNumber.format(words)}</strong>
      <div>${words === 1 ? "mot écrit" : "mots écrits"}</div>
    </td></tr></table>`;
}

export function buildWeeklyEmail(data: WeeklyRecap, origin: string) {
  const period = `${frenchDate.format(new Date(data.weekStart))} – ${frenchDate.format(new Date(data.weekEnd))}`;
  const active = data.myDaysWritten > 0;
  const title = active ? "Tes mots prennent leur place." : "Une nouvelle page t’attend.";
  const partner = data.partnerDaysWritten === 0
    ? "Aucune écriture enregistrée cette semaine."
    : `${daysLabel(data.partnerDaysWritten)} d’écriture · ${percentage(data.partnerDaysWritten)} % de régularité.`;
  const cta = active ? "Continuer à écrire" : "Écrire quelques mots";
  const journalUrl = new URL("/complice", origin).href;
  const settingsUrl = new URL("/complice/settings", origin).href;
  const logoUrl = new URL("/email/kaika-plume.png", origin).href;
  const subject = `Ton carnet Complice · ${period}`;

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>Le carnet de la semaine</title></head>
<body style="margin:0;background:#fcfaf6;color:#3d3028;font:15px/1.6 Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fcfaf6">
<tr><td align="center" style="padding:16px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fffefb" style="max-width:560px;border:1px solid #efe7da;border-radius:16px;color:#3d3028">
<tr><td style="padding:24px 20px;border-bottom:1px solid #efe7da">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td width="52"><img src="${logoUrl}" alt="" width="52" height="52" style="display:block"></td>
    <td style="padding-left:8px;font:28px Georgia,serif">Kaika</td>
    <td align="right" style="font-size:12px"><span style="background:#f8f5ff;padding:6px 9px;border-radius:12px">Ton récap Complice</span></td>
  </tr></table>
</td></tr>
<tr><td style="padding:24px 20px">
  <p style="margin:0 0 12px;color:#756354;font-size:13px">${period}</p>
  <h1 style="margin:0 0 16px;font:normal 36px/1.15 Georgia,serif">${title}</h1>
  <p style="margin:0 0 24px">${active ? `${daysLabel(data.myDaysWritten)} d’écriture cette semaine.` : "Ton journal est là, même après une semaine de pause."}</p>
  ${personalStats(data.myDaysWritten, data.myTotalWords)}
  <h2 style="margin:24px 0 6px;font-size:15px">Du côté de ton complice</h2>
  <p style="margin:0 0 24px">${partner}</p>
  <div style="border-top:1px solid #efe7da;padding-top:20px">
    <p style="margin:0;color:#756354;font-size:12px;letter-spacing:1px">UNE IDÉE POUR AUJOURD’HUI</p>
    <p style="margin:10px 0 22px;font:italic 22px/1.4 Georgia,serif">« Cette semaine, j’ai envie de me souvenir de… »</p>
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#efdce1" align="center" style="border-radius:8px">
    <a href="${journalUrl}" style="display:block;padding:14px;color:#553c43;font-weight:bold;text-decoration:none">${cta} →</a>
  </td></tr></table>
</td></tr>
<tr><td align="center" style="padding:20px;border-top:1px solid #efe7da;font-size:12px;color:#756354">
  Ton rendez-vous Complice du dimanche.<br><a href="${settingsUrl}" style="color:#756354">Gérer mes e-mails</a>
</td></tr></table></td></tr></table></body></html>`;

  return { subject, html };
}
