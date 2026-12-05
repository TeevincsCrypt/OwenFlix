# OWENSLOTS ORIGINALS · OWENFLIX

> *Every legend has a story. This one has a few jackpots.*

A birthday experience for Owen: a streaming-platform-style website with a luxury casino look, an interactive slot machine, an archive of real clips, an awards ceremony and a grand finale.

**This is not a gambling website.** Nothing accepts deposits, wagers or real money. Every slot-machine spin lands on a birthday message.

Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Lucide icons. All artwork is original and drawn in code (SVG), and all sound is generated live with the Web Audio API, so there are no copyrighted assets.

---

## Run it

```sh
npm install
npm run dev        # local development at http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The build in `dist/` is a static site. Upload that folder to Netlify, Vercel, Cloudflare Pages, GitHub Pages or any web host. It uses relative paths, so it also works from a sub-folder.

---

## What's inside

| Section | What it does |
|---|---|
| **Cinematic intro** | Loading bar, golden light, particles, staged title reveal, sound cues, optional lounge music, *Skip intro* |
| **Hero** | *The Owen Slots Experience* with Owen's portrait, parallax marble, ghost slot reels, *Play the trailer* and *Explore the archives* |
| **Trailer** | A built-in 40-second animated trailer (9 scenes with sound). Can be swapped for a real video |
| **OwenSlots Originals** | 10 personalised "productions", each with its own original poster and a detail view. Ones based on real clips link to the source |
| **Legendary Moments Archive** | The real clip titles, filterable by *Big Moments / Close Calls / Classic Sessions / The Funny Moments / The Unexpected* |
| **Previously on OwenSlots…** | Documentary timeline with a scroll-drawn gold line, expandable entries and clip links |
| **Bonus Hunt Room** | Six tilting cinematic cards and an animated (fictional) hunt journey |
| **The Birthday Machine** | 3-reel slot machine with staggered stops, sound, payline glow, confetti and fireworks. Every spin is a birthday jackpot |
| **Chat replay** | Simulated live chat, plus a moderated form to post birthday messages to the Birthday Wall |
| **House of Champions** | Animated leaderboard of fictional points, and *Reveal the champion* ("Tonight's real winner is Owen.") |
| **Annual OwenSlots Awards** | Seven envelopes with custom trophies, then a cinematic *Legend of the Year* ceremony |
| **VIP Lounge** | Black marble, velvet, a 3D-tilting VIP card that flips to reveal a personal message, and the Fortune Machine |
| **Gift Vault** | A vault door that unlocks and swings open, light pours out, then the birthday message |
| **Coming Soon** | Six birthday wishes styled as upcoming productions |
| **Golden Ticket** | A hidden collectible (hint: look near *Coming Soon*) that unlocks a secret message |
| **Grand Finale** | Fades to black, three lines, then **HAPPY BIRTHDAY, OWEN!** with fireworks and the birthday tune, and *Replay the experience* |

Also: a sound and music toggle, a profile menu, a birthday badge that counts down before the day, a photo wall, a responsive layout from phone to large screen, reduced-motion support, keyboard navigation and focus trapping in dialogs, and an error boundary around every section.

---

## Personalise it: everything is in a few files

| File | Edit it to change |
|---|---|
| `src/config.ts` | Owen's name, **photo**, links, **birthday date**, trailer video, sign-off, and every personal message (VIP, vault, golden ticket, finale) |
| `src/data/clips.ts` | **The archive.** Add each clip's exact link, date, duration and thumbnail here |
| `src/data/movies.ts` | The 10 Originals and the 6 Coming Soon posters |
| `src/data/timeline.ts` | The timeline entries |
| `src/data/awards.ts` | Award names and citations |
| `src/data/messages.ts` | Chat replay lines, fortunes, leaderboard, Bonus Hunt cards and journey stages |
| `src/data/photos.ts` | The photo wall. The section appears once you add photos |

### Add Owen's photo
Save a photo **you have permission to use** as `public/images/owen.jpg`. It appears in the hero, nav, profile menu and leaderboard. Until then, a golden "O" crest is shown.

### Set the birthday date
In `src/config.ts`, set `birthdayDate: "YYYY-MM-DD"`. Before that date the intro and nav show a live countdown. On the day, birthday mode switches on by itself. Leave it `null` to keep birthday mode on all the time.

### Finish the archive (please read)
The clip **titles** come from the channel's publicly indexed archive. When this was built, the Kick, X and StreamsCharts pages could not be reached from the build environment. So **no clip URLs, exact dates, durations or thumbnails were invented.**

- Dates are the **month-level reference points** supplied with the brief (e.g. "May 2025"). Three clips have no date yet.
- Every clip without its own link points to the public clip archive: <https://streamscharts.com/channels/owenslots/clips?platform=kick>
- To finish an entry, open the clip, copy its link into `url`, and fill in `date` and `duration`. Optionally add `embedUrl` (only if the platform allows embedding) and a `thumbnail` image in `public/images/`.

### Use a real trailer video
Put a video at `public/videos/trailer.mp4` and set `trailerVideo: "videos/trailer.mp4"` in `src/config.ts`.

### Shared birthday messages
The Birthday Wall is a **local demo**: messages are saved in each visitor's browser. Before posting, they're filtered for links, handles, spam, repeats and bad language, with a honeypot, slow mode and a daily cap. To share one wall between everyone, implement the `MessageStore` interface in `src/lib/messageStore.ts` with a hosted database (e.g. Supabase or Firebase). Store new rows as `pending`, re-run moderation on the server, and show only `approved` messages.

---

## Content rules this site follows

- Real moments are only referenced where they appear in the public archive, and every card links back to its source.
- No invented quotes are attributed to Owen. Citations and messages are written *to* him, not *by* him.
- No financial results are invented. Leaderboard points are labelled as fictional birthday scores.
- No assumed age, birthday date or personal details.
- No copied promotional artwork: every poster, trophy, vault and card is original SVG.
- A fan-made tribute, not affiliated with Kick, X, or any casino or game provider. The footer links to BeGambleAware.org.
