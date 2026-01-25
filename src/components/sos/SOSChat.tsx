"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Clock,
  Flag,
  Ban,
  PhoneOff,
  AlertTriangle,
  ExternalLink,
  X,
  MoreVertical,
} from "lucide-react";
import { useSOSStore } from "@/lib/stores/sos";
import { 
  formatDuration, 
  SOS_CONFIG, 
  SOS_MESSAGES,
  type SOSReportReason,
} from "@/lib/sos/types";
import { createClient } from "@/lib/supabase/client";

interface SOSChatProps {
  onEnd: () => void;
}

export function SOSChat({ onEnd }: SOSChatProps) {
  const [message, setMessage] = useState("");
  const [showActions, setShowActions] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<SOSReportReason | null>(null);
  const [reportDescription, setReportDescription] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    currentConversation,
    partnerDisplayName,
    conversationDuration,
    showResources,
    sendMessage,
    endConversation,
    reportUser,
    blockUser,
    subscribeToMessages,
    subscribeToConversation,
    startDurationTimer,
    loading,
  } = useSOSStore();

  // Récupérer l'ID utilisateur
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, []);

  // Subscriptions
  useEffect(() => {
    const unsubMessages = subscribeToMessages();
    const unsubConv = subscribeToConversation();
    const stopTimer = startDurationTimer();

    return () => {
      unsubMessages();
      unsubConv();
      stopTimer();
    };
  }, [subscribeToMessages, subscribeToConversation, startDurationTimer]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;
    
    const success = await sendMessage(message.trim());
    if (success) {
      setMessage("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEndConversation = async () => {
    await endConversation();
    onEnd();
  };

  const handleReport = async () => {
    if (!reportReason) return;
    
    await reportUser(reportReason, reportDescription || undefined);
    setShowReportModal(false);
    onEnd();
  };

  const handleBlock = async () => {
    await blockUser();
    onEnd();
  };

  const isOwnMessage = (senderId: string) => senderId === userId;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-cream-50 to-white rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-cream-200 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lilas-200 to-dusty/30 flex items-center justify-center">
            <span className="text-lg">💜</span>
          </div>
          <div>
            <p className="font-medium text-text-primary">
              {partnerDisplayName || "Oreille bienveillante"}
            </p>
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <Clock className="w-3 h-3" />
              <span>{formatDuration(conversationDuration)}</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-2 rounded-lg hover:bg-cream-100 text-text-muted transition-colors"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          <AnimatePresence>
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-premium border border-cream-200 py-2 z-50"
              >
                <button
                  onClick={handleEndConversation}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-text-secondary hover:bg-cream-50 transition-colors"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>Terminer la conversation</span>
                </button>
                <div className="border-t border-cream-200 my-1" />
                <button
                  onClick={() => {
                    setShowActions(false);
                    setShowReportModal(true);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-amber-600 hover:bg-amber-50 transition-colors"
                >
                  <Flag className="w-4 h-4" />
                  <span>Signaler</span>
                </button>
                <button
                  onClick={handleBlock}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Ban className="w-4 h-4" />
                  <span>Bloquer et quitter</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="px-4 py-3 bg-amber-50/60 border-b border-amber-100">
        <p className="text-xs text-amber-700 text-center">
          {SOS_MESSAGES.charter.disclaimer}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${isOwnMessage(msg.sender_id) ? "justify-end" : "justify-start"}`}
          >
            {msg.is_system_message ? (
              <div className="flex items-center gap-2 text-sm text-text-muted italic px-4 py-2 bg-cream-100/50 rounded-lg">
                <span>💜</span>
                <span>{msg.content}</span>
              </div>
            ) : (
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                  isOwnMessage(msg.sender_id)
                    ? "bg-gradient-to-br from-dusty to-plum-400 text-white rounded-br-md"
                    : "bg-white border border-cream-200 text-text-primary rounded-bl-md"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <p className={`text-xs mt-1 ${
                  isOwnMessage(msg.sender_id) ? "text-white/70" : "text-text-light"
                }`}>
                  {new Date(msg.created_at).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Ressources d'urgence */}
      <AnimatePresence>
        {showResources && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-4 bg-rose-50 border-t border-rose-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-rose-700 mb-2">
                    {SOS_CONFIG.EMERGENCY_RESOURCES.title}
                  </p>
                  <p className="text-xs text-rose-600 mb-3">
                    {SOS_CONFIG.EMERGENCY_RESOURCES.message}
                  </p>
                  <div className="space-y-2">
                    {SOS_CONFIG.EMERGENCY_RESOURCES.links.map((resource) => (
                      <a
                        key={resource.phone}
                        href={`tel:${resource.phone.replace(/\s/g, "")}`}
                        className="flex items-center justify-between p-2 bg-white rounded-lg hover:bg-rose-100 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium text-rose-700">
                            {resource.name}
                          </p>
                          <p className="text-xs text-rose-500">
                            {resource.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-rose-600">
                          <span className="text-sm font-mono font-semibold">
                            {resource.phone}
                          </span>
                          <ExternalLink className="w-4 h-4" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-4 border-t border-cream-200 bg-white">
        <div className="flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Écris ton message..."
            rows={1}
            className="flex-1 resize-none px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-text-primary placeholder:text-text-light focus:outline-none focus:ring-2 focus:ring-dusty/30 focus:border-dusty transition-all"
            style={{ minHeight: 48, maxHeight: 120 }}
          />
          <motion.button
            onClick={handleSend}
            disabled={!message.trim() || loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-dusty to-plum-400 text-white flex items-center justify-center shadow-rose disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Modal de signalement */}
      <AnimatePresence>
        {showReportModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportModal(false)}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-white rounded-2xl shadow-premium z-50 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-display text-text-primary">
                    Signaler cette conversation
                  </h3>
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="p-2 rounded-lg hover:bg-cream-100 text-text-muted"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-text-muted mb-4">
                  Choisis le motif du signalement. La conversation sera terminée après le signalement.
                </p>

                <div className="space-y-2 mb-4">
                  {(Object.entries(SOS_MESSAGES.reportReasons) as [SOSReportReason, string][]).map(
                    ([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setReportReason(key)}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                          reportReason === key
                            ? "border-rose-400 bg-rose-50 text-rose-700"
                            : "border-cream-200 hover:border-cream-300 text-text-secondary"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>

                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Décris brièvement ce qui s'est passé (optionnel)..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-text-primary placeholder:text-text-light focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-300 resize-none mb-4"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="flex-1 px-4 py-3 rounded-full border border-cream-300 text-text-secondary text-sm font-medium hover:bg-cream-100 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleReport}
                    disabled={!reportReason || loading}
                    className="flex-1 px-4 py-3 rounded-full bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors disabled:opacity-50"
                  >
                    Signaler
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}




