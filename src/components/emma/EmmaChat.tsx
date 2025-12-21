"use client";

import { memo, useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Send, Sparkles, Wind, PenLine } from "lucide-react";
import { useEmmaStore, useEmmaMessages, useEmmaLoading } from "@/lib/stores/emma";
import type { EmmaMessage } from "@/lib/emma/types";
import { EMOTION_LABELS } from "@/lib/emma/types";

interface EmmaChatProps {
  onClose: () => void;
  onMinimize: () => void;
}

/**
 * Interface de chat minimaliste avec Emma
 */
export const EmmaChat = memo(function EmmaChat({ onClose, onMinimize }: EmmaChatProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  const messages = useEmmaMessages();
  const isLoading = useEmmaLoading();
  const { 
    sendMessage, 
    currentExercise, 
    currentWritingPrompts,
    showExercise,
    showWritingPrompts,
  } = useEmmaStore();

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus sur l'input à l'ouverture
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    
    setInput("");
    await sendMessage(text);
  }, [input, isLoading, sendMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  return (
    <div className="flex flex-col h-full">
      {/* Header minimaliste */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cream-200 bg-gradient-to-r from-lilas-50 to-cream-50">
        <div className="flex items-center gap-2">
          <span className="text-xl" role="img" aria-hidden="true">🦋</span>
          <span className="font-medium text-text-primary">Emma</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={onMinimize}
            className="p-2 rounded-lg hover:bg-cream-100 text-text-muted transition-colors"
            aria-label="Minimiser"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-cream-100 text-text-muted transition-colors"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-cream-50/50 to-white">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        
        {/* Indicateur de chargement */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="bg-lilas-100 text-text-secondary px-4 py-3 rounded-2xl rounded-bl-md">
                <motion.div
                  className="flex gap-1"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <span className="w-2 h-2 bg-lilas-400 rounded-full" />
                  <span className="w-2 h-2 bg-lilas-400 rounded-full" style={{ animationDelay: "0.2s" }} />
                  <span className="w-2 h-2 bg-lilas-400 rounded-full" style={{ animationDelay: "0.4s" }} />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div ref={messagesEndRef} />
      </div>

      {/* Actions suggérées */}
      <AnimatePresence>
        {(currentExercise || currentWritingPrompts.length > 0) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-cream-200 bg-cream-50 px-4 py-3"
          >
            <div className="flex gap-2">
              {currentExercise && (
                <button
                  onClick={showExercise}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-lilas-100 hover:bg-lilas-200 text-lilas-500 rounded-xl text-sm font-medium transition-colors"
                >
                  <Wind className="w-4 h-4" />
                  <span>Exercice</span>
                </button>
              )}
              
              {currentWritingPrompts.length > 0 && (
                <button
                  onClick={showWritingPrompts}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-peach-100 hover:bg-peach-200 text-coral-400 rounded-xl text-sm font-medium transition-colors"
                >
                  <PenLine className="w-4 h-4" />
                  <span>Écrire</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-4 border-t border-cream-200 bg-white">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Comment tu te sens ?"
            rows={1}
            className="flex-1 resize-none px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-text-primary placeholder:text-text-light focus:outline-none focus:ring-2 focus:ring-lilas-200 focus:border-lilas-300 transition-all text-sm"
            style={{ minHeight: 44, maxHeight: 100 }}
            disabled={isLoading}
          />
          <motion.button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-11 h-11 rounded-xl bg-gradient-to-br from-lilas-300 to-dusty text-white flex items-center justify-center shadow-soft disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            aria-label="Envoyer"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
});

/**
 * Bulle de message
 */
const MessageBubble = memo(function MessageBubble({ message }: { message: EmmaMessage }) {
  const isEmma = message.role === "emma";
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isEmma ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl ${
          isEmma
            ? "bg-lilas-100 text-text-primary rounded-bl-md"
            : "bg-gradient-to-br from-dusty to-plum-400 text-white rounded-br-md"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        
        {/* Badge émotion détectée (discret) */}
        {isEmma && message.analysis && (
          <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
            <Sparkles className="w-3 h-3" />
            <span>
              {EMOTION_LABELS[message.analysis.emotion_primary]?.emoji}{" "}
              {EMOTION_LABELS[message.analysis.emotion_primary]?.label}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
});

export default EmmaChat;

