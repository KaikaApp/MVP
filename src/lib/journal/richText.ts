export type JournalHeading = {
  id: string;
  level: 1 | 2 | 3;
  text: string;
};

const canUseDOM = typeof window !== "undefined" && typeof DOMParser !== "undefined";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64);
}

function ensureUniqueId(base: string, used: Set<string>): string {
  const safeBase = base || "section";
  let candidate = safeBase;
  let i = 2;
  while (used.has(candidate)) {
    candidate = `${safeBase}-${i}`;
    i += 1;
  }
  used.add(candidate);
  return candidate;
}

/**
 * Sanitisation HTML volontairement restrictive (journal privé = surface XSS quand même).
 * - supprime scripts/styles/event handlers
 * - whitelist de tags + attrs basiques
 * - force rel/target sur liens externes
 */
export function sanitizeJournalHtml(inputHtml: string): string {
  if (!inputHtml?.trim()) return "";

  // SSR: pas de DOMParser → on ne tente pas de “sanitizer” regex. On évite juste les tags évidents.
  if (!canUseDOM) {
    return inputHtml
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
      .trim();
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(inputHtml, "text/html");
  const body = doc.body || doc.querySelector("body");
  if (!body) return "";

  const allowedTags = new Set([
    // Racine HTML parser
    "body",
    "p",
    "br",
    "div",
    "span",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "blockquote",
    "ul",
    "ol",
    "li",
    "h1",
    "h2",
    "h3",
    "a",
    "img",
    "hr",
    "audio",
    "source",
    "iframe",
  ]);

  const allowedAttrs = new Set([
    "href",
    "target",
    "rel",
    "src",
    "alt",
    "title",
    "class",
    "id",
    "style",
    "controls",
    "controlslist",
    "loading",
    "referrerpolicy",
    "allow",
    "allowfullscreen",
    "frameborder",
  ]);

  // Nettoyage récursif
  const walk = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      // Drop tags non autorisés en conservant les enfants (sauf script/style)
      if (!allowedTags.has(tag)) {
        if (tag === "script" || tag === "style" || tag === "noscript") {
          el.remove();
          return;
        }
        const parent = el.parentNode;
        if (parent) {
          while (el.firstChild) parent.insertBefore(el.firstChild, el);
          parent.removeChild(el);
        }
        return;
      }

      // Strip attrs
      [...el.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = attr.value;

        // Pas d'event handlers
        if (name.startsWith("on")) {
          el.removeAttribute(attr.name);
          return;
        }

        if (!allowedAttrs.has(name)) {
          el.removeAttribute(attr.name);
          return;
        }

        // Filtrer href/src: uniquement http(s) / data:image (pour images collées)
        if (name === "href" || name === "src") {
          const ok =
            value.startsWith("https://") ||
            value.startsWith("http://") ||
            (name === "src" && value.startsWith("data:image/"));
          if (!ok) el.removeAttribute(attr.name);
        }
      });

      // Normalisation liens
      if (tag === "a") {
        const href = el.getAttribute("href");
        if (!href) {
          // lien sans href => unwrap
          const parent = el.parentNode;
          if (parent) {
            while (el.firstChild) parent.insertBefore(el.firstChild, el);
            parent.removeChild(el);
          }
          return;
        }
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }

      // Images: lazy + contraintes
      if (tag === "img") {
        el.setAttribute("loading", "lazy");
        el.setAttribute("referrerpolicy", "no-referrer");
      }

      // Iframes: limiter à YouTube embed
      if (tag === "iframe") {
        const src = el.getAttribute("src") || "";
        const isYoutube =
          src.startsWith("https://www.youtube.com/embed/") ||
          src.startsWith("https://youtube.com/embed/");
        if (!isYoutube) {
          el.remove();
          return;
        }
        el.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        el.setAttribute("allowfullscreen", "true");
        el.setAttribute("referrerpolicy", "no-referrer");
      }
    }

    // Continuer le parcours (attention: si node a été retiré, childNodes se met à jour)
    const children = Array.from(node.childNodes);
    for (const child of children) walk(child);
  };

  walk(body);

  // Nettoyage styles: whitelister quelques propriétés seulement
  const allowedStyleProps = new Set([
    "color",
    "background-color",
    "text-align",
    "font-family",
    "font-size",
    "line-height",
  ]);

  body.querySelectorAll<HTMLElement>("[style]").forEach((el) => {
    const style = el.getAttribute("style") || "";
    const next = style
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((decl) => {
        const [prop] = decl.split(":").map((x) => x.trim().toLowerCase());
        return prop && allowedStyleProps.has(prop);
      })
      .join("; ");
    if (next) el.setAttribute("style", next);
    else el.removeAttribute("style");
  });

  // Assigner des IDs aux headings (pour sommaire/bookmarks)
  const used = new Set<string>();
  body.querySelectorAll<HTMLElement>("h1,h2,h3").forEach((h) => {
    const text = (h.textContent || "").trim();
    const base = slugify(text);
    const id = ensureUniqueId(base, used);
    h.id = h.id?.trim() ? h.id : id;
  });

  return body.innerHTML.trim();
}

export function extractPlainTextFromHtml(html: string): string {
  if (!html?.trim()) return "";
  if (!canUseDOM) {
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+\n/g, "\n").trim();
}

export function extractHeadingsFromHtml(html: string): JournalHeading[] {
  if (!html?.trim()) return [];
  if (!canUseDOM) return [];
  const sanitized = sanitizeJournalHtml(html);
  if (!sanitized) return [];
  const doc = new DOMParser().parseFromString(sanitized, "text/html");
  const out: JournalHeading[] = [];
  doc.body.querySelectorAll<HTMLElement>("h1,h2,h3").forEach((h) => {
    const level = Number(h.tagName.slice(1)) as 1 | 2 | 3;
    const text = (h.textContent || "").trim();
    const id = h.id || "";
    if (!text || !id) return;
    out.push({ id, level, text });
  });
  return out;
}

export function youtubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.replace("/", "").trim();
      if (!id) return null;
      return `https://www.youtube.com/embed/${id}`;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname === "/watch") {
        const id = u.searchParams.get("v");
        if (!id) return null;
        return `https://www.youtube.com/embed/${id}`;
      }
      if (u.pathname.startsWith("/shorts/")) {
        const id = u.pathname.split("/").filter(Boolean)[1];
        if (!id) return null;
        return `https://www.youtube.com/embed/${id}`;
      }
      if (u.pathname.startsWith("/embed/")) {
        return `https://www.youtube.com${u.pathname}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}


