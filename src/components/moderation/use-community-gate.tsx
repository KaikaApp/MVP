"use client";

/**
 * Garde « charte acceptée » : `ensureRulesAccepted()` résout `true` si la
 * personne a déjà accepté la charte v1 ou l'accepte dans le dialogue rendu
 * par `rulesDialog`, `false` si elle refuse.
 */
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { acceptCommunityRules, hasAcceptedCommunityRules } from "@/lib/shared/moderation";
import { CommunityRulesDialog } from "./CommunityRulesDialog";

export function useCommunityGate() {
  const [open, setOpen] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const acceptedRef = useRef(false);
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  const finish = useCallback((ok: boolean) => {
    setOpen(false);
    resolverRef.current?.(ok);
    resolverRef.current = null;
  }, []);

  const ensureRulesAccepted = useCallback(async (): Promise<boolean> => {
    if (acceptedRef.current) return true;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    if (await hasAcceptedCommunityRules(supabase, user.id)) {
      acceptedRef.current = true;
      return true;
    }
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setOpen(true);
    });
  }, []);

  /** À appeler quand le serveur répond community_rules_not_accepted. */
  const resetRules = useCallback(() => {
    acceptedRef.current = false;
  }, []);

  const handleAccept = useCallback(async () => {
    setAccepting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("not_authenticated");
      await acceptCommunityRules(supabase, user.id);
      acceptedRef.current = true;
      finish(true);
    } catch {
      toast.error("Impossible d'enregistrer votre accord. Réessayez.");
    } finally {
      setAccepting(false);
    }
  }, [finish]);

  const rulesDialog = (
    <CommunityRulesDialog
      open={open}
      accepting={accepting}
      onAccept={handleAccept}
      onCancel={() => finish(false)}
    />
  );

  return { ensureRulesAccepted, resetRules, rulesDialog };
}
