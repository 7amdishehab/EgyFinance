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
      className="disclaimer-banner"
      style={{
        background: "rgba(212,168,67,0.08)",
        border: "1px solid rgba(212,168,67,0.2)",
        borderRadius: "var(--r-md)",
        padding: "12px 20px",
        margin: "16px 24px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        direction: isAr ? "rtl" : "ltr",
      }}
    >
      <AlertTriangle size={18} color="var(--gold)" style={{ flexShrink: 0 }} />
      <p
        style={{
          margin: 0,
          flex: 1,
          fontSize: 13,
          color: "var(--text-2)",
          lineHeight: 1.6,
          fontFamily: isAr ? "var(--font-ar)" : "var(--font-display)",
        }}
      >
        {isAr
          ? "تنبيه: البيانات المعروضة قد تكون تقريبية وليست في الوقت الفعلي الكامل. لا يُعتمد عليها في اتخاذ قرارات استثمارية. يُنصح بالتحقق من مصادر رسمية قبل أي معاملة مالية."
          : "Disclaimer: Data displayed may be approximate and not fully real-time. Do not rely on it for investment decisions. Always verify with official sources before any financial transaction."}
      </p>
      <button
        onClick={() => setDismissed(true)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--text-3)",
          padding: 4,
          flexShrink: 0,
        }}
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
