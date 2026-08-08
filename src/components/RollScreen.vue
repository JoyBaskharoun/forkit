<script setup>
import { computed } from 'vue'
import { useFlowStore } from '../stores/flow'
import cuisines from '../data/cuisines.json'
import diets from '../data/diets.json'

const flow = useFlowStore()

const LINES = [
  'consulting the fork…',
  'shaking the magic 8-plate…',
  'bribing the algorithm…',
  'asking your ancestors…'
]

// Fixed for the life of this reveal — re-rolling mounts the screen again and
// picks a fresh line.
const line = LINES[Math.floor(Math.random() * LINES.length)]

const dish = computed(() => flow.currentDish)

const reels = computed(() => [
  { faces: ['🍕', '🍔', '🍜', '🥗'], final: dish.value?.icon || '🍽️', speed: '0.42s' },
  {
    faces: ['🧆', '🍝', '🌮', '🥢'],
    final: cuisines.find((c) => c.id === dish.value?.cuisine)?.icon || '🍽️',
    speed: '0.62s'
  },
  {
    faces: ['🌱', '🍗', '🦐', '🥕'],
    final: diets.find((d) => dish.value?.diet.includes(d.id))?.icon || '🍽️',
    speed: '0.5s'
  }
])
</script>

<template>
  <div class="screen roll" role="status" aria-live="polite">
    <p class="line">{{ line }}</p>

    <div class="machine" aria-hidden="true">
      <div v-for="(reel, i) in reels" :key="i" class="window">
        <div class="strip" :style="{ animationDuration: reel.speed }">
          <span v-for="(face, fi) in [...reel.faces, ...reel.faces]" :key="fi">{{ face }}</span>
        </div>
        <div v-if="flow.reelStops > i" class="stopped">{{ reel.final }}</div>
        <div class="fade"></div>
      </div>
    </div>

    <p class="note caption">drum roll, obviously</p>
    <span class="sr-only">picking a dish…</span>
  </div>
</template>

<style scoped>
.roll {
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

.line {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(22px, 5vw, 38px);
  letter-spacing: -0.02em;
  text-align: center;
  color: var(--coral-900);
  text-wrap: balance;
}

/* The one arcade moment in an otherwise paper-and-tape app: a cabinet that
   rattles while the reels run. */
.machine {
  width: 100%;
  max-width: 520px;
  background: var(--cream);
  border: 4px solid var(--coral-900);
  box-shadow: 8px 8px 0 var(--coral-900);
  padding: 14px;
  display: flex;
  gap: 12px;
  animation: fk-shake 0.5s ease-in-out infinite;
}

.window {
  flex: 1;
  height: 140px;
  overflow: hidden;
  border: 3px solid var(--coral-900);
  background: var(--amber-50);
  position: relative;
}

.strip {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 42px;
  line-height: 70px;
  animation-name: fk-reel;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.stopped {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--amber-50);
  font-size: 50px;
  animation: fk-slam 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    var(--amber-50) 0%,
    rgba(250, 238, 218, 0) 26%,
    rgba(250, 238, 218, 0) 74%,
    var(--amber-50) 100%
  );
  pointer-events: none;
}

.caption {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 12px;
}

@media (min-width: 760px) {
  .window { height: 160px; }
  .strip { font-size: 48px; line-height: 78px; }
  .stopped { font-size: 58px; }
}
</style>
