"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";

/**
 * Gemini 4-pointed star — kept as a named export for ChatPopup header.
 */
export function GeminiIcon({ size = 28, id = "fab" }: { size?: number; id?: string }) {
  const gradId = `gGrad-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#FFFFFF" />
          <stop offset="40%"  stopColor="#F8E08A" />
          <stop offset="100%" stopColor="#D4A843" />
        </linearGradient>
      </defs>
      <path
        d="M12 1 C12 1 13.5 8 23 12 C13.5 16 12 23 12 23 C12 23 10.5 16 1 12 C10.5 8 12 1 12 1 Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

export default function ChatButton() {
  const { toggle, isOpen } = useChatStore();
  const lang = useLangStore((s) => s.lang);
  const isRtl = lang === "ar";

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 300, damping: 24 }}
      className="chat-fab-wrap fixed bottom-7 z-[1000]"
    >
      {/* Tooltip */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="tip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0 }}
            whileHover={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`pointer-events-none absolute bottom-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-[rgba(212,168,67,0.3)] px-3.5 py-1.5 text-[12px] font-semibold text-[#F0C865] backdrop-blur-xl ${
              isRtl ? "left-0" : "right-0"
            }`}
            style={{ background: "rgba(11,17,32,0.96)" }}
          >
            {t(lang, "chat.tooltip")}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── FAB Button ── */}
      <motion.button
        id="chat-toggle-button"
        onClick={toggle}
        aria-label={t(lang, "chat.tooltip")}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl outline-none"
        style={{
          background: isOpen
            ? "rgba(17,28,50,1)"
            : "linear-gradient(145deg, #0D1B3E 0%, #162549 100%)",
          border: isOpen
            ? "1px solid rgba(255,255,255,0.1)"
            : "1px solid rgba(212,168,67,0.45)",
          boxShadow: isOpen
            ? "0 4px 20px rgba(0,0,0,0.5)"
            : "0 0 0 0 rgba(212,168,67,0), 0 8px 32px rgba(212,168,67,0.22), 0 2px 12px rgba(0,0,0,0.5)",
          transition: "background 0.25s, border-color 0.25s, box-shadow 0.25s",
          animation: !isOpen ? "fabPulse 3.5s ease-in-out infinite" : "none",
        }}
      >
        {/* Subtle ring — only when closed */}
        {!isOpen && (
          <span
            className="pointer-events-none absolute inset-0 rounded-2xl border border-[rgba(212,168,67,0.2)]"
            style={{ animation: "fabRing 2.4s ease-out infinite" }}
          />
        )}

        {/* Icon swap — Gemini star ↔ X */}
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex text-[rgba(148,163,184,0.9)]"
            >
              <X size={20} strokeWidth={2.5} />
            </motion.span>
          ) : (
            <motion.span
              key="gem"
              initial={{ rotate: 30, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -30, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2, type: "spring", stiffness: 320, damping: 22 }}
              className="flex"
            >
              <GeminiIcon size={28} id="fab-main" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <style>{`
        @keyframes fabPulse {
          0%, 100% { box-shadow: 0 8px 32px rgba(212,168,67,0.18), 0 2px 12px rgba(0,0,0,0.5); }
          50%       { box-shadow: 0 8px 40px rgba(212,168,67,0.32), 0 2px 16px rgba(0,0,0,0.55); }
        }
        @keyframes fabRing {
          0%   { transform: scale(1);   opacity: 0.7; }
          80%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        /* Desktop: position by text direction */
        @media (min-width: 768px) {
          [dir="ltr"] .chat-fab-wrap { right: 28px; }
          [dir="rtl"] .chat-fab-wrap { left: 28px; }
        }
        /* Mobile: fixed right */
        @media (max-width: 767px) {
          .chat-fab-wrap { right: 18px !important; left: auto !important; }
        }
      `}</style>
    </motion.div>
  );
}
