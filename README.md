# OwenFlix

A streaming-style browsing site for movies and series. It's plain HTML, CSS and JavaScript: no build step and no dependencies.

## Run it

Open `index.html` in a browser. Or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Features

- A featured title in the hero banner, chosen at random on each load
- Scrollable category rows (Trending, New This Year, Series, Movies, and more)
- Series, Movies and My List pages
- Search across titles, genres and descriptions
- A details popup with Play and "+ My List"
- My List is saved in your browser (localStorage)
- A video player that plays a title's `video` URL if it has one
- Works on phones; Esc closes popups

## Add your own titles

Edit `data.js`. Each entry in `CATALOG` looks like this:

```js
{
  id: 21,
  title: "My Movie",
  year: 2026,
  type: "Movie",            // or "Series"
  rating: "PG",
  runtime: "1h 40m",
  genres: ["Comedy"],
  colors: ["#ff512f", "#dd2476"],    // poster gradient
  description: "One-line synopsis.",
  video: "videos/my-movie.mp4",      // optional
}
```

To change the home page rows, edit `ROWS` in the same file. Each row has a title and a filter function.
