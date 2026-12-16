"use client";

/**
 * Gestion des comptes (réservée aux admins : is_admin()). RPC de la migration
 * 20261216120000_admin_users.sql : admin_list_users, admin_user_detail,
 * admin_set_user_suspended, admin_set_user_admin.
 * L'admin voit l'état d'un compte et des compteurs, jamais le contenu des
 * écrits ni le profil intime.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  Ban,
  Crown,
  Flag,
  Gift,
  KeyRound,
  Mail,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import { PageHeader, ShapeBadge, Skeleton, enterUp } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth";
import { cn } from "@/lib/utils";
import { translateAuthError } from "@/lib/auth-error-fr";
import { AdminStats } from "./admin-stats";

const PAGE_SIZE = 50;

type Filter = "all" | "admins" | "suspended" | "premium" | "reported" | "unconfirmed";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "admins", label: "Admins" },
  { id: "suspended", label: "Suspendus" },
  { id: "premium", label: "Kaika+" },
  { id: "reported", label: "Signalés" },
  { id: "unconfirmed", label: "E-mail non confirmé" },
];

/** created : inscription la plus récente d'abord. last_seen : dernière connexion. */
type Sort = "created" | "last_seen";

const SORTS: { id: Sort; label: string }[] = [
  { id: "created", label: "Inscription" },
  { id: "last_seen", label: "Dernière connexion" },
];

interface UserRow {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  /** Connexion ou session rafraîchie (account_last_seen). */
  last_seen_at: string | null;
  email_confirmed: boolean;
  is_admin: boolean;
  is_suspended: boolean;
  is_premium: boolean;
  open_reports: number;
  total_count: number;
}

interface UserDetail {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  last_seen_at?: string | null;
  email_confirmed_at: string | null;
  providers: string[];
  is_admin: boolean;
  is_suspended: boolean;
  banned_until: string | null;
  sos_suspended_until: string | null;
  entitlements: { product_id: string; store: string; expires_at: string | null }[];
  counts: {
    notes: number;
    /** Jours de journal et réponses Story (dans `notes`, migration 20261216130000). */
    journal_days?: number;
    story_answers?: number;
    fables: number;
    fable_answers: number;
  };
  reports: { open: number; total: number; hidden_contents: number };
  history: { created_at: string; decision: string; note: string | null; admin: string | null }[];
}

type Decision =
  | "suspend"
  | "reactivate"
  | "grant_admin"
  | "revoke_admin"
  | "resend_confirmation"
  | "send_password_reset"
  | "grant_premium"
  | "revoke_premium"
  | "delete_account";

/** Gestes qui envoient un e-mail : pas de note, l'adresse est rappelée. */
const EMAIL_DECISIONS: Decision[] = ["resend_confirmation", "send_password_reset"];

const DECISION_LABELS: Record<Decision, string> = {
  suspend: "Suspendre le compte",
  reactivate: "Réactiver le compte",
  grant_admin: "Nommer admin",
  revoke_admin: "Retirer le rôle admin",
  resend_confirmation: "Renvoyer l'e-mail de confirmation",
  send_password_reset: "Envoyer un lien de mot de passe",
  grant_premium: "Offrir Kaika+",
  revoke_premium: "Retirer l'offre Kaika+",
  delete_account: "Supprimer le compte",
};

const DECISION_EXPLANATIONS: Record<Decision, string> = {
  suspend:
    "La personne ne pourra plus se connecter. Si elle est déjà connectée, elle sera déconnectée dans l'heure. Ses écrits restent en place.",
  reactivate: "La personne pourra de nouveau se connecter.",
  grant_admin:
    "La personne aura accès à la modération et à cette page, et pourra suspendre des comptes.",
  revoke_admin: "La personne perd l'accès à la modération et à cette page.",
  resend_confirmation: "La personne reçoit un nouvel e-mail avec son lien et son code de confirmation.",
  send_password_reset:
    "La personne reçoit le même e-mail que « Mot de passe oublié ». Son mot de passe actuel reste valable tant qu'elle n'en choisit pas un nouveau.",
  grant_premium:
    "La personne a accès à Kaika+ jusqu'à la date choisie, sans rien payer. L'accès s'arrête tout seul à cette date.",
  revoke_premium: "La personne perd l'accès à Kaika+ tout de suite.",
  delete_account:
    "Le compte et toutes ses données sont supprimés définitivement : notes, journal, fables, réponses, fichiers. Rien ne pourra être récupéré. Un abonnement payé sur l'App Store ou Google Play n'est pas résilié : la personne doit le faire elle-même.",
};

