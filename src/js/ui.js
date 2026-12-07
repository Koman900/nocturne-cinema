export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

export function posterMarkup(poster, title, className = "film-poster") {
  const safeTitle = escapeHTML(title || "Affiche indisponible");
  const validPoster = poster && poster !== "N/A";
  return validPoster
    ? `<img class="${className}" src="${escapeHTML(poster)}" alt="Affiche du film ${safeTitle}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'poster-fallback',textContent:'Affiche indisponible'}))">`
    : `<div class="poster-fallback" role="img" aria-label="Affiche indisponible pour ${safeTitle}">NO<br>POSTER</div>`;
}

export function filmCard(movie, index = 0) {
  const title = escapeHTML(movie.Title || "Titre indisponible");
  const year = escapeHTML(movie.Year || "Année inconnue");
  const id = encodeURIComponent(movie.imdbID || "");
  return `
    <article class="film-card" style="--card-index:${index}">
      <a class="poster-link" href="./movie.html?id=${id}" aria-label="Découvrir ${title}">
        ${posterMarkup(movie.Poster, movie.Title)}
        <span class="poster-overlay"><span>Découvrir le film <b>↗</b></span></span>
      </a>
      <div class="film-card-info">
        <div><h3>${title}</h3><p>${year} <span class="film-type">FILM</span></p></div>
        <a class="card-arrow" href="./movie.html?id=${id}" aria-label="Voir les détails de ${title}">↗</a>
      </div>
    </article>`;
}

export function formatFrenchDate(value) {
  if (!value || value === "N/A") return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHTML(value);
  return new Intl.DateTimeFormat("fr-FR").format(date);
}

export function setStatus(element, message, type = "") {
  if (!element) return;
  element.textContent = message;
  element.className = `status-message ${type}`.trim();
}
