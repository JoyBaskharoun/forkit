import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-stats-v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      return {
        picks: { genre: {}, cuisine: {}, diet: {}, ...saved.picks },
        // Distinct cuisines actually kept ("yes chef"), not just filtered by —
        // added after picks existed, so saves from before this may not have it.
        keptCuisines: saved.keptCuisines || []
      }
    }
  } catch (e) {
    console.warn('could not read saved stats', e)
  }
  return {
    picks: { genre: {}, cuisine: {}, diet: {} },
    keptCuisines: []
  }
}

export const useStatsStore = defineStore('stats', {
  state: () => loadState(),

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          picks: this.picks,
          keptCuisines: this.keptCuisines
        }))
      } catch (e) {
        console.warn('could not save stats', e)
      }
    },

    // Called whenever someone commits to a set of filters (fork it / surprise me) —
    // this is the signal that they actually wanted these, not just browsed past them.
    // Powers the smart-reordering (frequently-picked options float to the top).
    recordPick(filters) {
      Object.keys(filters).forEach((dimension) => {
        const id = filters[dimension]
        if (!id) return
        if (!this.picks[dimension]) this.picks[dimension] = {}
        this.picks[dimension][id] = (this.picks[dimension][id] || 0) + 1
      })
      this.persist()
    },

    // Called on "yes chef" — tracks the actual dish's cuisine, not just what was
    // filtered by, so "surprise me" rolls count toward cuisine badges too.
    recordKeep(dish) {
      if (!dish?.cuisine) return
      if (!this.keptCuisines.includes(dish.cuisine)) {
        this.keptCuisines.push(dish.cuisine)
        this.persist()
      }
    },

    countFor(dimension, id) {
      return this.picks[dimension]?.[id] || 0
    }
  }
})
