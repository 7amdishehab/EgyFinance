"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Trash2, BarChart2, Award, DollarSign, Newspaper } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";
import { t } from "@/lib/i18n";
import { LottieAI } from "@/components/lottie/index";
import MessageBubble from "./MessageBubble";

interface QuickAction {
  icon: React.ReactNode;
  labelAr: string;
  labelEn: string;
  msgAr: string;
  msgEn: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: <BarChart2 size={13} />,
    labelAr: "تقرير اليوم",
    labelEn: "Daily Report",
    msgAr: "أريد تقرير اليوم",
    msgEn: "Generate daily report",
  },
  {
    icon: <Award size={13} />,
    labelAr: "سعر الذهب",
    labelEn: "Gold Price",
    msgAr: "ما هو سعر الذهب اليوم؟",
    msgEn: "What is the gold price today?",
  },
  {
    icon: <DollarSign size={13} />,
    labelAr: "سعر الدولار",
    labelEn: "Dollar Rate",
    msgAr: "ما هو سعر الدولار اليوم؟",
    msgEn: "What is the dollar rate today?",
  },
  {
    icon: <Newspaper size={13} />,
    labelAr: "أخبار اليوم",
    labelEn: "Today's News",
    msgAr: "ما هي أبرز الأخبار المالية اليوم؟",
    msgEn: "What are today's top financial news?",
  },
];

