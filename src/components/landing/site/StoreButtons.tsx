import { STORE_BUTTONS_VISIBLE, STORE_URLS, type AppStore } from "@/lib/shared/app-stores";

export { STORE_BUTTONS_VISIBLE } from "@/lib/shared/app-stores";

/**
 * Boutons de téléchargement App Store / Google Play.
 * Sans lien configuré (app pas encore publiée), chaque bouton s'affiche en
 * « Bientôt sur… », sans être cliquable. Voir src/lib/shared/app-stores.ts.
 */

const STORES: { id: AppStore; name: string; ready: string; soon: string; label: string }[] = [
  { id: "apple", name: "App Store", ready: "Télécharger sur", soon: "Bientôt sur", label: "Télécharger Kaika sur l'App Store" },
  { id: "google", name: "Google Play", ready: "Disponible sur", soon: "Bientôt sur", label: "Télécharger Kaika sur Google Play" },
];

type Size = "m" | "s";

interface StoreButtonsProps {
  size?: Size;
  /** Alignement de la rangée (centrée sur la landing, à gauche dans le pied de page). */
  align?: "center" | "start";
  className?: string;
}

const sizeClass: Record<Size, { box: string; icon: string; over: string; name: string }> = {
  m: { box: "h-14 gap-3 pl-4 pr-5 rounded-[1.25rem]", icon: "h-7 w-7", over: "text-[0.6875rem]", name: "text-[1.0625rem]" },
  s: { box: "h-11 gap-2.5 pl-3 pr-4 rounded-[0.875rem]", icon: "h-5 w-5", over: "text-[0.625rem]", name: "text-[0.9375rem]" },
};

export function StoreButtons({ size = "m", align = "center", className = "" }: StoreButtonsProps) {
  if (!STORE_BUTTONS_VISIBLE) return null;
  const s = sizeClass[size];
  return (
    <ul
      className={`flex flex-wrap gap-3 ${align === "center" ? "justify-center" : "justify-start"} ${className}`}
      aria-label="Télécharger l'application mobile"
    >
      {STORES.map((store) => {
        const url = STORE_URLS[store.id];
        const inner = (
          <>
            <StoreIcon store={store.id} className={`${s.icon} shrink-0`} />
            <span className="flex flex-col items-start text-left leading-none">
              <span className={`${s.over} font-medium tracking-wide opacity-80`}>
                {url ? store.ready : store.soon}
              </span>
              <span className={`${s.name} mt-0.5 font-semibold`}>{store.name}</span>
            </span>
          </>
        );
        return (
          <li key={store.id}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`state-layer inline-flex select-none items-center whitespace-nowrap bg-m3-inverse-surface font-sans text-m3-inverse-on-surface elev-1 transition-transform duration-150 active:scale-[0.97] ${s.box}`}
                aria-label={`${store.label} (nouvel onglet)`}
              >
                {inner}
              </a>
            ) : (
              <span
                className={`inline-flex select-none items-center whitespace-nowrap border border-dashed border-m3-outline bg-m3-surface-container-lowest/60 font-sans text-m3-on-surface-variant ${s.box}`}
                aria-label={`${store.name} : bientôt disponible`}
              >
                {inner}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function StoreIcon({ store, className }: { store: AppStore; className: string }) {
  if (store === "apple") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
    </svg>
  );
}
