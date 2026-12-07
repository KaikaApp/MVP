"use client";

/**
 * File de modération (réservée aux admins : is_admin()). Mêmes RPC que
 * moderation_page.dart : moderation_queue() et moderate_content().
 */
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, Gavel, RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/m3/ui/button";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import { PageHeader, ShapeBadge, Skeleton, enterUp } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { createClient } from "@/lib/supabase/client";
import {
  MODERATION_ACTIONS_BY_KIND,
  MODERATION_ACTION_LABELS,
  MODERATION_KIND_LABELS,
  communityErrorMessage,
  reportReasonLabel,
  type ModerationAction,
  type ModerationKind,
} from "@/lib/shared/moderation";

interface QueueItem {
  kind: ModerationKind;
  content_id: string;
  excerpt: string | null;
  hidden: boolean;
  report_count: number;
  reasons: string[] | null;
  details: string[] | null;
  first_reported_at: string;
  last_reported_at: string;
}

type Access = "loading" | "denied" | "granted";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ModerationPage() {
  const [access, setAccess] = useState<Access>("loading");
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<{ item: QueueItem; action: ModerationAction } | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await createClient().rpc("moderation_queue");
    if (error) {
      toast.error(communityErrorMessage(error) ?? "Impossible de charger la file.");
    } else {
      setItems((data ?? []) as QueueItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await createClient().rpc("is_admin");
      if (cancelled) return;
      if (error || data !== true) {
        setAccess("denied");
        return;
      }
      setAccess("granted");
      void load();
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const confirm = async () => {
    if (!pending) return;
    setSubmitting(true);
    const { error } = await createClient().rpc("moderate_content", {
      p_kind: pending.item.kind,
      p_id: pending.item.content_id,
      p_action: pending.action,
      p_note: note.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(communityErrorMessage(error) ?? "La décision n'a pas pu être enregistrée.");
      return;
    }
    toast.success(`Décision enregistrée : ${MODERATION_ACTION_LABELS[pending.action]}.`);
    setPending(null);
    setNote("");
    void load();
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
        <p className="mb-6 type-body-l text-m3-on-surface-variant">
          Cette page est réservée à l&apos;équipe de modération.
        </p>
        <Button asChild>
          <Link href="/dashboard">Retour à l&apos;accueil</Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-2"
        icon={<Gavel className="h-6 w-6" aria-hidden="true" />}
        shape="gem"
        tone="secondary"
        title="Modération"
        subtitle={`${items.length} contenu${items.length > 1 ? "s" : ""} signalé${items.length > 1 ? "s" : ""}`}
        actions={
          <Button variant="outline" onClick={() => void load()} loading={loading}>
            <RefreshCw aria-hidden="true" />
            Actualiser
          </Button>
        }
      />

      {loading && items.length === 0 ? (
        <div className="space-y-3" role="status" aria-label="Chargement de la file">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-[28px]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <motion.div className="py-16 text-center" {...enterUp(0.05)}>
          <div className="mx-auto mb-6 w-fit">
            <ShapeBadge shape="sunny" tone="success" className="h-20 w-20">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </ShapeBadge>
          </div>
          <p className="type-title-m text-m3-on-surface">Aucun signalement en attente.</p>
        </motion.div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={`${item.kind}-${item.content_id}`}
              className="rounded-[28px] bg-m3-surface-container-low p-5"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-[10px] bg-m3-secondary-container px-3 type-label-m text-m3-on-secondary-container">
                  {MODERATION_KIND_LABELS[item.kind] ?? item.kind}
                </span>
                <span className="type-label-m text-m3-on-surface-variant">
                  {item.report_count} signalement{item.report_count > 1 ? "s" : ""}
                </span>
                {item.hidden && (
                  <span className="inline-flex h-7 items-center rounded-[10px] bg-m3-error-container px-3 type-label-m text-m3-on-error-container">
                    Masqué
                  </span>
                )}
              </div>

              {item.excerpt && (
                <p className="mb-3 line-clamp-4 whitespace-pre-line type-body-m text-m3-on-surface">
                  {item.excerpt}
                </p>
              )}

              {!!item.reasons?.length && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {Array.from(new Set(item.reasons)).map((r) => (
                    <span
                      key={r}
                      className="inline-flex h-7 items-center rounded-full bg-m3-surface-container-high px-3 type-label-s text-m3-on-surface-variant"
                    >
                      {reportReasonLabel(r.split(" : ")[0])}
                    </span>
                  ))}
                </div>
              )}

              {!!item.details?.filter(Boolean).length && (
                <ul className="mb-3 space-y-1">
                  {item.details.filter(Boolean).map((d, i) => (
                    <li key={i} className="type-body-s text-m3-on-surface-variant">
                      « {d} »
                    </li>
                  ))}
                </ul>
              )}

              <p className="mb-4 type-label-s text-m3-on-surface-variant">
                Dernier signalement : {formatDate(item.last_reported_at)}
              </p>

              <div className="flex flex-wrap gap-2">
                {(MODERATION_ACTIONS_BY_KIND[item.kind] ?? []).map((action) => (
                  <Button
                    key={action}
                    size="sm"
                    variant={action === "delete" || action === "suspend_listener" ? "destructive" : "outline"}
                    onClick={() => setPending({ item, action })}
                  >
                    {MODERATION_ACTION_LABELS[action]}
                  </Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {pending && (
          <FableModal onClose={() => setPending(null)} labelledBy="moderation-confirm-title">
            <h2 id="moderation-confirm-title" className="mb-2 type-headline-s text-m3-on-surface">
              {MODERATION_ACTION_LABELS[pending.action]} ?
            </h2>
            <p className="mb-4 type-body-m text-m3-on-surface-variant">
              {MODERATION_KIND_LABELS[pending.item.kind]} signalé {pending.item.report_count} fois.
            </p>
            <Label htmlFor="moderation-note">Note pour le journal (facultatif)</Label>
            <Textarea
              id="moderation-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="mt-2"
            />
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPending(null)}>
                Annuler
              </Button>
              <Button
                variant={pending.action === "delete" ? "destructive" : "default"}
                onClick={confirm}
                loading={submitting}
              >
                Confirmer
              </Button>
            </div>
          </FableModal>
        )}
      </AnimatePresence>
    </div>
  );
}
