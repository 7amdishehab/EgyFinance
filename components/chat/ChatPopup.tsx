"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { X, Trash2, BarChart2, Award, DollarSign, Newspaper, Send } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";
import { t } from "@/lib/i18n";
import { LottieAI } from "@/components/lottie/index";
import MessageBubble from "./MessageBubble";

function GeminiIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 2C12 2 14.5 7.5 19 9C14.5 10.5 12 16 12 16C12 16 9.5 10.5 5 9C9.5 7.5 12 2 12 2Z" fill="url(#gp1)" />
      <path d="M19 2C19 2 20.2 4.3 22 5C20.2 5.7 19 8 19 8C19 8 17.8 5.7 16 5C17.8 4.3 19 2 19 2Z" fill="url(#gp2)" opacity="0.7" />
      <path d="M5 14C5 14 6.2 16.3 8 17C6.2 17.7 5 20 5 20C5 20 3.8 17.7 2 17C3.8 16.3 5 14 5 14Z" fill="url(#gp2)" opacity="0.6" />
      <defs>
        <linearGradient id="gp1" x1="5" y1="2" x2="19" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0C865" /><stop offset="1" stopColor="#D4A843" />
        </linearGradient>
        <linearGradient id="gp2" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0C865" /><stop offset="1" stopColor="#D4A843" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface QuickAction {
  icon: React.ReactNode;
  labelAr: string;
  labelEn: string;
  msgAr: string;
  msgEn: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { icon: <BarChart2 size={13} />, labelAr: "تقرير اليوم", labelEn: "Daily Report", msgAr: "أريد تقرير اليوم", msgEn: "Generate daily report" },
  { icon: <Award size={13} />, labelAr: "سعر الذهب", labelEn: "Gold Price", msgAr: "ما هي أسعار الذهب لكل العيارات؟", msgEn: "Show me all gold karat prices today" },
  { icon: <DollarSign size={13} />, labelAr: "أسعار العملات", labelEn: "Currencies", msgAr: "ما هي أسعار العملات الأجنبية مقابل الجنيه؟", msgEn: "What are the currency rates vs EGP?" },
  { icon: <Newspaper size={13} />, labelAr: "أخبار اليوم", labelEn: "Today News", msgAr: "ما هي أبرز الأخبار المالية اليوم؟", msgEn: "What are today top financial news?" },
];

