<template>
  <div class="exhibitor-row">
    <div class="exhibitor-row__header">
      <h2 class="exhibitor-row__title">{{ title }}</h2>
      <span class="exhibitor-row__line"></span>
    </div>

    <div class="exhibitor-row__shelf">
      <div v-for="movie in movies" :key="movie.id" class="film-card">
        <div class="film-card__frame">
          <img
            :src="`https://image.tmdb.org/t/p/w500${movie.poster_path}`"
            :alt="movie.title"
            class="film-card__poster"
          />
          <div class="film-card__score" v-if="movie.vote_average">
            {{ movie.vote_average.toFixed(1) }}
          </div>
        </div>
        <div class="film-card__metadata">
          <span class="film-card__title">{{ movie.title || movie.name }}</span>
          <span class="film-card__year">{{
            getYear(movie.release_date || movie.first_air_date)
          }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const props = defineProps({ title: String, fetchUrl: String });
const movies = ref([]);

const getYear = (dateStr) => (dateStr ? dateStr.split("-")[0] : "N/A");

onMounted(async () => {
  try {
    const response = await axios.get(
      `https://api.themoviedb.org/3${props.fetchUrl}`,
    );
    movies.value = response.data.results.slice(0, 10); // Keep rows strictly curated to 10 top films
  } catch (error) {
    console.error("Error standard parsing row elements:", error);
  }
});
</script>

<style scoped>
.exhibitor-row {
  margin: 60px 0;
  padding: 0 80px;
}

.exhibitor-row__header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
}

.exhibitor-row__title {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 400;
  white-space: nowrap;
}

.exhibitor-row__line {
  height: 1px;
  width: 100%;
  background-color: var(--border-subtle);
}

.exhibitor-row__shelf {
  display: flex;
  gap: 24px;
  overflow-x: scroll;
  scroll-behavior: smooth;
  padding: 8px 0;
}

.exhibitor-row__shelf::-webkit-scrollbar {
  display: none;
}
.exhibitor-row__shelf {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.film-card {
  min-width: 200px;
  flex-shrink: 0;
  cursor: pointer;
}

.film-card__frame {
  position: relative;
  width: 100%;
  height: 300px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
  overflow: hidden;
  transition: border-color 0.4s var(--transition-premium);
}

.film-card__poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(15%);
  transition:
    transform 0.6s var(--transition-premium),
    filter 0.6s var(--transition-premium);
}

.film-card__score {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: rgba(10, 10, 11, 0.85);
  border: 1px solid var(--border-subtle);
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  padding: 4px 6px;
  color: var(--accent-gold);
}

/* Premium micro-animations over hard zoom */
.film-card:hover .film-card__frame {
  border-color: rgba(212, 175, 55, 0.4);
}

.film-card:hover .film-card__poster {
  transform: scale(1.03);
  filter: grayscale(0%);
}

.film-card__metadata {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.film-card__title {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-pure);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.film-card__year {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-family: var(--font-sans);
}

@media (max-width: 768px) {
  .exhibitor-row {
    padding: 0 24px;
  }
  .film-card {
    min-width: 140px;
  }
  .film-card__frame {
    height: 210px;
  }
}
</style>
