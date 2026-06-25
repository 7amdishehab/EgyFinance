"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Coins, DollarSign, TrendingUp, Newspaper, Globe, X } from "lucide-react";
import Image from "next/image";
import { useLangStore } from "@/store/langStore";

const NAV_LINKS = [
  { id: "home",     labelAr: "الرئيسية", labelEn: "Home",     Icon: Home },
  { id: "gold",     labelAr: "الذهب",    labelEn: "Gold",     Icon: Coins },
  { id: "currency", labelAr: "العملات",  labelEn: "Currency", Icon: DollarSign },
  { id: "markets",  labelAr: "الأسواق",  labelEn: "Markets",  Icon: TrendingUp },
  { id: "news",     labelAr: "الأخبار",  labelEn: "News",     Icon: Newspaper },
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
        ([entry]) => { if (entry.isIntersecting) setActiveId(id); },
        { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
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
            style={{ position: "absolute", bottom: -2, left: 8, right: 8, height: 2, background: "var(--gold)", borderRadius: 2 }}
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
          background: scrolled ? "rgba(11,17,32,0.97)" : "rgba(11,17,32,0.65)",
          backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${scrolled ? "rgba(212,168,67,0.18)" : "rgba(255,255,255,0.05)"}`,
          transition: "background 0.3s, border-color 0.3s",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          direction: isAr ? "rtl" : "ltr",
        }}
      >
        {/* Logo */}
        <div onClick={() => scrollTo("home")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", flexShrink: 0 }}>
          <Image src="/assets/logo.png" alt="EgyFinance" width={38} height={38} loading="eager" priority style={{ objectFit: "contain", borderRadius: 8 }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <span style={{ fontSize: "1.1rem", fontWeight: 800, fontFamily: "'Outfit',sans-serif", background: "linear-gradient(135deg,#F0C865,#D4A843)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.02em" }}>
            EgyFinance
          </span>
        </div>

        {/* Desktop links */}
        <div style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4, display: "none" }} className="nav-desktop">
          {NAV_LINKS.map((link) => <NavLink key={link.id} link={link} />)}
        </div>

        {/* Right actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginInlineStart: "auto" }}>
          {/* Lang toggle */}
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
            <Globe size={12} />
            {isAr ? "EN" : "عربي"}
          </button>

          {/* Live dot */}
          <div style={{ position: "relative", width: 10, height: 10 }}>
            <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#10B981", animation: "navPulse 2s infinite", opacity: 0.4 }} />
            <span style={{ display: "block", width: 10, height: 10, borderRadius: "50%", background: "#10B981" }} />
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-1)", padding: 4, display: "flex" }}
            className="nav-hamburger"
            aria-label="Menu"
          >
            {menuOpen ? <X size={22} /> : (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <rect x="2" y="6" width="18" height="2" rx="1" fill="currentColor" />
                <rect x="2" y="11" width="13" height="2" rx="1" fill="currentColor" opacity="0.6" />
                <rect x="2" y="16" width="18" height="2" rx="1" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* ── Mobile Bottom Sheet Menu ────────────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 97,
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(4px)",
              }}
            />

            {/* Bottom Sheet */}
            <motion.div
              key="sheet"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 35 }}
              dir={isAr ? "rtl" : "ltr"}
              style={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 98,
                background: "linear-gradient(180deg, rgba(17,24,39,0.98) 0%, rgba(11,17,32,1) 100%)",
                borderTop: "1px solid rgba(212,168,67,0.2)",
                borderRadius: "24px 24px 0 0",
                padding: "0 0 calc(env(safe-area-inset-bottom, 0px) + 24px)",
                boxShadow: "0 -20px 60px rgba(0,0,0,0.5)",
              }}
            >
              {/* Handle bar */}
              <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 4px" }}>
                <div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
              </div>

              {/* Header */}
              <div style={{ padding: "8px 24px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Image src="/assets/logo.png" alt="EgyFinance" width={28} height={28} style={{ objectFit: "contain", borderRadius: 6 }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  <span style={{ fontWeight: 700, fontSize: 15, fontFamily: "'Outfit',sans-serif", background: "linear-gradient(135deg,#F0C865,#D4A843)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    EgyFinance
                  </span>
                </div>
                <button onClick={() => setMenuOpen(false)} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-2)" }}>
                  <X size={16} />
                </button>
              </div>

              {/* Nav Links */}
              <div style={{ padding: "12px 16px" }}>
                {NAV_LINKS.map((link, i) => {
                  const active = activeId === link.id;
                  return (
                    <motion.button
                      key={link.id}
                      initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05, type: "spring", stiffness: 400, damping: 30 }}
                      onClick={() => scrollTo(link.id)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        padding: "14px 16px",
                        background: active ? "rgba(212,168,67,0.08)" : "transparent",
                        border: active ? "1px solid rgba(212,168,67,0.2)" : "1px solid transparent",
                        borderRadius: 14,
                        cursor: "pointer",
                        marginBottom: 4,
                        transition: "all 0.18s ease",
                        color: active ? "var(--gold)" : "var(--text-2)",
                        fontFamily: isAr ? "var(--font-ar)" : "var(--font-display)",
                        fontSize: 15,
                        fontWeight: active ? 700 : 500,
                        textAlign: isAr ? "right" : "left",
                      }}
                    >
                      <div style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: active ? "rgba(212,168,67,0.12)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${active ? "rgba(212,168,67,0.3)" : "rgba(255,255,255,0.06)"}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        color: active ? "var(--gold)" : "var(--text-3)",
                        transition: "all 0.18s",
                      }}>
                        <link.Icon size={16} />
                      </div>
                      <span style={{ flex: 1 }}>{isAr ? link.labelAr : link.labelEn}</span>
                      {active && (
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--gold)", flexShrink: 0 }} />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Lang switch in menu */}
              <div style={{ padding: "8px 16px 0", borderTop: "1px solid rgba(255,255,255,0.05)", marginTop: 4 }}>
                <button
                  onClick={() => { setLang(isAr ? "en" : "ar"); setMenuOpen(false); }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "12px 16px",
                    background: "rgba(212,168,67,0.05)",
                    border: "1px solid rgba(212,168,67,0.15)",
                    borderRadius: 14,
                    cursor: "pointer",
                    color: "var(--gold)",
                    fontFamily: "'Outfit',sans-serif",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(212,168,67,0.1)", border: "1px solid rgba(212,168,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Globe size={16} color="var(--gold)" />
                  </div>
                  <span>{isAr ? "Switch to English" : "التبديل للعربية"}</span>
                </button>
              </div>
            </motion.div>
          </>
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
