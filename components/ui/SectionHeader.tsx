"use client";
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
  const flexDirection = isAr ? "row-reverse" : "row";
  const justifyContent = isAr ? "flex-end" : "flex-start";

  return (
    <div
      className="section-header-wrap"
      style={{
        width: "100%",
        marginBottom: 48,
        display: "flex",
        alignItems: "center",
        justifyContent,
        gap: 20,
        flexDirection,
      }}
    >
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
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