const HISTORY_LABELS: Record<string, string> = {
  suspend: "Compte suspendu",
  reactivate: "Compte réactivé",
  grant_admin: "Nommé admin",
  revoke_admin: "Rôle admin retiré",
  resend_confirmation: "E-mail de confirmation renvoyé",
  send_password_reset: "Lien de mot de passe envoyé",
  grant_premium: "Kaika+ offert",
  revoke_premium: "Offre Kaika+ retirée",
  delete_account: "Compte supprimé",
};

/** Durées proposées pour offrir Kaika+, en mois. */
const PREMIUM_PRESETS = [1, 3, 12];

/** Date (AAAA-MM-JJ, heure locale) dans `months` mois. */
function inMonths(months: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Même règle que getAuthRedirectOrigin (lib/stores/auth.ts) : en dev on
 * revient sur l'origine courante, en prod sur NEXT_PUBLIC_SITE_URL.
 */
function authRedirectOrigin() {
  if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_SITE_URL || "https://www.kaika.fr";
}

const STORE_LABELS: Record<string, string> = {
  apple: "App Store",
  google: "Google Play",
  promo: "Offert",
};

type Access = "loading" | "denied" | "granted";

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
    : "jamais";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function adminErrorMessage(error: unknown): string | null {
  const e = (error ?? {}) as { code?: string; message?: string };
  const message = e.message ?? "";
  if (message.includes("cannot_target_self")) return "Tu ne peux pas faire ça sur ton propre compte.";
  if (message.includes("target_is_admin")) return "Retire d'abord son rôle admin pour suspendre ce compte.";
  if (message.includes("target_is_suspended")) return "Réactive d'abord ce compte pour le nommer admin.";
  if (message.includes("user_not_found")) return "Ce compte n'existe plus.";
  if (message.includes("already_subscribed")) return "Ce compte a déjà un abonnement Kaika+ payé en cours.";
  if (message.includes("invalid_until")) return "Choisis une date à venir, dans les 5 ans.";
  if (message.includes("no_promo")) return "Ce compte n'a pas d'offre Kaika+ à retirer.";
  if (message.includes("confirmation_mismatch")) return "L'adresse tapée ne correspond pas à celle du compte.";
  if (e.code === "42501" || message.includes("forbidden")) return "Action réservée aux admins.";
  if (e.code === "PGRST202") return "La base n'est pas à jour : la migration admin_users n'est pas appliquée.";
  return null;
}

function initialOf(row: { display_name: string | null; email: string | null }) {
  return (row.display_name ?? row.email ?? "?").trim().charAt(0).toUpperCase() || "?";
}

function Avatar({ row, size = "h-11 w-11" }: { row: { display_name: string | null; email: string | null; avatar_url: string | null }; size?: string }) {
  if (row.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={row.avatar_url} alt="" className={cn(size, "shrink-0 rounded-full object-cover")} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        size,
        "inline-flex shrink-0 items-center justify-center rounded-full bg-m3-primary-container type-title-m text-m3-on-primary-container",
      )}
    >
      {initialOf(row)}
    </span>
  );
}

function Tag({ tone, children }: { tone: "admin" | "danger" | "premium" | "neutral"; children: React.ReactNode }) {
  const tones = {
    admin: "bg-m3-secondary-container text-m3-on-secondary-container",
    danger: "bg-m3-error-container text-m3-on-error-container",
    premium: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    neutral: "bg-m3-surface-container-high text-m3-on-surface-variant",
  };
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-[8px] px-2.5 type-label-s", tones[tone])}>
      {children}
    </span>
  );
}

function UserTags({ row }: { row: Pick<UserRow, "is_admin" | "is_suspended" | "is_premium" | "email_confirmed"> & { open_reports?: number } }) {
  return (
    <>
      {row.is_admin && (
        <Tag tone="admin">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Admin
        </Tag>
      )}
      {row.is_suspended && (
        <Tag tone="danger">
          <Ban className="h-3.5 w-3.5" aria-hidden="true" /> Suspendu
        </Tag>
      )}
      {row.is_premium && (
        <Tag tone="premium">
          <Crown className="h-3.5 w-3.5" aria-hidden="true" /> Kaika+
        </Tag>
      )}
      {!!row.open_reports && (
        <Tag tone="danger">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" /> {row.open_reports} signalement
          {row.open_reports > 1 ? "s" : ""}
        </Tag>
      )}
      {!row.email_confirmed && <Tag tone="neutral">E-mail non confirmé</Tag>}
    </>
  );
}

