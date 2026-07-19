<template>
  <div class="hero" v-if="featured">
    <div class="hero__backdrop-wrapper">
      <img
        :src="`https://image.tmdb.org/t/p/original${featured.backdrop_path}`"
        class="hero__backdrop"
      />
      <div class="hero__overlay"></div>
    </div>

    <div class="hero__content">
      <span class="hero__tag">Curated Spotlight</span>
      <h1 class="hero__title">{{ featured.title || featured.name }}</h1>
      <p class="hero__overview">{{ featured.overview }}</p>

      <div class="hero__actions">
        <button class="btn btn--primary">
          <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor">
            <path d="M0 0v16l14-8z" />
          </svg>
          Experience Film
        </button>
        <button class="btn btn--secondary">Details</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const props = defineProps({ fetchUrl: String });
const featured = ref(null);

onMounted(async () => {
  try {
    const response = await axios.get(
      `https://api.themoviedb.org/3${props.fetchUrl}`,
    );
    const items = response.data.results;
    // Choose the highest-rated item from the list to fit the "Premium" tone
    featured.value = items.sort((a, b) => b.vote_average - a.vote_average)[0];
  } catch (error) {
    console.error("Error setting up premium spotlight:", error);
  }
});
</script>

<style scoped>
.hero {
  position: relative;
  height: 85vh;
  display: flex;
  align-items: center;
  padding: 0 80px;
}

.hero__backdrop-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.hero__backdrop {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45; /* Darker, high-contrast premium layout */
}

.hero__overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to right, var(--bg-primary) 20%, transparent 60%),
    linear-gradient(to top, var(--bg-primary) 0%, transparent 40%);
}

.hero__content {
  position: relative;
  z-index: 2;
  max-width: 580px;
}

.hero__tag {
  font-family: var(--font-sans);
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.25em;
  color: var(--accent-gold);
  font-weight: 600;
  display: block;
  margin-bottom: 16px;
}

.hero__title {
  font-family: var(--font-display);
  font-size: 3.5rem;
  font-weight: 400;
  line-height: 1.1;
  margin-bottom: 20px;
}

.hero__overview {
  color: var(--text-muted);
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 32px;
  /* Limit text to 3 lines */
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hero__actions {
  display: flex;
  gap: 16px;
}

.btn {
  font-family: var(--font-sans);
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 14px 28px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.3s var(--transition-premium);
}

.btn--primary {
  background-color: var(--text-pure);
  color: var(--bg-primary);
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}

.btn--primary:hover {
  background-color: var(--accent-gold);
}

.btn--secondary {
  background-color: transparent;
  color: var(--text-pure);
  border-color: rgba(255, 255, 255, 0.2);
}

.btn--secondary:hover {
  border-color: var(--text-pure);
  background-color: rgba(255, 255, 255, 0.05);
}

@media (max-width: 768px) {
  .hero {
    padding: 0 24px;
    height: 70vh;
  }
  .hero__title {
    font-size: 2.2rem;
  }
}
</style>
