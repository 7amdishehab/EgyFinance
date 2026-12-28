"use client";

import { Menu, MessageCircle, Moon, Sun, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCopy } from "@/lib/i18n";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";

const SECTIONS = ["gold", "currency", "markets", "news"] as const;

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme ?? "light",
    () => "light",
  );
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("egyfinance-theme", next);
    } catch {
      // Private mode: the choice lasts for this visit only
    }
  };
  return { isDark: theme === "dark", toggle };
}

/** The section in the middle of the screen */
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((current) => (current === e.target.id ? "" : current));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

export default function Header() {
  const { lang, c } = useCopy();
  const { isDark, toggle } = useTheme();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const switchLang = () => {
    useMarketStore.getState().clear("news");
    useLangStore.getState().setLang(lang === "ar" ? "en" : "ar");
  };

  const links = SECTIONS.map((id) => (
    <a
      key={id}
      href={`#${id}`}
      onClick={() => setOpen(false)}
      aria-current={active === id ? "location" : undefined}
      className="flex min-h-12 items-center text-on-deep-2 underline-offset-8 hover:text-on-deep aria-[current]:text-on-deep aria-[current]:underline aria-[current]:decoration-gold aria-[current]:decoration-2 max-md:border-b max-md:border-deep-line max-md:text-lg md:px-4"
    >
      {c.nav[id]}
    </a>
  ));

  const iconButton = "grid size-12 place-items-center rounded-lg text-on-deep hover:bg-deep-2";

  return (
    <header className="on-deep sticky top-0 z-30 bg-deep text-on-deep">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3">
        {c.skip}
      </a>
      <div className="wrap flex h-18 items-center gap-2">
        <a href="#main" className="me-auto flex min-h-12 items-center">
          <span className="flex items-center gap-2.5 text-lg font-semibold" dir="ltr">
            <Image src="/assets/logo-mark.png" alt="" width={40} height={31} priority />
            EgyFinance
          </span>
        </a>
        <nav className="hidden md:flex" aria-label={c.openMenu}>
          {links}
        </nav>
        <button
          type="button"
          onClick={() => useChatStore.getState().setOpen(true)}
          className="ms-3 flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 font-medium text-[#10382f] max-md:hidden"
        >
          <MessageCircle size={18} aria-hidden />
          {c.assistant}
        </button>
        <button type="button" onClick={switchLang} lang={lang === "ar" ? "en" : "ar"} className="min-h-12 rounded-lg px-3 hover:bg-deep-2 md:ms-2">
          {c.switchLang}
        </button>
        <button type="button" onClick={toggle} aria-label={isDark ? c.toLight : c.toDark} title={isDark ? c.toLight : c.toDark} className={iconButton}>
          {isDark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? c.closeMenu : c.openMenu}
          className={`${iconButton} -me-3 md:hidden`}
        >
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>
      {open && (
        <nav id="menu" className="wrap absolute inset-x-0 top-full bg-deep pb-5 shadow-xl md:hidden">
          {links}
        </nav>
      )}
    </header>
  );
}