export default function ChatPopup() {
  const { messages, isTyping, addMessage, setTyping, close, clear } = useChatStore();
  const lang   = useLangStore((s) => s.lang);
  const market = useMarketStore();
  const isRtl  = lang === "ar";

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Greeting on first open
  useEffect(() => {
    if (messages.length === 0) {
      addMessage({
        role: "assistant",
        content: `${t(lang, "chat.greeting")}\n${t(lang, "chat.greetingSub")}`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    addMessage({ role: "user", content: trimmed });
    setInput("");
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
    setTyping(true);

    try {
      const { goldData, silverData, currencyData, stocksData, newsData } = market;
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          marketContext: {
            gold: goldData,
            silver: silverData,
            currency: currencyData,
            stocks: stocksData,
            news: newsData?.slice(0, 3).map((n) => n.title),
          },
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        addMessage({
          role: "assistant",
          content: data.message ?? t(lang, "chat.errorMsg"),
        });
      } else {
        addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
      }
    } catch {
      addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
    } finally {
      setTyping(false);
    }
  }

  async function sendDailyReport() {
    const msgText = isRtl ? "أريد تقرير اليوم" : "Generate daily report";
    addMessage({ role: "user", content: msgText });
    setTyping(true);

    try {
      const { goldData, silverData, currencyData, stocksData, newsData } = market;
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

      if (res.ok) {
        const data = await res.json();
        const report = isRtl
          ? (data.summaryAr ?? data.message ?? t(lang, "chat.errorMsg"))
          : (data.summaryEn ?? data.message ?? t(lang, "chat.errorMsg"));
        addMessage({ role: "assistant", content: report, type: "report" });
      } else {
        addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
      }
    } catch {
      addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
    } finally {
      setTyping(false);
    }
  }

  function handleQuickAction(action: QuickAction) {
    if (isTyping) return;
    const isReport = action.msgEn === "Generate daily report";
    if (isReport) {
      sendDailyReport();
    } else {
      sendMessage(isRtl ? action.msgAr : action.msgEn);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <motion.div
      key="chat-popup"
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      dir={isRtl ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        bottom: 100,
        [isRtl ? "left" : "right"]: 28,
        zIndex: 999,
        width: 420,
        maxWidth: "calc(100vw - 32px)",
        height: 580,
        maxHeight: "calc(100vh - 120px)",
        display: "flex",
        flexDirection: "column",
        background: "rgba(11,17,32,0.97)",
        border: "1px solid rgba(212,168,67,0.2)",
        borderRadius: 24,
        boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        overflow: "hidden",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* ── Header ───────────────────────────────────────────────── */}
      <div
        style={{
          height: 58,
          padding: "0 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
          gap: 8,
        }}
      >
        {/* Left: LottieAI + name + badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LottieAI size={36} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text-1)" }}>
              EgyFinance AI
            </div>
            <span
              className="badge badge-gold"
              style={{ fontSize: 10, padding: "1px 8px", display: "inline-block" }}
            >
              Gemini
            </span>
          </div>
        </div>

        {/* Right: minimize + clear */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button
            id="chat-clear-button"
            onClick={() => { clear(); }}
            title={isRtl ? "مسح المحادثة" : "Clear chat"}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-3)",
              cursor: "pointer",
              padding: 6,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              transition: "color var(--t-fast)",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--red)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-3)")}
          >
            <Trash2 size={16} />
          </button>
          <button
            id="chat-close-button"
            onClick={close}
            title={isRtl ? "تصغير" : "Minimize"}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-3)",
              cursor: "pointer",
              padding: 6,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              transition: "color var(--t-fast)",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-1)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-3)")}
          >
            <ChevronDown size={18} />
          </button>
        </div>
      </div>

      {/* ── Quick Actions ─────────────────────────────────────────── */}
      <div
        style={{
          height: 46,
          padding: "0 12px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          overflowX: "auto",
          flexShrink: 0,
          scrollbarWidth: "none",
        }}
      >
        {QUICK_ACTIONS.map((action, i) => (
          <button
            key={i}
            onClick={() => handleQuickAction(action)}
            disabled={isTyping}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "5px 12px",
              borderRadius: 99,
              background: "var(--bg-card)",
              border: "1px solid var(--border-1)",
              color: "var(--text-2)",
              fontSize: 12,
              cursor: isTyping ? "default" : "pointer",
              fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
              whiteSpace: "nowrap",
              flexShrink: 0,
              transition: "border-color var(--t-fast), color var(--t-fast), background var(--t-fast)",
              opacity: isTyping ? 0.5 : 1,
            }}
            onMouseEnter={(e) => {
              if (isTyping) return;
              const b = e.currentTarget as HTMLButtonElement;
              b.style.borderColor = "var(--border-gold)";
              b.style.color = "var(--gold)";
              b.style.background = "rgba(212,168,67,0.08)";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget as HTMLButtonElement;
              b.style.borderColor = "var(--border-1)";
              b.style.color = "var(--text-2)";
              b.style.background = "var(--bg-card)";
            }}
          >
            {action.icon}
            {isRtl ? action.labelAr : action.labelEn}
          </button>
        ))}
      </div>

      {/* ── Messages Area ─────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {/* Empty state */}
        {messages.length === 0 && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              color: "var(--text-3)",
              textAlign: "center",
              padding: "40px 20px",
            }}
          >
            <LottieAI size={80} />
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-2)" }}>
              {t(lang, "chat.greeting")}
            </div>
            <div style={{ fontSize: 13 }}>
              {t(lang, "chat.greetingSub")}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} lang={lang} />
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div style={{ alignSelf: isRtl ? "flex-end" : "flex-start" }}>
            <div
              style={{
                padding: "10px 14px",
                background: "var(--bg-card)",
                borderRadius: isRtl ? "4px 18px 18px 18px" : "18px 4px 18px 18px",
                border: "1px solid var(--border-1)",
                display: "inline-flex",
                gap: 5,
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--gold)",
                    display: "inline-block",
                    animation: `chat-typing-dot 1.2s ${i * 0.2}s ease-in-out infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Input ────────────────────────────────────────────────── */}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "12px",
          display: "flex",
          gap: 10,
          alignItems: "flex-end",
          background: "rgba(0,0,0,0.2)",
          flexShrink: 0,
        }}
      >
        <textarea
          ref={inputRef}
          id="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t(lang, "chat.placeholder")}
          rows={1}
          dir={isRtl ? "rtl" : "ltr"}
          style={{
            flex: 1,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 14,
            padding: "10px 14px",
            color: "var(--text-1)",
            fontSize: 14,
            resize: "none",
            outline: "none",
            fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
            lineHeight: 1.5,
            maxHeight: 120,
            transition: "border-color var(--t-fast)",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.4)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = "auto";
            el.style.height = Math.min(el.scrollHeight, 120) + "px";
          }}
        />
        <motion.button
          id="chat-send-button"
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isTyping}
          whileHover={input.trim() && !isTyping ? { scale: 1.08 } : {}}
          whileTap={input.trim() && !isTyping ? { scale: 0.92 } : {}}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background:
              !input.trim() || isTyping
                ? "rgba(255,255,255,0.06)"
                : "linear-gradient(135deg, #D4A843, #F0C865)",
            border: "none",
            cursor: !input.trim() || isTyping ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: !input.trim() || isTyping ? "var(--text-3)" : "#0B1120",
            transition: "background var(--t-fast)",
            fontSize: 18,
          }}
        >
          ↑
        </motion.button>
      </div>

      <style>{`
        @keyframes chat-typing-dot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1);   opacity: 1;   }
        }
        ::-webkit-scrollbar { width: 0; }
      `}</style>
    </motion.div>
  );
}
