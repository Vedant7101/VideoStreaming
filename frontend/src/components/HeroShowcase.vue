<template>
  <section
    v-if="movies && movies.length"
    class="hero"
    :style="{
      backgroundImage: `linear-gradient(to right, #0a0a0a 30%, rgba(10,10,10,0.4) 60%, rgba(10,10,10,0.1) 100%), url(${tmdb.getImage(currentMovie.backdrop_path)})`,
    }"
  >
    <div class="hero-content">
      <div class="movie-text-details">
        <p class="tagline">
          {{ currentMovie.tagline || "Lumière Premium Spotlight" }}
        </p>
        <h1 class="movie-title">{{ currentMovie.title }}</h1>

        <div class="meta-info">
          <span class="rating">HD</span>
          <span>{{ currentMovie.release_date?.slice(0, 4) }}</span>
          <span v-if="currentMovie.runtime"
            >{{ currentMovie.runtime }} mins</span
          >
          <span style="color: var(--accent-gold)">
            ★ {{ currentMovie.vote_average?.toFixed(1) }}
          </span>
        </div>

        <div class="genres-container" v-if="currentMovie.genres">
          <span
            v-for="genre in currentMovie.genres"
            :key="genre.id"
            class="genre-tag"
          >
            {{ genre.name }}
          </span>
        </div>

        <p class="synopsis">{{ currentMovie.overview }}</p>
      </div>

      <!-- BUTTONS ANCHORED STABLY AT THE BOTTOM OF THE TEXT CONTENT AREA -->
      <div class="btn-group">
        <button
          v-if="trailerKey"
          type="button"
          class="btn btn-primary"
          @click.prevent="$emit('watchTrailer', currentMovie)"
        >
          ► Watch Trailer
        </button>
        <button v-else class="btn btn-primary disabled" disabled>
          No Trailer Available
        </button>

        <button
          type="button"
          class="btn btn-secondary"
          @click.prevent="$emit('moreInfo', currentMovie)"
        >
          More Info
        </button>

        <!-- WATCHLIST SWITCH ACCORDING TO PINIA CONTEXT -->
        <button
          type="button"
          class="btn btn-watchlist-hero"
          :class="{ 'in-watchlist': isInWatchlist }"
          @click.prevent="watchlistStore.toggleWatchlist(currentMovie)"
        >
          <i :class="isInWatchlist ? 'ti ti-check' : 'ti ti-plus'"></i>
          {{ isInWatchlist ? "In Watchlist" : "Watchlist" }}
        </button>
      </div>
    </div>

    <!-- MARKERS LOCK TO BOTTOM OF HERO WRAPPER -->
    <div v-if="movies.length > 1" class="slideshow-markers">
      <button
        v-for="(movie, index) in movies"
        :key="'marker-' + movie.id"
        type="button"
        class="marker-dot"
        :class="{ active: index === currentIndex }"
        @click="selectSlide(index)"
        :aria-label="`Go to slide ${index + 1}`"
      ></button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { tmdb } from "../api/tmdb";
import { useWatchlistStore } from "../stores/watchlist";

const props = defineProps({
  movies: { type: Array, required: true, default: () => [] },
  interval: { type: Number, default: 7000 },
});

defineEmits(["watchTrailer", "moreInfo"]);

const watchlistStore = useWatchlistStore();
const currentIndex = ref(0);
let timer = null;

const currentMovie = computed(() => {
  return props.movies[currentIndex.value] || null;
});

const startTimer = () => {
  stopTimer();
  if (props.movies.length > 1) {
    timer = setInterval(() => {
      currentIndex.value = (currentIndex.value + 1) % props.movies.length;
    }, props.interval);
  }
};

const stopTimer = () => {
  if (timer) clearInterval(timer);
};

const selectSlide = (index) => {
  currentIndex.value = index;
  startTimer();
};

watch(
  () => props.movies,
  () => {
    currentIndex.value = 0;
    startTimer();
  },
  { deep: true },
);

onMounted(() => {
  startTimer();
});

onUnmounted(() => {
  stopTimer();
});

