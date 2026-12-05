import { OWEN } from "../config";

/**
 * Giveaways, leaderboards and milestones. Only things Owen has publicly posted or that
 * his public channel pages show. Casino sign-up codes and referral links are left out on purpose.
 * Add an entry whenever there's a new one; `href` should point to where it was announced.
 */
export interface CommunityItem {
  id: string;
  kind: "Giveaway" | "Leaderboard" | "Milestone" | "Stream series";
  /** Big figure on the tile, e.g. "$500". */
  figure: string;
  title: string;
  detail: string;
  /** When it was posted, as shown on the source. */
  when: string;
  href: string;
  source: string;
}

export const COMMUNITY: CommunityItem[] = [
  {
    id: "btc-giveaway",
    kind: "Giveaway",
    figure: "$500",
    title: "Bitcoin Giveaway",
    detail: "Five winners, $100 each, for the community on X.",
    when: "Pinned on X · 1 Nov",
    href: OWEN.links.x,
    source: "x.com/owenslots",
  },
  {
    id: "monthly-leaderboard",
    kind: "Leaderboard",
    figure: "$3,000",
    title: "Monthly Leaderboard",
    detail: "A monthly prize pool shared out across his community.",
    when: "Advertised on X",
    href: OWEN.links.x,
    source: "x.com/owenslots",
  },
  {
    id: "slots-with-owen",
    kind: "Stream series",
    figure: "Live",
    title: "Slots With Owen",
    detail: "November 2026 streams, including $500 giveaway streams and $3,000 leaderboard nights.",
    when: "Nov 2026 · Kick",
    href: OWEN.links.kick,
    source: "kick.com/owenslots",
  },
  {
    id: "nolimit-plaque",
    kind: "Milestone",
    figure: "Max",
    title: "Max-Win Plaque",
    detail: "A plaque from the studio Nolimit City for landing a max win.",
    when: "Posted on X · 13 Feb",
    href: OWEN.links.x,
    source: "x.com/owenslots",
  },
  {
    id: "kick-followers",
    kind: "Milestone",
    figure: "4.5K",
    title: "Followers on Kick",
    detail: "The community that shows up for every stream.",
    when: "kick.com/owenslots",
    href: OWEN.links.kick,
    source: "kick.com/owenslots",
  },
];
