<script setup>
import { computed, ref } from 'vue'
import { useFlowStore } from '../stores/flow'
import { usePointsStore } from '../stores/points'
import { useStatsStore } from '../stores/stats'
import { useBadgesStore } from '../stores/badges'
import { useFavoritesStore } from '../stores/favorites'
import { useBlocklistStore } from '../stores/blocklist'
import { sfx } from '../utils/sfx'
import Icon from './Icon.vue'
import genres from '../data/genres.json'
import cuisines from '../data/cuisines.json'
import diets from '../data/diets.json'

const flow = useFlowStore()
const points = usePointsStore()
const stats = useStatsStore()
const badges = useBadgesStore()
const favorites = useFavoritesStore()
const blocklist = useBlocklistStore()

const isFav = computed(() => !!flow.currentDish && favorites.isFavorite(flow.currentDish.id))

// Low-key on purpose — this matters a lot less often than saving a favorite,
// so it lives as a plain text link with the other secondary actions rather
// than a button up top. Blocking also moves you on immediately: there's no
// reason to keep looking at a dish you just said never again to.
function neverAgain() {
  if (!flow.currentDish) return
  blocklist.add(flow.currentDish)
  sfx.nope()
  flow.shuffle()
}

const SOURCES = { genre: genres, cuisine: cuisines, diet: diets }

const FORKY_LINES = [
  'I can feel it in my tines.',
  'bold. slightly unhinged. like you.',
  'I would eat this. I am cutlery.',
  'lock it in. don’t overthink it.',
  'do not argue with a fork.'
]

const CELEBRATE = ['you ate that', 'chef’s kiss', 'certified good decision', 'a legend, frankly']

const CONFETTI_ICONS = ['🍕', '🍔', '🌮', '🍜', '🍰', '🥗', '🍴', '🧆', '🌱', '🍢']

// Fresh host line per reveal — the screen remounts on every roll.
const forkyLine = FORKY_LINES[Math.floor(Math.random() * FORKY_LINES.length)]

function labelFor(dimension, id) {
  return SOURCES[dimension]?.find((o) => o.id === id)?.label || id
}

const chips = computed(() =>
  flow.activeFilterKeys.map((key) => ({
    key,
    label: labelFor(key, flow.filters[key]),
    locked: flow.locked[key]
  }))
)

const meta = computed(() => {
  const d = flow.currentDish
  if (!d) return ''
  return [
    labelFor('cuisine', d.cuisine),
    d.spice ? '🌶️'.repeat(d.spice) : 'no heat',
    '$'.repeat(d.price)
  ].join('  ·  ')
})

// "find it near me" — a plain outbound maps search, no location permission
// needed since Maps handles that itself once opened.
const mapsUrl = computed(() => {
  const d = flow.currentDish
  if (!d) return null
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.name} restaurant`)}`
})

const shareState = ref('idle') // idle | copied | unsupported

async function shareResult() {
  const d = flow.currentDish
  if (!d) return
  const text = `Forkit picked ${d.name} for me. What's it picking for you?`
  const url = typeof window !== 'undefined' ? window.location.origin : ''

  if (navigator.share) {
    try {
      await navigator.share({ title: 'Forkit', text, url })
    } catch (e) {
      // user backed out of the native share sheet — not an error
    }
    return
  }

  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      shareState.value = 'copied'
      setTimeout(() => { shareState.value = 'idle' }, 1800)
      return
    } catch (e) {
      // fall through to unsupported
    }
  }

  shareState.value = 'unsupported'
  setTimeout(() => { shareState.value = 'idle' }, 1800)
}

const celebrate = ref(false)
const celebrateText = ref('')
const celebrateSub = ref('')

// Deterministic-enough scatter, computed once.
const confetti = CONFETTI_ICONS.concat(CONFETTI_ICONS).slice(0, 18).map((icon, i) => ({
  icon,
  left: `${(4 + (i * 5.3) % 92).toFixed(1)}%`,
  size: `${22 + (i % 4) * 9}px`,
  dx: `${((i % 5) - 2) * 46}px`,
  dy: `${-260 - (i % 6) * 60}px`,
  dr: `${(i % 2 ? 1 : -1) * (180 + i * 22)}deg`,
  dur: `${(1.5 + (i % 4) * 0.25).toFixed(2)}s`,
  delay: `${(i * 0.05).toFixed(2)}s`
}))

function keepIt() {
  const result = points.completePick()
  stats.recordKeep(flow.currentDish)
  badges.checkAndUnlock({
    totalPicks: points.totalPicks,
    streak: points.streak,
    cuisinesTried: stats.keptCuisines.length
  })
  sfx.win()
  celebrateText.value = CELEBRATE[Math.floor(Math.random() * CELEBRATE.length)]
  celebrateSub.value = result.leveledUp
    ? `level ${points.level}, look at you`
    : 'go eat, immediately'
  celebrate.value = true
  setTimeout(() => {
    celebrate.value = false
    badges.clearJustUnlocked()
    setTimeout(() => flow.goHome(), 350)
  }, 2600)
}
</script>

