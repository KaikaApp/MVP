"use client";

/**
 * Espace écoutant·e : engagement (charte v2), disponibilité, demandes en
 * attente (temps réel) et suspension éventuelle.
 */
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Headphones, ShieldAlert } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { spatialDefault, effectsDefault } from "@/components/m3";
import { isEngagedListener, isSuspended, useSOSStore } from "@/lib/stores/sos";
import { SOS_CHARTER_VERSION, intentEmoji, intentLabel } from "@/lib/sos/types";

function waitedFor(createdAt: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(createdAt).getTime()) / 60000));
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  return `il y a ${Math.floor(minutes / 60)} h`;
}

export function SOSListenerPanel({ onOpenCharter }: { onOpenCharter: () => void }) {
  const {
    listener,
    suspendedUntil,
    waitingRequests,
    busy,
    setAvailability,
    withdrawListener,
    claimRoom,
    subscribeToWaitingRequests,
  } = useSOSStore();

  const engaged = isEngagedListener({ listener, suspendedUntil });
  const available = engaged && !!listener?.is_available;

  useEffect(() => {
    if (!available) return;
    return subscribeToWaitingRequests();
  }, [available, subscribeToWaitingRequests]);

  return (
    <section
      className="rounded-[28px] bg-m3-surface-container-low p-6 text-m3-on-surface"
      aria-labelledby="sos-listener-title"
    >
      <h2 id="sos-listener-title" className="mb-2 flex items-center gap-3 type-title-l">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-m3-success-container text-m3-on-success-container">
          <Headphones className="h-5 w-5" aria-hidden="true" />
        </span>
        Écouter quelqu&apos;un
      </h2>

      {isSuspended(suspendedUntil) ? (
        <div className="flex gap-3 rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container" role="status">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="type-body-m">
            Votre écoute est suspendue jusqu&apos;au{" "}
            {new Date(suspendedUntil as string).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}{" "}
            après des signalements. L&apos;équipe Kaika revient vers vous.
          </p>
        </div>
      ) : !engaged ? (
        <>
          <p className="mb-5 type-body-l text-m3-on-surface-variant">
            {listener && listener.charter_version < SOS_CHARTER_VERSION
              ? "La charte de l'écoutant·e a évolué. Relisez-la pour reprendre l'écoute."
              : "Engagez-vous à respecter la charte pour répondre aux personnes qui ont besoin de parler."}
          </p>
          <Button onClick={onOpenCharter}>Lire la charte</Button>
        </>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="type-body-l text-m3-on-surface-variant">
              {available ? "Vous êtes disponible pour écouter." : "Vous n'êtes pas disponible en ce moment."}
            </p>
            <Button
              variant={available ? "outline" : "default"}
              onClick={() => setAvailability(!available)}
              disabled={busy}
            >
              {available ? "Me rendre indisponible" : "Je suis disponible"}
            </Button>
          </div>

          <AnimatePresence initial={false}>
            {available && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ height: spatialDefault, opacity: effectsDefault }}
                className="overflow-hidden"
              >
                <h3 className="mb-2 type-title-s text-m3-on-surface">Demandes en attente</h3>
                {waitingRequests.length === 0 ? (
                  <p className="rounded-[16px] bg-m3-surface-container p-4 type-body-m text-m3-on-surface-variant">
                    Personne n&apos;attend pour le moment. Vous verrez ici les nouvelles demandes.
                  </p>
                ) : (
                  <ul className="space-y-2" aria-live="polite">
                    {waitingRequests.map((request) => (
                      <li
                        key={request.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-m3-surface-container p-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl" aria-hidden="true">
                            {intentEmoji(request.intent)}
                          </span>
                          <div>
                            <p className="type-label-l text-m3-on-surface">{intentLabel(request.intent)}</p>
                            <p className="flex items-center gap-1 type-body-s text-m3-on-surface-variant">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {waitedFor(request.created_at)}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => claimRoom(request.id)} disabled={busy}>
                          Répondre
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Button variant="link" size="sm" className="mt-3 px-0" onClick={() => withdrawListener()}>
            Ne plus être écoutant·e
          </Button>
        </>
      )}
    </section>
  );
}
