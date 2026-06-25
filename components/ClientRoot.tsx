"use client";

import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { useLangStore } from "@/store/langStore";

export default function ClientRoot({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lang } = useLangStore();
  const isRTL = lang === "ar";
  const prevLang = useRef(lang);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    useLangStore.persist.rehydrate();
  }, []);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const newDir = lang === "ar" ? "rtl" : "ltr";
    const newFont =
      lang === "ar"
        ? "'Cairo', system-ui, sans-serif"
        : "'Outfit', system-ui, sans-serif";

    if (prevLang.current !== lang) {
      // Micro-fade on lang switch to prevent jarring reflow flash
      setFading(true);
      const t = setTimeout(() => {
        html.dir = newDir;
        html.lang = lang;
        html.style.fontFamily = newFont;
        setFading(false);
        prevLang.current = lang;
      }, 80);
      return () => clearTimeout(t);
    } else {
      html.dir = newDir;
      html.lang = lang;
      html.style.fontFamily = newFont;
    }
  }, [lang]);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      style={{
        fontFamily: isRTL ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
        opacity: fading ? 0 : 1,
        transition: fading ? "none" : "opacity 0.12s ease",
        minHeight: "100vh",
      }}
    >
      {children}
    </div>
  );
}
