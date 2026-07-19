<template>
  <Transition name="netflix-fade">
    <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
      <div class="close-bar-protection">
        <button class="close-btn" @click="handleClose">
          <i class="ti ti-x"></i>
        </button>
      </div>

      <div class="modal-card">
        <div class="media-header">
          <iframe
            v-if="isPlaying && trailerKey"
            :id="uid"
            :src="`https://www.youtube.com/embed/${trailerKey}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1`"
            frameborder="0"
            allow="autoplay; encrypted-media"
            allowfullscreen
            class="trailer-iframe"
          ></iframe>

          <div
            v-else
            class="fallback-backdrop animate-fade"
            :style="{
              backgroundImage: `url(${tmdb.getImage(movie?.backdrop_path)})`,
            }"
          >
            <div class="play-trigger-zone" v-if="trailerKey">
              <button class="play-action-btn" @click="startTrailerPlayback">
                <i class="ti ti-player-play-filled"></i> Watch Trailer
              </button>
            </div>
            <div class="play-trigger-zone" v-else>
              <button class="play-action-btn disabled" disabled>
                Trailer Unavailable
              </button>
            </div>
          </div>
          <div class="bottom-vignette"></div>
        </div>

        <div class="modal-body" v-if="movie">
          <h2 class="modal-title">{{ displayTitle }}</h2>
          <p class="modal-tagline" v-if="movie.tagline">
            “{{ movie.tagline }}”
          </p>

          <div class="meta-row">
            <span class="meta-badge">{{
              movie.media_type === "tv" ? "TV Series" : "Movie"
            }}</span>
            <span>{{ displayYear }}</span>
            <span>{{ displayRuntime }}</span>
            <span class="rating-text">
              <i class="ti ti-star-filled"></i>
              {{ movie.vote_average?.toFixed(1) }}
            </span>
          </div>

          <div class="genres-row">
            <span v-for="g in movie.genres" :key="g.id" class="genre-tag">{{
              g.name
            }}</span>
          </div>

          <!-- WATCHLIST ACTION TOOLBAR -->
          <div class="action-bar">
            <!-- Watchlist Button -->
            <button
              class="action-btn watchlist-btn"
              :class="{ 'in-watchlist': isInWatchlist }"
              @click="watchlistStore.toggleWatchlist(movie)"
            >
              <i :class="isInWatchlist ? 'ti ti-check' : 'ti ti-plus'"></i>
              {{ isInWatchlist ? "In Watchlist" : "Add to Watchlist" }}
            </button>

            <!-- NEW: Watched History Toggle Button -->
            <button
              class="action-btn watched-btn"
              :class="{ 'is-watched': isMovieWatched }"
              @click="watchlistStore.toggleWatched(movie)"
            >
              <i :class="isMovieWatched ? 'ti ti-eye-check' : 'ti ti-eye'"></i>
              {{ isMovieWatched ? "Watched" : "Mark as Watched" }}
            </button>
          </div>

          <p class="modal-overview">{{ movie.overview }}</p>

          <!-- STREAMING PROVIDERS -->
          <div
            v-if="streamingProviders.length"
            class="providers-section animate-fade"
          >
            <span class="info-label"
              >Available to Stream On (Opens External Website)</span
            >
            <div class="providers-list">
              <a
                v-for="provider in streamingProviders"
                :key="provider.provider_id"
                :href="getDirectPlatformLink(provider.provider_name)"
                target="_blank"
                rel="noopener noreferrer"
                class="provider-badge-link"
              >
                <div
                  class="provider-badge"
                  :title="`Go directly to ${provider.provider_name} search`"
                >
                  <img
                    :src="tmdb.getImage(provider.logo_path, 'w92')"
                    :alt="provider.provider_name"
                    class="provider-logo"
                  />
                </div>
              </a>
            </div>
          </div>

          <!-- STARRING CAST & PERSONNEL -->
          <div v-if="creatorData || castWithPhotos.length" class="cast-section">
            <span class="info-label">Key Personnel & Cast</span>
            <div class="cast-scroller">
              <div v-if="creatorData" class="actor-card">
                <div class="actor-img-wrapper special-border">
                  <img
                    :src="tmdb.getImage(creatorData.profile_path, 'w185')"
                    :alt="creatorData.name"
                    loading="lazy"
                    class="actor-img"
                  />
                </div>
                <p class="actor-name">{{ creatorData.name }}</p>
                <p class="actor-character highlighted-role">
                  {{ movie.media_type === "tv" ? "Creator" : "Director" }}
                </p>
              </div>

              <div
                v-for="actor in castWithPhotos"
                :key="actor.id"
                class="actor-card"
              >
                <div class="actor-img-wrapper">
                  <img
                    :src="tmdb.getImage(actor.profile_path, 'w185')"
                    :alt="actor.name"
                    loading="lazy"
                    class="actor-img"
                  />
                </div>
                <p class="actor-name">{{ actor.name }}</p>
                <p class="actor-character">{{ actor.character }}</p>
              </div>
            </div>
          </div>

          <hr class="divider" />

          <!-- Financial Context Details -->
          <div class="credits-grid">
            <div v-if="movie.media_type !== 'tv' && movie.budget">
              <span class="info-label">Production Budget</span>
              <p class="info-value">
                ${{ (movie.budget / 1000000).toFixed(1) }}M
              </p>
            </div>
            <div v-if="movie.media_type !== 'tv' && movie.revenue">
              <span class="info-label">Box Office Revenue</span>
              <p class="info-value">
                ${{ (movie.revenue / 1000000).toFixed(1) }}M
              </p>
            </div>
            <div v-if="movie.media_type === 'tv' && movie.number_of_seasons">
              <span class="info-label">Seasons / Episodes</span>
              <p class="info-value">
                {{ movie.number_of_seasons }} Seasons ({{
                  movie.number_of_episodes
                }}
                Ep.)
              </p>
            </div>
            <div>
              <span class="info-label">Status</span>
              <p class="info-value">{{ movie.status || "Released" }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { tmdb } from "../api/tmdb";
import { useWatchlistStore } from "../stores/watchlist";

const props = defineProps({
  movie: { type: Object, default: null },
  isOpen: { type: Boolean, default: false },
  shouldAutoplay: { type: Boolean, default: false },
});
const emit = defineEmits(["close"]);

const watchlistStore = useWatchlistStore();
const isPlaying = ref(false);
const uid = `yt-player-${Math.floor(Math.random() * 100000)}`;

// Dynamic watchlist resolution via store state
const isInWatchlist = computed(() => {
  return props.movie ? watchlistStore.hasItem(props.movie.id) : false;
});

const displayTitle = computed(
  () => props.movie?.title || props.movie?.name || "Untitled Masterpiece",
);
const displayYear = computed(() => {
  const dateStr = props.movie?.release_date || props.movie?.first_air_date;
  return dateStr ? dateStr.slice(0, 4) : "N/A";
});

const displayRuntime = computed(() => {
  if (!props.movie) return "";
  if (props.movie.media_type === "tv") {
    return props.movie.episode_run_time?.length
      ? `${props.movie.episode_run_time[0]} mins/ep`
      : "TV Run Longform";
  }
  return props.movie.runtime ? `${props.movie.runtime} mins` : "";
});

const trailerKey = computed(() => {
  if (!props.movie?.videos?.results) return null;
  const tr = props.movie.videos.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube",
  );
  return tr ? tr.key : null;
});

