
import { getMovieById, searchMovies } from "./api.js";
import { escapeHTML, formatFrenchDate, posterMarkup, filmCard } from "./ui.js";

const loading = document.querySelector("#movie-loading");
const detail = document.querySelector("#movie-detail");
const errorPanel = document.querySelector("#movie-error");
const errorMessage = document.querySelector("#movie-error-message");
const imdbID = new URLSearchParams(window.location.search).get("id");

// Recherches associées aux genres
const genreQueries = {
  "sci-fi": ["science fiction", "Interstellar", "Blade Runner"],
  action: ["action adventure", "John Wick"],
  adventure: ["adventure fantasy", "The Lord of the Rings"],
  drama: ["drama thriller", "The Shawshank Redemption"],
  crime: ["crime thriller", "The Departed"],
  comedy: ["comedy", "The Hangover"],
  horror: ["horror", "The Conjuring"],
  animation: ["animation", "Toy Story"],
  romance: ["romance", "The Notebook"],
  thriller: ["thriller mystery", "Shutter Island"],
  fantasy: ["fantasy adventure", "Harry Potter"],
  mystery: ["mystery thriller", "Knives Out"]
};

function valueOrFallback(value, fallback = "Non renseigné") {
  return value && value !== "N/A" ? escapeHTML(value) : fallback;
}

function getRecommendationQueries(movie) {
  const genres = (movie.Genre || "").toLowerCase().split(",").map(g => g.trim());
  const queries = [];

  for (const genre of genres) {
    for (const [key, values] of Object.entries(genreQueries)) {
      if (genre.includes(key) && !queries.some(q => values.includes(q))) {
        queries.push(...values);
      }
    }
  }

  return [...new Set(queries)].slice(0, 4);
}

async function loadRecommendations(movie) {
  const section = document.querySelector("#recommendations-grid");
  const status = document.querySelector("#recommendations-status");

  if (!section || !status) return;

  const queries = getRecommendationQueries(movie);

  if (!queries.length) {
    status.textContent = "Aucune suggestion disponible pour ce film.";
    return;
  }

  status.textContent = "Nous recherchons des films qui vous correspondent…";

  try {
    // 1. Rechercher des candidats à partir des genres
    const responses = await Promise.allSettled(
      queries.map(query => searchMovies(query, 1))
    );

    const candidates = new Map();

    for (const response of responses) {
      if (response.status !== "fulfilled") continue;

      for (const film of response.value.Search || []) {
        if (
          film.imdbID &&
          film.imdbID !== movie.imdbID &&
          !candidates.has(film.imdbID)
        ) {
          candidates.set(film.imdbID, film);
        }
      }
    }

    // 2. Récupérer les genres détaillés des candidats
    const candidateList = [...candidates.values()].slice(0, 12);

    const details = await Promise.allSettled(
      candidateList.map(film => getMovieById(film.imdbID))
    );

    // 3. Comparer les genres
    const targetGenres = (movie.Genre || "")
      .split(",")
      .map(genre => genre.trim().toLowerCase())
      .filter(Boolean);

    const rankedFilms = details
      .filter(result => result.status === "fulfilled")
      .map(result => {
        const film = result.value;

        const filmGenres = (film.Genre || "")
          .split(",")
          .map(genre => genre.trim().toLowerCase())
          .filter(Boolean);

        const commonGenres = targetGenres.filter(genre =>
          filmGenres.includes(genre)
        );

        return {
          film,
          score: commonGenres.length
        };
      })
      // 4. Écarter les films sans genre commun
      .filter(item => item.score >= (targetGenres.length >= 2 ? 2 : 1))
      .sort((a, b) => b.score - a.score);

    // 5. Garder les quatre meilleurs résultats
    const recommendations = rankedFilms
      .slice(0, 4)
      .map(item => item.film);

    if (!recommendations.length) {
      status.textContent =
        "Nous n'avons pas trouvé suffisamment de films similaires pour le moment.";
      return;
    }

    section.innerHTML = recommendations
      .map((film, index) => filmCard(film, index))
      .join("");

    status.textContent = "";

  } catch (error) {
    console.error("Erreur recommandations :", error);
    status.textContent =
      "Impossible de charger les suggestions pour le moment.";
  }
}


