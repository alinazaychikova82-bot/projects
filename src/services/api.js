import { TMDB_CONFIG } from "./apiConfig";

const REQUEST_TIMEOUT_MS = 15000;

const movieGenreNames = {
  28: "Боевик",
  12: "Приключения",
  16: "Анимация",
  35: "Комедия",
  80: "Детектив",
  18: "Драма",
  14: "Фэнтези",
  27: "Ужасы",
  10749: "Романтика",
  878: "Фантастика",
  53: "Триллер",
  9648: "Детектив",
  36: "История",
  99: "Документальный",
  10402: "Музыка",
  10751: "Семейный",
  10752: "Военный",
  37: "Вестерн",
};

const tvGenreNames = {
  10759: "Боевик и приключения",
  16: "Анимация",
  35: "Комедия",
  80: "Детектив",
  18: "Драма",
  10751: "Семейный",
  10762: "Детский",
  9648: "Детектив",
  10763: "Новости",
  10764: "Реалити-шоу",
  10765: "Фантастика",
  10766: "Мыльная опера",
  10767: "Ток-шоу",
  10768: "Военный и политический",
  37: "Вестерн",
};

export function hasTMDBKey() {
  return Boolean(TMDB_CONFIG.apiKey);
}

function httpError(status) {
  if (status === 401) {
    return new Error("TMDB не принял API-ключ. Проверьте VITE_TMDB_API_KEY в .env и перезапустите Vite.");
  }
  if (status === 403) {
    return new Error("TMDB запретил запрос. Проверьте права API-ключа и доступность API.");
  }
  if (status === 404) {
    return new Error("TMDB не нашёл запрошенные данные.");
  }
  if (status === 429) {
    return new Error("TMDB ограничил частоту запросов. Подождите немного и повторите.");
  }
  if (status >= 500) {
    return new Error("Сервис TMDB временно недоступен. Попробуйте позже.");
  }
  return new Error(`TMDB вернул ошибку (код ${status}). Проверьте настройки и повторите запрос.`);
}

function requireResults(response, resource) {
  if (!Array.isArray(response?.results)) {
    throw new Error(`TMDB вернул некорректный список ${resource}. Попробуйте позже.`);
  }
  return response.results;
}

function requireResultsPage(response, resource) {
  requireResults(response, resource);
  return response;
}

