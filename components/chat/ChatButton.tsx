"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";

function GeminiIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 2 14.5 7.5 19 9C14.5 10.5 12 16 12 16C12 16 9.5 10.5 5 9C9.5 7.5 12 2 12 2Z"
        fill="url(#gem1)"
      />
      <path
        d="M19 2C19 2 20.2 4.3 22 5C20.2 5.7 19 8 19 8C19 8 17.8 5.7 16 5C17.8 4.3 19 2 19 2Z"
        fill="url(#gem2)"
        opacity="0.7"
      />
      <path
        d="M5 14C5 14 6.2 16.3 8 17C6.2 17.7 5 20 5 20C5 20 3.8 17.7 2 17C3.8 16.3 5 14 5 14Z"
        fill="url(#gem2)"
        opacity="0.6"
      />
      <defs>
        <linearGradient id="gem1" x1="5" y1="2" x2="19" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0C865" />
          <stop offset="1" stopColor="#D4A843" />
        </linearGradient>
        <linearGradient id="gem2" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0C865" />
          <stop offset="1" stopColor="#D4A843" />
        </linearGradient>
      </defs>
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
      style={{
        position: "fixed",
        bottom: 28,
        [isRtl ? "left" : "right"]: 28,
        zIndex: 1000,
      }}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="tooltip"
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 0 }}
            whileHover={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              bottom: "calc(100% + 12px)",
              [isRtl ? "left" : "right"]: 0,
              background: "linear-gradient(135deg, rgba(28,37,55,0.98), rgba(17,24,39,0.98))",
              border: "1px solid rgba(212,168,67,0.3)",
              borderRadius: "var(--r-sm)",
              padding: "7px 14px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--gold)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              zIndex: 1,
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            ✨ {t(lang, "chat.tooltip")}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB button */}
      <motion.button
        id="chat-toggle-button"
        onClick={toggle}
        aria-label={t(lang, "chat.tooltip")}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
        style={{
          position: "relative",
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: isOpen
            ? "rgba(28,37,55,0.95)"
            : "linear-gradient(145deg, #F0C865 0%, #D4A843 40%, #B8912A 100%)",
          border: isOpen
            ? "1px solid rgba(212,168,67,0.3)"
            : "1.5px solid rgba(255,255,255,0.2)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: isOpen
            ? "0 4px 20px rgba(0,0,0,0.4)"
            : "0 8px 32px rgba(212,168,67,0.45), 0 2px 8px rgba(0,0,0,0.3)",
          color: isOpen ? "var(--text-1)" : "#0B1120",
          outline: "none",
        }}
      >
        {/* Double pulse rings when closed */}
        {!isOpen && (
          <>
            <span
              style={{
                position: "absolute",
                inset: -4,
                borderRadius: "50%",
                border: "2px solid rgba(212,168,67,0.4)",
                animation: "chatPulse1 2.5s ease-out infinite",
                pointerEvents: "none",
              }}
            />
            <span
              style={{
                position: "absolute",
                inset: -10,
                borderRadius: "50%",
                border: "2px solid rgba(212,168,67,0.2)",
                animation: "chatPulse1 2.5s ease-out 0.6s infinite",
                pointerEvents: "none",
              }}
            />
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
            >
              <X size={22} strokeWidth={2.5} />
            </motion.span>
          ) : (
            <motion.span
              key="gem"
              initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2, type: "spring" }}
            >
              <GeminiIcon size={26} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <style>{`
        @keyframes chatPulse1 {
          0%   { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>
    </motion.div>
  );
}
