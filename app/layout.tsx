import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EgyFinance | أسعار الذهب والعملات في مصر",
  description:
    "منصة متكاملة لتتبع أسعار الذهب والعملات والأسواق المالية في مصر لحظة بلحظة — Powered by Gemini AI",
  keywords: ["ذهب", "عملات", "مصر", "gold", "egypt", "currency", "finance"],
  icons: {
    icon: "/assets/favicon.ico",
    shortcut: "/assets/favicon.ico",
    apple: "/assets/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B1120",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/assets/favicon.ico" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
