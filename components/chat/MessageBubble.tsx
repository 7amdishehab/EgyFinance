"use client";

import { motion } from "framer-motion";
import type { ChatMessage } from "@/store/chatStore";

interface MessageBubbleProps {
  message: ChatMessage;
  lang: "ar" | "en";
}

/* Parse **bold** text */
function parseBold(text: string): React.ReactNode[] {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  );
}

/* Parse a single line → React nodes (bold support) */
function parseLine(line: string, key: number): React.ReactNode {
  // Numbered list item: "1. text" or "٢. text"
  const numberedMatch = line.match(/^(\d+|[٠-٩]+)\.\s+(.+)/);
  if (numberedMatch) {
    return (
      <div
        key={key}
        style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 2 }}
      >
        <span style={{ minWidth: 20, fontWeight: 700, opacity: 0.7 }}>
          {numberedMatch[1]}.
        </span>
        <span>{parseBold(numberedMatch[2])}</span>
      </div>
    );
  }
  return <span key={key}>{parseBold(line)}</span>;
}

/* Parse full message content */
function parseContent(content: string): React.ReactNode {
  const lines = content.split("\n");
  return lines.map((line, i) => (
    <span key={i} style={{ display: "block" }}>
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser
          ? (isRtl ? "flex-start" : "flex-end")
          : (isRtl ? "flex-end" : "flex-start"),
        gap: 4,
        maxWidth: "88%",
        alignSelf: isUser
          ? (isRtl ? "flex-start" : "flex-end")
          : (isRtl ? "flex-end" : "flex-start"),
      }}
    >
      {/* AI label */}
      {!isUser && (
        <div
          style={{
            fontSize: 11,
            color: "var(--text-3)",
            paddingLeft: isRtl ? 0 : 4,
            paddingRight: isRtl ? 4 : 0,
          }}
        >
          EgyFinance AI
        </div>
      )}

      {/* Bubble */}
      <div
        style={{
          padding: "10px 14px",
          borderRadius: isUser
            ? (isRtl ? "18px 18px 18px 4px" : "18px 18px 4px 18px")
            : (isRtl ? "18px 4px 18px 18px" : "4px 18px 18px 18px"),
          background: isUser
            ? "linear-gradient(135deg, #D4A843, #F0C865)"
            : "var(--bg-card)",
          border: isUser
            ? "none"
            : isReport
            ? `1px solid var(--border-1);border-${isRtl ? "right" : "left"}:3px solid var(--gold)`
            : "1px solid var(--border-1)",
          borderLeft: !isUser && isReport && !isRtl ? "3px solid var(--gold)" : undefined,
          borderRight: !isUser && isReport && isRtl ? "3px solid var(--gold)" : undefined,
          color: isUser ? "#0B1120" : "var(--text-1)",
          fontSize: 13.5,
          lineHeight: 1.75,
          wordBreak: "break-word",
          direction: isRtl ? "rtl" : "ltr",
          textAlign: isRtl ? "right" : "left",
        }}
      >
        {parseContent(message.content)}
      </div>

      {/* Timestamp */}
      <div
        style={{
          fontSize: 10,
          color: "var(--text-3)",
          paddingLeft: isRtl ? 0 : 4,
          paddingRight: isRtl ? 4 : 0,
        }}
      >
        {time}
      </div>
    </motion.div>
  );
}
