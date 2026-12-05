import { useEffect, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

/** Every page on the site, in menu order. */
export const PAGES = [
  { path: "/", label: "Home", title: "OwenFlix" },
  { path: "/clips", label: "Clips", title: "Clips" },
  { path: "/originals", label: "Originals", title: "Originals" },
  { path: "/giveaways", label: "Giveaways", title: "Giveaways & Milestones" },
  { path: "/timeline", label: "Timeline", title: "Timeline" },
  { path: "/specials", label: "Specials", title: "Specials" },
  { path: "/hall-of-fame", label: "Hall of Fame", title: "Hall of Fame" },
  { path: "/vip", label: "VIP Lounge", title: "VIP Lounge" },
  { path: "/my-list", label: "My List", title: "My List" },
] as const;

export type PagePath = (typeof PAGES)[number]["path"];

/** Which page each section lives on, so old section links (search, alerts) still land in the right place. */
const SECTION_PAGE: Record<string, PagePath> = {
  home: "/",
  latest: "/clips",
  archives: "/clips",
  originals: "/originals",
  "coming-soon": "/originals",
  community: "/giveaways",
  history: "/timeline",
  slot: "/specials",
  "bonus-hunts": "/specials",
  chat: "/specials",
  "hall-of-fame": "/hall-of-fame",
  vip: "/vip",
  vault: "/vip",
  "my-list": "/my-list",
};

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") window.addEventListener("popstate", notify);

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Normalises "/clips/" → "/clips". */
const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

export function usePath() {
  return useSyncExternalStore(subscribe, () => clean(window.location.pathname));
}

export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
}

export function navigate(to: string) {
  if (to !== window.location.pathname + window.location.hash) window.history.pushState(null, "", to);
  notify();
}

/** Go to a section by id, on whichever page it lives. */
export function goToSection(id: string) {
  const page = SECTION_PAGE[id] ?? "/";
  navigate(page === "/" && id === "home" ? "/" : `${page}#${id}`);
}

/** After every navigation: jump to the #section if there is one, otherwise to the top. Also sets the tab title. */
export function useScrollOnNavigate() {
  const path = usePath();
  const hash = useHash();
  useEffect(() => {
    const page = PAGES.find((p) => p.path === path);
    document.title = page && page.path !== "/" ? `${page.title} · OwenFlix` : "OwenFlix · OwenSlots Originals";
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    // Wait for the page to render before scrolling to the section.
    const t = window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }), 120);
    return () => clearTimeout(t);
  }, [path, hash]);
}

/** An in-site link: real <a href> (so middle-click and copy-link work) that navigates without a reload. */
export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest} />;
}
