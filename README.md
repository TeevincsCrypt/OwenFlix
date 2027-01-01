# MONICA: Enter another dimension

A 43 second real-time 3D film, cut to the beat, and an interactive site built from the same scenes, for the Monica Creator Challenge (Season 2, Money in Motion).

    npm install
    npm run dev        # site
    npm run build
    npm run film       # renders/monica-1080x1920.mp4, frame by frame (needs Playwright + ffmpeg)
    npm run film -- 1920 1080
    npm run audio      # rebuilds the music and effects tracks and the film mix

`?clean` hides all controls for screen recording. `Esc` returns to the start, `M` toggles sound.

## How it works
One playhead (0-90s) drives everything. The film plays it through the beat edit in `src/edit.json`; the site scrubs it with ScrollTrigger. Every frame is a pure function of time, so exports are repeatable.

- `src/brand.ts`: colours, copy, logo and screenshot slots
- `src/scenes/`: Dimension (0-26s), Exchange (26-43s), City (43-60s), Finale (60-90s)
- `src/engine/`: director and portals, materials, 3D type, particles
- `src/edit.json`: the 43 second cut: which scene moment plays on which beat, hit strengths and music edits. Picture and sound both read it
- `scripts/mix.py`: builds separate music and effects tracks from the recordings in `audio/source`
- `src/audio/sound.ts`: plays them in sync with mute and a volume for each track
- `audio/CREDITS.md`: sources and licences
- The original track file is not in the repo: put it at `audio/source/music.mp3` to rebuild the mix

## Brand assets
Colours, the ribbon M (modelled in `src/engine/mark.ts`) and the app UI come from Monica's public App Store listing. `scripts/brand-assets.py` cuts the UI and masks other companies' names, because the contest rules say not to show them. The MONICA lettering is set in Unbounded, not Monica's own typeface.

Typeface: Unbounded (SIL Open Font License).
