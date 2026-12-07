"use client";

/**
 * Section « Communauté » des réglages (settings_page.dart côté mobile) :
 * rappel des règles, nombre de personnes bloquées, levée de tous les
 * blocages. Composant autonome, à monter dans la page des réglages.
 */
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ShieldCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { createClient } from "@/lib/supabase/client";
import { countBlockedPeople, unblockEveryone } from "@/lib/shared/moderation";
import { CommunityRulesList } from "./CommunityRulesDialog";

export function CommunitySettings({ className }: { className?: string }) {
  const [blocked, setBlocked] = useState<number | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    try {
      setBlocked(await countBlockedPeople(supabase, user.id));
    } catch {
      setBlocked(null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUnblockAll = async () => {
    setBusy(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await unblockEveryone(supabase, user.id);
      setBlocked(0);
      setConfirming(false);
      toast.success("Tous les blocages ont été levés.");
    } catch {
      toast.error("Impossible de lever les blocages pour le moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={className} aria-labelledby="community-settings-title">
      <div className="rounded-[28px] bg-m3-surface-container-low p-5">
        <div className="mb-4 flex items-center gap-3">
          <ShapeBadge shape="clover4" tone="secondary" className="h-11 w-11">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </ShapeBadge>
          <div>
            <h2 id="community-settings-title" className="type-title-m text-m3-on-surface">
              Communauté
            </h2>
            <p className="type-body-s text-m3-on-surface-variant">
              Fables, question de la semaine et SOS
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="state-layer flex w-full items-center justify-between gap-3 rounded-[16px] bg-m3-surface-container p-4 text-left"
          >
            <span className="type-body-l text-m3-on-surface">Les règles de la communauté</span>
            <span className="type-label-m text-m3-primary">Lire</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-m3-surface-container p-4">
            <div className="flex items-center gap-3">
              <UserX className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
              <span className="type-body-l text-m3-on-surface">
                {blocked === null
                  ? "Personnes bloquées"
                  : blocked === 0
                    ? "Aucune personne bloquée"
                    : `${blocked} personne${blocked > 1 ? "s" : ""} bloquée${blocked > 1 ? "s" : ""}`}
              </span>
            </div>
            {!!blocked && (
              <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
                Tout débloquer
              </Button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showRules && (
          <FableModal onClose={() => setShowRules(false)} labelledBy="community-rules-read-title" className="max-w-lg">
            <h2 id="community-rules-read-title" className="mb-4 type-headline-s text-m3-on-surface">
              Les règles de la communauté
            </h2>
            <CommunityRulesList />
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setShowRules(false)}>Fermer</Button>
            </div>
          </FableModal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirming && (
          <FableModal onClose={() => setConfirming(false)} labelledBy="unblock-all-title">
            <h2 id="unblock-all-title" className="mb-2 type-headline-s text-m3-on-surface">
              Lever tous les blocages ?
            </h2>
            <p className="type-body-m text-m3-on-surface-variant">
              Vous verrez de nouveau les fables, réponses et demandes SOS de ces personnes.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Annuler
              </Button>
              <Button onClick={handleUnblockAll} loading={busy} disabled={busy}>
                Tout débloquer
              </Button>
            </div>
          </FableModal>
        )}
      </AnimatePresence>
    </section>
  );
}
