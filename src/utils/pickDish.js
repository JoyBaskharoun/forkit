import dishes from '../data/dishes.json'

// excludeDishIds: dishes to drop from the pool entirely (the blocklist) —
// distinct from pickRandom's excludeIds below, which only steers rerolls
// away from recent repeats without ever removing a dish from contention.
export function getPool(filters = {}, excludeDishIds = []) {
  const blocked = excludeDishIds.length ? new Set(excludeDishIds) : null
  return dishes.filter((d) => {
    if (filters.genre && d.genre !== filters.genre) return false
    if (filters.cuisine && d.cuisine !== filters.cuisine) return false
    if (filters.diet && !d.diet.includes(filters.diet)) return false
    if (blocked && blocked.has(d.id)) return false
    return true
  })
}

// excludeIds: dish ids to steer away from (current dish + recent history). If
// honoring them would empty the pool, we fall back to the full pool rather
// than ever showing a dead end.
// weightFn: optional (dish) => positive number, used for a soft bias (e.g.
// time-of-day) rather than a hard filter — every dish stays reachable.
export function pickRandom(pool, excludeIds = [], weightFn) {
  if (!pool.length) return null
  const excludeSet = new Set(excludeIds.filter(Boolean))
  const candidates = excludeSet.size ? pool.filter((d) => !excludeSet.has(d.id)) : pool
  const list = candidates.length ? candidates : pool

  if (!weightFn) return list[Math.floor(Math.random() * list.length)]

  const weights = list.map((d) => Math.max(weightFn(d), 0.0001))
  const total = weights.reduce((sum, w) => sum + w, 0)
  let roll = Math.random() * total
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i]
    if (roll <= 0) return list[i]
  }
  return list[list.length - 1]
}

// A soft nudge, not a filter — breakfast dishes surface more often in the
// morning and less often late at night, but nothing is ever off the table.
export function mealTimeWeight(dish, hour = new Date().getHours()) {
  const isBreakfast = dish.genre === 'breakfast'
  if (hour >= 5 && hour < 11) return isBreakfast ? 3 : 1
  if (hour >= 21 || hour < 5) return isBreakfast ? 0.35 : 1
  return 1
}

export { dishes }
