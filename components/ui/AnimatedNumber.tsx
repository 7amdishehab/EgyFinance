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
  const [flash, setFlash] = useState<"up" | "dn" | "">("");

  useEffect(() => {
    if (value === prevRef.current) return;
    const prev = prevRef.current;
    setFlash(value > prev ? "up" : "dn");
    const flashTimer = setTimeout(() => setFlash(""), 500);

    const start = Date.now();
    const dur = 800;

    const animate = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3); // cubic ease-out
      setDisplay(prev + (value - prev) * ease);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(value);
        prevRef.current = value;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      clearTimeout(flashTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  return (
    <span
      className={`num ${flash === "up" ? "flash-up" : flash === "dn" ? "flash-down" : ""} ${className}`}
      style={{
        borderRadius: 4,
        transition: "background 0.1s",
        display: "inline-block",
        ...style,
      }}
    >
      {prefix}{fmtPrice(display, lang, decimals)}{suffix}
    </span>
  );
}
