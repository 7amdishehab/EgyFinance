"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Trash2,
  BarChart2,
  Award,
  DollarSign,
  Newspaper,
  Send,
  ArrowUp,
  Bot,
} from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";
import { t } from "@/lib/i18n";
import MessageBubble from "./MessageBubble";
import { GeminiIcon } from "./ChatButton";

interface QuickAction {
  icon: React.ReactNode;
  labelAr: string;
  labelEn: string;
  msgAr: string;
  msgEn: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: <BarChart2 size={12} />,
    labelAr: "تقرير اليوم",
    labelEn: "Daily Report",
    msgAr: "أريد تقرير اليوم",
    msgEn: "Generate daily report",
  },
  {
    icon: <Award size={12} />,
    labelAr: "أسعار الذهب",
    labelEn: "Gold Prices",
    msgAr: "ما هي أسعار الذهب لكل العيارات؟",
    msgEn: "Show me all gold karat prices today",
  },
  {
    icon: <DollarSign size={12} />,
    labelAr: "أسعار العملات",
    labelEn: "Currencies",
    msgAr: "ما هي أسعار العملات الأجنبية مقابل الجنيه؟",
    msgEn: "What are the currency rates vs EGP?",
  },
  {
    icon: <Newspaper size={12} />,
    labelAr: "آخر الأخبار",
    labelEn: "Today News",
    msgAr: "ما هي أبرز الأخبار المالية اليوم؟",
    msgEn: "What are today top financial news?",
  },
];

