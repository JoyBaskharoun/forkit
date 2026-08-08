import { defineStore } from 'pinia'

const STORAGE_KEY = 'forkit-points-v1'
const OPEN_POINTS = 1
const COMPLETE_POINTS = 5

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a, b) {
  const msPerDay = 1000 * 60 * 60 * 24
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db - da) / msPerDay)
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('could not read saved points', e)
  }
  return {
    points: 0,
    streak: 0,
    lastOpenDate: null,
    lastCompleteDate: null,
    totalPicks: 0,
    justLeveledUp: false
  }
}

export const usePointsStore = defineStore('points', {
  state: () => loadState(),

  getters: {
    level: (state) => Math.floor(state.points / 25) + 1,
    pointsIntoLevel: (state) => state.points % 25,
    pointsToNextLevel: (state) => 25 - (state.points % 25)
  },

  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          points: this.points,
          streak: this.streak,
          lastOpenDate: this.lastOpenDate,
          lastCompleteDate: this.lastCompleteDate,
          totalPicks: this.totalPicks
        }))
      } catch (e) {
        console.warn('could not save points', e)
      }
    },

    checkDailyOpen() {
      const today = todayStr()
      if (this.lastOpenDate === today) return { streakChanged: false, pointsEarned: 0 }

      if (!this.lastOpenDate) {
        this.streak = 1
      } else {
        const gap = daysBetween(this.lastOpenDate, today)
        if (gap === 1) {
          this.streak += 1
        } else if (gap > 1) {
          this.streak = 1
        }
      }

      this.points += OPEN_POINTS
      this.lastOpenDate = today
      this.persist()
      return { streakChanged: true, pointsEarned: OPEN_POINTS }
    },

    completePick() {
      const beforeLevel = this.level
      this.points += COMPLETE_POINTS
      this.totalPicks += 1
      this.lastCompleteDate = todayStr()
      const leveledUp = this.level > beforeLevel
      this.persist()
      return { pointsEarned: COMPLETE_POINTS, leveledUp }
    },

    spendShufflePoint(cost = 0) {
      if (cost <= 0) return true
      if (this.points < cost) return false
      this.points -= cost
      this.persist()
      return true
    }
  }
})
