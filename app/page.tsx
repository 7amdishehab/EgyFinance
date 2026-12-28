"use client";

import Assistant from "@/components/chat/Assistant";
import ClientRoot from "@/components/ClientRoot";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import CurrencySection from "@/components/sections/CurrencySection";
import GoldSection from "@/components/sections/GoldSection";
import MarketsSection from "@/components/sections/MarketsSection";
import NewsSection from "@/components/sections/NewsSection";
import PriceHero from "@/components/sections/PriceHero";

export default function Page() {
  return (
    <ClientRoot>
      <Header />
      <main id="main">
        <PriceHero />
        <GoldSection />
        <CurrencySection />
        <MarketsSection />
        <NewsSection />
      </main>
      <Footer />
      <Assistant />
      <InstallPrompt />
    </ClientRoot>
  );
}
