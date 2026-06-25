"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Coins,
  DollarSign,
  TrendingUp,
  Newspaper,
  Globe,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLangStore } from "@/store/langStore";

const NAV_LINKS = [
  { id: "home", labelAr: "الرئيسية", labelEn: "Home", Icon: Home },
  { id: "gold", labelAr: "الذهب", labelEn: "Gold", Icon: Coins },
  { id: "currency", labelAr: "العملات", labelEn: "Currency", Icon: DollarSign },
  { id: "markets", labelAr: "الأسواق", labelEn: "Markets", Icon: TrendingUp },
  { id: "news", labelAr: "الأخبار", labelEn: "News", Icon: Newspaper },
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
        className={`relative cursor-pointer whitespace-nowrap border-none bg-transparent px-3 py-1.5 text-[13px] transition-colors duration-200 ${
          active
            ? "font-semibold text-[color:var(--gold)]"
            : "font-normal text-[color:var(--text-2)] hover:text-[color:var(--text-1)]"
        } ${isAr ? "font-ar" : "font-display"}`}
      >
        {isAr ? link.labelAr : link.labelEn}
        {active && (
          <motion.div
            layoutId="activeNavLine"
            className="absolute -bottom-0.5 left-2 right-2 h-0.5 rounded-sm bg-[color:var(--gold)]"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
      </button>
    );
  };

  return (
    <>
      <nav
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed left-0 right-0 top-0 z-[100] flex h-[68px] items-center px-6 transition-all duration-300 ${
          scrolled
            ? "border-b border-[rgba(212,168,67,0.18)] bg-[rgba(11,17,32,0.97)] backdrop-blur-2xl"
            : "border-b border-white/5 bg-[rgba(11,17,32,0.65)] backdrop-blur-2xl"
        }`}
      >
        <div
          onClick={() => scrollTo("home")}
          className="flex shrink-0 cursor-pointer items-center"
        >
          <Image
            src="/assets/logo.png"
            alt="EgyFinance"
            width={44}
            height={44}
            loading="eager"
            priority
            className="rounded-xl object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>

        {/* Desktop links */}
        <div className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.id} link={link} />
          ))}
        </div>

        {/* Right actions */}
        <div className="ms-auto flex items-center gap-2.5">
          {/* Lang toggle */}
          <button
            onClick={() => setLang(isAr ? "en" : "ar")}
            aria-label={isAr ? "Switch to English" : "التبديل للعربية"}
            className="lang-btn flex cursor-pointer items-center gap-1.5 rounded-[var(--r-xs)] border border-[rgba(212,168,67,0.25)] bg-[rgba(212,168,67,0.08)] px-3.5 py-[5px] font-['Outfit',sans-serif] text-xs font-bold tracking-wide text-[color:var(--gold)] hover:bg-[rgba(212,168,67,0.14)] transition-colors"
          >
            <Globe size={12} />
            {isAr ? "EN" : "عربي"}
          </button>

          {/* Live dot */}
          <div className="relative h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-[#10B981] opacity-40 animate-[navPulse_2s_infinite]" />
            <span className="block h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex cursor-pointer border-none bg-transparent p-1 text-[color:var(--text-1)] md:hidden"
            aria-label="Menu"
          >
            {menuOpen ? (
              <X size={22} />
            ) : (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <rect
                  x="2"
                  y="6"
                  width="18"
                  height="2"
                  rx="1"
                  fill="currentColor"
                />
                <rect
                  x="2"
                  y="11"
                  width="13"
                  height="2"
                  rx="1"
                  fill="currentColor"
                  opacity="0.6"
                />
                <rect
                  x="2"
                  y="16"
                  width="18"
                  height="2"
                  rx="1"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* ── Mobile Bottom Sheet Menu ── */}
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
              className="fixed inset-0 z-[97] bg-black/60 backdrop-blur-sm"
            />

            {/* Bottom Sheet */}
            <motion.div
              key="sheet"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 35 }}
              dir={isAr ? "rtl" : "ltr"}
              className="fixed bottom-0 left-0 right-0 z-[98] rounded-t-3xl border-t border-[rgba(212,168,67,0.2)] bg-gradient-to-b from-[rgba(17,24,39,0.98)] to-[rgba(11,17,32,1)] pb-[calc(env(safe-area-inset-bottom,0px)+24px)] shadow-[0_-20px_60px_rgba(0,0,0,0.5)]"
            >
              {/* Handle bar */}
              <div className="flex justify-center pb-1 pt-3">
                <div className="h-1 w-10 rounded-sm bg-white/15" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.06] px-6 pb-4 pt-2">
                <div className="flex items-center">
                  <Image
                    src="/assets/logo.png"
                    alt="EgyFinance"
                    width={32}
                    height={32}
                    className="rounded-lg object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[color:var(--text-2)] hover:bg-white/10 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Nav Links */}
              <div className="px-4 py-3">
                {NAV_LINKS.map((link, i) => {
                  const active = activeId === link.id;
                  return (
                    <motion.button
                      key={link.id}
                      initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: i * 0.05,
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      onClick={() => scrollTo(link.id)}
                      className={`mb-1 flex w-full cursor-pointer items-center gap-3.5 rounded-[14px] border px-4 py-3.5 text-[15px] transition-all duration-150 ${
                        isAr ? "text-right font-ar" : "text-left font-display"
                      } ${
                        active
                          ? "border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.08)] font-bold text-[color:var(--gold)]"
                          : "border-transparent bg-transparent font-medium text-[color:var(--text-2)] hover:border-white/[0.06] hover:bg-white/[0.03]"
                      }`}
                    >
                      <div
                        className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border transition-all duration-150 ${
                          active
                            ? "border-[rgba(212,168,67,0.3)] bg-[rgba(212,168,67,0.12)] text-[color:var(--gold)]"
                            : "border-white/[0.06] bg-white/[0.04] text-[color:var(--text-3)]"
                        }`}
                      >
                        <link.Icon size={16} />
                      </div>
                      <span className="flex-1">
                        {isAr ? link.labelAr : link.labelEn}
                      </span>
                      {active && (
                        <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--gold)]" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Lang switch in menu */}
              <div className="mt-1 border-t border-white/[0.05] px-4 pt-2">
                <button
                  onClick={() => {
                    setLang(isAr ? "en" : "ar");
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3.5 rounded-[14px] border border-[rgba(212,168,67,0.15)] bg-[rgba(212,168,67,0.05)] px-4 py-3 font-['Outfit',sans-serif] text-sm font-semibold text-[color:var(--gold)] hover:bg-[rgba(212,168,67,0.1)] transition-colors"
                >
                  <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.1)]">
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
        @keyframes navPulse {
          0%,100% { transform:scale(1); opacity:0.4; }
          50%      { transform:scale(2.2); opacity:0; }
        }
      `}</style>
    </>
  );
}
