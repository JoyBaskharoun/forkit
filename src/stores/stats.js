import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-stats-v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read saved stats', e)
  }
  return {
    picks: { genre: {}, cuisine: {}, diet: {} }
  }
}

export const useStatsStore = defineStore('stats', {
  state: () => loadState(),

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ picks: this.picks }))
      } catch (e) {
        console.warn('could not save stats', e)
      }
    },

    // Called whenever someone commits to a set of filters (fork it / surprise me) —
    // this is the signal that they actually wanted these, not just browsed past them.
    recordPick(filters) {
      Object.keys(filters).forEach((dimension) => {
        const id = filters[dimension]
        if (!id) return
        if (!this.picks[dimension]) this.picks[dimension] = {}
        this.picks[dimension][id] = (this.picks[dimension][id] || 0) + 1
      })
      this.persist()
    },

    countFor(dimension, id) {
      return this.picks[dimension]?.[id] || 0
    }
  }
})