<template>
  <div class="screen result">
    <div v-if="flow.currentDish" class="card">
      <span class="tape card-tape-top" aria-hidden="true"></span>
      <span class="tape tape--mint card-tape-bottom" aria-hidden="true"></span>

      <div class="card-head">
        <span class="verdict">the verdict</span>
        <div class="card-head-actions">
          <button
            class="icon-btn"
            type="button"
            :class="{ 'icon-btn--on': isFav }"
            :aria-label="isFav ? 'remove from favorites' : 'save to favorites'"
            :title="isFav ? 'saved — tap to unsave' : 'save this one for later'"
            @click="favorites.toggle(flow.currentDish)"
          >
            <Icon :name="isFav ? 'heart' : 'heart-outline'" />
          </button>
          <button
            class="icon-btn"
            type="button"
            :aria-label="shareState === 'copied' ? 'link copied' : shareState === 'unsupported' ? 'sharing not supported' : 'share the verdict'"
            :title="shareState === 'copied' ? 'copied — go paste it' : shareState === 'unsupported' ? 'couldn’t share, sorry' : 'share the verdict'"
            @click="shareResult"
          >
            <Icon :name="shareState === 'copied' ? 'check' : 'share'" />
          </button>
        </div>
      </div>

      <div class="dish">
        <div class="dish-icon" :key="flow.currentDish.id" aria-hidden="true">{{ flow.currentDish.icon }}</div>
        <h2 class="dish-name">{{ flow.currentDish.name }}</h2>
        <p class="dish-meta">{{ meta }}</p>
        <p class="forky">“{{ forkyLine }}” <span class="forky-who">— Forky</span></p>
      </div>

      <div v-if="chips.length" class="locks">
        <button
          v-for="chip in chips"
          :key="chip.key"
          class="lock"
          type="button"
          :class="{ 'lock--on': chip.locked }"
          :aria-pressed="chip.locked"
          @click="flow.toggleLock(chip.key)"
        >
          <Icon :name="chip.locked ? 'lock-closed' : 'lock-open'" />
          {{ chip.label }}
          <span class="sr-only">{{ chip.locked ? '(locked)' : '(unlocked)' }}</span>
        </button>
        <span class="note">tap to lock before rerolling</span>
      </div>

      <div class="actions">
        <button class="btn btn--ghost" type="button" @click="flow.shuffle"><Icon name="shuffle" /> nope, again</button>
        <button class="btn btn--primary" type="button" @click="keepIt">yes chef (+5) <Icon name="fork" /></button>
      </div>

      <div class="links">
        <a v-if="mapsUrl" class="link" :href="mapsUrl" target="_blank" rel="noopener noreferrer"><Icon name="pin" /> find it near me</a>
        <button class="link" type="button" @click="flow.backToPicking">edit the questions</button>
        <button class="link" type="button" @click="flow.goHome">start over</button>
        <button class="link link--quiet" type="button" @click="neverAgain"><Icon name="block" /> never again</button>
      </div>
    </div>

    <div v-else class="empty">
      <div class="empty-mark" aria-hidden="true"><Icon name="fork" /></div>
      <p class="empty-title">even we’re stumped</p>
      <p class="note">that combo leaves nothing on the table. loosen one?</p>
      <button class="btn btn--primary empty-btn" type="button" @click="flow.backToPicking">
        back to the questions
      </button>
    </div>

    <Teleport to="body">
      <Transition name="pop">
        <div v-if="celebrate" class="celebrate" role="status" aria-live="polite">
          <span
            v-for="(c, i) in confetti"
            :key="i"
            class="confetti"
            aria-hidden="true"
            :style="{
              left: c.left,
              fontSize: c.size,
              '--dx': c.dx,
              '--dy': c.dy,
              '--dr': c.dr,
              animationDuration: c.dur,
              animationDelay: c.delay
            }"
          >{{ c.icon }}</span>
          <div class="celebrate-card">
            <span class="tape tape--pink celebrate-tape" aria-hidden="true"></span>
            <span class="celebrate-icon" aria-hidden="true">🙌</span>
            <p class="celebrate-text">{{ celebrateText }}</p>
            <p class="celebrate-sub">+5 points · {{ celebrateSub }}</p>
            <p v-if="badges.justUnlocked" class="celebrate-badge">
              <span aria-hidden="true">{{ badges.justUnlocked.icon }}</span>
              new badge: {{ badges.justUnlocked.label }}
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.result {
  flex: 1;
  align-items: center;
  justify-content: center;
}

/* A polaroid taped to the page, not a UI card: white stock, hard border, and a
   permanent slight tilt that the tape strips explain. */
