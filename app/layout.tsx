import type { Metadata, Viewport } from "next";
import { Alexandria } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--font-alexandria", display: "swap" });

const title = "EgyFinance | سعر الذهب والدولار في مصر";
const description =
  "سعر جرام الذهب بكل العيارات، وأسعار العملات أمام الجنيه المصري، والبورصات وأخبار السوق. احسب قيمة ذهبك بالوزن والمصنعية.";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["سعر الذهب", "عيار 21", "سعر الدولار", "مصر", "gold price egypt", "USD EGP"],
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "EgyFinance" },
  icons: { icon: "/favicon.ico", apple: "/assets/icon-192.png" },
  openGraph: { title, description, locale: "ar_EG", type: "website", siteName: "EgyFinance" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#10382f" };

/** Language, direction and theme are set before the first paint, so nothing jumps or flashes. */
const START = `(function(){try{
var h=document.documentElement,s=localStorage.getItem('egyfinance-lang'),l=s&&JSON.parse(s).state&&JSON.parse(s).state.lang;
if(l!=='ar'&&l!=='en'){l=(navigator.language||'ar').toLowerCase().indexOf('ar')===0?'ar':'en';localStorage.setItem('egyfinance-lang',JSON.stringify({state:{lang:l},version:0}))}
h.lang=l;h.dir=l==='ar'?'rtl':'ltr';
var t=localStorage.getItem('egyfinance-theme');
if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
h.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" className={alexandria.variable} suppressHydrationWarning>
      <body>
        <Script id="start" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: START }} />
        {children}
      </body>
    </html>
  );
}
