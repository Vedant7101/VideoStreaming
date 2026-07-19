<template>
  <div class="app-container">
    <Navbar
      @searchChange="handleSearch"
      @toggleWatchlistDrawer="isWatchlistOpen = true"
    />

    <HeroShowcase
      v-if="featuredMovies.length > 0 && !isSearching"
      :movies="featuredMovies"
      @moreInfo="(movie) => openDetailedView(movie, false)"
      @watchTrailer="(movie) => openDetailedView(movie, true)"
    />

    <main class="content-section">
      <!-- SEARCH RESULTS VIEW -->
      <div v-if="isSearching">
        <h2 class="section-title">Search Discoveries</h2>
        <div v-if="movies.length" class="movie-grid">
          <MovieCard
            v-for="movie in movies"
            :key="movie.id"
            :movie="movie"
            @select="(summary) => openDetailedView(summary, false)"
          />
        </div>
        <div v-else class="empty-state">
          No cinematic matching patterns detected.
        </div>
      </div>

      <!-- MAIN HOME COMPOSITIONS VIEW -->
      <div v-else>
        <!-- NEW DYNAMIC WATCHLIST RECOMMENDATIONS ROW -->
        <div
          v-if="watchlistRecommendations.length > 0"
          class="genre-row-container premium-recommendations"
        >
          <h2 class="section-title text-gold">Inspired by your Watchlist</h2>
          <div class="movie-grid horizontal-scroller">
            <MovieCard
              v-for="movie in watchlistRecommendations"
              :key="'rec-' + movie.id"
              :movie="movie"
              @select="(summary) => openDetailedView(summary, false)"
            />
          </div>
        </div>

        <!-- STANDARD GENRE ROWS -->
        <div
          v-for="row in genreRows"
          :key="row.title"
          class="genre-row-container"
        >
          <h2 class="section-title">{{ row.title }}</h2>
          <div class="movie-grid horizontal-scroller">
            <MovieCard
              v-for="movie in row.list"
              :key="movie.id"
              :movie="movie"
              @select="(summary) => openDetailedView(summary, false)"
            />
          </div>
        </div>
      </div>
    </main>

    <WatchlistDrawer
      :isOpen="isWatchlistOpen"
      @close="isWatchlistOpen = false"
      @selectMovie="(item) => openDetailedView(item, false)"
    />

    <MovieDetailModal
      :isOpen="isModalOpen"
      :movie="activeModalMovie"
      :shouldAutoplay="shouldAutoplayTrailer"
      @close="closeDetailedView"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { tmdb } from "./api/tmdb";
import { useWatchlistStore } from "./stores/watchlist";
import Navbar from "./components/Navbar.vue";
import HeroShowcase from "./components/HeroShowcase.vue";
import MovieCard from "./components/MovieCard.vue";
import MovieDetailModal from "./components/MovieDetailModal.vue";
import WatchlistDrawer from "./components/WatchlistDrawer.vue";

const watchlistStore = useWatchlistStore();

const movies = ref([]);
const featuredMovies = ref([]);
const isSearching = ref(false);
const isWatchlistOpen = ref(false);
const watchlistRecommendations = ref([]);

const genreRows = ref([
  { id: 28, type: "movie", title: "Action Prestige", list: [] },
  { id: 18, type: "movie", title: "Dramatic Works", list: [] },
  { id: 10759, type: "tv", title: "Action & Adventure Series", list: [] },
  { id: 878, type: "movie", title: "Sci-Fi & Cybernetics", list: [] },
  { id: 18, type: "tv", title: "Premium TV Dramas", list: [] },
]);

const isModalOpen = ref(false);
const activeModalMovie = ref(null);
const shouldAutoplayTrailer = ref(false);

watch(
  () => watchlistStore.preferredGenreIds,
  async (newGenreIds) => {
    if (!newGenreIds || newGenreIds.length === 0) {
      watchlistRecommendations.value = [];
      return;
    }
    try {
      const primaryGenre = newGenreIds[0];
      const results = await tmdb.getByGenre(primaryGenre, "movie");
      watchlistRecommendations.value = results
        .filter((movie) => !watchlistStore.hasItem(movie.id))
        .slice(0, 12);
    } catch (err) {
      console.error("Error generating personal recommendations feed:", err);
    }
  },
  { immediate: true, deep: true },
);

const loadAppWorkspace = async () => {
  try {
    isSearching.value = false;
    const trending = await tmdb.getTrending();
    if (trending.length > 0) {
      const topTrending = trending.slice(0, 5);
      const detailPromises = topTrending.map((item) =>
        tmdb.getMediaDetails(item.id, item.media_type),
      );
      featuredMovies.value = await Promise.all(detailPromises);
    }

    await Promise.all(
      genreRows.value.map(async (row) => {
        row.list = await tmdb.getByGenre(row.id, row.type);
      }),
    );
  } catch (error) {
    console.error("Initialization sequence broken:", error);
  }
};

const handleSearch = async (query) => {
  if (!query.trim()) {
    isSearching.value = false;
    return;
  }
  try {
    isSearching.value = true;
    movies.value = await tmdb.searchMulti(query);
  } catch (error) {
    console.error("Search criteria error:", error);
  }
};

const openDetailedView = async (movieSummary, autoplay = false) => {
  if (!movieSummary) return;
  try {
    shouldAutoplayTrailer.value = autoplay;
    const type = movieSummary.media_type || "movie";
    const fullyDetailed = await tmdb.getMediaDetails(movieSummary.id, type);
    activeModalMovie.value = { ...fullyDetailed, media_type: type };
    isModalOpen.value = true;
    document.body.style.overflow = "hidden";
  } catch (e) {
    console.error("Error opening detailed modal:", e);
  }
};

const closeDetailedView = () => {
  isModalOpen.value = false;
  activeModalMovie.value = null;
  shouldAutoplayTrailer.value = false;
  document.body.style.overflow = "";
};

onMounted(() => {
  loadAppWorkspace();
});
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: var(--bg-color);
}
.content-section {
  padding: 3rem 6%;
}
.genre-row-container {
  margin-bottom: 4rem;
}
.premium-recommendations {
  background: linear-gradient(
    90deg,
    rgba(197, 168, 128, 0.03) 0%,
    rgba(0, 0, 0, 0) 100%
  );
  padding: 1.5rem 1rem;
  border-left: 3px solid var(--accent-gold);
  border-radius: 4px;
}
.section-title {
  font-family: "Cinzel", serif;
  font-size: 1.4rem;
  letter-spacing: 0.15rem;
  margin-bottom: 1.8rem;
  position: relative;
  display: inline-block;
}
.section-title::after {
  content: "";
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 40px;
  height: 1px;
  background-color: var(--accent-gold);
}
.text-gold {
  color: var(--accent-gold);
}
.movie-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 2rem;
}
.horizontal-scroller {
  display: flex;
  overflow-x: auto;
  gap: 1.5rem;
  padding-bottom: 1rem;
  scroll-behavior: smooth;
}
.horizontal-scroller::-webkit-scrollbar {
  height: 4px;
}
.horizontal-scroller::-webkit-scrollbar-thumb {
  background: rgba(197, 168, 128, 0.3);
  border-radius: 4px;
}
.horizontal-scroller::-webkit-scrollbar-thumb:hover {
  background: var(--accent-gold);
}
.horizontal-scroller > * {
  flex: 0 0 200px;
}
.empty-state {
  text-align: center;
  padding: 5rem 0;
  color: var(--text-muted);
  font-weight: 300;
  font-size: 1.1rem;
}
</style>
