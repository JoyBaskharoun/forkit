import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-profile-v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read saved profile', e)
  }
  return {
    dietDefault: null
  }
}

export const useProfileStore = defineStore('profile', {
  state: () => loadState(),

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ dietDefault: this.dietDefault }))
      } catch (e) {
        console.warn('could not save profile', e)
      }
    },

    setDietDefault(id) {
      this.dietDefault = id
      this.persist()
    },

    clearDietDefault() {
      this.dietDefault = null
      this.persist()
    }
  }
})
