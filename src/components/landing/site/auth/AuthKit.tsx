"use client";

import {
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { MorphShape } from "../../m3/MorphShape";
import { effectsDefault, effectsFast, spatialDefault, spatialFast } from "../../m3/motion";

/* ------------------------------------------------------------------ */
/* Hauteur animée : la carte suit la taille de son contenu (spring)     */
/* ------------------------------------------------------------------ */

export function AutoHeight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={false}
      animate={{ height }}
      transition={spatialDefault}
    >
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* En-tête de carte                                                     */
/* ------------------------------------------------------------------ */

export function AuthHeader({
  title,
  description,
  icon: Icon,
  tone = "primary",
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Icône à la place du logo (écrans de succès, mot de passe). */
  icon?: LucideIcon;
  tone?: "primary" | "success";
}) {
  const container = tone === "success" ? "text-m3-success-container" : "text-m3-primary-container";
  const ink = tone === "success" ? "text-m3-on-success-container" : "text-m3-on-primary-container";
  return (
    <div className="mb-6 text-center">
      <motion.div
        className="mx-auto mb-5 h-20 w-20"
        initial={{ scale: 0.5, rotate: -40, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ ...spatialDefault, opacity: effectsFast }}
      >
        <MorphShape
          cycle={["cookie9", "flower", "sunny", "cookie12"]}
          interval={3200}
          spin={30}
          className={`h-full w-full ${container}`}
        >
          {Icon ? (
            <Icon className={`h-9 w-9 ${ink}`} aria-hidden="true" />
          ) : (
            <KaikaLogo size={44} className="rounded-m3-m" priority />
          )}
        </MorphShape>
      </motion.div>
      <h1 className="type-headline-l text-m3-on-surface">{title}</h1>
      {description && <p className="type-body-m mt-2 text-m3-on-surface-variant">{description}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Messages                                                             */
/* ------------------------------------------------------------------ */

/** Bannière d'erreur M3 (error-container), annoncée aux lecteurs d'écran. */
export function AuthErrorBanner({ message }: { message: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key="error"
          initial={{ opacity: 0, height: 0, y: -8 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -8 }}
          transition={{ height: spatialDefault, y: spatialFast, opacity: effectsFast }}
          className="overflow-hidden"
        >
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-m3-l bg-m3-error-container px-4 py-3 text-m3-on-error-container"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="type-body-m">{message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Message d'information (conteneur secondaire). */
export function AuthInfoBanner({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ y: spatialFast, opacity: effectsDefault }}
      className="mb-4 rounded-m3-l bg-m3-secondary-container px-4 py-3 text-m3-on-secondary-container"
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Champ texte M3 « outlined »                                          */
/* ------------------------------------------------------------------ */

interface M3TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "children"> {
  id: string;
  label: string;
  value: string;
  icon?: LucideIcon;
  /** État d'erreur (bordure, libellé et icône en `error`). */
  invalid?: boolean;
  supportingText?: ReactNode;
}

/**
 * Libellé flottant qui se pose sur la bordure au focus ou quand le champ est rempli
 * (y compris par l'autoremplissage), placeholder visible seulement au focus, bordure
 * 2 px primary au focus, états erreur et désactivé, bouton afficher/masquer pour
 * les mots de passe.
 */
export function M3TextField({
  id,
  label,
  value,
  icon: Icon,
  invalid = false,
  supportingText,
  type = "text",
  disabled,
  className = "",
  onFocus,
  onBlur,
  ...rest
}: M3TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";
  const floated = focused || value.length > 0;
  const supportId = supportingText ? `${id}-support` : undefined;

  const tint = invalid ? "text-m3-error" : focused ? "text-m3-primary" : "text-m3-on-surface-variant";

  return (
    <div className={className}>
      <div
        className={`relative flex h-14 items-center rounded-m3-l border transition-[border-color,box-shadow] duration-200 ${
          invalid
            ? "border-m3-error"
            : focused
              ? "border-m3-primary"
              : "border-m3-outline hover:border-m3-on-surface"
        } ${focused ? (invalid ? "m3-field-ring-error" : "m3-field-ring") : ""} ${
          disabled ? "pointer-events-none opacity-[0.38]" : ""
        }`}
      >
        {Icon && (
          <Icon
            className={`ml-4 h-5 w-5 shrink-0 transition-colors duration-200 ${tint}`}
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={isPassword && reveal ? "text" : type}
          value={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={supportId}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`m3-field-input peer h-full w-full min-w-0 rounded-m3-l bg-transparent type-body-l text-m3-on-surface caret-m3-primary placeholder:text-transparent focus:placeholder:text-m3-on-surface-variant/60 ${
            Icon ? "pl-3" : "pl-4"
          } ${isPassword ? "pr-1" : "pr-4"}`}
          {...rest}
        />
        {/* Libellé flottant : après l'input pour profiter de `peer-autofill` */}
        <label
          htmlFor={id}
          className={`m3-field-label type-body-l pointer-events-none absolute origin-left whitespace-nowrap rounded-sm px-1 ${tint} ${
            Icon ? "left-11" : "left-3"
          } ${floated ? "m3-field-label-floated" : ""}`}
        >
          {label}
        </label>
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            disabled={disabled}
            className="state-layer mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-m3-on-surface-variant"
            aria-label={reveal ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            aria-pressed={reveal}
            aria-controls={id}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={reveal ? "off" : "on"}
                className="flex"
                initial={{ scale: 0.4, rotate: -45, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.4, rotate: 45, opacity: 0 }}
                transition={{ ...spatialFast, opacity: effectsFast }}
              >
                {reveal ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
        {invalid && !isPassword && (
          <AlertCircle className="mr-4 h-5 w-5 shrink-0 text-m3-error" aria-hidden="true" />
        )}
      </div>
      {supportingText && (
        <p
          id={supportId}
          className={`mt-1.5 px-4 type-body-s ${invalid ? "text-m3-error" : "text-m3-on-surface-variant"}`}
        >
          {supportingText}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bouton principal avec état de chargement                             */
/* ------------------------------------------------------------------ */

export function SubmitButton({
  loading,
  loadingLabel,
  children,
}: {
  loading: boolean;
  loadingLabel: string;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className="state-layer flex h-14 w-full items-center justify-center gap-3 bg-m3-primary px-6 type-title-m text-m3-on-primary elev-1 disabled:cursor-progress disabled:opacity-80"
      style={{ borderRadius: 28 }}
      initial={false}
      animate={{ borderRadius: loading ? 16 : 28 }}
      whileTap={loading ? undefined : { scale: 0.97, borderRadius: 14 }}
      transition={spatialFast}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={loading ? "loading" : "idle"}
          className="inline-flex items-center gap-3"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ y: spatialFast, opacity: effectsFast }}
        >
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {loading ? loadingLabel : children}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/* OAuth (même appel au store que components/app/oauth-buttons)         */
/* ------------------------------------------------------------------ */

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function M3OAuthButtons({ onError }: { onError?: (error: string) => void }) {
  const { signInWithGoogle, oauthLoading } = useAuthStore();

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    if (!result.success && result.error) {
      onError?.(result.error);
    }
  };

  const busy = oauthLoading === "google";
  return (
    <motion.button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={oauthLoading !== null}
      aria-busy={busy || undefined}
      className="state-layer flex h-14 w-full items-center justify-center gap-3 border border-m3-outline-variant bg-m3-surface-container-lowest px-6 type-title-m text-m3-on-surface disabled:cursor-progress disabled:opacity-70"
      style={{ borderRadius: 28 }}
      whileHover={oauthLoading ? undefined : { borderRadius: 18 }}
      whileTap={oauthLoading ? undefined : { scale: 0.97, borderRadius: 14 }}
      transition={spatialFast}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={busy ? "busy" : "idle"}
          className="flex"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ ...spatialFast, opacity: effectsFast }}
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <GoogleIcon className="h-5 w-5" />
          )}
        </motion.span>
      </AnimatePresence>
      Continuer avec Google
    </motion.button>
  );
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3" role="separator" aria-label="ou">
      <span className="h-px flex-1 bg-m3-outline-variant" />
      <span className="type-label-m uppercase tracking-widest text-m3-on-surface-variant">ou</span>
      <span className="h-px flex-1 bg-m3-outline-variant" />
    </div>
  );
}

/** Lien texte M3 (primary, souligné au survol). */
export const authLinkClass =
  "rounded-sm font-semibold text-m3-primary underline-offset-4 transition-colors hover:underline";
