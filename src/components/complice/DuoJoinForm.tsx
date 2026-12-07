"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, spatialFast, spatialDefault, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { useCompliceActions, useCompliceStore } from "@/lib/stores/complice";
import { isValidDuoCode } from "@/lib/complice/utils";

interface DuoJoinFormProps {
  initialCode?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DuoJoinForm({ initialCode, onSuccess, onCancel }: DuoJoinFormProps) {
  const [code, setCode] = useState(initialCode?.toUpperCase() || "");
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { joinDuo } = useCompliceActions();

  // Focus le premier input au montage
  useEffect(() => {
    if (!initialCode) {
      inputRefs.current[0]?.focus();
    }
  }, [initialCode]);

  // Si un code initial est fourni, pré-remplir les inputs
  useEffect(() => {
    if (initialCode && initialCode.length === 6) {
      setCode(initialCode.toUpperCase());
    }
  }, [initialCode]);

  const handleInputChange = (index: number, value: string) => {
    // N'accepter que les caractères valides
    const char = value.toUpperCase().replace(/[^A-Z2-9]/g, "");
    if (!char) return;

    const newCode = code.split("");
    newCode[index] = char;
    setCode(newCode.join(""));
    setError(null);

    // Focus le prochain input
    if (char && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newCode = code.split("");
      
      if (newCode[index]) {
        newCode[index] = "";
        setCode(newCode.join(""));
      } else if (index > 0) {
        newCode[index - 1] = "";
        setCode(newCode.join(""));
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text").toUpperCase().replace(/[^A-Z2-9]/g, "");
    if (pastedText.length === 6) {
      setCode(pastedText);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidDuoCode(code)) {
      setError("Ce code n'est pas valide");
      return;
    }

    setIsJoining(true);

    try {
      const success = await joinDuo(code);
      if (success) {
        onSuccess?.();
      } else {
        setError(useCompliceStore.getState().error ?? "Code invalide ou expiré");
      }
    } catch {
      setError("Une erreur est survenue");
    } finally {
      setIsJoining(false);
    }
  };

  const isComplete = code.length === 6 && isValidDuoCode(code);

  return (
    <section className="rounded-[28px] bg-m3-surface-container-low p-6 text-m3-on-surface elev-1 sm:p-8">
      <form onSubmit={handleSubmit} aria-labelledby="duo-join-title">
        <div className="mb-8 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spatialDefault}
            className="mx-auto mb-4 w-fit"
          >
            <ShapeBadge shape="clover4" tone="secondary" className="h-14 w-14">
              <Heart className="h-7 w-7" aria-hidden="true" />
            </ShapeBadge>
          </motion.div>
          <h2 id="duo-join-title" className="mb-2 type-headline-s text-m3-on-surface">
            Rejoindre un duo
          </h2>
          <p id="duo-join-help" className="type-body-m text-m3-on-surface-variant">
            Entre le code partagé par ton complice
          </p>
        </div>

        {/* Inputs du code */}
        <div className="mb-6 flex justify-center gap-1.5 sm:gap-2" role="group" aria-labelledby="duo-join-title" aria-describedby="duo-join-help">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <motion.input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              type="text"
              maxLength={1}
              value={code[index] || ""}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`Caractère ${index + 1} sur 6`}
              aria-invalid={error ? true : undefined}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ y: { ...spatialFast, delay: index * 0.05 }, opacity: { ...effectsDefault, delay: index * 0.05 } }}
              className={cn(
                "h-14 w-11 rounded-[14px] border-2 bg-m3-surface-container-lowest text-center font-mono text-2xl font-bold uppercase text-m3-on-surface transition-[border-color,border-radius,box-shadow] duration-300 sm:h-16 sm:w-12",
                "focus:rounded-[22px] focus:border-m3-primary focus:outline-none focus:ring-4 focus:ring-m3-primary/15",
                "disabled:opacity-50",
                error ? "border-m3-error" : code[index] ? "border-m3-outline" : "border-m3-outline-variant"
              )}
              disabled={isJoining}
            />
          ))}
        </div>

        {/* Erreur */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ y: spatialFast, opacity: effectsDefault }}
            role="alert"
            className="mb-6 flex items-center justify-center gap-2 rounded-[16px] bg-m3-error-container px-4 py-3 type-body-m text-m3-on-error-container"
          >
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Boutons */}
        <div className="flex flex-col gap-2">
          <Button type="submit" size="xl" className="w-full" disabled={!isComplete || isJoining}>
            {isJoining ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                <span>Connexion...</span>
              </>
            ) : (
              <>
                <span>Rejoindre</span>
                <ArrowRight aria-hidden="true" />
              </>
            )}
          </Button>

          {onCancel && (
            <Button type="button" variant="ghost" size="lg" className="w-full" onClick={onCancel}>
              Annuler
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
