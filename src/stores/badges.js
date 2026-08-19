import { defineStore } from 'pinia'
import cuisines from '../data/cuisines.json'

const STORAGE_KEY = 'forkit-badges-v1'

// check() reads from a small context object built at call time — see
// checkAndUnlock() below — rather than reaching into other stores directly,
// so this file stays a plain, testable list.
export const BADGES = [
  { id: 'first-fork', icon: '🍴', label: 'first fork', desc: 'made your first pick', check: (ctx) => ctx.totalPicks >= 1 },
  { id: 'ten-deep', icon: '🔥', label: '10 picks deep', desc: 'picked 10 dishes', check: (ctx) => ctx.totalPicks >= 10 },
  { id: 'certified-forker', icon: '🏆', label: 'certified forker', desc: 'picked 50 dishes', check: (ctx) => ctx.totalPicks >= 50 },
  { id: 'world-tour', icon: '🌍', label: 'world tour', desc: 'tried 5+ cuisines', check: (ctx) => ctx.cuisinesTried >= 5 },
  { id: 'tried-it-all', icon: '🗺️', label: 'tried it all', desc: 'every cuisine on the menu', check: (ctx) => ctx.cuisinesTried >= cuisines.length },
  { id: 'on-a-roll', icon: '⚡', label: 'on a roll', desc: '3-day streak', check: (ctx) => ctx.streak >= 3 },
  { id: 'loyal-forker', icon: '👑', label: 'loyal forker', desc: '7-day streak', check: (ctx) => ctx.streak >= 7 }
]

function loadUnlocked() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read saved badges', e)
  }
  return []
}

export const useBadgesStore = defineStore('badges', {
  state: () => ({
    unlocked: loadUnlocked(),
    // the single most-recently-unlocked badge, for the celebration line —
    // cleared once shown so it doesn't resurface on the next screen.
    justUnlocked: null
  }),

  getters: {
    list: (state) => BADGES.map((b) => ({ ...b, earned: state.unlocked.includes(b.id) })),
    earnedCount: (state) => state.unlocked.length
  },

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.unlocked))
      } catch (e) {
        console.warn('could not save badges', e)
      }
    },

    // ctx: { totalPicks, streak, cuisinesTried }. Unlocks at most one badge's
    // worth of celebration per call — if several thresholds clear at once,
    // the rest are still recorded, just quietly.
    checkAndUnlock(ctx) {
      let newest = null
      BADGES.forEach((b) => {
        if (!this.unlocked.includes(b.id) && b.check(ctx)) {
          this.unlocked.push(b.id)
          newest = b
        }
      })
      if (newest) {
        this.persist()
        this.justUnlocked = newest
      }
    },

    clearJustUnlocked() {
      this.justUnlocked = null
    }
  }
})
