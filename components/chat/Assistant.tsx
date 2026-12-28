"use client";

import { ArrowUp, MessageCircle, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "@/lib/i18n";
import { useChatStore } from "@/store/chatStore";
import type { DailyReport } from "@/types/market";

/** Bold is the only markup the model tends to send. Everything stays text, never HTML. */
const Rich = ({ text }: { text: string }) => (
  <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : part))}</>
);

export default function Assistant() {
  const { lang, c } = useCopy();
  const { isOpen, messages, setOpen, add, clear } = useChatStore();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (isOpen && !el.open) el.showModal();
    if (!isOpen && el.open) el.close();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, isOpen]);

  async function post(url: string, body: object, question: string) {
    if (busy) return;
    setBusy(true);
    add({ role: "user", content: question });
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, lang }),
      });
      if (res.status === 429) add({ role: "assistant", content: c.chatBusy });
      else if (!res.ok) add({ role: "assistant", content: c.chatError });
      else {
        const data = (await res.json()) as { message?: string } & Partial<DailyReport>;
        add({ role: "assistant", content: data.message ?? data.summary ?? c.chatError, points: data.points });
      }
    } catch {
      add({ role: "assistant", content: c.chatError });
    } finally {
      setBusy(false);
    }
  }

  const ask = (question: string) => {
    const message = question.trim();
    if (!message || busy) return;
    setInput("");
    const history = messages.map((m) => ({ role: m.role, content: [m.content, ...(m.points ?? [])].join("\n") }));
    void post("/api/ai-chat", { message, history }, message);
  };

  const icon = "grid size-11 place-items-center rounded-lg hover:bg-deep-2";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={c.assistant}
        className="fixed end-4 bottom-4 z-20 grid size-14 place-items-center rounded-full border border-deep-line bg-deep text-gold shadow-lg md:hidden"
      >
        <MessageCircle size={22} aria-hidden />
      </button>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        aria-labelledby="assistant-title"
        className="assistant fixed ms-auto me-0 mt-auto mb-0 h-[88dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-2xl bg-paper text-ink sm:me-6 sm:mb-6 sm:h-[min(44rem,88dvh)] sm:w-108 sm:rounded-2xl"
      >
        <div className="flex h-full flex-col">
          <header className="on-deep flex items-center gap-1 bg-deep py-2 ps-5 pe-2 text-on-deep">
            <h2 id="assistant-title" className="me-auto font-medium">{c.assistantTitle}</h2>
            {messages.length > 0 && (
              <button type="button" onClick={clear} disabled={busy} aria-label={c.clear} title={c.clear} className={icon}>
                <Trash2 size={18} aria-hidden />
              </button>
            )}
            <button type="button" onClick={() => setOpen(false)} aria-label={c.close} title={c.close} className={icon}>
              <X size={20} aria-hidden />
            </button>
          </header>

          <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5" aria-live="polite">
            <p className="text-soft">{c.assistantIntro}</p>
            {messages.length === 0 && (
              <div className="grid justify-items-start gap-2">
                <button type="button" onClick={() => void post("/api/ai-summary", {}, c.report)} className="min-h-11 rounded-lg bg-accent px-4 font-medium text-sheet">
                  {c.report}
                </button>
                {c.suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="min-h-11 rounded-lg border border-control px-4 text-start hover:bg-accent-soft">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} dir="auto" className={m.role === "user" ? "ms-auto w-fit max-w-[85%] rounded-2xl bg-accent-soft px-4 py-2.5" : "whitespace-pre-line"}>
                <Rich text={m.content} />
                {m.points && m.points.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 ps-5">
                    {m.points.map((p) => <li key={p}><Rich text={p} /></li>)}
                  </ul>
                )}
              </div>
            ))}
            {busy && <p className="waiting w-fit px-3 text-soft">{c.thinking}</p>}
            <div ref={end} />
          </div>

          <form
            className="flex items-end gap-2 border-t border-line bg-sheet p-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <label className="flex-1">
              <span className="sr-only">{c.ask}</span>
              <textarea
                className="field field-sizing-content block max-h-32 resize-none py-2.5"
                rows={1}
                maxLength={1000}
                dir="auto"
                placeholder={c.ask}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
              />
            </label>
            <button type="submit" disabled={busy || !input.trim()} aria-label={c.send} title={c.send} className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent text-sheet disabled:opacity-45">
              <ArrowUp size={20} aria-hidden />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
