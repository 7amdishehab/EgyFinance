"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { useLangStore } from "@/store/langStore";

export default function DisclaimerBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const { lang } = useLangStore();
  const isAr = lang === "ar";
  const storageKey = "egyfinance-disclaimer-dismissed-v1";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      setDismissed(saved === "1");
    } catch {
      setDismissed(false);
    }

    setIsReady(true);
  }, [storageKey]);

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage failures; the banner still closes for this session.
    }
  };

  const bannerText = isAr
    ? "تنبيه: البيانات المعروضة قد تكون تقريبية وليست في الوقت الفعلي الكامل. لا يُعتمد عليها في اتخاذ قرارات استثمارية. يُنصح بالتحقق من مصادر رسمية قبل أي معاملة مالية."
    : "Disclaimer: Data displayed may be approximate and not fully real-time. Do not rely on it for investment decisions. Always verify with official sources before any financial transaction.";

  if (!isReady) return null;

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {!dismissed && (
        <motion.section
          key="disclaimer-banner"
          layout
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12, height: 0, marginTop: 0, marginBottom: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.y) > 60 || Math.abs(info.velocity.y) > 900) {
              dismiss();
            }
          }}
          dir={isAr ? "rtl" : "ltr"}
          role="status"
          aria-live="polite"
          className="disclaimer-banner mx-4 my-4 overflow-hidden rounded-[var(--r-lg)] border border-[rgba(212,168,67,0.2)] bg-[linear-gradient(135deg,rgba(212,168,67,0.12)_0%,rgba(17,28,48,0.94)_100%)] px-4 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.28)] ring-1 ring-[rgba(255,255,255,0.03)] sm:mx-auto sm:w-[min(100%,960px)] sm:px-5"
        >
          <div className={`flex items-start gap-3 ${isAr ? "text-right" : "text-left"}`}>
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(212,168,67,0.18)] bg-[rgba(212,168,67,0.12)] text-(--gold)">
              <AlertTriangle size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <p className={`m-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-(--gold) ${isAr ? "font-ar" : "font-display"}`}>
                  {isAr ? "تنبيه" : "Disclaimer"}
                </p>
                <span className="hidden h-px flex-1 bg-[linear-gradient(90deg,rgba(212,168,67,0.45),transparent)] sm:block" />
              </div>

              <p
                className={`m-0 text-[13px] leading-6 text-(--text-2) ${isAr ? "font-ar" : "font-display"}`}
              >
                {bannerText}
              </p>
            </div>

            <button
              onClick={dismiss}
              className="shrink-0 rounded-full border border-white/6 bg-white/[0.04] p-2 text-(--text-3) transition hover:border-[rgba(212,168,67,0.18)] hover:bg-[rgba(212,168,67,0.08)] hover:text-(--text-1)"
              aria-label={isAr ? "إغلاق التنبيه" : "Dismiss disclaimer"}
            >
              <X size={16} />
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
