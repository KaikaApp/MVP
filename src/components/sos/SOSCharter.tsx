"use client";

/** Charte de l'écoutant·e (v2), à accepter avant de répondre aux demandes. */
import { motion } from "framer-motion";
import { Headphones } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, enterUp } from "@/components/m3";
import { SOS_LISTENER_CHARTER } from "@/lib/sos/types";

export function SOSCharter({
  onAccept,
  onCancel,
  isLoading,
  isUpdate = false,
}: {
  onAccept: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  /** Vrai si la personne avait signé une version précédente. */
  isUpdate?: boolean;
}) {
  return (
    <motion.section {...enterUp(0.05)} className="mx-auto max-w-lg" aria-labelledby="sos-charter-title">
      <header className="mb-6 text-center">
        <div className="mx-auto mb-4 w-fit">
          <ShapeBadge shape="cookie9" tone="success" className="h-16 w-16">
            <Headphones className="h-7 w-7" aria-hidden="true" />
          </ShapeBadge>
        </div>
        <h1 id="sos-charter-title" className="mb-2 type-headline-m text-m3-on-surface">
          La charte de l&apos;écoutant·e
        </h1>
        <p className="type-body-l text-m3-on-surface-variant">
          {isUpdate
            ? "La charte a évolué : relisez-la avant de reprendre l'écoute."
            : "Six engagements pour que chaque échange reste sûr et bienveillant."}
        </p>
      </header>

      <ol className="mb-8 space-y-2">
        {SOS_LISTENER_CHARTER.map((item) => (
          <li key={item.title} className="flex gap-3 rounded-[20px] bg-m3-surface-container-low p-4">
            <span className="text-xl" aria-hidden="true">
              {item.emoji}
            </span>
            <div>
              <p className="type-title-s text-m3-on-surface">{item.title}</p>
              <p className="type-body-m text-m3-on-surface-variant">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={isLoading}>
          Pas maintenant
        </Button>
        <Button size="lg" onClick={onAccept} loading={isLoading}>
          Je m&apos;engage
        </Button>
      </div>
    </motion.section>
  );
}
