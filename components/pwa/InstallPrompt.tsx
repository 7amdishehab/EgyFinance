"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCopy } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const KEY = "egyfinance-pwa-dismissed";
const WEEK = 7 * 24 * 60 * 60 * 1000;

function askedRecently() {
  try {
    return Date.now() - Number(localStorage.getItem(KEY) ?? 0) < WEEK;
  } catch {
    return true;
  }
}

/** Offers to add the site to a phone's home screen, at most once a week. */
export default function InstallPrompt() {
  const { c } = useCopy();
  const [install, setInstall] = useState<BeforeInstallPromptEvent | "ios" | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});

    const installed = matchMedia("(display-mode: standalone)").matches || "standalone" in navigator && navigator.standalone === true;
    if (installed || askedRecently() || !matchMedia("(pointer: coarse)").matches) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const timer = ios ? setTimeout(() => setInstall("ios"), 20_000) : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      clearTimeout(timer);
    };
  }, []);

  if (!install) return null;

  const close = () => {
    setInstall(null);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      // Private mode: it may ask again next visit
    }
  };

  return (
    <aside aria-label={c.installTitle} className="fixed inset-x-3 bottom-20 z-20 mx-auto max-w-md rounded-2xl border border-line bg-sheet p-4 shadow-xl">
      <div className="flex gap-3">
        <Image src="/assets/icon-192.png" alt="" width={48} height={48} className="size-12 rounded-lg" />
        <div>
          <p className="font-medium">{c.installTitle}</p>
          <p className="text-sm text-soft">{install === "ios" ? c.installIos : c.installText}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        {install !== "ios" && (
          <button
            type="button"
            className="min-h-11 flex-1 rounded-lg bg-accent px-4 font-medium text-sheet"
            onClick={() => {
              void install.prompt();
              close();
            }}
          >
            {c.install}
          </button>
        )}
        <button type="button" onClick={close} className="min-h-11 flex-1 rounded-lg border border-control px-4">
          {c.notNow}
        </button>
      </div>
    </aside>
  );
}
