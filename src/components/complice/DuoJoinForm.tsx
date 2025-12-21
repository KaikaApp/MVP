"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useCompliceActions } from "@/lib/stores/complice";
import { isValidDuoCode } from "@/lib/complice/encryption";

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
        setError("Code invalide ou expiré");
      }
    } catch {
      setError("Une erreur est survenue");
    } finally {
      setIsJoining(false);
    }
  };

  const isComplete = code.length === 6 && isValidDuoCode(code);

  return (
    <Card className="border-0 shadow-premium bg-gradient-to-br from-white via-lilas-50/30 to-rose-50/30 overflow-hidden">
      <CardContent className="p-8">
        <form onSubmit={handleSubmit}>
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-lilas-200 to-dusty/30 mb-4"
            >
              <Heart className="w-7 h-7 text-dusty" />
            </motion.div>
            <h2 className="text-xl font-display text-text-primary mb-2">
              Rejoindre un duo
            </h2>
            <p className="text-sm text-text-muted">
              Entre le code partagé par ton complice
            </p>
          </div>

          {/* Inputs du code */}
          <div className="flex justify-center gap-2 mb-6">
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="w-12 h-14 text-center text-2xl font-mono font-bold rounded-xl border-2 border-cream-200 bg-white focus:border-dusty focus:outline-none focus:ring-4 focus:ring-dusty/10 transition-all text-text-primary uppercase"
                disabled={isJoining}
              />
            ))}
          </div>

          {/* Erreur */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 mb-6 text-sm text-red-500"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Boutons */}
          <div className="flex flex-col gap-3">
            <motion.button
              type="submit"
              disabled={!isComplete || isJoining}
              whileHover={isComplete && !isJoining ? { scale: 1.02 } : {}}
              whileTap={isComplete && !isJoining ? { scale: 0.98 } : {}}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white font-medium shadow-rose disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Connexion...</span>
                </>
              ) : (
                <>
                  <span>Rejoindre</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="text-sm text-text-muted hover:text-text-secondary transition-colors"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

