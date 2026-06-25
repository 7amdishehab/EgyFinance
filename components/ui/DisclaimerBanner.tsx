"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useLangStore } from "@/store/langStore";

export default function DisclaimerBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { lang } = useLangStore();
  const isAr = lang === "ar";

  if (dismissed) return null;

  return (
    <div
      className="disclaimer-banner mx-4 my-4 flex items-center gap-3 rounded-[var(--r-md)] border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.08)] px-4 py-3 sm:mx-auto sm:w-[90%] sm:px-5 max-md:sm:w-full rtl:flex-row-reverse"
      dir={isAr ? "rtl" : "ltr"}
    >
      <AlertTriangle size={18} className="shrink-0 text-(--gold)" />
      <p
        className={`m-0 flex-1 text-[13px] leading-6 text-(--text-2) ${isAr ? "font-ar" : "font-display"}`}
      >
        {isAr
          ? "تنبيه: البيانات المعروضة قد تكون تقريبية وليست في الوقت الفعلي الكامل. لا يُعتمد عليها في اتخاذ قرارات استثمارية. يُنصح بالتحقق من مصادر رسمية قبل أي معاملة مالية."
          : "Disclaimer: Data displayed may be approximate and not fully real-time. Do not rely on it for investment decisions. Always verify with official sources before any financial transaction."}
      </p>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 cursor-pointer rounded p-1 text-(--text-3) transition hover:bg-white/5 hover:text-(--text-1)"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
