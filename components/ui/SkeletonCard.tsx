"use client";

import React from "react";

export default function SkeletonCard({ height = 160, style }: { height?: number; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-1)",
        borderRadius: "var(--r-lg)",
        padding: 24,
        height,
        overflow: "hidden",
        ...style,
      }}
    >
      <div className="skeleton" style={{ width: "40%", height: 12, borderRadius: 6, marginBottom: 16 }} />
      <div className="skeleton" style={{ width: "70%", height: 32, borderRadius: 8, marginBottom: 12 }} />
      <div className="skeleton" style={{ width: "50%", height: 12, borderRadius: 6 }} />
    </div>
  );
}
