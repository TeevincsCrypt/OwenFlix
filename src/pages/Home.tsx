import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import MovieCarousel from "../components/MovieCarousel";
import VideoArchive from "../components/VideoArchive";
import Timeline from "../components/Timeline";
import BonusHunt from "../components/BonusHunt";
import SlotMachine from "../components/SlotMachine";
import ChatReplay from "../components/ChatReplay";
import Leaderboard from "../components/Leaderboard";
import Awards from "../components/Awards";
import VIPLounge from "../components/VIPLounge";
import GiftVault from "../components/GiftVault";
import ComingSoon from "../components/ComingSoon";
import PhotoWall from "../components/PhotoWall";
import Footer from "../components/Footer";
import { SafeSection } from "../components/ui";

export default function Home() {
  return (
    <>
      <a href="#originals" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-gold focus:z-[300] focus:px-4 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <Navbar />
      <div className="pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-[76px]">
      <main>
        <SafeSection name="hero">
          <Hero />
        </SafeSection>
        <SafeSection name="Originals">
          <MovieCarousel />
        </SafeSection>
        <SafeSection name="archive">
          <VideoArchive />
        </SafeSection>
        <SafeSection name="timeline">
          <Timeline />
        </SafeSection>
        <SafeSection name="Bonus Hunt Room">
          <BonusHunt />
        </SafeSection>
        <SafeSection name="slot machine">
          <SlotMachine />
        </SafeSection>
        <SafeSection name="chat replay">
          <ChatReplay />
        </SafeSection>
        <section id="hall-of-fame" className="section relative overflow-hidden" aria-label="Hall of Fame">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(217,161,78,.14),transparent),linear-gradient(180deg,#080808,#0d0b07_50%,#080808)]" />
          <div className="container-x space-y-28">
            <SafeSection name="leaderboard">
              <Leaderboard />
            </SafeSection>
            <SafeSection name="awards ceremony">
              <Awards />
            </SafeSection>
          </div>
        </section>
        <SafeSection name="VIP Lounge">
          <VIPLounge />
        </SafeSection>
        <SafeSection name="gift vault">
          <GiftVault />
        </SafeSection>
        <SafeSection name="Coming Soon">
          <ComingSoon />
        </SafeSection>
        <SafeSection name="photo wall">
          <PhotoWall />
        </SafeSection>
      </main>
      <Footer />
      </div>
    </>
  );
}