const streamingProviders = computed(() => {
  const providers = props.movie?.["watch/providers"]?.results;
  return providers?.["US"]?.flatrate ? providers["US"].flatrate : [];
});

const creatorData = computed(() => {
  if (!props.movie) return null;
  if (props.movie.media_type === "tv") {
    return props.movie.created_by?.length ? props.movie.created_by[0] : null;
  }
  return props.movie.credits?.crew?.find((c) => c.job === "Director") || null;
});

const castWithPhotos = computed(() => {
  return (
    props.movie?.credits?.cast
      ?.filter((actor) => actor.profile_path)
      .slice(0, 6) || []
  );
});

const isMovieWatched = computed(() => {
  return props.movie ? watchlistStore.isWatched(props.movie.id) : false;
});

const getDirectPlatformLink = (providerName) => {
  const titleStr = displayTitle.value;
  if (titleStr === "Untitled Masterpiece") return "#";
  const query = encodeURIComponent(titleStr);
  const name = providerName.toLowerCase();
  if (name.includes("netflix"))
    return `https://www.netflix.com/search?q=${query}`;
  if (name.includes("amazon") || name.includes("prime"))
    return `https://www.amazon.com/s?k=${query}&i=instant-video`;
  if (name.includes("disney")) return `https://www.disneyplus.com/search`;
  if (name.includes("hulu")) return `https://www.hulu.com/search?q=${query}`;
  if (name.includes("max") || name.includes("hbo"))
    return `https://www.max.com/search/${query}/`;
  return `https://www.google.com/search?q=watch+${query}+on+${encodeURIComponent(providerName)}`;
};

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal && props.shouldAutoplay && trailerKey.value)
      startTrailerPlayback();
    else if (!newVal) resetPlaybackState();
  },
);

const startTrailerPlayback = () => {
  isPlaying.value = true;
  window.addEventListener("message", handleYoutubePlayerMessages);
};
const resetPlaybackState = () => {
  isPlaying.value = false;
  window.removeEventListener("message", handleYoutubePlayerMessages);
};
const handleClose = () => {
  resetPlaybackState();
  emit("close");
};

