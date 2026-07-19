import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useWatchlistStore = defineStore("watchlist", () => {
  // State: Initialize both lists from localStorage
  const items = ref(
    JSON.parse(localStorage.getItem("lumiere_watchlist") || "[]"),
  );
  const watchedItems = ref(
    JSON.parse(localStorage.getItem("lumiere_watched") || "[]"),
  );

  // Watchlist Actions
  const toggleWatchlist = (movie) => {
    if (!movie) return;
    const index = items.value.findIndex((item) => item.id === movie.id);
    if (index > -1) {
      items.value.splice(index, 1);
    } else {
      // If moving to watchlist, ensure it's removed from watched history
      toggleWatched(movie, false);

      items.value.push({
        id: movie.id,
        title: movie.title || movie.name,
        poster_path: movie.poster_path,
        release_date: movie.release_date || movie.first_air_date,
        vote_average: movie.vote_average,
        media_type: movie.media_type || "movie",
        genre_ids:
          movie.genre_ids ||
          (movie.genres ? movie.genres.map((g) => g.id) : []),
      });
    }
    localStorage.setItem("lumiere_watchlist", JSON.stringify(items.value));
  };

  // Watched List Actions
  const toggleWatched = (movie, forceState = null) => {
    if (!movie) return;
    const index = watchedItems.value.findIndex((item) => item.id === movie.id);
    const shouldAdd = forceState !== null ? forceState : index === -1;

    if (!shouldAdd && index > -1) {
      watchedItems.value.splice(index, 1);
    } else if (shouldAdd && index === -1) {
      // If marking as watched, automatically remove from watchlist intent row
      const wIndex = items.value.findIndex((item) => item.id === movie.id);
      if (wIndex > -1) items.value.splice(wIndex, 1);

      watchedItems.value.push({
        id: movie.id,
        title: movie.title || movie.name,
        poster_path: movie.poster_path,
        release_date: movie.release_date || movie.first_air_date,
        vote_average: movie.vote_average,
        media_type: movie.media_type || "movie",
        genre_ids:
          movie.genre_ids ||
          (movie.genres ? movie.genres.map((g) => g.id) : []),
      });
    }
    localStorage.setItem("lumiere_watchlist", JSON.stringify(items.value));
    localStorage.setItem("lumiere_watched", JSON.stringify(watchedItems.value));
  };

  const hasItem = (id) => items.value.some((item) => item.id === id);
  const isWatched = (id) => watchedItems.value.some((item) => item.id === id);

  // ADVANCED GETTER: Weighted Taste Profile Calculation
  const preferredGenreIds = computed(() => {
    const genreScores = {};

    // Watchlist items represent interest: Weight = 1
    items.value.forEach((item) => {
      if (item.genre_ids) {
        item.genre_ids.forEach((id) => {
          genreScores[id] = (genreScores[id] || 0) + 1;
        });
      }
    });

    // Watched items represent confirmed taste history: Weight = 3 (Stronger indicator)
    watchedItems.value.forEach((item) => {
      if (item.genre_ids) {
        item.genre_ids.forEach((id) => {
          genreScores[id] = (genreScores[id] || 0) + 3;
        });
      }
    });

    // Sort genres by highest weight score descending
    return Object.keys(genreScores)
      .sort((a, b) => genreScores[b] - genreScores[a])
      .map(Number);
  });

  return {
    items,
    watchedItems,
    toggleWatchlist,
    toggleWatched,
    hasItem,
    isWatched,
    preferredGenreIds,
  };
});
