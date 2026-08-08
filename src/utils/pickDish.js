import dishes from '../data/dishes.json'

export function getPool(filters = {}) {
  return dishes.filter((d) => {
    if (filters.genre && d.genre !== filters.genre) return false
    if (filters.cuisine && d.cuisine !== filters.cuisine) return false
    if (filters.diet && !d.diet.includes(filters.diet)) return false
    return true
  })
}

export function pickRandom(pool, excludeId) {
  if (!pool.length) return null
  const candidates = excludeId ? pool.filter((d) => d.id !== excludeId) : pool
  const list = candidates.length ? candidates : pool
  return list[Math.floor(Math.random() * list.length)]
}

export { dishes }