const isInWatchlist = computed(() => {
  return currentMovie.value
    ? watchlistStore.hasItem(currentMovie.value.id)
    : false;
});

const trailerKey = computed(() => {
  if (!currentMovie.value?.videos?.results) return null;
  const trailer = currentMovie.value.videos.results.find(
    (vid) => vid.type === "Trailer" && vid.site === "YouTube",
  );
  return trailer ? trailer.key : null;
});
</script>

<style scoped>
.hero {
  position: relative;
  min-height: 85vh;
  display: flex;
  align-items: center;
  padding: 0 6%;
  background-repeat: no-repeat;
  background-position: center top;
  background-size: cover;
  transition: background-image 0.6s ease-in-out;
}
/* ADJUSTED FOR STATIC BUTTON LAYOUT LOCKING */
.hero-content {
  max-width: 650px;
  z-index: 2;
  margin-top: 5rem;
  display: flex;
  flex-direction: column;
  min-height: 420px;
  justify-content: space-between;
}
.movie-text-details {
  flex-grow: 1;
}
.tagline {
  font-family: "Cinzel", serif;
  color: var(--accent-gold);
  font-size: 0.85rem;
  letter-spacing: 0.3rem;
  text-transform: uppercase;
  margin-bottom: 1rem;
}
.movie-title {
  font-family: "Cinzel", serif;
  font-size: 3.8rem;
  font-weight: 400;
  line-height: 1.15;
  margin-bottom: 1.2rem;
  letter-spacing: 0.05rem;
}
.meta-info {
  display: flex;
  gap: 1.5rem;
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 1.2rem;
  align-items: center;
}
.rating {
  border: 1px solid var(--accent-gold);
  color: var(--accent-gold);
  padding: 0.1rem 0.4rem;
  font-size: 0.8rem;
  border-radius: 3px;
  font-weight: 600;
}
.genres-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}
.genre-tag {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  border-radius: 4px;
  color: var(--text-muted);
  letter-spacing: 0.05rem;
}
.synopsis {
  color: var(--text-muted);
  font-size: 1rem;
  margin-bottom: 2.5rem;
  font-weight: 300;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 4.8rem;
}
/* BUTTON GROUP FIXED LOCKING POSITION */
.btn-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: auto;
}
.btn {
  padding: 0.8rem 2.2rem;
  font-family: "Inter", sans-serif;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
}
.btn-primary {
  background-color: var(--accent-gold);
  color: #000;
  border: 1px solid var(--accent-gold);
}
.btn-primary:hover {
  background-color: transparent;
  color: var(--accent-gold);
  box-shadow: 0 0 20px rgba(197, 168, 128, 0.35);
}
.btn-primary.disabled {
  background-color: #222;
  border-color: #222;
  color: #555;
  cursor: not-allowed;
}
.btn-secondary {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(5px);
}
.btn-secondary:hover {
  background-color: rgba(255, 255, 255, 0.15);
  border-color: var(--text-main);
}
.btn-watchlist-hero {
  background-color: rgba(0, 0, 0, 0.4);
  color: var(--text-main);
  border: 1px solid rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(5px);
  gap: 0.4rem;
}
.btn-watchlist-hero:hover {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: var(--text-main);
}
.btn-watchlist-hero.in-watchlist {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  background-color: rgba(197, 168, 128, 0.1);
}
.slideshow-markers {
  position: absolute;
  bottom: 2rem;
  left: 6%;
  display: flex;
  gap: 0.6rem;
  align-items: center;
  z-index: 3;
}
.marker-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.3s ease;
}
.marker-dot:hover {
  background-color: rgba(255, 255, 255, 0.5);
}
.marker-dot.active {
  background-color: var(--accent-gold);
  transform: scale(1.2);
  box-shadow: 0 0 8px var(--accent-gold);
}
@media (max-width: 768px) {
  .movie-title {
    font-size: 2.3rem;
  }
  .hero {
    min-height: 70vh;
    padding: 0 4%;
  }
  .hero-content {
    min-height: auto;
  }
  .slideshow-markers {
    left: 4%;
    bottom: 1.5rem;
  }
}
</style>
