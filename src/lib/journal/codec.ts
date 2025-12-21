import { sanitizeJournalHtml, extractPlainTextFromHtml } from "@/lib/journal/richText";
import type { JournalEditorMeta } from "@/lib/journal/types";

const PREFIX = "KAIKA_RICH_V1:";

export type EncodedJournalRich = {
  html: string;
  meta: JournalEditorMeta;
};

export type DecodedJournalContent = {
  html: string | null; // HTML sanitisé
  text: string; // texte brut (pour preview/recherche)
  meta: JournalEditorMeta | null;
  isRich: boolean;
};

function safeB64Encode(str: string): string {
  // UTF-8 safe + SSR-safe
  if (typeof window === "undefined") {
    return Buffer.from(str, "utf8").toString("base64");
  }
  return btoa(unescape(encodeURIComponent(str)));
}

function safeB64Decode(b64: string): string {
  if (typeof window === "undefined") {
    return Buffer.from(b64, "base64").toString("utf8");
  }
  return decodeURIComponent(escape(atob(b64)));
}

export function encodeJournalContentRich(input: EncodedJournalRich): string {
  const html = sanitizeJournalHtml(input.html || "");
  const payload = {
    html,
    meta: input.meta,
  };
  return `${PREFIX}${safeB64Encode(JSON.stringify(payload))}`;
}

export function decodeJournalContent(content: string | null | undefined): DecodedJournalContent {
  const raw = (content || "").trim();
  if (!raw) {
    return { html: null, text: "", meta: null, isRich: false };
  }

  if (raw.startsWith(PREFIX)) {
    try {
      const json = safeB64Decode(raw.slice(PREFIX.length));
      const payload = JSON.parse(json) as Partial<EncodedJournalRich>;
      // SSR-safe: on ne dépend pas de DOMParser côté serveur
      if (typeof window === "undefined") {
        const htmlRaw = (payload.html || "").trim();
        const text = htmlRaw
          ? htmlRaw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
          : "";
        return {
          html: null,
          text,
          meta: (payload.meta as JournalEditorMeta) || null,
          isRich: true,
        };
      }

      const html = sanitizeJournalHtml(payload.html || "");
      const text = extractPlainTextFromHtml(html);
      return {
        html: html || null,
        text,
        meta: (payload.meta as JournalEditorMeta) || null,
        isRich: true,
      };
    } catch {
      // Corrompu → fallback texte
      return { html: null, text: raw, meta: null, isRich: false };
    }
  }

  // Legacy: texte brut
  return { html: null, text: raw, meta: null, isRich: false };
}

export function textToMinimalHtml(text: string): string {
  const safe = (text || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paragraphs = safe
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
  return paragraphs || "";
}


