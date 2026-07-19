<template>
  <Transition name="slide-drawer">
    <div v-if="isOpen" class="drawer-overlay" @click.self="$emit('close')">
      <div class="drawer-panel">
        <!-- HEADER SECTION -->
        <div class="drawer-header">
          <h3><i class="ti ti-library"></i> Cinematic Archive</h3>
          <button class="close-drawer-btn" @click="$emit('close')">
            <i class="ti ti-x"></i>
          </button>
        </div>

        <!-- THREE-BUTTON PROFILE SEGMENTATION SWITCH -->
        <div class="drawer-navigation-filter">
          <button
            class="filter-btn"
            :class="{ active: currentFilter === 'all' }"
            @click="currentFilter = 'all'"
          >
            All <span class="count-badge">{{ totalCount }}</span>
          </button>

          <button
            class="filter-btn"
            :class="{ active: currentFilter === 'watchlist' }"
            @click="currentFilter = 'watchlist'"
          >
            Wish to Watch <span class="count-badge">{{ watchlistCount }}</span>
          </button>

          <button
            class="filter-btn"
            :class="{ active: currentFilter === 'watched' }"
            @click="currentFilter = 'watched'"
          >
            Watched <span class="count-badge">{{ watchedCount }}</span>
          </button>
        </div>

        <!-- DRAWER CONTENT BODY -->
        <div class="drawer-body">
          <!-- Empty View State Management -->
          <div v-if="filteredList.length === 0" class="empty-state">
            <i :class="getEmptyStateIcon()"></i>
            <p>This collection tier is currently empty.</p>
            <span>Your logged curation patterns will manifest here.</span>
          </div>

          <!-- Dynamic Matrix List Feed -->
          <div v-else class="watchlist-items-list">
            <div
              v-for="item in filteredList"
              :key="item.id + '-' + item.listType"
              class="watchlist-item-card"
              @click="handleItemClick(item)"
            >
              <div class="item-poster">
                <img
                  v-if="item.poster_path"
                  :src="tmdb.getImage(item.poster_path, 'w92')"
                  :alt="item.title"
                />
                <div v-else class="fallback-poster-icon">
                  <i class="ti ti-video"></i>
                </div>
              </div>

              <div class="item-details">
                <div class="title-row">
                  <h4>{{ item.title }}</h4>
                  <!-- Visual Type Tag for the consolidated "All" view -->
                  <span
                    v-if="currentFilter === 'all'"
                    class="status-tag"
                    :class="item.listType"
                  >
                    {{ item.listType === "watchlist" ? "Queue" : "Seen" }}
                  </span>
                </div>
                <div class="item-meta">
                  <span class="year">{{
                    item.release_date?.slice(0, 4) || "N/A"
                  }}</span>
                  <span class="rating"
                    >★ {{ item.vote_average?.toFixed(1) || "0.0" }}</span
                  >
                </div>
              </div>

              <!-- Context-Aware Deletion Router -->
              <button
                class="remove-item-btn"
                :title="
                  item.listType === 'watchlist'
                    ? 'Remove from Watchlist'
                    : 'Remove from Watched History'
                "
                @click.stop="removeItem(item)"
              >
                <i class="ti ti-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed } from "vue";
import { useWatchlistStore } from "../stores/watchlist";
import { tmdb } from "../api/tmdb";

defineProps({
  isOpen: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "selectMovie"]);
const watchlistStore = useWatchlistStore();

// Navigation tracking system: 'all' | 'watchlist' | 'watched'
const currentFilter = ref("all");

// Reactive list size metrics
const watchlistCount = computed(() => watchlistStore.items.length);
const watchedCount = computed(() => watchlistStore.watchedItems.length);
const totalCount = computed(() => watchlistCount.value + watchedCount.value);

// Consolidates arrays and explicitly injects a metadata tracking tag
const filteredList = computed(() => {
  const taggedWatchlist = watchlistStore.items.map((item) => ({
    ...item,
    listType: "watchlist",
  }));
  const taggedWatched = watchlistStore.watchedItems.map((item) => ({
    ...item,
    listType: "watched",
  }));

  if (currentFilter.value === "watchlist") return taggedWatchlist;
  if (currentFilter.value === "watched") return taggedWatched;

  // 'all' view merged stack sorting
  return [...taggedWatchlist, ...taggedWatched];
});

