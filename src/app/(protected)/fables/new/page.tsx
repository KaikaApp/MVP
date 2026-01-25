"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-serif text-3xl text-text-primary mb-2">
          Nouvelle fable
        </h1>
        <p className="text-text-muted">
          Partagez votre histoire avec la communauté
        </p>
      </motion.header>

      <FableEditor onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
}




