"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";

/** Gemini-inspired 4-pointed star — high-contrast on dark background */
function GeminiStar({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main 4-pointed star — pointed at top/bottom/left/right */}
      <path
        d="M14 2
           C14 2, 16 8, 20 10
           C16 12, 14 18, 14 18
           C14 18, 12 12, 8 10
           C12 8, 14 2, 14 2Z"
        fill="#0B1120"
      />
      <path
        d="M14 10
           C14 10, 16 14, 20 16
           C16 18, 14 24, 14 24
           C14 24, 12 18, 8 16
           C12 14, 14 10, 14 10Z"
        fill="#0B1120"
        opacity="0.5"
      />
      {/* Outlined version for clarity */}
      <path
        d="M14 1
           L15.8 8.2
           Q18 10 20.8 10
           Q18 10 15.8 11.8
           L14 19
           L12.2 11.8
           Q10 10 7.2 10
           Q10 10 12.2 8.2Z"
        fill="#0B1120"
        stroke="#0B1120"
        strokeWidth="0.5"
      />
    </svg>
  );
}

/** Cleaner version: outlined star on gradient button */
function GeminiIconClean({ dark = false, size = 24 }: { dark?: boolean; size?: number }) {
  const c = dark ? "#0B1120" : "#F0C865";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 4-pointed elongated star like Google Gemini */}
      <path
        d="M12 2 L13.4 8.6 Q16 10 13.4 11.4 L12 18 L10.6 11.4 Q8 10 10.6 8.6Z"
        fill={c}
      />
      <path
        d="M2 12 L8.6 10.6 Q10 8 11.4 10.6 L18 12 L11.4 13.4 Q10 16 8.6 13.4Z"
        fill={c}
        opacity="0.8"
      />
      {/* small accent sparkles */}
      <path d="M20 4 L20.7 6.3 L23 7 L20.7 7.7 L20 10 L19.3 7.7 L17 7 L19.3 6.3Z" fill={c} opacity="0.6" />
      <path d="M4 17 L4.5 18.5 L6 19 L4.5 19.5 L4 21 L3.5 19.5 L2 19 L3.5 18.5Z" fill={c} opacity="0.45" />
    </svg>
  );
}

export default function ChatButton() {
  const { toggle, isOpen } = useChatStore();
  const lang  = useLangStore((s) => s.lang);
  const isRtl = lang === "ar";

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 2, type: "spring", stiffness: 260, damping: 22 }}
      className="chat-fab-wrap"
      style={{
        position: "fixed",
        bottom: 28,
        zIndex: 1000,
      }}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="tooltip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0 }}
            whileHover={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              bottom: "calc(100% + 10px)",
              [isRtl ? "left" : "right"]: 0,
              background: "rgba(17,24,39,0.97)",
              border: "1px solid rgba(212,168,67,0.3)",
              borderRadius: 10,
              padding: "6px 14px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--gold)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            {t(lang, "chat.tooltip")}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        id="chat-toggle-button"
        onClick={toggle}
        aria-label={t(lang, "chat.tooltip")}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        style={{
          position: "relative",
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: isOpen
            ? "rgba(28,37,55,0.97)"
            : "linear-gradient(145deg, #1a2640 0%, #243055 100%)",
          border: isOpen
            ? "1px solid rgba(255,255,255,0.12)"
            : "1.5px solid rgba(212,168,67,0.5)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: isOpen
            ? "0 4px 20px rgba(0,0,0,0.5)"
            : "0 6px 28px rgba(212,168,67,0.30), 0 2px 8px rgba(0,0,0,0.4)",
          outline: "none",
        }}
      >
        {/* Pulse rings */}
        {!isOpen && (
          <>
            <span style={{ position: "absolute", inset: -5, borderRadius: "50%", border: "1.5px solid rgba(212,168,67,0.35)", animation: "fabPulse 2.4s ease-out infinite", pointerEvents: "none" }} />
            <span style={{ position: "absolute", inset: -12, borderRadius: "50%", border: "1px solid rgba(212,168,67,0.15)", animation: "fabPulse 2.4s ease-out 0.7s infinite", pointerEvents: "none" }} />
          </>
        )}

        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ color: "var(--text-2)", display: "flex" }}
            >
              <X size={20} strokeWidth={2} />
            </motion.span>
          ) : (
            <motion.span
              key="gem"
              initial={{ rotate: 60, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -60, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.22, type: "spring", stiffness: 300 }}
              style={{ display: "flex" }}
            >
              <GeminiIconClean dark={false} size={26} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <style>{`
        @keyframes fabPulse {
          0%   { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.7); opacity: 0; }
        }
        /* Desktop: position by language */
        @media (min-width: 768px) {
          [dir="ltr"] .chat-fab-wrap { right: 28px; }
          [dir="rtl"] .chat-fab-wrap { left: 28px; }
        }
        /* Mobile: center bottom */
        @media (max-width: 767px) {
          .chat-fab-wrap {
            right: 20px !important;
            left: auto !important;
          }
        }
      `}</style>
    </motion.div>
  );
}
