"use client";

import { useLayoutEffect } from "react";
import { useLangStore } from "@/store/langStore";

export default function ClientRoot({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lang } = useLangStore();

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    html.lang = lang;
    html.style.fontFamily =
      lang === "ar"
        ? "'Cairo', system-ui, sans-serif"
        : "'Outfit', system-ui, sans-serif";
  }, [lang]);

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        fontFamily:
          lang === "ar" ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
      }}
    >
      {children}
    </div>
  );
}
