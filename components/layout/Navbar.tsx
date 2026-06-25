"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useLangStore } from "@/store/langStore";

const NAV_LINKS = [
  { id: "home", labelAr: "الرئيسية", labelEn: "Home" },
  { id: "gold", labelAr: "الذهب", labelEn: "Gold" },
  { id: "currency", labelAr: "العملات", labelEn: "Currency" },
  { id: "markets", labelAr: "الأسواق", labelEn: "Markets" },
  { id: "news", labelAr: "الأخبار", labelEn: "News" },
];

export default function Navbar() {
  const { lang, setLang } = useLangStore();
  const isAr = lang === "ar";
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id);
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id);
        },
        { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const NavLink = ({ link }: { link: (typeof NAV_LINKS)[0] }) => {
    const active = activeId === link.id;
    return (
      <button
        onClick={() => scrollTo(link.id)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "6px 12px",
          fontSize: 13,
          fontWeight: active ? 600 : 400,
          color: active ? "var(--gold)" : "var(--text-2)",
          fontFamily: isAr ? "var(--font-ar)" : "var(--font-display)",
          position: "relative",
          transition: "color 0.2s",
          whiteSpace: "nowrap",
        }}
      >
        {isAr ? link.labelAr : link.labelEn}
        {active && (
          <motion.div
            layoutId="activeNavLine"
            style={{
              position: "absolute",
              bottom: -2,
              left: 8,
              right: 8,
              height: 2,
              background: "var(--gold)",
              borderRadius: 2,
            }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
      </button>
    );
  };

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: 68,
          background: scrolled ? "rgba(11,17,32,0.95)" : "rgba(11,17,32,0.6)",
          backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${scrolled ? "rgba(212,168,67,0.15)" : "rgba(255,255,255,0.05)"}`,
          transition: "background 0.3s, border-color 0.3s",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          direction: isAr ? "rtl" : "ltr",
        }}
      >
        <div
          onClick={() => scrollTo("home")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Image
            src="/assets/logo.png"
            alt="EgyFinance"
            width={38}
            height={38}
            loading="eager"
            priority
            style={{ objectFit: "contain", borderRadius: 6 }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <span
            style={{
              fontSize: "1.1rem",
              fontWeight: 800,
              fontFamily: "'Outfit',sans-serif",
              background: "linear-gradient(135deg,#F0C865,#D4A843)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "-0.02em",
            }}
          >
            EgyFinance
          </span>
        </div>

        <div
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            display: "none",
          }}
          className="nav-desktop"
        >
          {NAV_LINKS.map((link) => (
            <NavLink key={link.id} link={link} />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginInlineStart: "auto",
          }}
        >
          <button
            onClick={() => setLang(isAr ? "en" : "ar")}
            className="lang-btn"
            aria-label={isAr ? "Switch to English" : "التبديل للعربية"}
            style={{
              background: "rgba(212,168,67,0.08)",
              border: "1px solid rgba(212,168,67,0.25)",
              borderRadius: "var(--r-xs)",
              padding: "5px 14px",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              color: "var(--gold)",
              fontFamily: "'Outfit',sans-serif",
              display: "flex",
              alignItems: "center",
              gap: 6,
              letterSpacing: "0.02em",
            }}
          >
            {isAr ? "EN" : "عربي"}
          </button>

          <div style={{ position: "relative", width: 10, height: 10 }}>
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                background: "#10B981",
                animation: "navPulse 2s infinite",
                opacity: 0.4,
              }}
            />
            <span
              style={{
                display: "block",
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "#10B981",
              }}
            />
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-1)",
              padding: 4,
              display: "flex",
            }}
            className="nav-hamburger"
            aria-label="Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "fixed",
              inset: 0,
              top: 68,
              zIndex: 98,
              background: "rgba(11,17,32,0.98)",
              backdropFilter: "blur(24px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              direction: isAr ? "rtl" : "ltr",
              overflowY: "auto",
              paddingBlock: 32,
            }}
          >
            {NAV_LINKS.map((link, i) => (
              <motion.button
                key={link.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => scrollTo(link.id)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "clamp(1.4rem,5vw,1.8rem)",
                  fontWeight: 700,
                  color: activeId === link.id ? "var(--gold)" : "var(--text-1)",
                  fontFamily: isAr ? "var(--font-ar)" : "var(--font-display)",
                  padding: "16px 32px",
                  width: "100%",
                  textAlign: "center",
                  transition: "color 0.2s",
                }}
              >
                {isAr ? link.labelAr : link.labelEn}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) {
          .nav-desktop { display: flex !important; }
          .nav-hamburger { display: none !important; }
        }
        @media (max-width: 767px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
        }
        @keyframes navPulse {
          0%,100% { transform:scale(1); opacity:0.4; }
          50%      { transform:scale(2.2); opacity:0; }
        }
      `}</style>
    </>
  );
}
