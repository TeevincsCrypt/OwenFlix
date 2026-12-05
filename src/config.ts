/**
 * ============================================================
 *  OWENSLOTS ORIGINALS: MAIN SETTINGS
 *  Everything personal about the site lives here. Edit freely.
 * ============================================================
 */

/** Builds a path to a file in /public that works wherever the site is hosted. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export const OWEN = {
  name: "Owen",
  displayName: "OWEN SLOTS",
  handle: "OwenSlots",

  /**
   * Owen's photo for the hero and VIP lounge.
   * Drop an image at public/images/owen.jpg (only one you have permission to use).
   * Until that file exists, the site shows a golden "O" crest instead.
   */
  profileImage: "images/owen.jpg",

  links: {
    kick: "https://kick.com/owenslots",
    x: "https://x.com/owenslots",
    /** Public clip index. Used as the fallback for any clip without its own link yet. */
    clipArchive: "https://streamscharts.com/channels/owenslots/clips?platform=kick",
  },

  /**
   * Birthday date as "YYYY-MM-DD" (local time), e.g. "2026-12-20".
   * - Before the date: the intro and nav show a countdown to the birthday reveal.
   * - On or after the date: birthday mode switches on automatically.
   * - Leave null to keep birthday mode on all the time.
   * (Not filled in: the date isn't public, so it shouldn't be guessed.)
   */
  birthdayDate: null as string | null,

  /** Optional: a short, self-recorded trailer at public/videos/trailer.mp4. Leave null to use the built-in animated trailer. */
  trailerVideo: null as string | null,

  /** Optional sign-off shown under the vault message and the finale, e.g. "From the whole community". Empty hides it. */
  from: "",
};

/** Personal messages. Rewrite these in your own words if you like. */
export const MESSAGES = {
  tagline: "Every legend has a story. This one has a few jackpots.",

  vip: [
    "Owen, this card doesn't open doors. It just reminds you which ones you've already opened.",
    "Every stream, every late night, every “one more spin” moment: people noticed, and people came back for more.",
    "Your membership never expires. Happy Birthday from everyone who has ever been in the chat.",
  ],

  vault: [
    "Today isn’t about the spins, the streams or the numbers.",
    "It’s about celebrating you.",
    "May the next chapter bring more happiness, unforgettable experiences, bigger opportunities and countless reasons to smile.",
    "Happy Birthday, Owen.",
    "Keep creating moments worth remembering.",
  ],

  goldenTicket: {
    title: "You found the Golden Ticket.",
    body: "Only the most curious guests find this one. It grants lifetime admission to every future celebration, a permanent seat in the front row of the chat, and one free “I told you so”. Happy Birthday, Owen.",
  },

  finale: {
    lines: ["After all the sessions…", "After all the moments…", "There is one thing left to say."],
    headline: "HAPPY BIRTHDAY, OWEN!",
    subtitle: "May life keep giving you reasons to celebrate.",
  },
};
