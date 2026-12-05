import type { ComponentType } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePath, useScrollOnNavigate } from "../lib/router";
import { ClipsPage, GiveawaysPage, HallOfFamePage, HomePage, MyListPage, NotFoundPage, OriginalsPage, SpecialsPage, TimelinePage, VipPage } from "./Pages";

const ROUTES: Record<string, ComponentType> = {
  "/": HomePage,
  "/clips": ClipsPage,
  "/originals": OriginalsPage,
  "/giveaways": GiveawaysPage,
  "/timeline": TimelinePage,
  "/specials": SpecialsPage,
  "/hall-of-fame": HallOfFamePage,
  "/vip": VipPage,
  "/my-list": MyListPage,
};

/** The app frame: navigation, the current page and the footer. */
export default function Layout() {
  const path = usePath();
  useScrollOnNavigate();
  const Page = ROUTES[path] ?? NotFoundPage;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <Navbar />
      <div className="pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-[76px]">
        <motion.main id="main" key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} className="min-h-[70svh]">
          <Page />
        </motion.main>
        <Footer cta={path === "/"} />
      </div>
    </>
  );
}