export default function ChatPopup() {
  const { messages, isTyping, addMessage, setTyping, close, clear } = useChatStore();
  const lang   = useLangStore((s) => s.lang);
  const market = useMarketStore();
  const isRtl  = lang === "ar";

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (messages.length === 0) {
      addMessage({ role: "assistant", content: `${t(lang, "chat.greeting")}\n${t(lang, "chat.greetingSub")}` });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    addMessage({ role: "user", content: trimmed });
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setTyping(true);

    try {
      const { goldData, silverData, currencyData, stocksData, newsData } = market;
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          marketContext: { gold: goldData, silver: silverData, currency: currencyData, stocks: stocksData, news: newsData?.slice(0, 3).map((n) => n.title) },
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = res.ok ? await res.json() : null;
      addMessage({ role: "assistant", content: data?.message ?? t(lang, "chat.errorMsg") });
    } catch {
      addMessage({ role: "assistant", content: t(lang, "chat.errorMsg") });
    } finally {
      setTyping(false);
    }
  }, [addMessage, isTyping, lang, market, messages, setTyping]);

  const sendDailyReport = useCallback(async () => {
    const msgText = isRtl ? "أريد تقرير اليوم" : "Generate daily report";
    addMessage({ role: "user", content: msgText });
    setTyping(true);
    try {
      const { goldData, silverData, currencyData, stocksData, newsData } = market;
      const res = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gold: goldData, silver: silverData, currency: currencyData, stocks: stocksData, news: newsData, lang }),
      });
      const data = res.ok ? await res.json() : null;
      const report = isRtl ? (data?.summaryAr ?? data?.message ?? t(lang, "chat.errorMsg")) : (data?.summaryEn ?? data?.message ?? t(lang, "chat.errorMsg"));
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

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="chat-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 998,
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(6px)",
        }}
      />

      {/* Popup — centered */}
      <motion.div
        key="chat-popup"
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
        dir={isRtl ? "rtl" : "ltr"}
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 999,
          width: 480,
          maxWidth: "calc(100vw - 32px)",
          height: 620,
          maxHeight: "calc(100svh - 48px)",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(160deg, rgba(15,22,38,0.99) 0%, rgba(11,17,32,0.99) 100%)",
          border: "1px solid rgba(212,168,67,0.2)",
          borderRadius: 24,
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(212,168,67,0.06), inset 0 1px 0 rgba(255,255,255,0.04)",
          overflow: "hidden",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            padding: "0 16px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: "linear-gradient(90deg, rgba(212,168,67,0.06) 0%, transparent 60%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            height: 64,
            gap: 8,
          }}
        >
          {/* AI Identity */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg, rgba(212,168,67,0.15), rgba(212,168,67,0.05))",
                border: "1px solid rgba(212,168,67,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GeminiIcon size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-1)", lineHeight: 1.2 }}>
                EgyFinance AI
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", display: "inline-block", boxShadow: "0 0 5px #10B981" }} />
                <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "'Outfit',sans-serif" }}>
                  Powered by Gemini
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <button
              id="chat-clear-button"
              onClick={() => { clear(); }}
              title={isRtl ? "مسح المحادثة" : "Clear chat"}
              style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", padding: 8, borderRadius: 8, display: "flex", alignItems: "center", transition: "color var(--t-fast), background var(--t-fast)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--red)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.08)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-3)"; (e.currentTarget as HTMLButtonElement).style.background = "none"; }}
            >
              <Trash2 size={15} />
            </button>
            <button
              id="chat-close-button"
              onClick={close}
              title={isRtl ? "إغلاق" : "Close"}
              style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", padding: 8, borderRadius: 8, display: "flex", alignItems: "center", transition: "color var(--t-fast), background var(--t-fast)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-1)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-3)"; (e.currentTarget as HTMLButtonElement).style.background = "none"; }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div
          style={{
            height: 50,
            padding: "0 12px",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
            display: "flex",
            alignItems: "center",
            gap: 6,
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
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "var(--text-2)",
                fontSize: 12,
                cursor: isTyping ? "default" : "pointer",
                fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
                whiteSpace: "nowrap",
                flexShrink: 0,
                transition: "all 0.18s ease",
                opacity: isTyping ? 0.5 : 1,
              }}
              onMouseEnter={(e) => {
                if (isTyping) return;
                const b = e.currentTarget as HTMLButtonElement;
                b.style.borderColor = "rgba(212,168,67,0.4)";
                b.style.color = "var(--gold)";
                b.style.background = "rgba(212,168,67,0.08)";
              }}
              onMouseLeave={(e) => {
                const b = e.currentTarget as HTMLButtonElement;
                b.style.borderColor = "rgba(255,255,255,0.08)";
                b.style.color = "var(--text-2)";
                b.style.background = "rgba(255,255,255,0.04)";
              }}
            >
              {action.icon}
              {isRtl ? action.labelAr : action.labelEn}
            </button>
          ))}
        </div>

        {/* ── Messages Area ── */}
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
          {messages.length === 0 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "var(--text-3)", textAlign: "center", padding: "40px 20px" }}>
              <LottieAI size={80} />
              <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-2)" }}>{t(lang, "chat.greeting")}</div>
              <div style={{ fontSize: 13 }}>{t(lang, "chat.greetingSub")}</div>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} lang={lang} />
          ))}

          {isTyping && (
            <div style={{ alignSelf: isRtl ? "flex-end" : "flex-start" }}>
              <div style={{ padding: "10px 14px", background: "var(--bg-card)", borderRadius: isRtl ? "4px 18px 18px 18px" : "18px 4px 18px 18px", border: "1px solid var(--border-1)", display: "inline-flex", gap: 5, alignItems: "center" }}>
                {[0, 1, 2].map((i) => (
                  <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--gold)", display: "inline-block", animation: `chat-typing-dot 1.2s ${i * 0.2}s ease-in-out infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── Input ── */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.06)",
            padding: "12px 14px",
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
            background: "rgba(0,0,0,0.15)",
            flexShrink: 0,
          }}
        >
          <textarea
            ref={inputRef}
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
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
              transition: "border-color 0.15s",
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
            whileHover={input.trim() && !isTyping ? { scale: 1.1 } : {}}
            whileTap={input.trim() && !isTyping ? { scale: 0.9 } : {}}
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: !input.trim() || isTyping ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg, #D4A843, #F0C865)",
              border: "none",
              cursor: !input.trim() || isTyping ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              color: !input.trim() || isTyping ? "var(--text-3)" : "#0B1120",
              transition: "background 0.15s",
              boxShadow: input.trim() && !isTyping ? "0 4px 12px rgba(212,168,67,0.3)" : "none",
            }}
          >
            <Send size={16} style={{ transform: isRtl ? "scaleX(-1)" : "none" }} />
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
    </>
  );
}
