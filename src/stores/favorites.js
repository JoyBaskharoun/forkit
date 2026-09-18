import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-favorites-v1'

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read saved favorites', e)
  }
  return []
}

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    // Small snapshots — {id, name, icon, cuisine} — rather than live dish
    // references, so a saved favorite still reads fine even if that dish is
    // ever removed from the dataset in a later content pass. Newest first.
    saved: loadFavorites()
  }),

  getters: {
    count: (state) => state.saved.length,
    isFavorite: (state) => (id) => state.saved.some((d) => d.id === id)
  },

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saved))
      } catch (e) {
        console.warn('could not save favorites', e)
      }
    },

    // One button, two jobs — save it if it's new, drop it if it's already there.
    toggle(dish) {
      if (!dish) return
      const idx = this.saved.findIndex((d) => d.id === dish.id)
      if (idx === -1) {
        this.saved.unshift({ id: dish.id, name: dish.name, icon: dish.icon, cuisine: dish.cuisine })
      } else {
        this.saved.splice(idx, 1)
      }
      this.persist()
    },

    remove(id) {
      this.saved = this.saved.filter((d) => d.id !== id)
      this.persist()
    }
  }
})
