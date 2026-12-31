# MONICA: Enter another dimension

A 90 second real-time 3D film and an interactive site built from the same scenes, for the Monica Creator Challenge (Season 2, Money in Motion).

    npm install
    npm run dev        # site
    npm run build
    npm run film       # renders/monica-1080x1920.mp4, frame by frame (needs Playwright + ffmpeg)
    npm run film -- 1920 1080
    npm run audio      # rebuilds the music, voice and effects tracks and the film mix
    npm run remux      # puts the new mix on the rendered film, no re-render

`?clean` hides all controls for screen recording. `Esc` returns to the start, `M` toggles sound.

## How it works
One playhead (0-90s) drives everything. The film plays it with GSAP; the site scrubs it with ScrollTrigger. Every frame is a pure function of time, so exports are repeatable.

- `src/brand.ts`: colours, copy, logo and screenshot slots
- `src/scenes/`: Dimension (0-26s), Exchange (26-43s), City (43-60s), Finale (60-90s)
- `src/engine/`: director and portals, materials, 3D type, particles
- `scripts/mix.py`: builds three separate tracks from the recordings in `audio/source`; `arrange.py` fits the soundtrack to the film's cues
- `src/audio/sound.ts`: plays them in sync with ducking, mute and a volume for each track
- `audio/VOICEOVER.md`: timed script; `audio/CREDITS.md`: sources and licences
- Soundtrack goes in `audio/source/music.mp3` (not included yet)

## Brand assets
Colours, the ribbon M (modelled in `src/engine/mark.ts`) and the app UI come from Monica's public App Store listing. `scripts/brand-assets.py` cuts the UI and masks other companies' names, because the contest rules say not to show them. The MONICA lettering is set in Unbounded, not Monica's own typeface.

Typeface: Unbounded (SIL Open Font License).
