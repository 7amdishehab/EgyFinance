"use client";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

interface Props extends HTMLMotionProps<"div"> {
  children: ReactNode;
  gold?: boolean;
  glow?: boolean;
  noPad?: boolean;
}

export default function GlassCard({
  children,
  gold,
  glow,
  noPad,
  style,
  ...props
}: Props) {
  return (
    <motion.div
      whileHover={{
        y: -4,
        boxShadow:
          "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(212,168,67,0.15)",
      }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: gold
          ? "linear-gradient(135deg,rgba(212,168,67,0.09) 0%,rgba(212,168,67,0.03) 100%)"
          : "var(--bg-card)",
        border: `1px solid ${gold ? "var(--border-gold)" : "var(--border-1)"}`,
        borderRadius: "var(--r-lg)",
        padding: noPad ? 0 : "24px",
        position: "relative",
        overflow: "hidden",
        boxShadow: glow
          ? "0 30px 60px rgba(212,168,67,0.08), 0 0 0 1px rgba(212,168,67,0.06)"
          : undefined,
        ...style,
      }}
      {...props}
    >
      {gold && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2px",
            background:
              "linear-gradient(to right,transparent,var(--gold),transparent)",
          }}
        />
      )}
      {children}
    </motion.div>
  );
}
