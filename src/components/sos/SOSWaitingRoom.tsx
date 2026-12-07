"use client";

/** Salle d'attente du demandeur : le temps réel bascule vers l'échange. */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Hourglass } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, enterUp } from "@/components/m3";
import { useSOSStore } from "@/lib/stores/sos";
import { intentLabel } from "@/lib/sos/types";
import { SOSBreathingButton, SOSHelpLines } from "./SOSSupport";

export function SOSWaitingRoom() {
  const { room, busy, cancelRequest, subscribeToRoom } = useSOSStore();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => subscribeToRoom(), [subscribeToRoom, room?.id]);

  // Rafraîchit l'affichage du temps d'attente.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  if (!room) return null;
  const minutes = Math.max(0, Math.round((now - new Date(room.created_at).getTime()) / 60000));

  return (
    <motion.section {...enterUp(0.05)} className="mx-auto max-w-lg space-y-6" aria-labelledby="sos-waiting-title">
      <div className="relative overflow-hidden rounded-[28px] bg-m3-secondary-container p-8 text-center text-m3-on-secondary-container">
        <MorphShape
          cycle={["cookie9", "flower", "cookie12"]}
          interval={4000}
          spin={20}
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40"
          pathClassName="fill-m3-on-secondary-container/[0.08]"
        />
        <Hourglass className="mx-auto mb-4 h-10 w-10 motion-safe:animate-pulse" aria-hidden="true" />
        <h1 id="sos-waiting-title" className="mb-2 type-headline-s">
          Nous cherchons quelqu&apos;un pour vous
        </h1>
        <p className="type-body-l opacity-90">« {intentLabel(room.intent)} »</p>
        <p className="mt-2 type-label-m opacity-80" aria-live="polite">
          {minutes < 1 ? "Demande envoyée à l'instant" : `En attente depuis ${minutes} min`}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <SOSBreathingButton />
        <Button variant="ghost" onClick={() => cancelRequest()} loading={busy}>
          Annuler ma demande
        </Button>
      </div>

      <SOSHelpLines compact />
    </motion.section>
  );
}