function renderMovie(movie) {
  document.title = `${movie.Title} — Nocturne`;

  const ratings = (movie.Ratings || []).map(rating => `
    <div class="rating-item">
      <span>${escapeHTML(rating.Source)}</span>
      <strong>${escapeHTML(rating.Value)}</strong>
    </div>
  `).join("");

  detail.innerHTML = `
    <div class="movie-backdrop" aria-hidden="true"></div>

    <div class="movie-layout">
      <div class="movie-poster-wrap">
        ${posterMarkup(movie.Poster, movie.Title, "movie-poster")}
      </div>

      <div class="movie-copy">
        <div class="eyebrow">
          <span class="eyebrow-line"></span> FICHE DU FILM
        </div>

        <h1>${escapeHTML(movie.Title)}</h1>

        <div class="movie-subline">
          <span>${valueOrFallback(movie.Year)}</span>
          <i>•</i>
          <span>${valueOrFallback(movie.Runtime)}</span>
          <i>•</i>
          <span>${valueOrFallback(movie.Rated)}</span>
        </div>

        <div class="movie-tags">
          <span>${valueOrFallback(movie.Genre)}</span>
        </div>

        <div class="movie-score">
          <span class="score-star">★</span>
          <strong>${valueOrFallback(movie.imdbRating, "—")}</strong>
          <span>/ 10 sur IMDb</span>
        </div>

        <div class="movie-section">
          <h2>Synopsis</h2>
          <p class="movie-plot">
            ${valueOrFallback(movie.Plot, "Aucun résumé détaillé n'est disponible pour ce film.")}
          </p>
        </div>

        <div class="movie-facts">
          <div>
            <span>RÉALISATEUR</span>
            <strong>${valueOrFallback(movie.Director)}</strong>
          </div>
          <div>
            <span>ACTEURS</span>
            <strong>${valueOrFallback(movie.Actors)}</strong>
          </div>
          <div>
            <span>DATE DE SORTIE DVD</span>
            <strong>${formatFrenchDate(movie.DVD)}</strong>
          </div>
          <div>
            <span>DATE DE SORTIE</span>
            <strong>${valueOrFallback(movie.Released)}</strong>
          </div>
        </div>

        ${ratings ? `
          <div class="movie-section ratings-section">
            <h2>Les notes du film</h2>
            <div class="ratings-grid">${ratings}</div>
          </div>
        ` : ""}

        <a class="button button-primary movie-back-button" href="./search.html">
          Explorer les films <span>↗</span>
        </a>
      </div>
    </div>

    <section class="recommendations-section">
      <div class="eyebrow">
        <span class="eyebrow-line"></span> POUR PROLONGER LA SÉANCE
      </div>
      <h2>Vous aimerez <em>aussi</em></h2>
      <p class="recommendations-description">
        Découvrez d'autres films qui pourraient vous plaire.
      </p>
      <div class="film-grid" id="recommendations-grid"></div>
      <p class="status-message" id="recommendations-status" role="status">
        Chargement des suggestions…
      </p>
    </section>
  `;

  loading.hidden = true;
  detail.hidden = false;

  loadRecommendations(movie);
}

async function init() {
  if (!imdbID) {
    loading.hidden = true;
    errorPanel.hidden = false;
    errorMessage.textContent =
      "Aucun identifiant de film n'a été transmis. Retournez à la recherche et sélectionnez un film.";
    return;
  }

  try {
    const movie = await getMovieById(imdbID);
    renderMovie(movie);
  } catch (error) {
    loading.hidden = true;
    errorPanel.hidden = false;
    errorMessage.textContent = error.message;
  }
}

init();
