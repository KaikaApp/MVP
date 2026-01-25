"use client";

import { motion } from "framer-motion";

interface NotebookIllustrationProps {
  className?: string;
  variant?: "open" | "closed" | "stack";
}

export function NotebookIllustration({ 
  className = "", 
  variant = "open" 
}: NotebookIllustrationProps) {
  if (variant === "stack") {
    return (
      <div className={`relative ${className}`}>
        <svg viewBox="0 0 120 100" className="w-full h-full" fill="none">
          {/* Bottom notebook */}
          <motion.rect
            x="15"
            y="25"
            width="90"
            height="70"
            rx="4"
            fill="url(#notebookGradient1)"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          />
          {/* Middle notebook */}
          <motion.rect
            x="10"
            y="15"
            width="90"
            height="70"
            rx="4"
            fill="url(#notebookGradient2)"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          />
          {/* Top notebook */}
          <motion.rect
            x="5"
            y="5"
            width="90"
            height="70"
            rx="4"
            fill="url(#notebookGradient3)"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          />
          {/* Lines on top notebook */}
          <motion.g
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <line x1="15" y1="25" x2="75" y2="25" stroke="#c9a3ab" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="15" y1="35" x2="85" y2="35" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
            <line x1="15" y1="43" x2="70" y2="43" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
            <line x1="15" y1="51" x2="80" y2="51" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          </motion.g>
          <defs>
            <linearGradient id="notebookGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bfa3e6" />
              <stop offset="100%" stopColor="#a584d6" />
            </linearGradient>
            <linearGradient id="notebookGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbb6c4" />
              <stop offset="100%" stopColor="#f78da1" />
            </linearGradient>
            <linearGradient id="notebookGradient3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#fef0f2" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (variant === "closed") {
    return (
      <div className={`relative ${className}`}>
        <svg viewBox="0 0 80 100" className="w-full h-full" fill="none">
          <motion.rect
            x="5"
            y="5"
            width="70"
            height="90"
            rx="4"
            fill="url(#closedNotebookGradient)"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          />
          {/* Spine */}
          <motion.rect
            x="5"
            y="5"
            width="8"
            height="90"
            rx="2"
            fill="#b38b94"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          />
          {/* Bookmark */}
          <motion.path
            d="M60 5 L60 25 L55 20 L50 25 L50 5"
            fill="#d4b06c"
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          />
          <defs>
            <linearGradient id="closedNotebookGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef0f2" />
              <stop offset="100%" stopColor="#fcfaf6" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // Open variant (default)
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 200 120" className="w-full h-full" fill="none">
        {/* Left page */}
        <motion.path
          d="M10 10 Q100 15 100 10 L100 110 Q100 105 10 110 Z"
          fill="url(#leftPageGradient)"
          initial={{ opacity: 0, rotateY: -30 }}
          whileInView={{ opacity: 1, rotateY: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        />
        {/* Right page */}
        <motion.path
          d="M190 10 Q100 15 100 10 L100 110 Q100 105 190 110 Z"
          fill="url(#rightPageGradient)"
          initial={{ opacity: 0, rotateY: 30 }}
          whileInView={{ opacity: 1, rotateY: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        />
        {/* Spine */}
        <motion.rect
          x="97"
          y="8"
          width="6"
          height="104"
          fill="#c9a3ab"
          rx="1"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        />
        {/* Lines on left page */}
        <motion.g
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <line x1="25" y1="30" x2="85" y2="32" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="25" y1="45" x2="80" y2="47" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="25" y1="60" x2="88" y2="62" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="25" y1="75" x2="75" y2="77" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
        </motion.g>
        {/* Lines on right page */}
        <motion.g
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <line x1="115" y1="32" x2="175" y2="30" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="115" y1="47" x2="170" y2="45" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="115" y1="62" x2="178" y2="60" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
          <line x1="115" y1="77" x2="165" y2="75" stroke="#e8d4d8" strokeWidth="1" strokeLinecap="round" />
        </motion.g>
        {/* Little heart decoration */}
        <motion.path
          d="M155 85 C155 82 158 80 160 82 C162 80 165 82 165 85 C165 88 160 92 160 92 C160 92 155 88 155 85"
          fill="#fbb6c4"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, type: "spring" }}
        />
        <defs>
          <linearGradient id="leftPageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fef8f9" />
          </linearGradient>
          <linearGradient id="rightPageGradient" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#faf8ff" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}


