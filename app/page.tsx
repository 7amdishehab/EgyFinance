"use client";

import { AnimatePresence } from "framer-motion";
import { useMarketData } from "@/hooks/useMarketData";
import { useChatStore } from "@/store/chatStore";
import ClientRoot from "@/components/ClientRoot";
import BackgroundPattern from "@/components/ui/BackgroundPattern";
import DisclaimerBanner from "@/components/ui/DisclaimerBanner";
import Navbar from "@/components/layout/Navbar";
import LiveTicker from "@/components/layout/LiveTicker";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import GoldSection from "@/components/sections/GoldSection";
import CurrencySection from "@/components/sections/CurrencySection";
import MarketsSection from "@/components/sections/MarketsSection";
import NewsSection from "@/components/sections/NewsSection";
import ChatButton from "@/components/chat/ChatButton";
import ChatPopup from "@/components/chat/ChatPopup";
import PWAInstallPrompt from "@/components/pwa/PWAInstallPrompt";

export default function Page() {
  useMarketData();
  const { isOpen } = useChatStore();

  return (
    <ClientRoot>
      <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
        <BackgroundPattern />
        <Navbar />
        <LiveTicker />
        <main style={{ paddingTop: 106, position: "relative", zIndex: 1 }}>
          <DisclaimerBanner />
          <section id="home">
            <HeroSection />
          </section>
          <div className="section-divider" />
          <section id="gold">
            <GoldSection />
          </section>
          <div className="section-divider" />
          <section id="currency">
            <CurrencySection />
          </section>
          <div className="section-divider" />
          <section id="markets">
            <MarketsSection />
          </section>
          <div className="section-divider" />
          <section id="news">
            <NewsSection />
          </section>
        </main>
        <Footer />
        <AnimatePresence>{isOpen && <ChatPopup />}</AnimatePresence>
        <ChatButton />
        <PWAInstallPrompt />
      </div>
    </ClientRoot>
  );
}
