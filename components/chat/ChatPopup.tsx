"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { X, Trash2, BarChart2, Award, DollarSign, Newspaper, Send, Sparkles } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";
import { t } from "@/lib/i18n";
import { LottieAI } from "@/components/lottie/index";
import MessageBubble from "./MessageBubble";

/** 4-pointed Gemini star — visible on dark popup header */
function GeminiHeaderIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 2 L13.4 8.6 Q16 10 13.4 11.4 L12 18 L10.6 11.4 Q8 10 10.6 8.6Z" fill="#F0C865" />
      <path d="M2 12 L8.6 10.6 Q10 8 11.4 10.6 L18 12 L11.4 13.4 Q10 16 8.6 13.4Z" fill="#F0C865" opacity="0.8" />
      <path d="M20 4 L20.7 6.3 L23 7 L20.7 7.7 L20 10 L19.3 7.7 L17 7 L19.3 6.3Z" fill="#F0C865" opacity="0.55" />
      <path d="M4 17 L4.5 18.5 L6 19 L4.5 19.5 L4 21 L3.5 19.5 L2 19 L3.5 18.5Z" fill="#F0C865" opacity="0.4" />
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
  { icon: <BarChart2 size={12} />, labelAr: "تقرير اليوم",   labelEn: "Daily Report", msgAr: "أريد تقرير اليوم",                          msgEn: "Generate daily report" },
  { icon: <Award size={12} />,     labelAr: "أسعار الذهب",   labelEn: "Gold Prices",  msgAr: "ما هي أسعار الذهب لكل العيارات؟",           msgEn: "Show me all gold karat prices today" },
  { icon: <DollarSign size={12} />,labelAr: "العملات",        labelEn: "Currencies",   msgAr: "ما هي أسعار العملات الأجنبية مقابل الجنيه؟", msgEn: "What are the currency rates vs EGP?" },
  { icon: <Newspaper size={12} />, labelAr: "الأخبار",        labelEn: "Today News",   msgAr: "ما هي أبرز الأخبار المالية اليوم؟",          msgEn: "What are today top financial news?" },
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
      {/* Backdrop — only on mobile */}
      <motion.div
        key="chat-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
        className="chat-backdrop"
      />

      {/* Popup container — desktop: anchored bottom corner; mobile: centered */}
      <motion.div
        key="chat-popup"
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 16 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        dir={isRtl ? "rtl" : "ltr"}
        className={`chat-popup-wrap ${isRtl ? "chat-popup-rtl" : "chat-popup-ltr"}`}
        style={{
          zIndex: 999,
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(160deg, rgba(14,20,38,0.99) 0%, rgba(11,17,32,0.99) 100%)",
          border: "1px solid rgba(212,168,67,0.18)",
          borderRadius: 20,
          boxShadow: "0 24px 70px rgba(0,0,0,0.65), 0 0 0 1px rgba(212,168,67,0.05)",
          overflow: "hidden",
          backdropFilter: "blur(24px)",
        }}
      >
        {/* ── Header ── */}
        <div style={{
          padding: "0 14px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "linear-gradient(90deg, rgba(212,168,67,0.07) 0%, transparent 70%)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0, height: 60, gap: 8,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: "linear-gradient(135deg, rgba(212,168,67,0.18), rgba(212,168,67,0.06))",
              border: "1px solid rgba(212,168,67,0.28)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <GeminiHeaderIcon />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text-1)", lineHeight: 1.2 }}>EgyFinance AI</div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10B981", display: "inline-block" }} />
                <span style={{ fontSize: 10, color: "var(--text-3)", fontFamily: "'Outfit',sans-serif", letterSpacing: "0.02em" }}>
                  Gemini 2.5
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <button id="chat-clear-button" onClick={() => clear()} title={isRtl ? "مسح" : "Clear"}
              style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", padding: 7, borderRadius: 8, display: "flex", transition: "all 0.15s" }}
              onMouseEnter={(e) => { const b = e.currentTarget as HTMLElement; b.style.color = "var(--red)"; b.style.background = "rgba(239,68,68,0.08)"; }}
              onMouseLeave={(e) => { const b = e.currentTarget as HTMLElement; b.style.color = "var(--text-3)"; b.style.background = "none"; }}
            ><Trash2 size={14} /></button>
            <button id="chat-close-button" onClick={close} title={isRtl ? "إغلاق" : "Close"}
              style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", padding: 7, borderRadius: 8, display: "flex", transition: "all 0.15s" }}
              onMouseEnter={(e) => { const b = e.currentTarget as HTMLElement; b.style.color = "var(--text-1)"; b.style.background = "rgba(255,255,255,0.07)"; }}
              onMouseLeave={(e) => { const b = e.currentTarget as HTMLElement; b.style.color = "var(--text-3)"; b.style.background = "none"; }}
            ><X size={16} /></button>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div style={{ height: 46, padding: "0 10px", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: 6, overflowX: "auto", flexShrink: 0, scrollbarWidth: "none" }}>
          {QUICK_ACTIONS.map((action, i) => (
            <button key={i} onClick={() => handleQuickAction(action)} disabled={isTyping}
              style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 11px", borderRadius: 99, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-2)", fontSize: 11, cursor: isTyping ? "default" : "pointer", fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)", whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s", opacity: isTyping ? 0.5 : 1 }}
              onMouseEnter={(e) => { if (isTyping) return; const b = e.currentTarget as HTMLElement; b.style.borderColor = "rgba(212,168,67,0.4)"; b.style.color = "var(--gold)"; b.style.background = "rgba(212,168,67,0.08)"; }}
              onMouseLeave={(e) => { const b = e.currentTarget as HTMLElement; b.style.borderColor = "rgba(255,255,255,0.08)"; b.style.color = "var(--text-2)"; b.style.background = "rgba(255,255,255,0.04)"; }}
            >
              {action.icon}
              {isRtl ? action.labelAr : action.labelEn}
            </button>
          ))}
        </div>

        {/* ── Messages ── */}
        <div style={{ flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: 10 }}>
          {messages.length === 0 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "var(--text-3)", textAlign: "center", padding: "32px 20px" }}>
              <LottieAI size={72} />
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-2)" }}>{t(lang, "chat.greeting")}</div>
              <div style={{ fontSize: 12 }}>{t(lang, "chat.greetingSub")}</div>
            </div>
          )}
          {messages.map((msg) => <MessageBubble key={msg.id} message={msg} lang={lang} />)}
          {isTyping && (
            <div style={{ alignSelf: isRtl ? "flex-end" : "flex-start" }}>
              <div style={{ padding: "9px 13px", background: "var(--bg-card)", borderRadius: isRtl ? "4px 16px 16px 16px" : "16px 4px 16px 16px", border: "1px solid var(--border-1)", display: "inline-flex", gap: 5, alignItems: "center" }}>
                {[0,1,2].map(i => <span key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--gold)", display: "inline-block", animation: `chat-dot 1.2s ${i*0.2}s ease-in-out infinite` }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── Input ── */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "10px 12px", display: "flex", gap: 8, alignItems: "flex-end", background: "rgba(0,0,0,0.12)", flexShrink: 0 }}>
          <textarea ref={inputRef} id="chat-input" value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder={t(lang, "chat.placeholder")} rows={1} dir={isRtl ? "rtl" : "ltr"}
            style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 12, padding: "9px 13px", color: "var(--text-1)", fontSize: 13.5, resize: "none", outline: "none", fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)", lineHeight: 1.5, maxHeight: 100, transition: "border-color 0.15s" }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(212,168,67,0.4)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; }}
            onInput={(e) => { const el = e.currentTarget; el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 100) + "px"; }}
          />
          <motion.button id="chat-send-button" onClick={() => sendMessage(input)} disabled={!input.trim() || isTyping}
            whileHover={input.trim() && !isTyping ? { scale: 1.1 } : {}}
            whileTap={input.trim() && !isTyping ? { scale: 0.9 } : {}}
            style={{ width: 40, height: 40, borderRadius: "50%", background: !input.trim() || isTyping ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg,#D4A843,#F0C865)", border: "none", cursor: !input.trim() || isTyping ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: !input.trim() || isTyping ? "var(--text-3)" : "#0B1120", transition: "background 0.15s", boxShadow: input.trim() && !isTyping ? "0 4px 14px rgba(212,168,67,0.3)" : "none" }}
          >
            {input.trim() && !isTyping
              ? <Send size={15} style={{ transform: isRtl ? "scaleX(-1)" : "none" }} />
              : <Sparkles size={14} />
            }
          </motion.button>
        </div>

        <style>{`
          @keyframes chat-dot { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }
          ::-webkit-scrollbar { width: 0; }
        `}</style>
      </motion.div>

      {/* Responsive popup & backdrop styles */}
      <style>{`
        /* BACKDROP — only on mobile */
        .chat-backdrop {
          display: none;
          position: fixed;
          inset: 0;
          z-index: 998;
          background: rgba(0,0,0,0.55);
          backdrop-filter: blur(5px);
        }
        @media (max-width: 767px) {
          .chat-backdrop { display: block; }
        }

        /* DESKTOP — anchored near the FAB button */
        .chat-popup-wrap {
          position: fixed;
          width: 420px;
          max-width: calc(100vw - 40px);
          height: 580px;
          max-height: calc(100svh - 130px);
        }
        .chat-popup-ltr {
          bottom: 100px;
          right: 24px;
        }
        .chat-popup-rtl {
          bottom: 100px;
          left: 24px;
        }

        /* MOBILE — centered, taller */
        @media (max-width: 767px) {
          .chat-popup-wrap {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            right: auto !important;
            bottom: auto !important;
            transform: translate(-50%, -50%) !important;
            width: calc(100vw - 24px) !important;
            height: calc(100svh - 80px) !important;
            max-height: calc(100svh - 80px) !important;
            border-radius: 20px !important;
          }
        }
      `}</style>
    </>
  );
}
