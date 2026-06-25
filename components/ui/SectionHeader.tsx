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

  return (
    <div className="section-header-wrap flex w-full flex-col items-center gap-4 text-center mb-[52px] max-md:gap-3 max-md:mb-[36px]">
      {/* Icon container with glow effect */}
      {/* <div className="relative flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-[color:rgba(212,168,67,0.25)] bg-[linear-gradient(135deg,rgba(212,168,67,0.12)_0%,rgba(212,168,67,0.04)_100%)] shadow-[0_0_32px_rgba(212,168,67,0.1),inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="absolute inset-0 animate-[sectionIconShimmer_4s_ease-in-out_infinite] bg-[linear-gradient(135deg,transparent_30%,rgba(212,168,67,0.06)_50%,transparent_70%)]" />
        {icon}
      </div> */}

      {/* Text block */}
      <div className="text-center">
        {/* Label chip */}
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[color:rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.08)] px-3 py-0.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--gold)]" />
          <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[color:var(--gold)]">
            {isAr ? "بيانات حية" : "Live Data"}
          </span>
        </div>

        <h2
          className={`section-title mb-2 text-center text-[clamp(1.65rem,3vw,2.25rem)] font-extrabold leading-[1.25] text-(--text-1) ${isAr ? "font-ar" : "font-display"}`}
        >
          {isAr ? titleAr : titleEn}
        </h2>
        <p
          className={`mx-auto max-w-[480px] text-center text-sm leading-7 text-(--text-3) ${isAr ? "font-ar" : "font-display"}`}
        >
          {isAr ? subtitleAr : subtitleEn}
        </p>
      </div>
    </div>
  );
}
