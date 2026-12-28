"use client";

import { useCopy } from "@/lib/i18n";

const SOURCES = [
  ["goldpricez.com", "https://goldpricez.com/eg/gram"],
  ["ExchangeRate-API", "https://www.exchangerate-api.com"],
  ["Yahoo Finance", "https://finance.yahoo.com"],
  ["Google News", "https://news.google.com"],
];

export default function Footer() {
  const { c } = useCopy();
  const link = "inline-flex min-h-11 items-center underline decoration-deep-line underline-offset-4 hover:decoration-gold";

  return (
    <footer className="on-deep bg-deep text-on-deep-2">
      <div className="wrap grid gap-8 pt-12 pb-28 md:grid-cols-[1.4fr_1fr] md:pb-12">
        <div>
          <p className="max-w-[52ch] text-on-deep">{c.footerNote}</p>
          <a href="https://hamdi-shehab.vercel.app" className={`${link} mt-4`}>
            {c.builtBy}
          </a>
        </div>
        <div>
          <h2 className="font-medium text-on-deep">{c.sources}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {SOURCES.map(([name, url]) => (
              <li key={name}>
                <a href={url} className={link} dir="ltr">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
