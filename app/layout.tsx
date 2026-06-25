import type { Metadata, Viewport } from "next";
import Script from "next/script";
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
        {/* Preconnect to Google Fonts for faster font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/assets/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="EgyFinance" />
        <link rel="apple-touch-icon" href="/assets/logo.png" />
      </head>
      <body suppressHydrationWarning>
        {/* Anti-flash: resolve lang BEFORE first paint — saved pref OR device language */}
        <Script
          id="lang-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){
  try{
    var KEY='egyfinance-lang';
    var stored=localStorage.getItem(KEY);
    var lang;
    if(stored){
      var parsed=JSON.parse(stored);
      lang=parsed&&parsed.state&&parsed.state.lang?parsed.state.lang:null;
    }
    if(!lang){
      var nav=navigator.language||navigator.languages&&navigator.languages[0]||'';
      lang=nav.toLowerCase().startsWith('ar')?'ar':'en';
      localStorage.setItem(KEY,JSON.stringify({state:{lang:lang},version:0}));
    }
    var h=document.documentElement;
    h.lang=lang;
    h.dir=lang==='ar'?'rtl':'ltr';
    h.style.fontFamily=lang==='ar'?"'Cairo',system-ui,sans-serif":"'Outfit',system-ui,sans-serif";
  }catch(e){}
})();`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
