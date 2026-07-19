import axios from "axios";

const TMDB_API_KEY = import.meta.env.VITE_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const apiClient = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

export const tmdb = {
  getImage(path, size = "original") {
    return path
      ? `https://image.tmdb.org/t/p/${size}${path}`
      : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80";
  },

  async getTrending() {
    // Fetches top multi-trending items (Movies + TV) for a dynamic workspace
    const res = await apiClient.get("/trending/all/week");
    return res.data.results;
  },

  async searchMulti(query) {
    // Allows searching for both collections simultaneously
    const res = await apiClient.get("/search/multi", { params: { query } });
    return res.data.results.filter(
      (item) => item.media_type === "movie" || item.media_type === "tv",
    );
  },

  async getByGenre(genreId, type = "movie") {
    const endpoint = type === "tv" ? "/discover/tv" : "/discover/movie";
    const res = await apiClient.get(endpoint, {
      params: { with_genres: genreId, sort_by: "popularity.desc" },
    });
    // Add media_type context explicitly to preserve tracking in lists
    return res.data.results.map((item) => ({ ...item, media_type: type }));
  },

  async getMediaDetails(id, type = "movie") {
    const targetType = type || "movie";
    const res = await apiClient.get(`/${targetType}/${id}`, {
      params: { append_to_response: "videos,credits,watch/providers" },
    });
    // Inject structural target key explicitly
    return { ...res.data, media_type: targetType };
  },
};
