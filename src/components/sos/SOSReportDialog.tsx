"use client";

/** Signalement d'un échange SOS (sos_reports), à placer dans un AnimatePresence. */
import { useState } from "react";
import { toast } from "sonner";
import { FableModal, ReportFormBody } from "@/components/fables/fable-ui";

export function SOSReportDialog({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (reason: string, details?: string) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true);
    const ok = await onSubmit(reason, details);
    setSubmitting(false);
    if (ok) {
      setSubmitted(true);
      setTimeout(onClose, 2000);
    } else {
      toast.error("Impossible d'envoyer le signalement.");
    }
  };

  return (
    <FableModal onClose={onClose} labelledBy="sos-report-title">
      <ReportFormBody
        idPrefix="sos-report"
        title="Signaler cet échange"
        successText="L'équipe Kaika examinera cet échange."
        reason={reason}
        setReason={setReason}
        details={details}
        setDetails={setDetails}
        submitting={submitting}
        submitted={submitted}
        onSubmit={handleSubmit}
        onClose={onClose}
      />
    </FableModal>
  );
}
