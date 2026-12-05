// Sample catalog. Replace these entries with your own titles.
// Fields: id, title, year, type ("Movie" | "Series"), rating, runtime,
// genres, description, colors (poster gradient), and optional `video` URL.
const CATALOG = [
  { id: 1, title: "The Lantern Keeper", year: 2024, type: "Movie", rating: "PG", runtime: "1h 52m", genres: ["Adventure", "Family"], colors: ["#f7b733", "#fc4a1a"], description: "A lighthouse keeper's daughter discovers the light she tends guides more than ships." },
  { id: 2, title: "Static Orbit", year: 2025, type: "Series", rating: "TV-14", runtime: "2 Seasons", genres: ["Sci-Fi", "Drama"], colors: ["#1f4037", "#99f2c8"], description: "The crew of a stranded research station must decide who gets the last ride home." },
  { id: 3, title: "Midnight Diner on 9th", year: 2023, type: "Series", rating: "TV-PG", runtime: "3 Seasons", genres: ["Comedy", "Drama"], colors: ["#3a1c71", "#ffaf7b"], description: "An all-night diner, a rotating cast of regulars, and one cook who has heard it all." },
  { id: 4, title: "Paper Tigers", year: 2022, type: "Movie", rating: "PG-13", runtime: "1h 41m", genres: ["Action", "Comedy"], colors: ["#e65c00", "#f9d423"], description: "Three retired stunt doubles get pulled into one last job that is not on any script." },
  { id: 5, title: "Glasswater", year: 2025, type: "Movie", rating: "R", runtime: "2h 04m", genres: ["Thriller", "Mystery"], colors: ["#0f2027", "#2c5364"], description: "A diver hired to recover a sunken car finds a passenger who was never reported missing." },
  { id: 6, title: "Backyard Galaxy", year: 2021, type: "Series", rating: "TV-Y7", runtime: "4 Seasons", genres: ["Animation", "Family"], colors: ["#7f00ff", "#e100ff"], description: "Two siblings build a spaceship from a cardboard box and it actually works." },
  { id: 7, title: "North of Quiet", year: 2024, type: "Movie", rating: "PG-13", runtime: "1h 58m", genres: ["Drama"], colors: ["#606c88", "#3f4c6b"], description: "A sound engineer returns to her silent hometown to record the one thing nobody talks about." },
  { id: 8, title: "Fast Fold", year: 2023, type: "Series", rating: "TV-PG", runtime: "1 Season", genres: ["Reality", "Competition"], colors: ["#ff512f", "#dd2476"], description: "Origami artists race the clock in a competition where every crease counts." },
  { id: 9, title: "The Long Shift", year: 2025, type: "Series", rating: "TV-MA", runtime: "2 Seasons", genres: ["Crime", "Drama"], colors: ["#232526", "#414345"], description: "Night-shift detectives in a city that never quite wakes up." },
  { id: 10, title: "Kite Season", year: 2022, type: "Movie", rating: "G", runtime: "1h 29m", genres: ["Family", "Comedy"], colors: ["#56ccf2", "#2f80ed"], description: "A town kite festival turns fiercely competitive when a newcomer arrives with a secret design." },
  { id: 11, title: "Ironwood", year: 2024, type: "Series", rating: "TV-14", runtime: "3 Seasons", genres: ["Fantasy", "Adventure"], colors: ["#134e5e", "#71b280"], description: "A forest that rearranges itself each night, and the mapmaker determined to chart it." },
  { id: 12, title: "Signal Lost", year: 2023, type: "Movie", rating: "R", runtime: "1h 47m", genres: ["Horror", "Thriller"], colors: ["#000000", "#c31432"], description: "A late-night radio host takes a call from a listener who says they are inside the station." },
  { id: 13, title: "Courtside", year: 2025, type: "Series", rating: "TV-PG", runtime: "1 Season", genres: ["Documentary", "Sports"], colors: ["#ee9ca7", "#ffdde1"], description: "A season with a small-town girls' basketball team chasing its first title." },
  { id: 14, title: "Second Breakfast Club", year: 2021, type: "Series", rating: "TV-PG", runtime: "5 Seasons", genres: ["Comedy"], colors: ["#fceabb", "#f8b500"], description: "Five neighbors, one shared kitchen, and an ongoing argument about whose turn it is." },
  { id: 15, title: "Coldframe", year: 2024, type: "Movie", rating: "PG-13", runtime: "2h 10m", genres: ["Sci-Fi", "Thriller"], colors: ["#83a4d4", "#b6fbff"], description: "A botanist on an icebound seed vault discovers the seeds are growing without light." },
  { id: 16, title: "Wildcard Kitchen", year: 2022, type: "Series", rating: "TV-G", runtime: "2 Seasons", genres: ["Reality", "Food"], colors: ["#f2994a", "#f2c94c"], description: "Home cooks get a mystery ingredient basket chosen by the previous episode's loser." },
  { id: 17, title: "The Cartographer's Son", year: 2023, type: "Movie", rating: "PG", runtime: "1h 55m", genres: ["Adventure", "Drama"], colors: ["#c79081", "#dfa579"], description: "A boy follows his late father's unfinished maps to places that should not exist." },
  { id: 18, title: "Neon Tide", year: 2025, type: "Movie", rating: "PG-13", runtime: "1h 38m", genres: ["Action", "Sci-Fi"], colors: ["#00c6ff", "#0072ff"], description: "In a flooded future city, a courier on a jet-board carries the one package everyone wants." },
  { id: 19, title: "Small Hours", year: 2024, type: "Series", rating: "TV-14", runtime: "1 Season", genres: ["Drama", "Mystery"], colors: ["#141e30", "#243b55"], description: "Every episode takes place between 2 and 4 a.m. in the same apartment building." },
  { id: 20, title: "Beekeeper's Almanac", year: 2022, type: "Series", rating: "TV-G", runtime: "2 Seasons", genres: ["Documentary", "Nature"], colors: ["#f7971e", "#ffd200"], description: "A year in the life of a hive, filmed from the inside." },
];

// Rows shown on the home page. `filter` picks which titles go in each row.
const ROWS = [
  { title: "Trending Now", filter: (t) => [2, 5, 9, 18, 12, 11, 1, 15].includes(t.id) },
  { title: "New This Year", filter: (t) => t.year >= 2025 },
  { title: "Series to Binge", filter: (t) => t.type === "Series" },
  { title: "Movie Night", filter: (t) => t.type === "Movie" },
  { title: "Family Friendly", filter: (t) => ["G", "PG", "TV-Y7", "TV-G", "TV-PG"].includes(t.rating) },
  { title: "Thrills & Chills", filter: (t) => t.genres.some((g) => ["Thriller", "Horror", "Mystery", "Crime"].includes(g)) },
  { title: "Real Stories", filter: (t) => t.genres.some((g) => ["Documentary", "Reality"].includes(g)) },
];
