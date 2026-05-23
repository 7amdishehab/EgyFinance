"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  lang: "ar" | "en";
}

export default function SectionHeader({
  icon,
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  lang,
}: Props) {
  const isAr = lang === "ar";

  return (
    <div
      style={{
        marginBottom: 48,
        display: "flex",
        alignItems: "center",
        gap: 20,
        flexDirection: isAr ? "row-reverse" : "row",
      }}
    >
      <motion.div
        style={{
          width: 72,
          height: 72,
          borderRadius: "var(--r-md)",
          flexShrink: 0,
          background: "var(--gold-dim)",
          border: "1px solid var(--border-gold)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.div
          style={{
            position: "absolute",
            inset: -4,
            borderRadius: "calc(var(--r-md) + 4px)",
            border: "1px solid rgba(212,168,67,0.3)",
          }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.1, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
        {icon}
      </motion.div>
      <div style={{ textAlign: isAr ? "right" : "left" }}>
        <h2
          style={{
            fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
            marginBottom: 6,
            color: "var(--text-1)",
            fontWeight: 800,
          }}
        >
          {isAr ? titleAr : titleEn}
        </h2>
        <p style={{ fontSize: 14, color: "var(--text-3)", margin: 0 }}>
          {isAr ? subtitleAr : subtitleEn}
        </p>
      </div>
    </div>
  );
}