export default function ChatPopup() {
  const { messages, isTyping, addMessage, setTyping, close, clear } =
    useChatStore();
  const lang = useLangStore((s) => s.lang);
  const market = useMarketStore();
  const isRtl = lang === "ar";

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const greetedRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    // Guard against React Strict Mode double-invoke
    if (messages.length === 0 && !greetedRef.current) {
      greetedRef.current = true;
      addMessage({
        role: "assistant",
        content: `${t(lang, "chat.greeting")}\n${t(lang, "chat.greetingSub")}`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) return;
      addMessage({ role: "user", content: trimmed });
      setInput("");
      if (inputRef.current) inputRef.current.style.height = "auto";
      setTyping(true);
      try {
        const { goldData, silverData, currencyData, stocksData, newsData } =
          market;
        const res = await fetch("/api/ai-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            lang,
            marketContext: {
              gold: goldData,
              silver: silverData,
              currency: currencyData,
              stocks: stocksData,
              news: newsData?.slice(0, 3).map((n) => n.title),
            },
            history: messages
              .slice(-8)
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = res.ok ? await res.json() : null;
        addMessage({
          role: "assistant",
          content: data?.message ?? t(lang, "chat.errorMsg"),
        });
      } catch {
        addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
      } finally {
        setTyping(false);
      }
    },
    [addMessage, isTyping, lang, market, messages, setTyping],
  );

  const sendDailyReport = useCallback(async () => {
    const msgText = isRtl ? "أريد تقرير اليوم" : "Generate daily report";
    addMessage({ role: "user", content: msgText });
    setTyping(true);
    try {
      const { goldData, silverData, currencyData, stocksData, newsData } =
        market;
      const res = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gold: goldData,
          silver: silverData,
          currency: currencyData,
          stocks: stocksData,
          news: newsData,
          lang,
        }),
      });
      const data = res.ok ? await res.json() : null;
      const report = isRtl
        ? (data?.summaryAr ?? data?.message ?? t(lang, "chat.errorMsg"))
        : (data?.summaryEn ?? data?.message ?? t(lang, "chat.errorMsg"));
      addMessage({ role: "assistant", content: report, type: "report" });
    } catch {
      addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
    } finally {
      setTyping(false);
    }
  }, [addMessage, isRtl, lang, market, setTyping]);

  function handleQuickAction(action: QuickAction) {
    if (isTyping) return;
    if (action.msgEn === "Generate daily report") sendDailyReport();
    else sendMessage(isRtl ? action.msgAr : action.msgEn);
  }

  const canSend = input.trim().length > 0 && !isTyping;

  return (
    <>
      {/* Mobile backdrop */}
      <motion.div
        key="chat-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={close}
        className="chat-backdrop"
      />

      {/* ── Chat Window ── */}
      <motion.div
        key="chat-popup"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
        dir={isRtl ? "rtl" : "ltr"}
        className={`chat-popup-wrap z-[999] flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] shadow-[0_24px_64px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.03)] ${isRtl ? "chat-popup-rtl" : "chat-popup-ltr"}`}
        style={{
          background: "rgba(10,15,28,0.98)",
          backdropFilter: "blur(32px)",
        }}
      >
        {/* ── Header ── */}
        <div className="flex h-[58px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-4">
          {/* Left: avatar + name */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[rgba(212,168,67,0.25)] bg-gradient-to-br from-[rgba(212,168,67,0.15)] to-[rgba(139,92,246,0.1)]">
              <GeminiIcon size={20} id="popup-hdr" />
              {/* Online dot */}
              <span
                className="absolute -bottom-0.5 block h-2.5 w-2.5 rounded-full border-2 border-[rgba(10,15,28,1)] bg-[#10B981]"
                style={{ [isRtl ? "left" : "right"]: -1 }}
              />
            </div>
            <div>
              <div className="text-[13.5px] font-bold leading-none text-[color:var(--text-1)]">
                EgyFinance AI
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                <span className="text-[10.5px] font-medium text-[#10B981]">
                  {isRtl ? "متصل الآن" : "Online"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-1">
            <button
              id="chat-clear-button"
              onClick={() => clear()}
              title={isRtl ? "مسح المحادثة" : "Clear"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-[color:var(--text-3)] transition-all hover:bg-[rgba(239,68,68,0.1)] hover:text-[color:var(--red)]"
            >
              <Trash2 size={14} />
            </button>
            <button
              id="chat-close-button"
              onClick={close}
              title={isRtl ? "إغلاق" : "Close"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-[color:var(--text-3)] transition-all hover:bg-white/[0.07] hover:text-[color:var(--text-1)]"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* ── Quick chips ── */}
        <div
          className="flex shrink-0 items-center gap-2 overflow-x-auto px-4 py-2.5 border-b border-white/[0.04]"
          style={{ scrollbarWidth: "none" }}
        >
          {QUICK_ACTIONS.map((action, i) => (
            <button
              key={i}
              onClick={() => handleQuickAction(action)}
              disabled={isTyping}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-[11.5px] font-medium text-[color:var(--text-2)] transition-all hover:border-[rgba(212,168,67,0.25)] hover:bg-[rgba(212,168,67,0.07)] hover:text-[color:var(--gold)] ${isTyping ? "opacity-40 cursor-default pointer-events-none" : ""} ${isRtl ? "font-ar" : ""}`}
              style={{ whiteSpace: "nowrap" }}
            >
              <span className="opacity-70">{action.icon}</span>
              {isRtl ? action.labelAr : action.labelEn}
            </button>
          ))}
        </div>

        {/* ── Messages ── */}
        <div
          className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
          style={{ scrollbarWidth: "none" }}
        >
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(212,168,67,0.2)] bg-gradient-to-br from-[rgba(212,168,67,0.1)] to-[rgba(139,92,246,0.07)]">
                <GeminiIcon size={32} id="empty" />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[color:var(--text-1)]">
                  {t(lang, "chat.greeting")}
                </div>
                <div className="mt-1 text-[13px] leading-relaxed text-[color:var(--text-3)]">
                  {t(lang, "chat.greetingSub")}
                </div>
              </div>
            </div>
          )}

          {/* Messages list */}
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} lang={lang} />
          ))}

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18 }}
                className={`flex items-end gap-2 ${isRtl ? "self-end flex-row-reverse" : "self-start"}`}
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[rgba(212,168,67,0.15)] bg-gradient-to-br from-[rgba(212,168,67,0.1)] to-transparent">
                  <Bot size={12} className="text-[color:var(--gold)]" />
                </div>
                <div
                  className="flex items-center gap-1 rounded-[14px] border border-white/[0.06] bg-white/[0.04] px-4 py-3"
                  style={{
                    borderRadius: isRtl
                      ? "14px 4px 14px 14px"
                      : "4px 14px 14px 14px",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="block h-[5px] w-[5px] rounded-full bg-[color:var(--gold)]"
                      style={{
                        animation: `chatDot 1.2s ${i * 0.2}s ease-in-out infinite`,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>

        {/* ── Input bar ── */}
        <div className="shrink-0 border-t border-white/[0.06] p-3">
          <div className="flex items-end gap-2 rounded-[14px] border border-white/[0.09] bg-white/[0.04] px-3 py-2 focus-within:border-[rgba(212,168,67,0.35)] transition-colors duration-200">
            <textarea
              ref={inputRef}
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={t(lang, "chat.placeholder")}
              rows={1}
              dir={isRtl ? "rtl" : "ltr"}
              className="flex-1 resize-none bg-transparent text-[13.5px] leading-[1.55] text-[color:var(--text-1)] outline-none placeholder:text-[color:var(--text-3)]"
              style={{
                fontFamily:
                  lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
                maxHeight: 100,
              }}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 100) + "px";
              }}
            />
            <motion.button
              id="chat-send-button"
              onClick={() => sendMessage(input)}
              disabled={!canSend}
              whileHover={canSend ? { scale: 1.08 } : {}}
              whileTap={canSend ? { scale: 0.9 } : {}}
              className="mb-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] transition-all duration-200"
              style={{
                background: canSend
                  ? "linear-gradient(135deg, #D4A843 0%, #F0C865 100%)"
                  : "rgba(255,255,255,0.06)",
                color: canSend ? "#0B1120" : "var(--text-3)",
                cursor: canSend ? "pointer" : "default",
                boxShadow: canSend ? "0 2px 12px rgba(212,168,67,0.3)" : "none",
              }}
            >
              {canSend ? (
                <ArrowUp
                  size={14}
                  strokeWidth={2.5}
                  style={{ transform: isRtl ? "rotate(0deg)" : "rotate(0deg)" }}
                />
              ) : (
                <Send size={13} />
              )}
            </motion.button>
          </div>
          {/* Hint */}
          <p className="mt-1.5 px-1 text-center text-[10.5px] text-[color:var(--text-3)]">
            {isRtl
              ? "اضغط Enter للإرسال • Shift+Enter لسطر جديد"
              : "Enter to send • Shift+Enter for new line"}
          </p>
        </div>

        <style>{`
          @keyframes chatDot {
            0%, 80%, 100% { transform: scale(0.55); opacity: 0.4; }
            40%            { transform: scale(1);    opacity: 1; }
          }
          ::-webkit-scrollbar { width: 0; }
        `}</style>
      </motion.div>

      {/* Responsive layout */}
      <style>{`
        .chat-backdrop {
          display: none;
          position: fixed;
          inset: 0;
          z-index: 998;
          background: rgba(0,0,0,0.55);
          backdrop-filter: blur(4px);
        }
        @media (max-width: 767px) { .chat-backdrop { display: block; } }

        .chat-popup-wrap {
          position: fixed;
          width: 420px;
          max-width: calc(100vw - 32px);
          height: 580px;
          max-height: calc(100svh - 120px);
        }
        .chat-popup-ltr { bottom: 100px; right: 20px; }
        .chat-popup-rtl { bottom: 100px; left: 20px; }

        @media (max-width: 767px) {
          .chat-popup-wrap {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            right: auto !important;
            bottom: auto !important;
            transform: translate(-50%, -50%) !important;
            width: calc(100vw - 16px) !important;
            height: calc(100svh - 48px) !important;
            max-height: calc(100svh - 48px) !important;
            border-radius: 18px !important;
          }
        }
      `}</style>
    </>
  );
}
