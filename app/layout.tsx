import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EgyFinance | أسعار الذهب والعملات في مصر",
  description:
    "منصة متكاملة لتتبع أسعار الذهب والعملات والأسواق المالية في مصر لحظة بلحظة — Powered by Gemini AI",
  keywords: ["ذهب", "عملات", "مصر", "gold", "egypt", "currency", "finance"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "EgyFinance",
  },
  icons: {
    icon: "/assets/favicon.ico",
    shortcut: "/assets/favicon.ico",
    apple: "/assets/logo.png",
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
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="EgyFinance" />
        <link rel="apple-touch-icon" href="/assets/logo.png" />
        {/* Anti-flash: set lang/dir/font BEFORE first paint from persisted preference */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('egyfinance-lang');var d=s?JSON.parse(s):null;var lang=d&&d.state&&d.state.lang?d.state.lang:'ar';var h=document.documentElement;h.lang=lang;h.dir=lang==='ar'?'rtl':'ltr';h.style.fontFamily=lang==='ar'?"'Cairo',system-ui,sans-serif":"'Outfit',system-ui,sans-serif";}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
