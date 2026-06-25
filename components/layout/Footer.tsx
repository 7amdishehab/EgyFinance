"use client";

import { useLangStore } from "@/store/langStore";
import { ExternalLink, Heart } from "lucide-react";
import Image from "next/image";

export default function Footer() {
  const { lang } = useLangStore();
  const isAr = lang === "ar";
  const year = new Date().getFullYear();
  const developerLabel = isAr ? "تطوير" : "Developed by";
  const developerName = isAr ? "حمدي شهاب" : "Hamdi Shehab";

  return (
    <footer
      dir={isAr ? "rtl" : "ltr"}
      className="border-t border-(--border-1) bg-(--bg-surface) py-12 pb-8"
    >
      <div className="container">
        <div className="footer-grid">
          <div className={`footer-brand flex flex-col gap-3 items-start ${isAr ? "text-right" : "text-left"}`}>
            <div className="flex items-center">
              <Image
                src="/assets/logo.png"
                alt="EgyFinance"
                width={38}
                height={38}
                className="rounded-xl object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <p
              className={`max-w-60 text-[13px] leading-7 text-(--text-3) ${isAr ? "font-ar" : "font-display"}`}
            >
              {isAr
                ? "منصة متكاملة لتتبع الأسواق المالية المصرية في الوقت الفعلي"
                : "Comprehensive Egyptian financial markets tracker in real-time"}
            </p>
          </div>

          <div className="footer-divider w-px self-stretch bg-(--border-1) max-sm:hidden" />

          <div className={`footer-dev flex flex-col gap-2.5 items-start ${isAr ? "text-right" : "text-left"}`}>
            <a
              href="https://www.hamdishehab.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-(--r-sm) border border-(--border-gold) bg-(--gold-dim) px-4 py-2 text-sm font-semibold text-(--gold) transition hover:-translate-y-0.5 hover:bg-[rgba(212,168,67,0.18)] ${isAr ? "flex-row-reverse font-ar" : "flex-row font-display"}`}
            >
              <Heart size={14} />
              <span dir={isAr ? "rtl" : "ltr"}>{developerLabel} {developerName}</span>
              <ExternalLink size={12} className="opacity-60" />
            </a>
          </div>
        </div>

        <div className="mb-8 rounded-(--r-sm) border border-[rgba(212,168,67,0.12)] bg-[rgba(212,168,67,0.05)] px-5 py-4">
          <p
            className={`m-0 text-xs leading-7 text-(--text-3) ${isAr ? "font-ar" : "font-display"}`}
          >
            {isAr
              ? "⚠️ إخلاء مسؤولية: البيانات المعروضة تقريبية ومن مصادر مجانية. لا تُستخدم لأغراض استثمارية. يُنصح بالتحقق من مصادر رسمية."
              : "⚠️ Disclaimer: Data is approximate and sourced from free APIs. Not intended for investment use. Verify with official sources."}
          </p>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t border-(--border-1) pt-5 ${isAr ? "flex-row-reverse max-sm:text-right" : "flex-row max-sm:text-left"}`}
        >
          <p className={`m-0 text-xs text-(--text-3) ${isAr ? "font-ar" : "font-display"}`}>
            © {year} EgyFinance.{" "}
            {isAr ? "جميع الحقوق محفوظة" : "All rights reserved"}.
          </p>
          <p className="m-0 text-xs text-(--text-3)">
            {isAr ? "مدعوم بـ" : "Powered by"}{" "}
            <span className="font-semibold text-(--gold)">Gemini AI</span>{" "}
          </p>
        </div>
      </div>
    </footer>
  );
}
