"use client";
import { useEffect, useRef, useState } from "react";
import { fmtPrice } from "@/lib/format";
import type { Lang } from "@/store/langStore";

interface Props {
  value: number;
  lang?: Lang;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * AnimatedNumber — performance-optimized:
 * - Animation duration reduced from 800ms → 500ms (less CPU time per update)
 * - Flash effect shortened from 500ms → 350ms
 * - Cancels RAF immediately on unmount / value change
 * - Uses cubic ease-out (same feel, faster settle)
 */
export default function AnimatedNumber({
  value,
  lang = "ar",
  decimals = 2,
  prefix = "",
  suffix = "",
  className = "",
  style,
}: Props) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const rafRef = useRef<number>(0);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flash, setFlash] = useState<"up" | "dn" | "">("");

  useEffect(() => {
    if (value === prevRef.current) return;

    // Cancel any in-flight animation
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (flashTimer.current) clearTimeout(flashTimer.current);

    const prev = prevRef.current;
    prevRef.current = value;

    setFlash(value > prev ? "up" : "dn");
    flashTimer.current = setTimeout(() => setFlash(""), 350);

    const start = Date.now();
    const dur = 500; // faster = less CPU time held

    const animate = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(prev + (value - prev) * ease);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(value);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, [value]);

  return (
    <span
      className={`num ${flash === "up" ? "flash-up" : flash === "dn" ? "flash-down" : ""} ${className}`}
      style={{ borderRadius: 4, display: "inline-block", ...style }}
    >
      {prefix}{fmtPrice(display, lang, decimals)}{suffix}
    </span>
  );
}
