"use client";

import { useEffect, useState } from "react";
import { useLangStore } from "@/store/langStore";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const STORAGE_KEY = "egyfinance-pwa-dismissed";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export default function PWAInstallPrompt() {
  const { lang } = useLangStore();
  const isRTL = lang === "ar";

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed && Date.now() - parseInt(dismissed) < DISMISS_DURATION_MS) return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("SW registration failed:", err));
    }

    const isIOSDevice =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window as Window & typeof globalThis & { MSStream?: unknown }).MSStream;
    const isMobile =
      /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || window.innerWidth < 768;

    if (!isMobile) return;

    if (isIOSDevice) {
      const isInStandaloneMode =
        "standalone" in window.navigator &&
        (window.navigator as Navigator & { standalone?: boolean }).standalone;
      if (!isInStandaloneMode) {
        setIsIOS(true);
        setTimeout(() => setVisible(true), 2500);
      }
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setVisible(true), 2500);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") handleClose();
    }
  };

  const handleClose = () => {
    setAnimateOut(true);
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setTimeout(() => setVisible(false), 400);
  };

  if (!visible) return null;

  const copy = lang === "ar"
    ? {
        title: "ثبّت التطبيق",
        subtitle: "أسعار الذهب والعملات في جيبك",
        description: "أسرع وصول، تجربة أفضل، وتحديثات لحظية",
        install: "تثبيت التطبيق",
        iosStep: 'اضغط زر المشاركة ثم "إضافة للشاشة الرئيسية"',
        dismiss: "لاحقاً",
      }
    : {
        title: "Install App",
        subtitle: "Gold & Currency prices at your fingertips",
        description: "Faster access, better experience, live updates",
        install: "Install App",
        iosStep: 'Tap Share button then "Add to Home Screen"',
        dismiss: "Later",
      };

  return (
    <div className="pwa-prompt fixed bottom-0 left-0 right-0 z-[9999] flex justify-center px-4 pb-5 pointer-events-none">
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="pointer-events-auto flex w-full max-w-[440px] flex-col gap-3.5 rounded-3xl border border-[rgba(212,168,67,0.35)] p-[20px_20px_18px] shadow-[0_-4px_40px_rgba(0,0,0,0.5),0_0_0_1px_rgba(212,168,67,0.1),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(28,37,55,0.98) 0%, rgba(17,24,39,0.98) 100%)",
          animation: animateOut ? "pwaSlideOut 0.4s cubic-bezier(0.16,1,0.3,1) forwards" : "pwaSlideIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        }}
      >
        {/* Header row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* App icon */}
            <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-[1.5px] border-[rgba(212,168,67,0.4)] bg-[#0B1120]">
              <img src="/assets/logo.png" alt="EgyFinance" className="h-full w-full object-cover" />
            </div>
            <div>
              <div
                className="text-[16px] font-bold leading-[1.2] text-[#f1f5f9]"
                style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
              >
                {copy.title}
              </div>
              <div
                className="mt-0.5 text-[12px] font-medium text-[#d4a843]"
                style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
              >
                {copy.subtitle}
              </div>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            aria-label="Dismiss"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[#94a3b8] transition-all duration-200 hover:bg-white/[0.12] hover:text-[#f1f5f9]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Description */}
        <p
          className="m-0 text-[13px] leading-[1.5] text-[#94a3b8]"
          style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
        >
          {isIOS ? copy.iosStep : copy.description}
        </p>

        {/* iOS share icon hint */}
        {isIOS && (
          <div className="flex items-center gap-2 rounded-[10px] border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.08)] p-[8px_12px]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0 text-[#d4a843]">
              <path
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
            <span
              className="text-[12px] font-semibold text-[#d4a843]"
              style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
            >
              {isRTL ? "اضغط على زر المشاركة في الأسفل" : "Tap the share button below"}
            </span>
          </div>
        )}

        {/* Action buttons */}
        {!isIOS && (
          <div className="flex gap-2.5">
            <button
              onClick={handleInstall}
              id="pwa-install-btn"
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-none py-3 text-[14px] font-bold text-[#0B1120] shadow-[0_4px_16px_rgba(212,168,67,0.35)] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_6px_20px_rgba(212,168,67,0.5)]"
              style={{
                background: "linear-gradient(135deg, #d4a843 0%, #f0c865 50%, #d4a843 100%)",
                fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {copy.install}
            </button>

            <button
              onClick={handleClose}
              id="pwa-dismiss-btn"
              className="cursor-pointer whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] font-medium text-[#94a3b8] transition-all duration-200 hover:bg-white/10 hover:text-[#f1f5f9]"
              style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
            >
              {copy.dismiss}
            </button>
          </div>
        )}

        {/* iOS: only dismiss */}
        {isIOS && (
          <button
            onClick={handleClose}
            className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.05] p-[11px] text-[14px] font-medium text-[#94a3b8] transition-all duration-200 hover:bg-white/10"
            style={{ fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif" }}
          >
            {copy.dismiss}
          </button>
        )}
      </div>

      <style>{`
        @keyframes pwaSlideIn {
          from { transform: translateY(120%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes pwaSlideOut {
          from { transform: translateY(0);    opacity: 1; }
          to   { transform: translateY(120%); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