// Dynamic graphics allocation engine for empty arrays
const getEmptyStateIcon = () => {
  if (currentFilter.value === "watchlist") return "ti ti-bookmark-off";
  if (currentFilter.value === "watched") return "ti ti-eye-off";
  return "ti ti-box-off";
};

// Target removal handler
const removeItem = (item) => {
  if (item.listType === "watchlist") {
    watchlistStore.toggleWatchlist(item);
  } else {
    watchlistStore.toggleWatched(item);
  }
};

const handleItemClick = (item) => {
  emit("close");
  emit("selectMovie", item);
};
</script>

<style scoped>
.drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  z-index: 3000;
  display: flex;
  justify-content: flex-end;
}

.drawer-panel {
  width: 100%;
  max-width: 420px;
  height: 100%;
  background: #141414;
  border-left: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: -10px 0 30px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}

.drawer-header {
  padding: 1.5rem 1.5rem 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.drawer-header h3 {
  font-family: "Cinzel", serif;
  font-size: 1.2rem;
  letter-spacing: 0.05rem;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.drawer-header h3 i {
  color: var(--accent-gold);
}

.close-drawer-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1.3rem;
  cursor: pointer;
  transition: color 0.2s;
}

.close-drawer-btn:hover {
  color: var(--accent-gold);
}

/* 3-BUTTON FILTER SEGMENTATION STYLING */
.drawer-navigation-filter {
  display: flex;
  padding: 0 1.5rem 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  gap: 0.5rem;
}

.filter-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  padding: 0.5rem 0.2rem;
  border-radius: 4px;
  font-family: "Inter", sans-serif;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
}

.filter-btn.active {
  background: rgba(197, 168, 128, 0.08);
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}

.count-badge {
  font-size: 0.7rem;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-main);
  padding: 1px 5px;
  border-radius: 10px;
  font-weight: 600;
}

.filter-btn.active .count-badge {
  background: var(--accent-gold);
  color: #000;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

/* EMPTY STATE WORKSPACE GRAPHICS */
.empty-state {
  text-align: center;
  padding: 5rem 1rem;
  color: var(--text-muted);
}

.empty-state i {
  font-size: 2.5rem;
  color: rgba(255, 255, 255, 0.08);
  margin-bottom: 1rem;
  display: block;
}

.empty-state p {
  color: var(--text-main);
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
}

.empty-state span {
  font-size: 0.78rem;
  display: block;
}

/* LIST ITEM AND DISPLAY ARCHITECTURE */
.watchlist-items-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.watchlist-item-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.01);
  border: 1px solid rgba(255, 255, 255, 0.04);
  padding: 0.6rem;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  transition: all 0.25s ease;
}

.watchlist-item-card:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(197, 168, 128, 0.2);
  transform: translateX(-3px);
}

.item-poster {
  width: 48px;
  height: 70px;
  border-radius: 4px;
  overflow: hidden;
  background: #222;
  flex-shrink: 0;
}

.item-poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fallback-poster-icon {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #444;
}

.item-details {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.3rem;
}

.item-details h4 {
  font-size: 0.92rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-main);
  flex: 1;
}

/* Visual list status chips styling */
.status-tag {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.03rem;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 600;
}

.status-tag.watchlist {
  background: rgba(197, 168, 128, 0.15);
  color: var(--accent-gold);
}

.status-tag.watched {
  background: rgba(46, 213, 115, 0.1);
  color: #2ed573;
}

.item-meta {
  display: flex;
  gap: 0.8rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.item-meta .rating {
  color: var(--accent-gold);
}

.remove-item-btn {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.15);
  cursor: pointer;
  padding: 0.5rem;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.watchlist-item-card:hover .remove-item-btn {
  color: #ea5455;
}

/* TRANSITIONS */
.slide-drawer-enter-active,
.slide-drawer-leave-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-drawer-enter-from,
.slide-drawer-leave-to {
  opacity: 0;
}

.slide-drawer-enter-from .drawer-panel,
.slide-drawer-leave-to .drawer-panel {
  transform: translateX(100%);
}
</style>
