import { getMoviesForHome } from "./api.js";
import { filmCard, setStatus } from "./ui.js";

const grid = document.querySelector("#trending-grid");
const loadButton = document.querySelector("#load-more-home");
const status = document.querySelector("#home-status");
let page = 1;
let loading = false;
const maxPage = 10;

async function loadMovies() {
  if (loading || page > maxPage) return;
  loading = true;
  loadButton.disabled = true;
  loadButton.textContent = "Chargement…";
  grid.setAttribute("aria-busy", "true");
  setStatus(status, "");

  try {
    const data = await getMoviesForHome(page);
    const cards = data.Search.map((movie, index) => filmCard(movie, (page - 1) * 4 + index)).join("");
    if (page === 1) grid.innerHTML = cards;
    else grid.insertAdjacentHTML("beforeend", cards);
    page += 1;
    loadButton.hidden = page > maxPage;
    if (!data.Search.length) setStatus(status, "Aucun film disponible pour le moment.", "error");
  } catch (error) {
    setStatus(status, error.message, "error");
    if (page === 1) grid.innerHTML = "";
  } finally {
    loading = false;
    grid.setAttribute("aria-busy", "false");
    loadButton.disabled = false;
    if (!loadButton.hidden) loadButton.innerHTML = 'Charger plus de films <span>＋</span>';
  }
}

loadButton.addEventListener("click", loadMovies);
loadMovies();
