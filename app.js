(() => {
  const $ = (id) => document.getElementById(id);
  const LIST_KEY = "owenflix:mylist";

  let myList = new Set(JSON.parse(localStorage.getItem(LIST_KEY) || "[]"));
  let currentView = "home";
  let modalTitle = null;

  const byId = (id) => CATALOG.find((t) => t.id === id);
  const gradient = (t, angle = 135) => `linear-gradient(${angle}deg, ${t.colors[0]}, ${t.colors[1]})`;
  const metaLine = (t) => [t.year, t.rating, t.runtime].join("  •  ");

  function saveList() {
    localStorage.setItem(LIST_KEY, JSON.stringify([...myList]));
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  // ---------- Cards ----------
  function makeCard(t) {
    const card = document.createElement("button");
    card.className = "card";
    card.style.background = gradient(t);
    card.setAttribute("aria-label", `${t.title}, ${t.type}, ${t.year}`);
    card.innerHTML = `
      <span class="card-badge">${t.type.toUpperCase()}</span>
      ${myList.has(t.id) ? '<span class="card-check" title="In My List">✓</span>' : ""}
      <span class="card-title"></span>`;
    card.querySelector(".card-title").textContent = t.title;
    card.addEventListener("click", () => openModal(t));
    return card;
  }

  // ---------- Hero ----------
  function renderHero() {
    const t = CATALOG[Math.floor(Math.random() * CATALOG.length)];
    $("hero").style.background = gradient(t, 120);
    $("hero-type").textContent = `OwenFlix ${t.type}`;
    $("hero-title").textContent = t.title;
    $("hero-meta").textContent = metaLine(t);
    $("hero-desc").textContent = t.description;
    $("hero-play").onclick = () => play(t);
    $("hero-info").onclick = () => openModal(t);
  }

  // ---------- Home rows ----------
  function renderRows() {
    const container = $("rows");
    container.innerHTML = "";

    const rows = [...ROWS];
    if (myList.size) rows.unshift({ title: "My List", filter: (t) => myList.has(t.id) });

    for (const row of rows) {
      const titles = CATALOG.filter(row.filter);
      if (!titles.length) continue;

      const section = document.createElement("div");
      section.className = "row";
      section.innerHTML = `<h2></h2>
        <div class="row-wrap">
          <button class="row-arrow left" aria-label="Scroll left">‹</button>
          <div class="row-track"></div>
          <button class="row-arrow right" aria-label="Scroll right">›</button>
        </div>`;
      section.querySelector("h2").textContent = row.title;
      const track = section.querySelector(".row-track");
      titles.forEach((t) => track.appendChild(makeCard(t)));

      const step = () => track.clientWidth * 0.8;
      section.querySelector(".left").onclick = () => track.scrollBy({ left: -step() });
      section.querySelector(".right").onclick = () => track.scrollBy({ left: step() });

      container.appendChild(section);
    }
  }

  // ---------- Grid views ----------
  function renderGrid(heading, titles, emptyMsg) {
    $("grid-title").textContent = heading;
    const grid = $("grid");
    grid.innerHTML = "";
    titles.forEach((t) => grid.appendChild(makeCard(t)));
    $("grid-empty").textContent = emptyMsg;
    $("grid-empty").classList.toggle("hidden", titles.length > 0);
  }

  function search(query) {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((t) =>
      [t.title, t.type, t.description, ...t.genres].some((s) => s.toLowerCase().includes(q))
    );
  }

  function render() {
    const query = $("search").value.trim();
    const isHome = currentView === "home" && !query;

    $("hero").classList.toggle("hidden", !isHome);
    $("rows").classList.toggle("hidden", !isHome);
    $("grid-view").classList.toggle("hidden", isHome);

    if (isHome) return renderRows();

    if (query) {
      renderGrid(`Results for "${query}"`, search(query), "No titles match your search.");
    } else if (currentView === "series") {
      renderGrid("Series", CATALOG.filter((t) => t.type === "Series"), "");
    } else if (currentView === "movies") {
      renderGrid("Movies", CATALOG.filter((t) => t.type === "Movie"), "");
    } else if (currentView === "mylist") {
      renderGrid("My List", CATALOG.filter((t) => myList.has(t.id)),
        "Your list is empty. Open any title and choose “+ My List” to save it here.");
    }
  }

  function setView(view) {
    currentView = view;
    $("search").value = "";
    document.querySelectorAll(".nav-links a").forEach((a) =>
      a.classList.toggle("active", a.dataset.view === view)
    );
    window.scrollTo({ top: 0 });
    render();
  }

  // ---------- Modal ----------
  function updateListButton() {
    $("modal-list").textContent = myList.has(modalTitle.id) ? "✓ In My List" : "+ My List";
  }

  function openModal(t) {
    modalTitle = t;
    $("modal-art").style.background = gradient(t);
    $("modal-title").textContent = t.title;
    $("modal-meta").textContent = `${t.type}  •  ${metaLine(t)}`;
    $("modal-desc").textContent = t.description;
    $("modal-genres").innerHTML = "Genres: <span></span>";
    $("modal-genres").querySelector("span").textContent = t.genres.join(", ");
    updateListButton();
    $("modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    $("modal-play").focus();
  }

  function closeModal() {
    $("modal").classList.add("hidden");
    document.body.style.overflow = "";
    modalTitle = null;
  }

  function toggleList() {
    const t = modalTitle;
    if (myList.has(t.id)) {
      myList.delete(t.id);
      toast(`Removed "${t.title}" from My List`);
    } else {
      myList.add(t.id);
      toast(`Added "${t.title}" to My List`);
    }
    saveList();
    updateListButton();
    render();
  }

  // ---------- Player ----------
  function play(t) {
    closeModal();
    const video = $("video");
    const msg = $("player-msg");
    if (t.video) {
      video.src = t.video;
      video.classList.remove("hidden");
      msg.classList.add("hidden");
      video.play().catch(() => {});
    } else {
      video.removeAttribute("src");
      video.classList.add("hidden");
      msg.textContent = `No video file is set for "${t.title}" yet. Add a "video" URL to it in data.js.`;
      msg.classList.remove("hidden");
    }
    $("player").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closePlayer() {
    const video = $("video");
    video.pause();
    video.removeAttribute("src");
    video.load();
    $("player").classList.add("hidden");
    document.body.style.overflow = "";
  }

  // ---------- Events ----------
  document.querySelectorAll("[data-view]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      setView(a.dataset.view);
    })
  );

  $("search").addEventListener("input", () => {
    window.scrollTo({ top: 0 });
    render();
  });

  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  $("modal-list").addEventListener("click", toggleList);
  $("modal-play").addEventListener("click", () => play(modalTitle));
  $("player-close").addEventListener("click", closePlayer);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("player").classList.contains("hidden")) closePlayer();
    else if (!$("modal").classList.contains("hidden")) closeModal();
  });

  window.addEventListener("scroll", () => {
    $("nav").classList.toggle("scrolled", window.scrollY > 40);
  });

  renderHero();
  render();
})();
