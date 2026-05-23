"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";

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
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0 }}
            whileHover={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              bottom: "calc(100% + 10px)",
              [isRtl ? "left" : "right"]: 0,
              background: "var(--bg-card-2)",
              border: "1px solid var(--border-2)",
              borderRadius: "var(--r-sm)",
              padding: "6px 12px",
              fontSize: 12,
              color: "var(--text-2)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              zIndex: 1,
            }}
          >
            {t(lang, "chat.tooltip")}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB button */}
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
            ? "var(--bg-card-2)"
            : "linear-gradient(135deg, #D4A843, #F0C865)",
          border: isOpen ? "1px solid var(--border-2)" : "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: isOpen
            ? "0 4px 20px rgba(0,0,0,0.3)"
            : "0 8px 32px rgba(212,168,67,0.4)",
          color: isOpen ? "var(--text-1)" : "#0B1120",
          outline: "none",
        }}
      >
        {/* Pulse ring when closed */}
        {!isOpen && (
          <span
            className="pulse-ring"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              opacity: 0.35,
            }}
          />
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
              key="sparkles"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Sparkles size={22} strokeWidth={2} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