export default function AdminUsersPage() {
  const myId = useAuthStore((s) => s.user?.id ?? null);
  const [access, setAccess] = useState<Access>("loading");
  const [rows, setRows] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("created");
  const [statsKey, setStatsKey] = useState(0);

  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pending, setPending] = useState<Decision | null>(null);
  const [note, setNote] = useState("");
  const [premiumUntil, setPremiumUntil] = useState(() => inMonths(1));
  const [confirmEmail, setConfirmEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Ignore les réponses d'une recherche dépassée.
  const requestRef = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchPage = useCallback(
    async (offset: number) => {
      return createClient().rpc("admin_list_users", {
        p_search: debouncedSearch || null,
        p_filter: filter,
        p_limit: PAGE_SIZE,
        p_offset: offset,
        p_sort: sort,
      });
    },
    [debouncedSearch, filter, sort],
  );

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setLoading(true);
    const { data, error } = await fetchPage(0);
    if (request !== requestRef.current) return;
    setLoading(false);
    if (error) {
      toast.error(adminErrorMessage(error) ?? "Impossible de charger les comptes.");
      return;
    }
    const list = (data ?? []) as UserRow[];
    setRows(list);
    setTotal(list[0]?.total_count ?? 0);
  }, [fetchPage]);

  const loadMore = async () => {
    const request = requestRef.current;
    setLoadingMore(true);
    const { data, error } = await fetchPage(rows.length);
    setLoadingMore(false);
    if (request !== requestRef.current) return;
    if (error) {
      toast.error(adminErrorMessage(error) ?? "Impossible de charger la suite.");
      return;
    }
    const list = (data ?? []) as UserRow[];
    setRows((prev) => [...prev, ...list]);
    if (list[0]) setTotal(list[0].total_count);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await createClient().rpc("is_admin");
      if (cancelled) return;
      setAccess(error || data !== true ? "denied" : "granted");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (access === "granted") void load();
  }, [access, load]);

  const openUser = async (id: string) => {
    setOpenId(id);
    setDetail(null);
    setDetailLoading(true);
    const { data, error } = await createClient().rpc("admin_user_detail", { p_user: id });
    setDetailLoading(false);
    if (error) {
      toast.error(adminErrorMessage(error) ?? "Impossible d'ouvrir ce compte.");
      setOpenId(null);
      return;
    }
    setDetail(data as UserDetail);
  };

  const closeUser = () => {
    setOpenId(null);
    setDetail(null);
    setPending(null);
    setNote("");
  };

  const confirm = async () => {
    if (!pending || !detail) return;
    setSubmitting(true);
    const client = createClient();
    const p_note = note.trim() || null;

    if (pending === "delete_account") {
      // Fonction serveur admin-delete-account : contrôles, Storage, compte, journal.
      const { data, error: fnError } = await client.functions.invoke<{ deleted?: boolean; error?: string }>(
        "admin-delete-account",
        { body: { user_id: detail.id, confirm_email: confirmEmail.trim(), note: p_note } },
      );
      setSubmitting(false);
      if (fnError || !data?.deleted) {
        // Le code d'erreur est dans le corps de la réponse (FunctionsHttpError).
        let code = data?.error ?? "";
        const response = (fnError as { context?: Response } | null)?.context;
        if (!code && response && typeof response.json === "function") {
          code = await response
            .json()
            .then((b: { error?: string }) => b?.error ?? "")
            .catch(() => "");
        }
        toast.error(
          adminErrorMessage({ message: code }) ??
            "La suppression n'a pas abouti. Le compte n'a pas été supprimé.",
        );
        return;
      }
      toast.success(`Compte ${detail.email ?? ""} supprimé.`);
      closeUser();
      void load();
      setStatsKey((k) => k + 1);
      return;
    }

    if (pending === "resend_confirmation" || pending === "send_password_reset") {
      if (!detail.email) {
        setSubmitting(false);
        toast.error("Ce compte n'a pas d'adresse e-mail.");
        return;
      }
      // Même envoi que dans l'app (auth publique), puis trace dans le journal.
      const { error: authError } =
        pending === "resend_confirmation"
          ? await client.auth.resend({ type: "signup", email: detail.email })
          : await client.auth.resetPasswordForEmail(detail.email, {
              redirectTo: `${authRedirectOrigin()}/auth/reset-password`,
            });
      if (authError) {
        setSubmitting(false);
        toast.error(translateAuthError(authError));
        return;
      }
      const { error: logError } = await client.rpc("admin_log_support_email", {
        p_user: detail.id,
        p_kind: pending,
      });
      setSubmitting(false);
      if (logError) toast.warning("E-mail envoyé, mais l'envoi n'a pas pu être noté dans le journal.");
      else toast.success(`E-mail envoyé à ${detail.email}.`);
      setPending(null);
      void openUser(detail.id);
      return;
    }

    const { error } =
      pending === "grant_premium"
        ? await client.rpc("admin_grant_premium", {
            p_user: detail.id,
            // Fin de journée, heure locale : « jusqu'au 16 janv. » inclus.
            p_until: new Date(`${premiumUntil}T23:59:59`).toISOString(),
            p_note,
          })
        : pending === "revoke_premium"
          ? await client.rpc("admin_revoke_premium", { p_user: detail.id, p_note })
          : pending === "suspend" || pending === "reactivate"
            ? await client.rpc("admin_set_user_suspended", {
                p_user: detail.id,
                p_suspended: pending === "suspend",
                p_note,
              })
            : await client.rpc("admin_set_user_admin", {
                p_user: detail.id,
                p_admin: pending === "grant_admin",
                p_note,
              });
    setSubmitting(false);
    if (error) {
      toast.error(adminErrorMessage(error) ?? "La décision n'a pas pu être enregistrée.");
      return;
    }
    toast.success(`${DECISION_LABELS[pending]} : c'est fait.`);
    setPending(null);
    setNote("");
    void openUser(detail.id);
    void load();
    setStatsKey((k) => k + 1);
  };

  if (access === "loading") {
    return (
      <div className="space-y-4" role="status" aria-label="Chargement">
        <Skeleton className="h-14 w-64 rounded-[16px]" />
        <Skeleton className="h-40 rounded-[28px]" />
      </div>
    );
  }

  if (access === "denied") {
    return (
      <motion.div className="py-16 text-center" {...enterUp(0.05)}>
        <div className="mx-auto mb-6 w-fit">
          <ShapeBadge shape="cookie9" tone="tertiary" className="h-20 w-20">
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
          </ShapeBadge>
        </div>
        <h1 className="mb-2 type-headline-m text-m3-on-surface">Accès réservé</h1>
        <p className="mb-6 type-body-l text-m3-on-surface-variant">Cette page est réservée aux admins.</p>
        <Button asChild>
          <Link href="/dashboard">Retour à l&apos;accueil</Link>
        </Button>
      </motion.div>
    );
  }

  const isSelf = !!detail && detail.id === myId;

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-2"
        icon={<Users className="h-6 w-6" aria-hidden="true" />}
        shape="clover4"
        tone="secondary"
        title="Utilisateurs"
        subtitle={loading && rows.length === 0 ? "Chargement…" : `${total} compte${total > 1 ? "s" : ""}`}
        actions={
          <Button
            variant="outline"
            onClick={() => {
              setStatsKey((k) => k + 1);
              void load();
            }}
            loading={loading}
          >
            <RefreshCw aria-hidden="true" />
            Actualiser
          </Button>
        }
      />

      <AdminStats refreshKey={statsKey} onShowPremium={() => setFilter("premium")} />

      <div className="space-y-3">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Chercher un e-mail, un nom ou un identifiant"
          aria-label="Chercher un compte"
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
          className="h-12"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les comptes">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "state-layer inline-flex h-8 items-center rounded-[8px] border px-3 type-label-l transition-colors",
                filter === f.id
                  ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                  : "border-m3-outline-variant text-m3-on-surface-variant",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Trier les comptes">
          <span className="type-label-l text-m3-on-surface-variant">Trier par</span>
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sort === s.id}
              onClick={() => setSort(s.id)}
              className={cn(
                "state-layer inline-flex h-8 items-center rounded-full border px-3 type-label-l transition-colors",
                sort === s.id
                  ? "border-transparent bg-m3-primary-container text-m3-on-primary-container"
                  : "border-m3-outline-variant text-m3-on-surface-variant",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <div className="space-y-2" role="status" aria-label="Chargement des comptes">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-[20px]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <motion.p className="py-16 text-center type-title-m text-m3-on-surface-variant" {...enterUp(0.05)}>
          Aucun compte ne correspond.
        </motion.p>
      ) : (
        <>
          <ul className={cn("space-y-2 transition-opacity", loading && "opacity-60")}>
            {rows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => void openUser(row.id)}
                  className="state-layer flex w-full items-center gap-4 rounded-[20px] bg-m3-surface-container-low p-4 text-left"
                >
                  <Avatar row={row} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate type-title-s text-m3-on-surface">
                      {row.display_name ?? row.email ?? "Sans nom"}
                      {row.id === myId && <span className="type-label-m text-m3-on-surface-variant"> · toi</span>}
                    </p>
                    {row.display_name && row.email && (
                      <p className="truncate type-body-s text-m3-on-surface-variant">{row.email}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <UserTags row={row} />
                    </div>
                    <p className="mt-1.5 type-label-s text-m3-on-surface-variant sm:hidden">
                      {sort === "last_seen"
                        ? `Vu le ${formatDate(row.last_seen_at)}`
                        : `Inscrit le ${formatDate(row.created_at)}`}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="type-label-s text-m3-on-surface-variant">Inscrit le {formatDate(row.created_at)}</p>
                    <p className="type-label-s text-m3-on-surface-variant">Vu le {formatDate(row.last_seen_at)}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          {rows.length < total && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => void loadMore()} loading={loadingMore}>
                Afficher la suite ({total - rows.length})
              </Button>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {openId && (
          <FableModal onClose={closeUser} labelledBy="admin-user-title" className="max-w-xl">
            {detailLoading || !detail ? (
              <div className="space-y-3" role="status" aria-label="Chargement du compte">
                <Skeleton className="h-14 w-56 rounded-[16px]" />
                <Skeleton className="h-28 rounded-[20px]" />
              </div>
            ) : pending ? (
              <div>
                <h2 id="admin-user-title" className="mb-2 type-headline-s text-m3-on-surface">
                  {DECISION_LABELS[pending]} ?
                </h2>
                <p className="mb-1 type-title-s text-m3-on-surface">{detail.display_name ?? detail.email}</p>
                <p className="mb-4 type-body-m text-m3-on-surface-variant">{DECISION_EXPLANATIONS[pending]}</p>
                {EMAIL_DECISIONS.includes(pending) && (
                  <p className="mb-4 rounded-[16px] bg-m3-surface-container p-3 type-body-m text-m3-on-surface">
                    Envoi à <span className="font-semibold">{detail.email}</span>
                  </p>
                )}
                {pending === "delete_account" && (
                  <div className="mb-4">
                    <Label htmlFor="admin-delete-confirm">
                      Pour confirmer, tape l&apos;adresse du compte : {detail.email}
                    </Label>
                    <Input
                      id="admin-delete-confirm"
                      type="email"
                      autoComplete="off"
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      className="mt-2 h-11"
                    />
                  </div>
                )}
                {pending === "grant_premium" && (
                  <div className="mb-4">
                    <Label htmlFor="admin-premium-until">Jusqu&apos;au (inclus)</Label>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Input
                        id="admin-premium-until"
                        type="date"
                        value={premiumUntil}
                        min={inMonths(0)}
                        max={inMonths(60)}
                        onChange={(e) => setPremiumUntil(e.target.value)}
                        className="h-11 w-auto"
                      />
                      {PREMIUM_PRESETS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPremiumUntil(inMonths(m))}
                          aria-pressed={premiumUntil === inMonths(m)}
                          className={cn(
                            "state-layer inline-flex h-8 items-center rounded-full border px-3 type-label-l",
                            premiumUntil === inMonths(m)
                              ? "border-transparent bg-m3-primary-container text-m3-on-primary-container"
                              : "border-m3-outline-variant text-m3-on-surface-variant",
                          )}
                        >
                          {m === 12 ? "1 an" : `${m} mois`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!EMAIL_DECISIONS.includes(pending) && (
                  <>
                    <Label htmlFor="admin-user-note">Note pour le journal (facultatif)</Label>
                    <Textarea
                      id="admin-user-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      className="mt-2"
                    />
                  </>
                )}
                <div className="mt-6 flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setPending(null)}>
                    Annuler
                  </Button>
                  <Button
                    variant={
                      pending === "suspend" ||
                      pending === "revoke_admin" ||
                      pending === "revoke_premium" ||
                      pending === "delete_account"
                        ? "destructive"
                        : "default"
                    }
                    onClick={confirm}
                    loading={submitting}
                    disabled={
                      (pending === "grant_premium" && !premiumUntil) ||
                      (pending === "delete_account" &&
                        (!detail.email ||
                          confirmEmail.trim().toLowerCase() !== detail.email.toLowerCase()))
                    }
                  >
                    {EMAIL_DECISIONS.includes(pending)
                      ? "Envoyer"
                      : pending === "delete_account"
                        ? "Supprimer définitivement"
                        : "Confirmer"}
                  </Button>
                </div>
              </div>
            ) : (
              <UserDetailView
                detail={detail}
                isSelf={isSelf}
                onDecide={(d) => {
                  setNote("");
                  if (d === "grant_premium") setPremiumUntil(inMonths(1));
                  setConfirmEmail("");
                  setPending(d);
                }}
                onClose={closeUser}
              />
            )}
          </FableModal>
        )}
      </AnimatePresence>
    </div>
  );
}

function UserDetailView({
  detail,
  isSelf,
  onDecide,
  onClose,
}: {
  detail: UserDetail;
  isSelf: boolean;
  onDecide: (d: Decision) => void;
  onClose: () => void;
}) {
  const activeEntitlement = detail.entitlements.find(
    (e) => !e.expires_at || new Date(e.expires_at) > new Date(),
  );
  // Gestes de support proposés selon l'état du compte.
  const canResend = !!detail.email && !detail.email_confirmed_at;
  const canReset = !!detail.email && detail.providers.includes("email") && !detail.is_suspended;
  const hasPromo = activeEntitlement?.store === "promo";
  const canOfferPremium = !activeEntitlement && !detail.is_suspended;
  const counts: [string, number | string][] = [
    ["Notes", detail.counts.notes],
    ["Jours de journal", detail.counts.journal_days ?? "—"],
    ["Story", detail.counts.story_answers ?? "—"],
    ["Fables", detail.counts.fables],
    ["Réponses", detail.counts.fable_answers],
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Avatar row={detail} size="h-14 w-14" />
        <div className="min-w-0">
          <h2 id="admin-user-title" className="truncate type-headline-s text-m3-on-surface">
            {detail.display_name ?? detail.email ?? "Sans nom"}
          </h2>
          {detail.display_name && detail.email && (
            <p className="truncate type-body-m text-m3-on-surface-variant">{detail.email}</p>
          )}
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <UserTags
              row={{
                is_admin: detail.is_admin,
                is_suspended: detail.is_suspended,
                is_premium: !!activeEntitlement,
                email_confirmed: !!detail.email_confirmed_at,
              }}
            />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 type-body-s">
        <dt className="text-m3-on-surface-variant">Inscription</dt>
        <dd className="text-m3-on-surface">{formatDate(detail.created_at)}</dd>
        <dt className="text-m3-on-surface-variant">Dernière connexion</dt>
        <dd className="text-m3-on-surface">{formatDate(detail.last_seen_at ?? detail.last_sign_in_at)}</dd>
        <dt className="text-m3-on-surface-variant">Connexion par</dt>
        <dd className="text-m3-on-surface">{detail.providers.length ? detail.providers.join(", ") : "—"}</dd>
        <dt className="text-m3-on-surface-variant">Kaika+</dt>
        <dd className="text-m3-on-surface">
          {activeEntitlement
            ? `${STORE_LABELS[activeEntitlement.store] ?? activeEntitlement.store}${
                activeEntitlement.expires_at ? `, jusqu'au ${formatDate(activeEntitlement.expires_at)}` : ", sans échéance"
              }`
            : "Non"}
        </dd>
        {detail.sos_suspended_until && (
          <>
            <dt className="text-m3-on-surface-variant">SOS</dt>
            <dd className="text-m3-error">Écoute suspendue jusqu&apos;au {formatDate(detail.sos_suspended_until)}</dd>
          </>
        )}
        <dt className="text-m3-on-surface-variant">Identifiant</dt>
        <dd className="truncate font-mono text-[0.75rem] text-m3-on-surface-variant" title={detail.id}>
          {detail.id}
        </dd>
      </dl>

      <div className="grid grid-cols-5 gap-2">
        {counts.map(([label, value]) => (
          <div key={label} className="rounded-[16px] bg-m3-surface-container p-2.5 text-center">
            <p className="text-[1.25rem] font-semibold tabular-nums text-m3-on-surface">{value}</p>
            <p className="truncate type-label-s text-m3-on-surface-variant">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[16px] bg-m3-surface-container p-3 type-body-s text-m3-on-surface">
        <p>
          <span className="font-semibold">{detail.reports.open}</span> signalement
          {detail.reports.open > 1 ? "s" : ""} en attente sur ses fables · {detail.reports.total} au total ·{" "}
          {detail.reports.hidden_contents} contenu{detail.reports.hidden_contents > 1 ? "s" : ""} masqué
          {detail.reports.hidden_contents > 1 ? "s" : ""}
        </p>
        {detail.reports.open > 0 && (
          <Link href="/admin/moderation" className="mt-1 inline-block text-m3-primary underline-offset-4 hover:underline">
            Voir la file de modération
          </Link>
        )}
      </div>

      {detail.history.length > 0 && (
        <div>
          <h3 className="mb-2 type-title-s text-m3-on-surface">Historique</h3>
          <ul className="space-y-1.5">
            {detail.history.map((h, i) => (
              <li key={i} className="type-body-s text-m3-on-surface-variant">
                <span className="text-m3-on-surface">{HISTORY_LABELS[h.decision] ?? h.decision}</span>
                {" · "}
                {formatDateTime(h.created_at)}
                {h.admin && ` · par ${h.admin}`}
                {h.note && <span className="block pl-3">« {h.note} »</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isSelf && (canResend || canReset || canOfferPremium || hasPromo) && (
        <div>
          <h3 className="mb-2 type-title-s text-m3-on-surface">Support</h3>
          <div className="flex flex-wrap gap-2">
            {canResend && (
              <Button variant="outline" size="sm" onClick={() => onDecide("resend_confirmation")}>
                <Mail aria-hidden="true" />
                Renvoyer la confirmation
              </Button>
            )}
            {canReset && (
              <Button variant="outline" size="sm" onClick={() => onDecide("send_password_reset")}>
                <KeyRound aria-hidden="true" />
                Lien de mot de passe
              </Button>
            )}
            {canOfferPremium && (
              <Button variant="outline" size="sm" onClick={() => onDecide("grant_premium")}>
                <Gift aria-hidden="true" />
                Offrir Kaika+
              </Button>
            )}
            {hasPromo && (
              <Button variant="outline" size="sm" onClick={() => onDecide("revoke_premium")}>
                <Crown aria-hidden="true" />
                Retirer l&apos;offre Kaika+
              </Button>
            )}
          </div>
        </div>
      )}

      {isSelf ? (
        <p className="type-body-s text-m3-on-surface-variant">C&apos;est ton compte : aucune action possible ici.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {detail.is_suspended ? (
            <Button variant="outline" size="sm" onClick={() => onDecide("reactivate")}>
              <UserCheck aria-hidden="true" />
              Réactiver
            </Button>
          ) : (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDecide("suspend")}
              disabled={detail.is_admin}
              title={detail.is_admin ? "Retire d'abord son rôle admin" : undefined}
            >
              <Ban aria-hidden="true" />
              Suspendre
            </Button>
          )}
          {detail.is_admin ? (
            <Button variant="outline" size="sm" onClick={() => onDecide("revoke_admin")}>
              <ShieldOff aria-hidden="true" />
              Retirer le rôle admin
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDecide("grant_admin")}
              disabled={detail.is_suspended}
              title={detail.is_suspended ? "Réactive d'abord ce compte" : undefined}
            >
              <ShieldCheck aria-hidden="true" />
              Nommer admin
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-m3-error"
            onClick={() => onDecide("delete_account")}
            disabled={detail.is_admin}
            title={detail.is_admin ? "Retire d'abord son rôle admin" : undefined}
          >
            <Trash2 aria-hidden="true" />
            Supprimer le compte
          </Button>
        </div>
      )}

      <div className="flex justify-end">
        <Button variant="ghost" onClick={onClose}>
          Fermer
        </Button>
      </div>
    </div>
  );
}
