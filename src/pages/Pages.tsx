import type { ReactNode } from "react";
import { Bookmark, Clapperboard, Compass } from "lucide-react";
import Hero from "../components/Hero";
import MovieCarousel, { isPost, useSaved } from "../components/MovieCarousel";
import MovieCard from "../components/MovieCard";
import { ClipTile, CommunityTile } from "../components/Posts";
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
import { SafeSection } from "../components/ui";
import { MOVIES } from "../data/movies";
import { X_POSTS } from "../data/posts";
import { COMMUNITY } from "../data/community";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { Link } from "../lib/router";

const pad = "px-[clamp(1.1rem,4vw,3.5rem)]";

/** Clears the fixed top bar. */
function Page({ children }: { children: ReactNode }) {
  return <div className="pt-16 sm:pt-[76px]">{children}</div>;
}

function PageHeader({ kicker, title, sub, children }: { kicker: string; title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className={`relative overflow-hidden ${pad} pb-6 pt-8 sm:pb-8 sm:pt-12`}>
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-40 -z-10 size-[30rem] rounded-full bg-gold/10 blur-[110px]" />
      <p className="kicker">{kicker}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h1>
      {sub && <p className="mt-3 max-w-2xl text-sm text-white/55 sm:text-base">{sub}</p>}
      {children}
    </header>
  );
}

function Grid({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <div id={id} role="list" aria-label={label} className={`grid grid-cols-2 gap-4 ${pad} pb-10 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-7 [&_.tile]:!w-full`}>
      {children}
    </div>
  );
}

/** Chips that jump to the sections of a multi-part page. */
function SectionChips({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} onClick={(e) => (e.preventDefault(), document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth" }))} className="shrink-0 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-white/75 transition hover:border-gold hover:text-gold">
          {i.label}
        </a>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------- Pages
export function HomePage() {
  return (
    <>
      <SafeSection name="hero">
        <Hero />
      </SafeSection>
      <SafeSection name="rows">
        <MovieCarousel />
      </SafeSection>
    </>
  );
}

export function ClipsPage() {
  const { openPost } = useApp();
  const { play } = useSound();
  return (
    <Page>
      <PageHeader kicker="Watch" title="Clips" sub="Owen's moments, playable right here. Newest first." />
      <Grid id="latest" label="Latest clips">
        {X_POSTS.map((p) => (
          <div role="listitem" key={p.id}>
            <ClipTile post={p} onOpen={() => (play("click"), openPost(p.id))} />
          </div>
        ))}
      </Grid>
      <SafeSection name="archive">
        <VideoArchive />
      </SafeSection>
    </Page>
  );
}

export function OriginalsPage() {
  const { openMovie } = useApp();
  const { play } = useSound();
  return (
    <Page>
      <PageHeader kicker="Now streaming" title="OwenSlots Originals" sub="Ten tribute productions inspired by the stream, the archive and the community. Not real films." />
      <Grid id="originals" label="OwenSlots Originals">
        {MOVIES.map((m) => (
          <div role="listitem" key={m.id}>
            <MovieCard movie={m} onOpen={() => (play("click"), openMovie(m.id))} />
          </div>
        ))}
      </Grid>
      <SafeSection name="Coming Soon">
        <ComingSoon />
      </SafeSection>
    </Page>
  );
}

export function GiveawaysPage() {
  return (
    <Page>
      <PageHeader kicker="Giving back" title="Giveaways & Milestones" sub="Giveaways he has hosted, the leaderboards he runs and the milestones along the way. Each one links to where it was posted." />
      <Grid id="community" label="Giveaways and milestones">
        {COMMUNITY.map((c) => (
          <div role="listitem" key={c.id}>
            <CommunityTile item={c} />
          </div>
        ))}
      </Grid>
    </Page>
  );
}

export function TimelinePage() {
  return (
    <Page>
      <SafeSection name="timeline">
        <Timeline />
      </SafeSection>
    </Page>
  );
}

export function SpecialsPage() {
  return (
    <Page>
      <PageHeader kicker="Specials" title="Play, hunt and say something" sub="The Golden Machine, the Bonus Hunt Room and the community chat.">
        <SectionChips
          items={[
            { id: "slot", label: "The Golden Machine" },
            { id: "bonus-hunts", label: "Bonus Hunt Room" },
            { id: "chat", label: "Chat & Message Wall" },
          ]}
        />
      </PageHeader>
      <SafeSection name="slot machine">
        <SlotMachine />
      </SafeSection>
      <SafeSection name="Bonus Hunt Room">
        <BonusHunt />
      </SafeSection>
      <SafeSection name="chat replay">
        <ChatReplay />
      </SafeSection>
    </Page>
  );
}

export function HallOfFamePage() {
  return (
    <Page>
      <PageHeader kicker="Hall of Fame" title="The champions and the awards" sub="A just-for-fun leaderboard, then the Annual OwenSlots Awards. Open every envelope." />
      <section id="hall-of-fame" className="relative overflow-hidden pb-16 pt-6 sm:pb-24" aria-label="Hall of Fame">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(217,161,78,.12),transparent)]" />
        <div className="container-x space-y-28">
          <SafeSection name="leaderboard">
            <Leaderboard />
          </SafeSection>
          <SafeSection name="awards ceremony">
            <Awards />
          </SafeSection>
        </div>
      </section>
    </Page>
  );
}

export function VipPage() {
  return (
    <Page>
      <SafeSection name="VIP Lounge">
        <VIPLounge />
      </SafeSection>
      <SafeSection name="gift vault">
        <GiftVault />
      </SafeSection>
      <SafeSection name="photo wall">
        <PhotoWall />
      </SafeSection>
    </Page>
  );
}

export function MyListPage() {
  const { myList, openMovie, openPost } = useApp();
  const { play } = useSound();
  const saved = useSaved(myList);
  return (
    <Page>
      <PageHeader kicker="Saved" title="My List" sub={saved.length ? `${saved.length} saved. Tap + on any featured clip or Original to add more.` : undefined} />
      {saved.length ? (
        <Grid id="my-list" label="My List">
          {saved.map((x) => (
            <div role="listitem" key={isPost(x) ? `x${x.id}` : x.id}>
              {isPost(x) ? <ClipTile post={x} onOpen={() => (play("click"), openPost(x.id))} /> : <MovieCard movie={x} onOpen={() => (play("click"), openMovie(x.id))} />}
            </div>
          ))}
        </Grid>
      ) : (
        <div id="my-list" className={`${pad} pb-24 pt-6`}>
          <div className="mx-auto max-w-md rounded-2xl border border-white/[0.07] bg-white/[0.02] p-8 text-center">
            <Bookmark className="mx-auto size-8 text-gold" strokeWidth={1.6} />
            <p className="mt-4 text-lg font-medium text-white">Nothing saved yet</p>
            <p className="mt-2 text-sm text-white/55">Press + on a featured clip or Original and it will wait for you here.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/clips" className="btn-gold">
                <Clapperboard className="size-4" /> Browse clips
              </Link>
              <Link to="/originals" className="btn-ghost">
                <Compass className="size-4" /> Originals
              </Link>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}

export function NotFoundPage() {
  return (
    <Page>
      <div className={`${pad} grid min-h-[60svh] place-items-center text-center`}>
        <div>
          <p className="kicker">404</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">This page isn&rsquo;t streaming</h1>
          <p className="mt-3 text-white/55">It may have moved, or the link has a typo.</p>
          <Link to="/" className="btn-gold mt-8">
            Back to Home
          </Link>
        </div>
      </div>
    </Page>
  );
}