const handleYoutubePlayerMessages = (event) => {
  if (typeof event.data === "string" && event.data.includes("infoDelivery")) {
    try {
      const data = JSON.parse(event.data);
      if (data.info && data.info.playerState === 0) resetPlaybackState();
    } catch (e) {}
  }
};

onBeforeUnmount(() =>
  window.removeEventListener("message", handleYoutubePlayerMessages),
);
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(12px);
  z-index: 2000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 3rem 2rem;
  overflow-y: auto;
}
.close-bar-protection {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 70px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0));
  z-index: 2010;
  pointer-events: none;
}
.close-btn {
  position: absolute;
  top: 1.5rem;
  right: 2rem;
  background: #181818;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: white;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  cursor: pointer;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.close-btn:hover {
  background: var(--accent-gold);
  color: black;
  border-color: var(--accent-gold);
  transform: scale(1.08);
}
.modal-card {
  background: #141414;
  border: 1px solid rgba(255, 255, 255, 0.08);
  width: 100%;
  max-width: 850px;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
  margin: 2rem 0;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.8);
}
.media-header {
  position: relative;
  width: 100%;
  padding-top: 56.25%;
  background: #000;
}
.trailer-iframe,
.fallback-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.fallback-backdrop {
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.play-action-btn {
  background: var(--accent-gold);
  color: #000;
  border: none;
  padding: 0.9rem 2.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1rem;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition: transform 0.25s;
}
.play-action-btn:hover {
  transform: scale(1.05);
}
.play-action-btn.disabled {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.3);
  cursor: not-allowed;
}
.bottom-vignette {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 80px;
  background: linear-gradient(to top, #141414, transparent);
  pointer-events: none;
  z-index: 2;
}
.modal-body {
  padding: 2.5rem 3rem;
}
.modal-title {
  font-family: "Cinzel", serif;
  font-size: 2.5rem;
  margin-bottom: 0.2rem;
}
.modal-tagline {
  font-style: italic;
  color: var(--accent-gold);
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}
.meta-row {
  display: flex;
  gap: 1.5rem;
  font-size: 0.9rem;
  color: var(--text-muted);
  align-items: center;
  margin-bottom: 1.2rem;
}
.meta-badge {
  border: 1px solid var(--accent-gold);
  color: var(--accent-gold);
  padding: 0.1rem 0.4rem;
  font-size: 0.75rem;
  border-radius: 3px;
  font-weight: bold;
}
.rating-text {
  color: var(--accent-gold);
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.genres-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.8rem;
}
.genre-tag {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  border-radius: 4px;
  color: var(--text-muted);
}
.action-bar {
  margin-bottom: 1.8rem;
  display: flex;
  gap: 1rem;
}
.action-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: var(--text-main);
  padding: 0.6rem 1.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}
.action-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: var(--text-main);
}
.watchlist-btn.in-watchlist {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  background: rgba(197, 168, 128, 0.1);
}
/* Watched Active Styling */
.watched-btn.is-watched {
  border-color: #28c76f;
  color: #28c76f;
  background: rgba(40, 199, 111, 0.1);
}
.watchlist-action-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: var(--text-main);
  padding: 0.6rem 1.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}
.watchlist-action-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: var(--text-main);
}
.watchlist-action-btn.in-watchlist {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  background: rgba(197, 168, 128, 0.1);
}
.modal-overview {
  color: #d8d8d8;
  font-size: 1.05rem;
  line-height: 1.75;
  font-weight: 300;
  margin-bottom: 2.5rem;
}
.providers-section {
  margin-bottom: 2.5rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  padding: 1.2rem 1.6rem;
  border-radius: 6px;
}
.providers-list {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.8rem;
}
.provider-badge {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.provider-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cast-scroller {
  display: flex;
  overflow-x: auto;
  gap: 1.5rem;
  padding-bottom: 1rem;
}
.actor-card {
  flex: 0 0 100px;
  text-align: center;
}
.actor-img-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto 0.6rem;
  border: 2px solid rgba(255, 255, 255, 0.1);
}
.special-border {
  border: 2px solid var(--accent-gold);
}
.actor-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.actor-name {
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.actor-character {
  font-size: 0.75rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.highlighted-role {
  color: var(--accent-gold);
}
.divider {
  border: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin-bottom: 1.8rem;
}
.credits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.8rem;
}
.info-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--accent-gold);
  display: block;
  margin-bottom: 0.3rem;
}
.info-value {
  font-size: 0.9rem;
  color: #eee;
}
.netflix-fade-enter-active,
.netflix-fade-leave-active {
  transition: opacity 0.5s ease;
}
.netflix-fade-enter-from,
.netflix-fade-leave-to {
  opacity: 0;
}
</style>
