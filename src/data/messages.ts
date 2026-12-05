/**
 * Simulated chat replay. Usernames are made up for this demo, and the messages
 * are birthday hype written for the site. They are not real chat logs.
 */
export interface ChatSeed {
  user: string;
  text: string;
  color: string;
  badge?: "vip" | "og" | "mod" | "sub";
}

export const CHAT_SEED: ChatSeed[] = [
  { user: "GoldenReel", text: "OWENNNNN!", color: "#f5d76e", badge: "og" },
  { user: "nightowl_77", text: "WHAT A MOMENT!", color: "#7cdcff" },
  { user: "BonusBuyBarry", text: "NO WAY!", color: "#ff8a65", badge: "sub" },
  { user: "spin_city", text: "THAT WAS CRAZY!", color: "#b388ff" },
  { user: "LuckyLuca", text: "WE ARE SO BACK!", color: "#00c853", badge: "vip" },
  { user: "ChatMVP", text: "HAPPY BIRTHDAY OWEN! 🎂", color: "#f5d76e", badge: "mod" },
  { user: "reelqueen", text: "THE LEGEND HIMSELF!", color: "#ff5c8a" },
  { user: "midnight_spinner", text: "clip it clip it CLIP IT", color: "#80cbc4", badge: "sub" },
  { user: "VaultKeeper", text: "happy birthday king 👑", color: "#ffd54f" },
  { user: "xNudgeNick", text: "OWENNNNNNNNNN", color: "#ff7043" },
  { user: "PortalPete", text: "this website is insane 😭", color: "#9575cd" },
  { user: "GoldenReel", text: "birthday stream when??", color: "#f5d76e", badge: "og" },
  { user: "slotsandsmiles", text: "HBD OWEN 🎉🎉🎉", color: "#4dd0e1" },
  { user: "ChatMVP", text: "everyone spam the cake 🎂🎂🎂", color: "#f5d76e", badge: "mod" },
  { user: "LuckyLuca", text: "main character energy as always", color: "#00c853", badge: "vip" },
  { user: "highway2hbd", text: "HIGHWAY TO HAPPY BIRTHDAY", color: "#ef5350" },
  { user: "nightowl_77", text: "been here since day one, love this", color: "#7cdcff" },
  { user: "reelqueen", text: "another year of legendary content 🙌", color: "#ff5c8a" },
];

/** Positive birthday fortunes for the Fortune Machine. */
export const FORTUNES: string[] = [
  "A year of good company and better stories is already on its way.",
  "The next big moment will arrive when you least expect it, and chat will be there to see it.",
  "Someone you haven't met yet will become a friend for life this year.",
  "Your energy is contagious. Expect to keep spreading it.",
  "A plan you've been sitting on is about to work out beautifully.",
  "More laughter than you can fit in a single clip.",
  "This is the year the highlight reel gets a sequel.",
  "Good news travels fast, and some is heading your way.",
  "You'll look back on this year as one of the good ones.",
  "Fortune favours the bold. Luckily, you've never been anything else.",
  "An unforgettable trip, a great night out, and at least one story you'll retell forever.",
  "Rest, recharge, then come back louder.",
];

/** Leaderboard of fictional birthday entertainment scores. */
export const LEADERBOARD = [
  { rank: 1, title: "THE LEGEND", points: 99_999, flair: "Undisputed" },
  { rank: 2, title: "THE JACKPOT SPECIALIST", points: 88_888, flair: "Lucky streak" },
  { rank: 3, title: "THE NIGHT OWL", points: 77_777, flair: "4am regular" },
  { rank: 4, title: "THE BONUS HUNTER", points: 66_666, flair: "Always hunting" },
  { rank: 5, title: "THE CHAT MVP", points: 55_555, flair: "Spam champion" },
];

/** Bonus Hunt Room cards. Descriptions are themed fun, not reported results. */
export const BONUS_HUNT_CARDS = [
  { id: "big-hunt", title: "The Big Hunt", text: "The list is long, the bonuses are lined up and the night is young.", art: "map", palette: "gold" },
  { id: "unexpected", title: "The Unexpected Bonus", text: "The one that lands when nobody's watching the screen.", art: "burst", palette: "violet" },
  { id: "almost-there", title: "Almost There", text: "The meter is nearly full. Chat is holding its breath.", art: "gauge", palette: "emerald" },
  { id: "one-more-spin", title: "One More Spin", text: "Two of the most famous words in streaming.", art: "spin", palette: "royal" },
  { id: "golden-moment", title: "The Golden Moment", text: "The second everything lines up and the room lights up gold.", art: "sunburst", palette: "dusk" },
  { id: "archive-collection", title: "The Archive Collection", text: "Every clip, filed and kept for the rewatch.", art: "archive", palette: "steel" },
] as const;

/** The fictional bonus-hunt journey shown as a progress track. */
export const HUNT_STAGES = [
  { label: "Gather the bonuses", text: "The list gets written and the hunt begins." },
  { label: "The opening", text: "The first bonus opens. Chat leans in." },
  { label: "Almost there", text: "Halfway through and the story is building." },
  { label: "One more spin", text: "The famous last words. Again." },
  { label: "The golden moment", text: "Everything lines up. Gold everywhere." },
  { label: "Into the archive", text: "Clipped, saved, remembered. Happy Birthday, Owen." },
];
