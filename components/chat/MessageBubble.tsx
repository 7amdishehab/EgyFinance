"use client";

import { motion } from "framer-motion";
import type { ChatMessage } from "@/store/chatStore";
import { GeminiIcon } from "./ChatButton";

interface MessageBubbleProps {
  message: ChatMessage;
  lang: "ar" | "en";
}

/* Parse **bold** markdown */
function parseBold(text: string): React.ReactNode[] {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  );
}

/* Parse a single line */
function parseLine(line: string, key: number): React.ReactNode {
  const numberedMatch = line.match(/^(\d+|[٠-٩]+)\.\s+(.+)/);
  if (numberedMatch) {
    return (
      <div key={key} className="mb-0.5 flex items-start gap-2">
        <span className="min-w-[18px] shrink-0 font-semibold opacity-50 font-['Outfit',monospace] text-[11px] pt-[2px]">
          {numberedMatch[1]}.
        </span>
        <span>{parseBold(numberedMatch[2])}</span>
      </div>
    );
  }
  return <span key={key}>{parseBold(line)}</span>;
}

/* Render full message */
function parseContent(content: string): React.ReactNode {
  return content.split("\n").map((line, i) => (
    <span key={i} className="block leading-relaxed">
      {parseLine(line, i)}
    </span>
  ));
}

export default function MessageBubble({ message, lang }: MessageBubbleProps) {
  const isUser   = message.role === "user";
  const isRtl    = lang === "ar";
  const isReport = message.type === "report";

  const time = new Date(message.timestamp).toLocaleTimeString(
    lang === "ar" ? "ar-EG" : "en-US",
    { hour: "2-digit", minute: "2-digit" }
  );

  /* Alignment: user → opposite of reading direction */
  const alignSelf = isUser
    ? (isRtl ? "flex-start" : "flex-end")
    : (isRtl ? "flex-end"   : "flex-start");

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="flex max-w-[88%] flex-col gap-1"
      style={{ alignSelf }}
    >
      {/* AI label row */}
      {!isUser && (
        <div
          className="flex items-center gap-1.5 mb-0.5"
          style={{ justifyContent: isRtl ? "flex-end" : "flex-start" }}
        >
          <div
            className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-[rgba(212,168,67,0.2)] bg-gradient-to-br from-[rgba(212,168,67,0.15)] to-transparent"
          >
            <GeminiIcon size={10} id={`bub-${message.id}`} />
          </div>
          <span className="text-[10px] font-medium text-[color:var(--text-3)] font-['Outfit',sans-serif]">
            AI
          </span>
        </div>
      )}

      {/* Bubble */}
      <div
        className="break-words text-[13.5px] leading-[1.7]"
        style={{
          padding: isReport ? "14px 16px" : "10px 14px",
          borderRadius: isUser
            ? (isRtl ? "16px 16px 16px 4px" : "16px 16px 4px 16px")
            : (isRtl ? "16px 4px 16px 16px" : "4px 16px 16px 16px"),
          /* User bubble — solid gold gradient */
          background: isUser
            ? "linear-gradient(135deg, #C89935 0%, #D4A843 60%, #E8BC58 100%)"
            : isReport
              ? "rgba(255,255,255,0.04)"
              : "rgba(255,255,255,0.05)",
          /* AI bubble border */
          border: isUser
            ? "none"
            : isReport
              ? "1px solid rgba(212,168,67,0.18)"
              : "1px solid rgba(255,255,255,0.07)",
          /* Report: accent left/right bar */
          borderLeft:  !isUser && isReport && !isRtl ? "2px solid rgba(212,168,67,0.55)" : undefined,
          borderRight: !isUser && isReport &&  isRtl ? "2px solid rgba(212,168,67,0.55)" : undefined,
          color: isUser ? "#0C1424" : "var(--text-1)",
          direction: isRtl ? "rtl" : "ltr",
          textAlign: isRtl ? "right" : "left",
          fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
          fontWeight: isUser ? 500 : 400,
        }}
      >
        {parseContent(message.content)}
      </div>

      {/* Timestamp */}
      <div
        className="text-[9.5px] text-[color:var(--text-3)] font-['Outfit',sans-serif] tracking-wide px-0.5"
        style={{ textAlign: isUser ? (isRtl ? "left" : "right") : (isRtl ? "right" : "left") }}
      >
        {time}
      </div>
    </motion.div>
  );
}
