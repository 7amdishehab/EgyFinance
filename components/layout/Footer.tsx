"use client";

import { useLangStore } from "@/store/langStore";
import { ExternalLink, Heart } from "lucide-react";
import Image from "next/image";

export default function Footer() {
  const { lang } = useLangStore();
  const isAr = lang === "ar";
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: "var(--bg-surface)",
        borderTop: "1px solid var(--border-1)",
        padding: "48px 0 32px",
        direction: isAr ? "rtl" : "ltr",
      }}
    >
      <div className="container">
        <div className="footer-grid">
          <div
            className="footer-brand"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: isAr ? "flex-end" : "flex-start",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexDirection: isAr ? "row-reverse" : "row",
              }}
            >
              <Image
                src="/assets/logo.png"
                alt="EgyFinance"
                width={32}
                height={32}
                style={{ objectFit: "contain", borderRadius: 6 }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span
                style={{
                  fontWeight: 800,
                  fontSize: "1.1rem",
                  background: "linear-gradient(135deg,#F0C865,#D4A843)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                EgyFinance
              </span>
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--text-3)",
                maxWidth: 240,
                lineHeight: 1.7,
                textAlign: isAr ? "right" : "left",
              }}
            >
              {isAr
                ? "منصة متكاملة لتتبع الأسواق المالية المصرية في الوقت الفعلي"
                : "Comprehensive Egyptian financial markets tracker in real-time"}
            </p>
          </div>

          <div
            className="footer-divider"
            style={{
              width: 1,
              background: "var(--border-1)",
              alignSelf: "stretch",
            }}
          />

          <div
            className="footer-dev"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              alignItems: isAr ? "flex-start" : "flex-end",
            }}
          >
            <p
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                textAlign: isAr ? "left" : "right",
              }}
            >
              {isAr ? "تطوير" : "Developed by"}
            </p>

            <a
              href="https://www.hamdishehab.dev/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexDirection: isAr ? "row-reverse" : "row",
                padding: "8px 16px",
                background: "var(--gold-dim)",
                border: "1px solid var(--border-gold)",
                borderRadius: "var(--r-sm)",
                color: "var(--gold)",
                fontWeight: 600,
                fontSize: 14,
                transition: "background 0.2s, transform 0.15s",
                textDecoration: "none",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = "rgba(212,168,67,0.18)";
                (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = "var(--gold-dim)";
                (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
              }}
            >
              <Heart size={14} />
              Hamdi Shehab
              <ExternalLink size={12} style={{ opacity: 0.6 }} />
            </a>
          </div>
        </div>

        <div
          style={{
            padding: "16px 20px",
            background: "rgba(212,168,67,0.05)",
            border: "1px solid rgba(212,168,67,0.12)",
            borderRadius: "var(--r-sm)",
            marginBottom: 32,
          }}
        >
          <p
            style={{
              fontSize: 12,
              color: "var(--text-3)",
              lineHeight: 1.7,
              margin: 0,
              textAlign: isAr ? "right" : "left",
            }}
          >
            {isAr
              ? "⚠️ إخلاء مسؤولية: البيانات المعروضة تقريبية ومن مصادر مجانية. لا تُستخدم لأغراض استثمارية. يُنصح بالتحقق من مصادر رسمية."
              : "⚠️ Disclaimer: Data is approximate and sourced from free APIs. Not intended for investment use. Verify with official sources."}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexDirection: isAr ? "row-reverse" : "row",
            paddingTop: 20,
            borderTop: "1px solid var(--border-1)",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <p style={{ fontSize: 12, color: "var(--text-3)", margin: 0 }}>
            © {year} EgyFinance.{" "}
            {isAr ? "جميع الحقوق محفوظة" : "All rights reserved"}.
          </p>
          <p style={{ fontSize: 12, color: "var(--text-3)", margin: 0 }}>
            {isAr ? "مدعوم بـ" : "Powered by"}{" "}
            <span style={{ color: "var(--gold)", fontWeight: 600 }}>
              Gemini AI
            </span>
            {" & "}
            <span style={{ color: "var(--blue)", fontWeight: 600 }}>
              Next.js
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
