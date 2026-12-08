const API_URL = "https://www.omdbapi.com/";
const API_KEY = import.meta.env.VITE_OMDB_API_KEY?.trim();

export class OmdbError extends Error {
  constructor(message) {
    super(message);
    this.name = "OmdbError";
  }
}

function ensureApiKey() {
  if (!API_KEY || API_KEY === "VOTRE_CLE_API_ICI") {
    throw new OmdbError("Clé API absente. Créez un fichier .env à la racine et renseignez VITE_OMDB_API_KEY.");
  }
}

async function request(params) {
  ensureApiKey();
  const url = new URL(API_URL);
  url.search = new URLSearchParams({ apikey: API_KEY, ...params }).toString();

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new OmdbError("Connexion impossible. Vérifiez votre accès à Internet puis réessayez.");
  }

  if (!response.ok) throw new OmdbError(`Le service OMDb a répondu avec le statut ${response.status}.`);
  const data = await response.json();

  if (data.Response === "False") {
    const message = data.Error || "Aucun résultat trouvé.";
    if (/Invalid API key/i.test(message)) throw new OmdbError("La clé API est invalide. Vérifiez votre fichier .env.");
    if (/limit/i.test(message)) throw new OmdbError("La limite de requêtes de votre clé API semble atteinte.");
    throw new OmdbError(message);
  }
  return data;
}

export async function searchMovies(query, page = 1) {
  return request({ s: query, type: "movie", page: String(page) });
}

export async function getMovieById(imdbID) {
  return request({ i: imdbID, plot: "full" });
}



export async function getMoviesForHome(page = 1) {
  // Sélection éditoriale de 40 films récupérés par identifiant IMDb.
  const collections = [
    ["Dune", "tt15239678"],
    ["Oppenheimer", "tt15398776"],
    ["Spider-Man: Across the Spider-Verse", "tt9362722"],
    ["The Batman", "tt1877830"],
    ["Interstellar", "tt0816692"],
    ["Inception", "tt1375666"],
    ["The Dark Knight", "tt0468569"],
    ["Avatar", "tt0499549"],
    ["Gladiator", "tt0172495"],
    ["Parasite", "tt6751668"],
    ["The Matrix", "tt0133093"],
    ["Whiplash", "tt2582802"],

    ["The Shawshank Redemption", "tt0111161"],
    ["The Godfather", "tt0068646"],
    ["Pulp Fiction", "tt0110912"],
    ["Forrest Gump", "tt0109830"],
    ["The Lord of the Rings", "tt0120737"],
    ["Fight Club", "tt0137523"],
    ["Goodfellas", "tt0099685"],
    ["Coco", "tt2380307"],
    ["Toy Story", "tt0114709"],
    ["Joker", "tt7286456"],
    ["Titanic", "tt0120338"],
    ["Jurassic Park", "tt0107290"],
    ["Back to the Future", "tt0088763"],
    ["Saving Private Ryan", "tt0120815"],
    ["Spirited Away", "tt0245429"],
    ["The Lion King", "tt0110357"],
    ["Avengers: Endgame", "tt4154796"],
    ["Top Gun: Maverick", "tt1745960"],
    ["Mad Max: Fury Road", "tt1392190"],
    ["Arrival", "tt2543164"],
    ["La La Land", "tt3783958"],
    ["The Social Network", "tt1285016"],
    ["The Grand Budapest Hotel", "tt2278388"],
    ["The Wolf of Wall Street", "tt0993846"],
    ["Blade Runner 2049", "tt1856101"],
    ["The Prestige", "tt0482571"]
  ];

  const start = (page - 1) * 4;
  const batch = collections.slice(start, start + 4);

  if (!batch.length) {
    return { Search: [], totalResults: String(collections.length) };
  }

  const results = await Promise.allSettled(
    batch.map(([, id]) => getMovieById(id))
  );

  const movies = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  if (!movies.length) {
    const failed = results.find((result) => result.status === "rejected");
    throw failed?.reason || new OmdbError(
      "Les films ne sont pas disponibles pour le moment."
    );
  }

  return {
    Search: movies,
    totalResults: String(collections.length)
  };
}
