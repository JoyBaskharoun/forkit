import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-blocklist-v1'

// The quiet cousin of favorites — dishes you never want the fork to land on
// again. Same shape and persistence as favorites.js on purpose (small
// snapshots, not live references, so a block survives even if that dish is
// later dropped from the dataset).
function loadBlocked() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read blocklist', e)
  }
  return []
}

export const useBlocklistStore = defineStore('blocklist', {
  state: () => ({
    blocked: loadBlocked()
  }),

  getters: {
    count: (state) => state.blocked.length,
    ids: (state) => state.blocked.map((d) => d.id),
    isBlocked: (state) => (id) => state.blocked.some((d) => d.id === id)
  },

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.blocked))
      } catch (e) {
        console.warn('could not save blocklist', e)
      }
    },

    add(dish) {
      if (!dish || this.isBlocked(dish.id)) return
      this.blocked.unshift({ id: dish.id, name: dish.name, icon: dish.icon, cuisine: dish.cuisine })
      this.persist()
    },

    remove(id) {
      this.blocked = this.blocked.filter((d) => d.id !== id)
      this.persist()
    }
  }
})
