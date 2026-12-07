
import { searchMovies } from "./api.js";
import { filmCard, setStatus } from "./ui.js";

const form = document.querySelector("#search-form");
const input = document.querySelector("#movie-query");
const grid = document.querySelector("#search-grid");
const empty = document.querySelector("#search-empty");
const title = document.querySelector("#results-title");
const count = document.querySelector("#results-count");
const loadButton = document.querySelector("#load-more-search");
const status = document.querySelector("#search-status");

let query = "";
let page = 1;
let total = 0;
let debounceTimer;
let requestToken = 0;
let loading = false;

function resetResults() {
  requestToken++;
  loading = false;
  page = 1;
  total = 0;

  grid.innerHTML = "";
  count.textContent = "";
  loadButton.hidden = true;
  empty.hidden = true;

  grid.setAttribute("aria-busy", "false");
  setStatus(status, "");
}

async function runSearch(nextPage = 1) {
  if (loading || !query) return;

  loading = true;
  const token = requestToken;

  loadButton.disabled = true;

  if (nextPage === 1) {
    grid.setAttribute("aria-busy", "true");
    setStatus(status, "Recherche en cours…");
  } else {
    setStatus(status, "Chargement des résultats suivants…");
  }

  try {
    const data = await searchMovies(query, nextPage);

    if (token !== requestToken) return;

    const movies = data.Search || [];
    total = Number(data.totalResults) || 0;

    const cards = movies
      .map((movie, index) =>
        filmCard(movie, (nextPage - 1) * 10 + index)
      )
      .join("");

    if (nextPage === 1) {
      grid.innerHTML = cards;
    } else {
      grid.insertAdjacentHTML("beforeend", cards);
    }

    page = nextPage;

    title.textContent = `Résultats pour « ${query} »`;
    count.textContent =
      `${total.toLocaleString("fr-FR")} résultat${total > 1 ? "s" : ""}`;

    empty.hidden = true;
    loadButton.hidden = page * 10 >= total || data.Search.length < 10;

    setStatus(status, "");
  } catch (error) {
    if (token !== requestToken) return;

    if (nextPage === 1) {
      grid.innerHTML = "";
      empty.hidden = false;
      empty.querySelector("h3").textContent = "Aucun film trouvé.";
      empty.querySelector("p").textContent = error.message;
    } else {
      setStatus(status, error.message, "error");
    }

    loadButton.hidden = true;
    count.textContent = "";
  } finally {
    if (token === requestToken) {
      loading = false;
      grid.setAttribute("aria-busy", "false");
      loadButton.disabled = false;
      loadButton.innerHTML =
        'Charger plus de résultats <span>＋</span>';
    }
  }
}

function scheduleSearch(value) {
  clearTimeout(debounceTimer);

  query = value.trim();
  resetResults();

  if (query.length < 3) {
    title.textContent = "À vous de jouer";
    empty.hidden = false;
    empty.querySelector("h3").textContent =
      "Votre prochaine découverte vous attend.";
    empty.querySelector("p").textContent =
      "Saisissez au moins trois caractères pour commencer votre recherche.";
    return;
  }

  title.textContent = "Recherche en cours…";

  debounceTimer = setTimeout(() => {
    runSearch(1);
  }, 450);
}

input.addEventListener("input", (event) => {
  scheduleSearch(event.target.value);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  clearTimeout(debounceTimer);

  query = input.value.trim();
  resetResults();

  if (query.length >= 3) {
    runSearch(1);
  }
});

loadButton.addEventListener("click", () => {
  runSearch(page + 1);
});

const initialQuery = new URLSearchParams(window.location.search).get("q");

if (initialQuery) {
  input.value = initialQuery;
  scheduleSearch(initialQuery);
}
