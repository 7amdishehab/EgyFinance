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

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    // Check if dismissed recently
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed && Date.now() - parseInt(dismissed) < DISMISS_DURATION_MS)
      return;

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch((err) => console.warn("SW registration failed:", err));
    }

    // Detect iOS
    const isIOSDevice =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window as Window & typeof globalThis & { MSStream?: unknown }).MSStream;
    const isMobile =
      /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) ||
      window.innerWidth < 768;

    if (!isMobile) return;

    if (isIOSDevice) {
      // iOS: show manual instructions (no beforeinstallprompt)
      const isInStandaloneMode =
        "standalone" in window.navigator &&
        (window.navigator as Navigator & { standalone?: boolean }).standalone;
      if (!isInStandaloneMode) {
        setIsIOS(true);
        setTimeout(() => setVisible(true), 2500);
      }
      return;
    }

    // Android / Chrome - listen for beforeinstallprompt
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
      if (outcome === "accepted") {
        handleClose();
      }
    }
  };

  const handleClose = () => {
    setAnimateOut(true);
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setTimeout(() => setVisible(false), 400);
  };

  if (!visible) return null;

  const t = {
    ar: {
      title: "ثبّت التطبيق",
      subtitle: "أسعار الذهب والعملات في جيبك",
      description: "أسرع وصول، تجربة أفضل، وتحديثات لحظية",
      install: "تثبيت التطبيق",
      iosStep: 'اضغط زر المشاركة ثم "إضافة للشاشة الرئيسية"',
      dismiss: "لاحقاً",
    },
    en: {
      title: "Install App",
      subtitle: "Gold & Currency prices at your fingertips",
      description: "Faster access, better experience, live updates",
      install: "Install App",
      iosStep: 'Tap Share button then "Add to Home Screen"',
      dismiss: "Later",
    },
  };
  const copy = lang === "ar" ? t.ar : t.en;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        padding: "0 16px 20px",
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        dir={isRTL ? "rtl" : "ltr"}
        style={{
          width: "100%",
          maxWidth: 440,
          background:
            "linear-gradient(135deg, rgba(28,37,55,0.98) 0%, rgba(17,24,39,0.98) 100%)",
          border: "1px solid rgba(212,168,67,0.35)",
          borderRadius: 24,
          padding: "20px 20px 18px",
          boxShadow:
            "0 -4px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(212,168,67,0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
          backdropFilter: "blur(24px)",
          pointerEvents: "all",
          animation: animateOut
            ? "pwaSlideOut 0.4s cubic-bezier(0.16,1,0.3,1) forwards"
            : "pwaSlideIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* App icon */}
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                overflow: "hidden",
                border: "1.5px solid rgba(212,168,67,0.4)",
                flexShrink: 0,
                background: "#0B1120",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src="/assets/logo.png"
                alt="EgyFinance"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div>
              <div
                style={{
                  color: "#f1f5f9",
                  fontWeight: 700,
                  fontSize: 16,
                  lineHeight: 1.2,
                  fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
                }}
              >
                {copy.title}
              </div>
              <div
                style={{
                  color: "#d4a843",
                  fontSize: 12,
                  fontWeight: 500,
                  marginTop: 2,
                  fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
                }}
              >
                {copy.subtitle}
              </div>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            aria-label="Dismiss"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "50%",
              width: 32,
              height: 32,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#94a3b8",
              flexShrink: 0,
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(255,255,255,0.12)";
              (e.currentTarget as HTMLButtonElement).style.color = "#f1f5f9";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(255,255,255,0.06)";
              (e.currentTarget as HTMLButtonElement).style.color = "#94a3b8";
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 1l12 12M13 1L1 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Description */}
        <p
          style={{
            color: "#94a3b8",
            fontSize: 13,
            margin: 0,
            fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
            lineHeight: 1.5,
          }}
        >
          {isIOS ? copy.iosStep : copy.description}
        </p>

        {/* iOS share icon hint */}
        {isIOS && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(212,168,67,0.08)",
              border: "1px solid rgba(212,168,67,0.2)",
              borderRadius: 10,
              padding: "8px 12px",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              style={{ color: "#d4a843", flexShrink: 0 }}
            >
              <path
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                color: "#d4a843",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
              }}
            >
              {isRTL
                ? "اضغط على زر المشاركة في الأسفل"
                : "Tap the share button below"}
            </span>
          </div>
        )}

        {/* Action buttons */}
        {!isIOS && (
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={handleInstall}
              id="pwa-install-btn"
              style={{
                flex: 1,
                background:
                  "linear-gradient(135deg, #d4a843 0%, #f0c865 50%, #d4a843 100%)",
                border: "none",
                borderRadius: 12,
                padding: "12px 16px",
                color: "#0B1120",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
                fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                boxShadow: "0 4px 16px rgba(212,168,67,0.35)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform =
                  "translateY(-1px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "0 6px 20px rgba(212,168,67,0.5)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform =
                  "translateY(0)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "0 4px 16px rgba(212,168,67,0.35)";
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {copy.install}
            </button>

            <button
              onClick={handleClose}
              id="pwa-dismiss-btn"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: "12px 16px",
                color: "#94a3b8",
                fontWeight: 500,
                fontSize: 14,
                cursor: "pointer",
                fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "rgba(255,255,255,0.1)";
                (e.currentTarget as HTMLButtonElement).style.color = "#f1f5f9";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "rgba(255,255,255,0.05)";
                (e.currentTarget as HTMLButtonElement).style.color = "#94a3b8";
              }}
            >
              {copy.dismiss}
            </button>
          </div>
        )}

        {/* iOS: only dismiss */}
        {isIOS && (
          <button
            onClick={handleClose}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              padding: "11px",
              color: "#94a3b8",
              fontWeight: 500,
              fontSize: 14,
              cursor: "pointer",
              fontFamily: isRTL ? "Cairo, sans-serif" : "Outfit, sans-serif",
              transition: "all 0.2s ease",
            }}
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
