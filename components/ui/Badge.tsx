"use client";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props {
  value: number;
  showIcon?: boolean;
  size?: "sm" | "md";
  lang?: "ar" | "en";
}

export default function Badge({
  value,
  showIcon = true,
  size = "sm",
  lang = "ar",
}: Props) {
  const up = value > 0.005;
  const dn = value < -0.005;
  const cls = up ? "badge-up" : dn ? "badge-down" : "badge-neu";
  const abs = Math.abs(value).toFixed(2);
  const sign = up ? "+" : dn ? "-" : "";
  const Icon = up ? TrendingUp : dn ? TrendingDown : Minus;
  const iconSize = size === "md" ? 13 : 11;

  return (
    <span
      className={`badge ${cls} ${size === "md" ? "text-[13px]" : "text-[11px]"}`}
    >
      {showIcon && (
        <Icon size={iconSize} className="inline-block align-middle" />
      )}{" "}
      {sign}
      {lang === "ar"
        ? Number(abs).toLocaleString("ar-EG", { minimumFractionDigits: 2 })
        : abs}
      %
    </span>
  );
}
