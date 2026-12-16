"use client";

/** Fin d'échange : notation (sos_room_ratings), signalement, blocage. */
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Flag, HeartHandshake, Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { Textarea } from "@/components/m3/ui/textarea";
import { ShapeBadge, enterUp } from "@/components/m3";
import { useSOSStore } from "@/lib/stores/sos";
import { iAmRequester, roomWasOpened } from "@/lib/sos/types";
import { BlockAuthorDialog } from "@/components/fables/FableAnswers";
import { SOSReportDialog } from "./SOSReportDialog";
import { SOSHelpLines } from "./SOSSupport";

export function SOSEndedScreen() {
  const { endedRoom, rateRoom, reportRoom, blockPartner, leaveEnded } = useSOSStore();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [rated, setRated] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);

  if (!endedRoom) return null;
  const isOwner = iAmRequester(endedRoom);
  // Un écoutant a pris la demande : il y a quelqu'un à noter, signaler, bloquer.
  const hadPartner = roomWasOpened(endedRoom);

  const submitRating = async () => {
    if (!rating) return;
    setSending(true);
    const ok = await rateRoom(rating, comment);
    setSending(false);
    if (ok) {
      setRated(true);
      toast.success("Merci pour votre retour.");
    } else {
      toast.error("Impossible d'enregistrer votre note.");
    }
  };

  return (
    <motion.section {...enterUp(0.05)} className="mx-auto max-w-lg space-y-6" aria-labelledby="sos-ended-title">
      <div className="text-center">
        <div className="mx-auto mb-4 w-fit">
          <ShapeBadge shape="heart" tone="tertiary" className="h-16 w-16">
            <HeartHandshake className="h-7 w-7" aria-hidden="true" />
          </ShapeBadge>
        </div>
        <h1 id="sos-ended-title" className="mb-2 type-headline-m text-m3-on-surface">
          L&apos;échange est terminé
        </h1>
        <p className="type-body-l text-m3-on-surface-variant">
          {isOwner
            ? "Merci d'avoir osé demander. Revenez quand vous voulez."
            : "Merci pour votre écoute. Pensez à prendre soin de vous aussi."}
        </p>
      </div>

      {hadPartner && !rated && (
        <div className="rounded-[28px] bg-m3-surface-container-low p-6">
          <p className="mb-3 text-center type-title-m text-m3-on-surface">Comment s&apos;est passé cet échange ?</p>
          <div className="mb-4 flex justify-center gap-1" role="radiogroup" aria-label="Note de 1 à 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} sur 5`}
                onClick={() => setRating(n)}
                className="state-layer flex h-12 w-12 items-center justify-center rounded-full"
              >
                <Star
                  className={cn("h-7 w-7", n <= rating ? "fill-m3-tertiary text-m3-tertiary" : "text-m3-outline")}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Un mot pour l'équipe (facultatif, jamais transmis à l'autre personne)"
            aria-label="Commentaire facultatif"
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={submitRating} disabled={!rating} loading={sending}>
              Envoyer ma note
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {hadPartner && (
          <>
            <Button variant="ghost" size="sm" onClick={() => setReporting(true)}>
              <Flag aria-hidden="true" />
              Signaler
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setBlocking(true)}>
              <Ban aria-hidden="true" />
              Bloquer cette personne
            </Button>
          </>
        )}
        <Button onClick={leaveEnded}>Revenir à l&apos;entraide</Button>
      </div>

      <SOSHelpLines compact />

      <AnimatePresence>
        {reporting && <SOSReportDialog onClose={() => setReporting(false)} onSubmit={reportRoom} />}
      </AnimatePresence>
      <AnimatePresence>
        {blocking && (
          <BlockAuthorDialog
            labelledBy="sos-ended-block-title"
            onCancel={() => setBlocking(false)}
            onConfirm={async () => {
              if (await blockPartner()) toast.success("Cette personne est bloquée.");
              setBlocking(false);
            }}
          />
        )}
      </AnimatePresence>
    </motion.section>
  );
}
