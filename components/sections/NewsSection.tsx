"use client";

import { Section, Unavailable, Waiting } from "@/components/ui/Section";
import { ago } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { useMarketStore } from "@/store/marketStore";

export default function NewsSection() {
  const { lang, c } = useCopy();
  const data = useMarketStore((s) => s.news);
  const failed = useMarketStore((s) => s.failed.news);

  return (
    <div className="border-t border-line bg-sheet">
      <Section id="news" title={c.newsTitle} sub={c.newsSub}>
        {data ? (
          <ul className="grid gap-x-16 md:grid-cols-2">
            {data.items.map((item, i) => (
              <li key={item.url} className={`border-t border-line ${i === 0 ? "md:col-span-2" : ""}`}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block py-5">
                  <h3 className={`max-w-[60ch] font-medium group-hover:underline group-hover:underline-offset-4 ${i === 0 ? "text-2xl md:text-3xl" : "text-lg"}`} dir="auto">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex gap-4 text-sm text-soft">
                    <span className="text-ink">{item.source}</span>
                    <time dateTime={item.publishedAt}>{ago(item.publishedAt, lang)}</time>
                  </p>
                </a>
              </li>
            ))}
          </ul>
        ) : failed ? (
          <Unavailable what={c.what.news} resources={["news"]} />
        ) : (
          <Waiting rows={4} />
        )}
      </Section>
    </div>
  );
}