.card {
  position: relative;
  width: 100%;
  max-width: 620px;
  background: var(--paper);
  border: 4px solid var(--coral-900);
  box-shadow: 10px 10px 0 var(--coral-900);
  padding: 24px 20px 22px;
  transform: rotate(-1.2deg);
  animation: fk-slap 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.card-tape-top {
  top: -14px;
  left: 50%;
  margin-left: -60px;
  width: 120px;
  height: 30px;
  --tape-rot: -2deg;
}

.card-tape-bottom {
  bottom: -12px;
  right: 26px;
  width: 90px;
  --tape-rot: 4deg;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.verdict {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--coral-600);
}

.card-head-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: var(--cream);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  flex-shrink: 0;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.icon-btn:hover { border-color: var(--coral-600); transform: translateY(-1px); }
.icon-btn--on { border-color: var(--coral-600); background: var(--pink-100); }

.dish {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: 10px;
}

.dish-icon {
  width: 118px;
  height: 118px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 58px;
  background: var(--amber-100);
  border: 4px solid var(--coral-900);
  border-radius: 50%;
  box-shadow: 0 0 0 6px var(--paper), 6px 6px 0 var(--coral-900);
  animation: fk-slam 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.dish-name {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(24px, 5.4vw, 40px);
  line-height: 1.02;
  letter-spacing: -0.03em;
  color: var(--coral-900);
  margin-top: 18px;
  text-wrap: balance;
}

.dish-meta {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-soft);
  margin-top: 10px;
}

.forky {
  font-weight: 800;
  font-size: 14px;
  color: var(--coral-600);
  margin-top: 12px;
  transform: rotate(-0.8deg);
}

.forky-who { color: var(--ink-soft); font-weight: 700; }

.locks {
  margin-top: 20px;
  border-top: 2px dashed var(--line);
  padding-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: center;
}

.lock {
  border: 2px solid var(--line);
  background: var(--cream);
  color: var(--ink-soft);
  padding: 6px 12px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 11px;
  transition: transform 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.lock:nth-of-type(odd) { transform: rotate(-2.2deg); }
.lock:nth-of-type(even) { transform: rotate(1.8deg); }

.lock:hover { transform: rotate(0deg) translateY(-2px); border-color: var(--coral-600); color: var(--coral-800); }

.lock--on {
  background: var(--amber-100);
  color: var(--amber-900);
  border-color: var(--coral-900);
}

.actions {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.btn {
  padding: 16px;
  border: 3px solid var(--coral-900);
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 15px;
  box-shadow: 5px 5px 0 var(--coral-900);
  transition: transform 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
}

.btn--ghost {
  flex: 1 1 160px;
  background: var(--cream);
  color: var(--coral-900);
}

.btn--ghost:hover {
  background: var(--amber-50);
  transform: translateY(-3px);
  box-shadow: 8px 8px 0 var(--coral-900);
}

.btn--primary {
  flex: 2 1 220px;
  background: var(--coral-600);
  color: var(--cream);
  animation: fk-glow 2.4s ease-in-out infinite;
}

.btn--primary:hover { transform: translateY(-3px); }

.links {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px;
}

.link {
  font-weight: 800;
  font-size: 12px;
  color: var(--ink-soft);
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color 0.15s ease;
}

.link:hover { color: var(--coral-600); }

/* Quieter than its neighbors on purpose — blocking a dish is a much rarer,
   heavier action than the links next to it, so it shouldn't compete for
   attention. No underline until you're actually about to use it. */
.link--quiet {
  text-decoration: none;
  opacity: 0.55;
}

.link--quiet:hover { text-decoration: underline; opacity: 1; }

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: center;
}

.empty-mark { font-size: 60px; animation: fk-wobble 2.2s ease-in-out infinite; }

.empty-title {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 26px;
  color: var(--coral-900);
}

.empty-btn { flex: none; min-width: 220px; }

.celebrate {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 27, 12, 0.5);
  padding: 22px;
  overflow: hidden;
}

.confetti {
  position: absolute;
  bottom: 12%;
  animation-name: fk-confetti;
  animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1);
  animation-fill-mode: both;
  pointer-events: none;
}

.celebrate-card {
  position: relative;
  background: var(--cream);
  border: 4px solid var(--coral-900);
  box-shadow: 10px 10px 0 var(--coral-900);
  padding: 28px 26px;
  text-align: center;
  max-width: 340px;
  transform: rotate(-1.5deg);
  animation: fk-slap 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.celebrate-tape {
  top: -13px;
  left: 50%;
  margin-left: -50px;
  width: 100px;
  --tape-rot: -3deg;
}

.celebrate-icon { display: block; font-size: 50px; line-height: 1; }

.celebrate-text {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 22px;
  line-height: 1.15;
  color: var(--coral-900);
  margin-top: 12px;
}

.celebrate-sub {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--coral-600);
  margin-top: 10px;
}

.celebrate-badge {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 2px dashed var(--line);
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 13px;
  color: var(--amber-900);
}

.pop-enter-active { transition: opacity 0.25s ease; }
.pop-leave-active { transition: opacity 0.35s ease; }
.pop-enter-from,
.pop-leave-to { opacity: 0; }

@media (min-width: 760px) {
  .card { padding: 30px 28px 26px; }
  .dish-icon { width: 128px; height: 128px; font-size: 62px; }
}
</style>
