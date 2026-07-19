<template>
  <nav class="navbar">
    <!-- LEFT: BRANDING LOGO -->
    <div class="nav-left">
      <i class="ti ti-video logo-icon"></i>
      <a href="#" class="logo">L U M I <span>È</span> R E</a>
    </div>

    <!-- CENTER: CINEMATIC SEARCH BAR -->
    <div class="nav-center">
      <div class="search-container">
        <span class="search-icon">
          <i class="ti ti-search"></i>
        </span>
        <input
          v-model="searchQuery"
          @input="onSearch"
          type="text"
          class="search-input"
          placeholder="Search cinematic masterpieces..."
        />
      </div>
    </div>

    <!-- RIGHT: DASHBOARD ACTIONS & WATCHLIST -->
    <div class="nav-right">
      <div
        class="watchlist-status"
        title="View your saved collection"
        @click="emit('toggleWatchlistDrawer')"
      >
        <i class="ti ti-bookmark"></i>
        <span class="watchlist-label">My Archive</span>
        <Transition name="badge-pop">
          <span v-if="watchlistCount > 0" class="watchlist-badge">
            {{ watchlistCount }}
          </span>
        </Transition>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from "vue";
import { useWatchlistStore } from "../stores/watchlist";

const emit = defineEmits(["searchChange", "toggleWatchlistDrawer"]);
const watchlistStore = useWatchlistStore();

const searchQuery = ref("");
let debounceTimer = null;

// Track total length reactively from global Pinia state array
const watchlistCount = computed(() => watchlistStore.items.length);

const onSearch = () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    emit("searchChange", searchQuery.value);
  }, 400);
};
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  padding: 1.5rem 6%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0));
  backdrop-filter: blur(12px);
  z-index: 1000;
}

/* 3-Column structural layout orchestration */
.nav-left,
.nav-right {
  flex: 1;
  display: flex;
  align-items: center;
}

.nav-right {
  justify-content: flex-end;
}

.nav-center {
  flex: 2;
  display: flex;
  justify-content: center;
  align-items: center;
}

.logo-icon {
  font-size: 48px;
  color: var(--accent-gold);
}

.logo {
  margin-left: 12px;
  font-family: "Cinzel", serif;
  font-size: 1.8rem;
  letter-spacing: 0.4rem;
  color: var(--text-main);
  text-decoration: none;
  font-weight: 600;
  white-space: nowrap;
}

.logo span {
  color: var(--accent-gold);
}

.search-container {
  position: relative;
  width: 100%;
  max-width: 450px; /* Increased wide structural footprint for center view */
}

.search-input {
  width: 100%;
  padding: 0.65rem 1rem 0.65rem 2.6rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  color: var(--text-main);
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-gold);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 20px rgba(197, 168, 128, 0.15);
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--accent-gold);
  pointer-events: none;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
}

/* WATCHLIST STRIP BADGE STYLES */
.watchlist-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-main);
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease;
  white-space: nowrap;
}

.watchlist-status:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(197, 168, 128, 0.25);
}

.watchlist-status i {
  color: var(--accent-gold);
  font-size: 1.1rem;
}

.watchlist-badge {
  background-color: var(--accent-gold);
  color: #000;
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: -6px;
  right: -6px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

/* INTERACTION MICRO TRANSITIONS FOR BADGE CHANGES */
.badge-pop-enter-active {
  animation: pop-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.badge-pop-leave-active {
  animation: pop-in 0.2s reverse ease-in;
}

@keyframes pop-in {
  0% {
    transform: scale(0);
  }
  70% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

/* RESPONSIVE DESIGN INTERPOLATIONS */
@media (max-width: 992px) {
  .search-container {
    max-width: 300px;
  }
}

@media (max-width: 768px) {
  .navbar {
    padding: 1rem 4%;
  }
  .nav-left,
  .nav-right {
    flex: initial;
  }
  .nav-center {
    flex: 1;
    margin: 0 1rem;
  }
  .search-container {
    max-width: 100%;
  }
  .logo-icon {
    font-size: 28px;
  }
  .logo {
    font-size: 1rem;
    letter-spacing: 0.15rem;
  }
  .watchlist-label {
    display: none; /* Strip text string on compact mobile viewports */
  }
}
</style>
