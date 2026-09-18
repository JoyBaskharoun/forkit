import { defineStore } from 'pinia'
import { getPool, pickRandom, mealTimeWeight } from '../utils/pickDish'
import { useProfileStore } from './profile'
import { useStatsStore } from './stats'
import { useBlocklistStore } from './blocklist'
import { sfx, cancelAll } from '../utils/sfx'

const DIMENSIONS = ['genre', 'cuisine', 'diet']

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const useFlowStore = defineStore('flow', {
  state: () => ({
    // home | picking | rolling | result
    screen: 'home',
    step: 0,
    filters: { genre: null, cuisine: null, diet: null },
    locked: { genre: false, cuisine: false, diet: false },
    currentDish: null,
    pool: [],
    // reels that have slammed to a stop (0-3), drives RollScreen
    reelStops: 0,
    // the filter set the CURRENT reveal was rolled against. Reroll rolls against
    // locked filters only, but filters/locked stay intact so the chips survive.
    rollFilters: { genre: null, cuisine: null, diet: null },
    // Last few dish ids shown, most recent first — steers rerolls away from
    // immediate repeats without ever narrowing the pool to zero.
    recentIds: [],
    timers: []
  }),

  getters: {
    activeFilterKeys: (state) => DIMENSIONS.filter((k) => state.filters[k]),
    stepDimension: (state) => DIMENSIONS[state.step],
    poolCount: (state) => getPool(state.filters, useBlocklistStore().ids).length
  },

  actions: {
    after(ms, fn) {
      this.timers.push(setTimeout(fn, reducedMotion() ? 0 : ms))
    },

    // Every navigation cancels pending roll timers and in-flight audio.
    clearPending() {
      this.timers.forEach(clearTimeout)
      this.timers = []
      cancelAll()
    },

    goPick() {
      const profile = useProfileStore()
      this.clearPending()
      sfx.tap()
      this.filters = { genre: null, cuisine: null, diet: profile.dietDefault }
      this.locked = { genre: false, cuisine: false, diet: false }
      this.currentDish = null
      this.step = 0
      this.screen = 'picking'
    },

    toggleFilter(dimension, id) {
      const disabled = this.filters[dimension] !== id &&
        getPool({ ...this.filters, [dimension]: id }, useBlocklistStore().ids).length === 0
      if (disabled) { sfx.nope(); return }
      sfx.tap()
      this.filters[dimension] = this.filters[dimension] === id ? null : id
      if (dimension === 'diet') useProfileStore().setDietDefault(this.filters.diet)
    },

    nextStep() {
      sfx.tap()
      if (this.step < DIMENSIONS.length - 1) this.step += 1
      else this.forkIt()
    },

    prevStep() {
      sfx.tap()
      if (this.step === 0) this.goHome()
      else this.step -= 1
    },

    // "no opinion" — clears this step's filter and moves on.
    skipStep() {
      sfx.tap()
      this.filters[this.stepDimension] = null
      if (this.step < DIMENSIONS.length - 1) this.step += 1
      else this.forkIt()
    },

    // Jump straight to any page — tapping one of the "taped so far" pills, so
    // fixing an earlier answer doesn't mean clicking back through every step.
    goToStep(dimension) {
      const idx = DIMENSIONS.indexOf(dimension)
      if (idx === -1 || idx === this.step) return
      sfx.tap()
      this.step = idx
    },

    forkIt() {
      useStatsStore().recordPick(this.filters)
      this.roll({ ...this.filters })
    },

    surpriseMe() {
      const profile = useProfileStore()
      sfx.tap()
      this.filters = { genre: null, cuisine: null, diet: profile.dietDefault }
      this.locked = { genre: false, cuisine: false, diet: false }
      useStatsStore().recordPick(this.filters)
      this.roll({ ...this.filters })
    },

    // The set-piece: three reels spin, slam to a stop one at a time, then the
    // verdict card gets taped down.
    roll(filters) {
      this.clearPending()
      this.rollFilters = filters
      this.pool = getPool(filters, useBlocklistStore().ids)
      const excludeIds = this.currentDish ? [this.currentDish.id, ...this.recentIds] : this.recentIds
      this.currentDish = pickRandom(this.pool, excludeIds, mealTimeWeight)
      this.reelStops = 0

      if (!this.currentDish) {
        sfx.nope()
        this.screen = 'result'
        return
      }

      this.recentIds = [this.currentDish.id, ...this.recentIds].slice(0, 3)
      this.screen = 'rolling'
      ;[180, 480, 820, 1180].forEach((t) => this.after(t, () => sfx.tick()))
      ;[560, 980, 1400].forEach((t, i) => this.after(t, () => {
        sfx.slam()
        this.reelStops = i + 1
      }))
      this.after(1900, () => { this.screen = 'result' })
    },

    // Replaying a saved favorite — no reel spin, no suspense, you already
    // know what you're getting. Clears any active filters since a favorite
    // isn't tied to the questions that originally surfaced it.
    showDish(dish) {
      if (!dish) return
      this.clearPending()
      sfx.tap()
      this.filters = { genre: null, cuisine: null, diet: null }
      this.locked = { genre: false, cuisine: false, diet: false }
      this.rollFilters = { genre: null, cuisine: null, diet: null }
      this.pool = [dish]
      this.currentDish = dish
      this.recentIds = [dish.id, ...this.recentIds].slice(0, 3)
      this.screen = 'result'
    },

    backToPicking() {
      this.clearPending()
      sfx.tap()
      this.step = 0
      this.screen = 'picking'
    },

    toggleLock(dimension) {
      if (!this.filters[dimension]) return
      sfx.tap()
      this.locked[dimension] = !this.locked[dimension]
    },

    // Reroll: only locked filters constrain the pool. filters/locked are left
    // untouched so the lock chips (and "edit the questions") still work after.
    shuffle() {
      const lockedFilters = { genre: null, cuisine: null, diet: null }
      DIMENSIONS.forEach((k) => {
        if (this.locked[k] && this.filters[k]) lockedFilters[k] = this.filters[k]
      })
      this.roll(lockedFilters)
    },

    goHome() {
      this.clearPending()
      this.screen = 'home'
      this.step = 0
      this.filters = { genre: null, cuisine: null, diet: null }
      this.locked = { genre: false, cuisine: false, diet: false }
      this.currentDish = null
      this.pool = []
      this.reelStops = 0
    }
  }
})
