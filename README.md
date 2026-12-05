# OWENFLIX

> *Every legend has a story. This one has a few jackpots.*

A tribute experience made for Owen: a streaming-platform-style website with a luxury casino look, an interactive slot machine, an archive of real clips, an awards ceremony and a grand finale.

**This is not a gambling website.** Nothing accepts deposits, wagers or real money. Every slot-machine spin lands on a message for Owen.

Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide icons and the Outfit typeface. All artwork is original and drawn in code (SVG), and all sound is generated live with the Web Audio API, so there are no copyrighted assets.

---

## Run it

```sh
npm install
npm run dev        # local development at http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The build in `dist/` is a static site with one page per section (`/clips`, `/giveaways`, `/timeline`, `/specials`, `/hall-of-fame`, `/vip`, `/my-list`). The host must send every one of those addresses to `index.html`:

- **Vercel:** already set up in `vercel.json` (this is also where the X clip function runs).
- **Netlify:** already set up in `public/_redirects`.
- **Anything else:** add a "single-page app" fallback to `index.html`. Serve the site from the domain root, not a sub-folder.

### Pages

| Page | What's on it |
|---|---|
| `/` Home | Featured carousel (with Owen's photo on the tribute slide), then rows: Trending Now (his clips), Owen in Pictures, My List, Giveaways & Milestones, Explore OwenFlix |
| `/clips` | Every clip from X (plays on the site) and the Legendary Moments archive |
| `/giveaways` | Giveaways & Milestones |
| `/timeline` | Previously on OwenSlots… |
| `/specials` | The Golden Machine, the Bonus Hunt Room, the chat replay and Message Wall |
| `/hall-of-fame` | The House of Champions leaderboard and the Awards |
| `/vip` | VIP Lounge, Fortune Machine, Gift Vault, Coming Soon (and the photo wall when it has photos) |
| `/my-list` | Everything saved with **+** |

The intro plays when someone opens the home page (once per visit); links straight to other pages skip it. The pages and their order live in `src/lib/router.tsx` and `src/pages/`.

---

## What's inside

| Section | What it does |
|---|---|
| **Cinematic intro** | Loading bar, golden light, particles, staged title reveal with a narrator voiceover, sound cues, optional lounge music, *Skip intro* |
| **Owen in pictures** | His X profile photo, any photos he attached to the listed posts and stills from his clips, with a full-screen viewer. Photos you add in `src/data/photos.ts` come first |
| **App shell** | Streaming-service layout: a top bar with the logo and every page (a *Browse* menu on tablets), clear over the hero and solid once you scroll; search, notifications, profile menu; a bottom tab bar on phones |
| **Featured carousel** | Full-bleed hero: the tribute (a wall of stills from his clips with his photo), then his newest clips. After a moment each clip plays silently in the background, with a mute toggle. *Play* and *More Info* (a details window with + My List and more clips), plus arrows and an 18+ tag |
| **Latest Clips** | Owen's video posts from X (newest first). Captions, thumbnails and the videos themselves load live. Clips play right on the site in OwenFlix's own player, with next/previous, auto-play of the next clip and a *More moments* list |
| **Giveaways & Milestones** | Giveaways, leaderboards and milestones he has posted publicly, each linking to the source |
| **My List** | Clips saved with **+** (the row appears once you save something) |
| **Trailer** | A built-in 40-second animated trailer (9 scenes, narrated). Can be swapped for a real video |
| **Legendary Moments Archive** | The real clip titles, filterable by *Big Moments / Close Calls / Classic Sessions / The Funny Moments / The Unexpected* |
| **Previously on OwenSlots…** | Documentary timeline with a scroll-drawn gold line, expandable entries and clip links |
| **Bonus Hunt Room** | Six tilting cinematic cards and an animated (fictional) hunt journey |
| **The Golden Machine** | 3-reel slot machine with staggered stops, sound, payline glow, confetti and fireworks. Every spin is a jackpot for Owen |
| **Chat replay** | Simulated live chat, plus a moderated form to post messages to the Message Wall |
| **House of Champions** | Animated leaderboard of fictional points, and *Reveal the champion* ("Tonight's real winner is Owen.") |
| **Annual OwenSlots Awards** | Seven envelopes with custom trophies, then a cinematic *Legend of the Year* ceremony |
| **VIP Lounge** | Black marble, velvet, a 3D-tilting VIP card that flips to reveal a personal message, and the Fortune Machine |
| **Gift Vault** | A vault door that unlocks and swings open, light pours out, then your personal message |
| **Coming Soon** | Six good wishes styled as upcoming productions |
| **Golden Ticket** | A hidden collectible (hint: look near *Coming Soon*) that unlocks a secret message |
| **Grand Finale** | Fades to black, three lines, then **THANK YOU, OWEN!** with fireworks and an original fanfare, and *Replay the experience* |

Also: a sound and music toggle, a profile menu, a photo wall, a responsive layout from phone to large screen, reduced-motion support, keyboard navigation and focus trapping in dialogs, and an error boundary around every section.

---

## Personalise it: everything is in a few files

| File | Edit it to change |
|---|---|
| `src/config.ts` | Owen's name, **photo**, links, trailer video, sign-off, and every personal message (VIP, vault, golden ticket, finale) |
| `src/data/posts.ts` | **Latest Clips.** Paste a new X post ID at the top of the list |
| `src/data/community.ts` | **Giveaways & Milestones.** Add new giveaways with where they were announced |
| `src/data/clips.ts` | **The archive.** Add each clip's exact link, date, duration and thumbnail here |
| `src/data/comingSoon.ts` | The Coming Soon posters on the VIP page |
| `src/data/timeline.ts` | The timeline entries |
| `src/data/awards.ts` | Award names and citations |
| `src/data/messages.ts` | Chat replay lines, fortunes, leaderboard, Bonus Hunt cards and journey stages |
| `src/data/photos.ts` | The photo wall. The section appears once you add photos |

### Add Owen's photo
Save a photo **you have permission to use** as `public/images/owen.jpg`. It appears in the hero, nav, profile menu and leaderboard. Until then the site uses his current X profile photo (loaded live from X), and a golden "O" crest if that can't load.

More photos go in `public/images/photos/`, listed in `src/data/photos.ts`. They lead the *Owen in pictures* row on Home and fill the photo wall in the VIP Lounge.

### Finish the archive (please read)
The clip **titles** come from the channel's publicly indexed archive. When this was built, the Kick, X and StreamsCharts pages could not be reached from the build environment. So **no clip URLs, exact dates, durations or thumbnails were invented.**

- Dates are the **month-level reference points** supplied with the brief (e.g. "May 2025"). Three clips have no date yet.
- Every clip without its own link points to the public clip archive: <https://streamscharts.com/channels/owenslots/clips?platform=kick>
- To finish an entry, open the clip, copy its link into `url`, and fill in `date` and `duration`. Optionally add `embedUrl` (only if the platform allows embedding) and a `thumbnail` image in `public/images/`.

### How the X clips load
`api/post.ts` is a small Vercel function. For each post in `src/data/posts.ts` it fetches the caption, thumbnail and video files from X (cached for an hour), strips links and promo codes, only passes on video addresses on X's own video server, and refuses any post not in the list. The site plays those videos in its own player, so visitors never leave the page. If a video can't be played, the player falls back to X's official embed. Locally (`npm run dev`) the function isn't running, so tiles show just the date and clips use the embed; everything works on Vercel.

### Voiceover
The intro and the trailer are narrated. The lines are short MP3s in `public/sounds/voiceover/` (`intro-1` to `intro-4`, `trailer-1` to `trailer-9`), rendered with the open-source Kokoro text-to-speech model (voice `am_michael`, Apache-2.0). The narrator only reads the on-screen lines; nothing is put in Owen's mouth. To use your own recording, replace a file with one of the same name. The intro waits for each line to finish, so longer recordings are fine. Narration plays once the visitor turns sound on (browsers block audio before a tap), and the mute button silences it.

### Use a real trailer video
Put a video at `public/videos/trailer.mp4` and set `trailerVideo: "videos/trailer.mp4"` in `src/config.ts`.

### Shared messages
The Message Wall is a **local demo**: messages are saved in each visitor's browser. Before posting, they're filtered for links, handles, spam, repeats and bad language, with a honeypot, slow mode and a daily cap. To share one wall between everyone, implement the `MessageStore` interface in `src/lib/messageStore.ts` with a hosted database (e.g. Supabase or Firebase). Store new rows as `pending`, re-run moderation on the server, and show only `approved` messages.

---

## Content rules this site follows

- Real moments are only referenced where they appear in the public archive, and every card links back to its source.
- No invented quotes are attributed to Owen. Citations and messages are written *to* him, not *by* him.
- No financial results are invented. Leaderboard points are labelled as fictional scores.
- No assumed age or personal details.
- No copied promotional artwork: every poster, trophy, vault and card is original SVG.
- A fan-made tribute, not affiliated with Kick, X, or any casino or game provider. The footer links to BeGambleAware.org.
