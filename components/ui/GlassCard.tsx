"use client";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

interface Props extends HTMLMotionProps<"div"> {
  children: ReactNode;
  gold?: boolean;
  glow?: boolean;
  noPad?: boolean;
}

export default function GlassCard({ children, gold, glow, noPad, className = "", ...props }: Props) {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(212,168,67,0.15)" }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-[var(--r-lg)] border ${
        gold
          ? "border-[color:var(--border-gold)] bg-[linear-gradient(135deg,rgba(212,168,67,0.09)_0%,rgba(212,168,67,0.03)_100%)]"
          : "border-[color:var(--border-1)] bg-[color:var(--bg-card)]"
      } ${noPad ? "" : "p-6"} ${
        glow ? "shadow-[0_30px_60px_rgba(212,168,67,0.08),0_0_0_1px_rgba(212,168,67,0.06)]" : ""
      } ${className}`}
      {...props}
    >
      {gold && (
        <div className="absolute left-0 right-0 top-0 h-[2px] bg-[linear-gradient(to_right,transparent,var(--gold),transparent)]" />
      )}
      {children}
    </motion.div>
  );
}
