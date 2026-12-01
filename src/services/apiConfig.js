export const TMDB_CONFIG = {
  apiKey: import.meta.env.VITE_TMDB_API_KEY?.trim() || "",
  baseUrl: "https://api.themoviedb.org/3",
  imageUrl: "https://image.tmdb.org/t/p",
};
