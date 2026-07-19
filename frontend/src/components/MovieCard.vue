<template>
  <div class="movie-card" @click="$emit('select', movie)">
    <div class="card-img-wrapper">
      <img
        :src="tmdb.getImage(movie.poster_path, 'w500')"
        :alt="displayTitle"
        loading="lazy"
      />
      <div v-if="movie.media_type" class="type-indicator">
        {{ movie.media_type === "tv" ? "TV Series" : "Movie" }}
      </div>
    </div>
    <div class="card-details">
      <h3 class="card-title">{{ displayTitle }}</h3>
      <div class="card-meta">
        <span>{{ displayYear }}</span>
        <span class="rating">
          <i class="ti ti-star-filled"></i>
          {{ movie.vote_average?.toFixed(1) || "0.0" }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { tmdb } from "../api/tmdb";

const props = defineProps({
  movie: { type: Object, required: true },
});
defineEmits(["select"]);

const displayTitle = computed(
  () => props.movie.title || props.movie.name || "Untitled Masterpiece",
);
const displayYear = computed(() => {
  const dateStr = props.movie.release_date || props.movie.first_air_date;
  return dateStr ? dateStr.slice(0, 4) : "N/A";
});
</script>

<style scoped>
.movie-card {
  background-color: var(--card-bg);
  border-radius: 6px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.03);
  position: relative;
}
.movie-card:hover {
  transform: translateY(-8px);
  border-color: rgba(197, 168, 128, 0.3);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.6);
}
.card-img-wrapper {
  position: relative;
  padding-top: 150%;
  overflow: hidden;
}
.card-img-wrapper img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}
.movie-card:hover .card-img-wrapper img {
  transform: scale(1.05);
}
.type-indicator {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(0, 0, 0, 0.75);
  border: 1px solid var(--accent-gold);
  color: var(--accent-gold);
  font-size: 0.65rem;
  padding: 0.1rem 0.4rem;
  border-radius: 3px;
  text-transform: uppercase;
  letter-spacing: 0.05rem;
  font-weight: 600;
}
.card-details {
  padding: 1rem;
}
.card-title {
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.3rem;
  transition: color 0.3s ease;
}
.movie-card:hover .card-title {
  color: var(--accent-gold);
}
.card-meta {
  font-size: 0.8rem;
  color: var(--text-muted);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rating {
  color: var(--accent-gold);
  display: flex;
  align-items: center;
  gap: 4px;
}
.rating i {
  font-size: 1rem;
}
</style>
