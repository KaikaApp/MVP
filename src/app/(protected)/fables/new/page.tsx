"use client";

import { useRouter } from "next/navigation";
import { PenLine } from "lucide-react";
import { PageHeader } from "@/components/m3";
import { FableEditor } from "@/components/fables/FableEditor";
import type { Fable } from "@/lib/fables/types";

export default function NewFablePage() {
  const router = useRouter();

  const handleSave = (fable: Fable) => {
    if (fable.is_published) {
      router.push(`/fables/${fable.slug}`);
    } else {
      router.push("/fables/mine");
    }
  };

  const handleCancel = () => {
    router.push("/fables");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-2"
        backHref="/fables"
        backLabel="Retour aux fables"
        icon={<PenLine className="h-6 w-6" aria-hidden="true" />}
        shape="flower"
        tone="primary"
        title="Nouvelle fable"
        subtitle="Partagez votre histoire avec la communauté"
      />

      <FableEditor onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
}