async function tmdbRequest(path, params = {}, signal) {
  if (!hasTMDBKey()) {
    throw new Error("Добавьте VITE_TMDB_API_KEY в файл .env в корне проекта, затем перезапустите Vite.");
  }

  const url = new URL(`${TMDB_CONFIG.baseUrl}${path}`);
  url.searchParams.set("api_key", TMDB_CONFIG.apiKey);
  url.searchParams.set("language", "ru-RU");

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const requestController = new AbortController();
  let timedOut = false;
  const forwardAbort = () => requestController.abort(signal.reason);
  if (signal?.aborted) {
    forwardAbort();
  } else {
    signal?.addEventListener("abort", forwardAbort, { once: true });
  }
  const timeout = window.setTimeout(() => {
    timedOut = true;
    requestController.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    let response;
    try {
      response = await fetch(url, { signal: requestController.signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      if (timedOut) {
        throw new Error("TMDB не ответил за 15 секунд. Проверьте подключение и повторите запрос.", { cause: error });
      }
      if (error instanceof TypeError) {
        throw new Error("Не удалось подключиться к TMDB. Проверьте интернет-соединение и доступность сервиса.", { cause: error });
      }
      throw error;
    }

    let data;
    try {
      data = await response.json();
    } catch {
      if (!response.ok) throw httpError(response.status);
      throw new Error("TMDB вернул некорректный ответ. Попробуйте позже.");
    }

    if (!response.ok) throw httpError(response.status);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("TMDB вернул некорректный ответ. Попробуйте позже.");
    }

    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timedOut) {
      throw new Error("TMDB не ответил за 15 секунд. Проверьте подключение и повторите запрос.", { cause: error });
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener("abort", forwardAbort);
  }
}

export function posterUrl(path, size = "w500") {
  return path ? `${TMDB_CONFIG.imageUrl}/${size}${path}` : "";
}

export function backdropUrl(path) {
  return posterUrl(path, "original");
}

export function normalizeMovie(item) {
  if (!item || typeof item !== "object" || !Number.isInteger(Number(item.id)) || Number(item.id) <= 0) {
    throw new Error("TMDB вернул фильм без корректного идентификатора.");
  }

  const mediaType = item.media_type || (item.first_air_date || item.name ? "tv" : "movie");
  const releaseDate = item.release_date || item.first_air_date || "";
  const runtime = item.runtime || item.episode_run_time?.[0];
  const genreNames = mediaType === "tv" ? tvGenreNames : movieGenreNames;
  const genres = item.genres
    ? item.genres.map((genre) => genre.name)
    : (item.genre_ids || []).map((id) => genreNames[id]).filter(Boolean);
  const genreIds = item.genres
    ? item.genres.map((genre) => genre.id)
    : item.genre_ids || [];

  return {
    id: `${mediaType === "tv" ? "tmdb-tv" : "tmdb"}-${item.id}`,
    tmdbId: item.id,
    mediaType,
    title: item.title || item.name || "Без названия",
    originalTitle: item.original_title || item.original_name || item.title || item.name || "Без названия",
    year: Number(releaseDate.slice(0, 4)) || null,
    releaseDate,
    rating: Number(item.vote_average || 0),
    popularity: Number(item.popularity || 0),
    genres: [...new Set(genres)],
    genreIds,
    poster: posterUrl(item.poster_path),
    backdrop: backdropUrl(item.backdrop_path),
    description: item.overview || "Описание пока не добавлено.",
    duration: runtime
      ? mediaType === "tv"
        ? `${runtime} мин / серия`
        : `${Math.floor(runtime / 60)} ч ${runtime % 60} мин`
      : "Уточняется",
    country: item.production_countries?.map((country) => country.name).join(", ") || "Уточняется",
    actors: item.credits?.cast?.slice(0, 8).map((actor) => actor.name) || [],
    directors: item.credits?.crew?.filter((person) => person.job === "Director").map((person) => ({
      id: person.id,
      name: person.name,
    })) || [],
    trailer: item.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer")?.key || "",
    cast: item.credits?.cast?.slice(0, 12).map((actor) => ({
      id: actor.id,
      name: actor.name,
      character: actor.character || "",
      profile: posterUrl(actor.profile_path, "w185"),
    })) || [],
    seasons: item.number_of_seasons || null,
    episodes: item.number_of_episodes || null,
  };
}

export async function getPopularMovies(signal) {
  return requireResultsPage(await tmdbRequest("/movie/popular", {}, signal), "фильмов");
}

export async function getNowPlayingMovies(signal) {
  return requireResultsPage(await tmdbRequest("/movie/now_playing", {}, signal), "фильмов");
}

export async function getTopRatedMovies(signal) {
  return requireResultsPage(await tmdbRequest("/movie/top_rated", {}, signal), "фильмов");
}

export async function getUpcomingMovies(signal) {
  return requireResultsPage(await tmdbRequest("/movie/upcoming", {}, signal), "фильмов");
}

export async function getPopularSeries(signal) {
  return requireResultsPage(await tmdbRequest("/tv/popular", {}, signal), "сериалов");
}

export async function getTopRatedSeries(signal) {
  return requireResultsPage(await tmdbRequest("/tv/top_rated", {}, signal), "сериалов");
}

export async function getOnAirSeries(signal) {
  return requireResultsPage(await tmdbRequest("/tv/on_the_air", {}, signal), "сериалов");
}

export async function getTrendingMovies(signal) {
  const response = await tmdbRequest("/trending/all/week", {}, signal);
  return {
    ...response,
    results: requireResults(response, "трендов").map((item) => ({
      ...item,
      media_type: item.media_type || (item.first_air_date ? "tv" : "movie"),
    })).map(normalizeMovie),
  };
}

export async function searchCatalog(query, signal, mediaType = "all", filters = {}) {
  const requests = [];
  if (mediaType !== "tv") {
    requests.push(tmdbRequest("/search/movie", {
      query,
      page: 1,
      include_adult: false,
      year: filters.year || undefined,
    }, signal)
      .then((response) => requireResults(response, "результатов поиска фильмов")
        .map((movie) => ({ ...movie, media_type: "movie" }))));
  }
  if (mediaType !== "movie") {
    requests.push(tmdbRequest("/search/tv", {
      query,
      page: 1,
      first_air_date_year: filters.year || undefined,
    }, signal)
      .then((response) => requireResults(response, "результатов поиска сериалов")
        .map((show) => ({ ...show, media_type: "tv" }))));
  }
  return (await Promise.all(requests))
    .flat()
    .map(normalizeMovie)
    .sort((a, b) => b.popularity - a.popularity);
}

export async function getMovieGenres(signal) {
  const response = await tmdbRequest("/genre/movie/list", {}, signal);
  if (!Array.isArray(response.genres)
    || response.genres.some((genre) => !Number.isInteger(Number(genre?.id)) || typeof genre.name !== "string")) {
    throw new Error("TMDB вернул некорректный список жанров. Попробуйте позже.");
  }
  return response.genres;
}

export async function getTVGenres(signal) {
  const response = await tmdbRequest("/genre/tv/list", {}, signal);
  if (!Array.isArray(response.genres)
    || response.genres.some((genre) => !Number.isInteger(Number(genre?.id)) || typeof genre.name !== "string")) {
    throw new Error("TMDB вернул некорректный список жанров сериалов. Попробуйте позже.");
  }
  return response.genres;
}

export async function discoverMovies(params = {}, signal) {
  const response = await tmdbRequest("/discover/movie", {
    include_adult: false,
    include_video: false,
    page: 1,
    ...params,
  }, signal);
  return {
    ...response,
    results: requireResults(response, "фильмов").map((movie) => ({ ...movie, media_type: "movie" })).map(normalizeMovie),
  };
}

export async function discoverSeries(params = {}, signal) {
  const response = await tmdbRequest("/discover/tv", {
    include_adult: false,
    page: 1,
    ...params,
  }, signal);
  return {
    ...response,
    results: requireResults(response, "сериалов")
      .map((series) => ({ ...series, media_type: "tv" }))
      .map(normalizeMovie),
  };
}

export async function getMovieRecommendations(id, signal) {
  const response = await tmdbRequest(`/movie/${id}/recommendations`, {}, signal);
  return requireResults(response, "рекомендаций").map((movie) => ({ ...movie, media_type: "movie" })).map(normalizeMovie);
}

export async function getSimilarMovies(id, signal) {
  const response = await tmdbRequest(`/movie/${id}/similar`, {}, signal);
  return requireResults(response, "похожих фильмов").map((movie) => ({ ...movie, media_type: "movie" })).map(normalizeMovie);
}

export async function getTVRecommendations(id, signal) {
  const response = await tmdbRequest(`/tv/${id}/recommendations`, {}, signal);
  return requireResults(response, "рекомендаций сериалов")
    .map((series) => ({ ...series, media_type: "tv" }))
    .map(normalizeMovie);
}

export async function getSimilarSeries(id, signal) {
  const response = await tmdbRequest(`/tv/${id}/similar`, {}, signal);
  return requireResults(response, "похожих сериалов")
    .map((series) => ({ ...series, media_type: "tv" }))
    .map(normalizeMovie);
}

export async function getPersonDetails(id, signal) {
  const person = await tmdbRequest(`/person/${id}`, { append_to_response: "combined_credits" }, signal);
  if (!person.id || !person.name) {
    throw new Error("TMDB вернул неполные данные об актёре.");
  }
  const credits = [...new Map(
    requireResults({ results: person.combined_credits?.cast }, "фильмографии актёра")
      .map(normalizeMovie)
      .sort((a, b) => b.popularity - a.popularity)
      .map((movie) => [movie.id, movie])
  ).values()].slice(0, 30);

  return {
    id: person.id,
    name: person.name,
    biography: person.biography || "Биография пока не добавлена.",
    birthday: person.birthday || "",
    placeOfBirth: person.place_of_birth || "",
    department: person.known_for_department || "",
    profile: posterUrl(person.profile_path, "w500"),
    credits,
  };
}

export async function getMovieDetails(id, signal) {
  const movie = await tmdbRequest(`/movie/${id}`, { append_to_response: "credits,videos" }, signal);
  return normalizeMovie({ ...movie, media_type: "movie" });
}

export async function getTVDetails(id, signal) {
  const series = await tmdbRequest(`/tv/${id}`, { append_to_response: "credits,videos" }, signal);
  return normalizeMovie({ ...series, media_type: "tv" });
}
