"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";

/**
 * Authentic Gemini 4-pointed star shape.
 * Uses cubic bezier curves for the characteristic concave sides.
 * Gradient: warm white -> gold.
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
          <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="45%"  stopColor="#F8E08A" stopOpacity="1" />
          <stop offset="100%" stopColor="#D4A843" stopOpacity="1" />
        </linearGradient>
      </defs>
      {/*
        The real Gemini star: a 4-pointed shape where each side curves
        inward, creating an elegant hourglass silhouette both vertically
        and horizontally.

        Points:  top (12,1)  right (23,12)  bottom (12,23)  left (1,12)
        Bezier control points pull sides inward toward the center (12,12).
      */}
      <path
        d="
          M 12 1
          C 12 1,  13.5 8,  23 12
          C 13.5 16, 12 23,  12 23
          C 12 23,  10.5 16,  1 12
          C 10.5 8,  12 1,   12 1
          Z
        "
        fill={`url(#${gradId})`}
      />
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
      transition={{ delay: 1.8, type: "spring", stiffness: 260, damping: 22 }}
      className="chat-fab-wrap"
      style={{ position: "fixed", bottom: 28, zIndex: 1000 }}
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
            style={{
              position: "absolute",
              bottom: "calc(100% + 10px)",
              [isRtl ? "left" : "right"]: 0,
              background: "rgba(15,21,38,0.97)",
              border: "1px solid rgba(212,168,67,0.35)",
              borderRadius: 10,
              padding: "6px 14px",
              fontSize: 12,
              fontWeight: 600,
              color: "#F0C865",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
              letterSpacing: "0.01em",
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
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.93 }}
        style={{
          position: "relative",
          width: 58,
          height: 58,
          borderRadius: "50%",
          /*
           * When CLOSED: deep navy → indigo gradient so the gold star pops.
           * When OPEN: neutral dark card style.
           */
          background: isOpen
            ? "rgba(24,32,52,0.97)"
            : "linear-gradient(145deg, #0D1B3E 0%, #1A2650 50%, #0F2040 100%)",
          border: isOpen
            ? "1px solid rgba(255,255,255,0.1)"
            : "1.5px solid rgba(212,168,67,0.45)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: isOpen
            ? "0 4px 18px rgba(0,0,0,0.5)"
            : [
                "0 0 0 0px rgba(212,168,67,0)",
                "0 6px 24px rgba(212,168,67,0.25)",
                "0 2px 10px rgba(0,0,0,0.45)",
                "inset 0 1px 0 rgba(255,255,255,0.06)",
              ].join(", "),
          outline: "none",
          transition: "background 0.25s, border-color 0.25s, box-shadow 0.25s",
        }}
      >
        {/* Animated pulse rings when closed */}
        {!isOpen && (
          <>
            <span
              style={{
                position: "absolute",
                inset: -6,
                borderRadius: "50%",
                border: "1.5px solid rgba(212,168,67,0.3)",
                animation: "fabRing 2.6s ease-out infinite",
                pointerEvents: "none",
              }}
            />
            <span
              style={{
                position: "absolute",
                inset: -14,
                borderRadius: "50%",
                border: "1px solid rgba(212,168,67,0.12)",
                animation: "fabRing 2.6s ease-out 0.8s infinite",
                pointerEvents: "none",
              }}
            />
          </>
        )}

        {/* Icon swap */}
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              style={{ color: "rgba(148,163,184,0.85)", display: "flex" }}
            >
              <X size={20} strokeWidth={2} />
            </motion.span>
          ) : (
            <motion.span
              key="gem"
              initial={{ rotate: 45, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -45, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.22, type: "spring", stiffness: 280, damping: 20 }}
              style={{ display: "flex", filter: "drop-shadow(0 0 6px rgba(212,168,67,0.55))" }}
            >
              <GeminiIcon size={28} id="fab" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <style>{`
        @keyframes fabRing {
          0%   { transform: scale(1); opacity: 0.9; }
          100% { transform: scale(1.8); opacity: 0; }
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
