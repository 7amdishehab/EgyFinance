"use client";

import { motion } from "framer-motion";

export default function BackgroundPattern() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(212,168,67,0.15) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
          maskImage:
            "radial-gradient(ellipse 100% 100% at 50% 50%, black 20%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 100% 100% at 50% 50%, black 20%, transparent 80%)",
        }}
      />

      {[
        {
          top: "8%",
          left: "80%",
          size: 500,
          color: "rgba(212,168,67,0.07)",
          dur: 14,
          delay: 0,
        },
        {
          top: "55%",
          left: "5%",
          size: 420,
          color: "rgba(59,130,246,0.06)",
          dur: 18,
          delay: 3,
        },
        {
          top: "80%",
          left: "60%",
          size: 360,
          color: "rgba(139,92,246,0.055)",
          dur: 16,
          delay: 6,
        },
        {
          top: "30%",
          left: "45%",
          size: 280,
          color: "rgba(16,185,129,0.05)",
          dur: 20,
          delay: 9,
        },
      ].map((orb, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            top: orb.top,
            left: orb.left,
            width: orb.size,
            height: orb.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
            transform: "translate(-50%,-50%)",
            filter: "blur(40px)",
          }}
          animate={{ y: [0, -30, 0], x: [0, 15, 0] }}
          transition={{
            duration: orb.dur,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {[15, 35, 55, 75, 92].map((top, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${top}%`,
            height: "1px",
            background:
              "linear-gradient(to right,transparent 5%,rgba(212,168,67,0.06) 50%,transparent 95%)",
          }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{
            duration: 4 + i,
            delay: i * 0.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {[
        {
          char: "$",
          left: "6%",
          dur: 22,
          delay: 0,
          size: 16,
          opacity: 0.07,
          color: "#3B82F6",
        },
        {
          char: "€",
          left: "15%",
          dur: 28,
          delay: 5,
          size: 13,
          opacity: 0.06,
          color: "#9a9a9a",
        },
        {
          char: "£",
          left: "28%",
          dur: 20,
          delay: 11,
          size: 15,
          opacity: 0.06,
          color: "#D4A843",
        },
        {
          char: "¥",
          left: "42%",
          dur: 25,
          delay: 3,
          size: 12,
          opacity: 0.05,
          color: "#9a9a9a",
        },
        {
          char: "↑",
          left: "58%",
          dur: 18,
          delay: 8,
          size: 14,
          opacity: 0.07,
          color: "#10B981",
        },
        {
          char: "%",
          left: "70%",
          dur: 30,
          delay: 2,
          size: 11,
          opacity: 0.06,
          color: "#9a9a9a",
        },
        {
          char: "₽",
          left: "82%",
          dur: 23,
          delay: 14,
          size: 13,
          opacity: 0.06,
          color: "#D4A843",
        },
        {
          char: "↓",
          left: "92%",
          dur: 26,
          delay: 7,
          size: 14,
          opacity: 0.07,
          color: "#EF4444",
        },
      ].map((s, i) => (
        <motion.span
          key={i}
          style={{
            position: "absolute",
            bottom: -40,
            left: s.left,
            fontSize: s.size,
            color: s.color,
            opacity: s.opacity,
            fontFamily: "monospace",
            fontWeight: 700,
            pointerEvents: "none",
            userSelect: "none",
          }}
          animate={{ y: ["0px", `calc(-100vh - 60px)`] }}
          transition={{
            duration: s.dur,
            delay: s.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
