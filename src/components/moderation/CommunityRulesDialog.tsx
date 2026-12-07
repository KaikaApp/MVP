"use client";

/**
 * Charte communautaire v1 (community_rules_sheet.dart) : affichée avant la
 * première publication d'une fable ou d'une réponse.
 */
import { AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { COMMUNITY_RULES } from "@/lib/shared/moderation";

export function CommunityRulesList() {
  return (
    <ol className="space-y-3">
      {COMMUNITY_RULES.map((rule, index) => (
        <li key={rule.title} className="flex gap-3">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-m3-secondary-container type-label-m text-m3-on-secondary-container"
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <p className="type-body-m text-m3-on-surface">
            <span className="type-title-s">{rule.title} : </span>
            <span className="text-m3-on-surface-variant">{rule.text}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

export function CommunityRulesDialog({
  open,
  accepting,
  onAccept,
  onCancel,
}: {
  open: boolean;
  accepting?: boolean;
  onAccept: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <FableModal onClose={onCancel} labelledBy="community-rules-title" className="max-w-lg">
          <div className="mb-5 flex items-center gap-3">
            <ShapeBadge shape="cookie9" tone="primary" className="h-12 w-12">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </ShapeBadge>
            <div>
              <h2 id="community-rules-title" className="type-headline-s text-m3-on-surface">
                Les règles de la communauté
              </h2>
              <p className="type-body-s text-m3-on-surface-variant">
                À accepter une fois avant de publier ou de répondre.
              </p>
            </div>
          </div>
          <CommunityRulesList />
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={onCancel}>
              Pas maintenant
            </Button>
            <Button onClick={onAccept} loading={accepting} disabled={accepting}>
              J&apos;accepte ces règles
            </Button>
          </div>
        </FableModal>
      )}
    </AnimatePresence>
  );
}
