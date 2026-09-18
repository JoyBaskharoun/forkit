<script setup>
import { computed } from 'vue'
import { useFlowStore } from '../stores/flow'
import { useStatsStore } from '../stores/stats'
import { useBlocklistStore } from '../stores/blocklist'
import { getPool } from '../utils/pickDish'
import genres from '../data/genres.json'
import cuisines from '../data/cuisines.json'
import diets from '../data/diets.json'
import OptionCluster from './OptionCluster.vue'

const flow = useFlowStore()
const stats = useStatsStore()
const blocklist = useBlocklistStore()

const SOURCES = { genre: genres, cuisine: cuisines, diet: diets }

// One page per dimension — the guided three-step journey. Copy is the host's
// voice, so each page feels like a question rather than a form section.
const STEPS = [
  { dimension: 'genre', title: 'what shape is your hunger?', sub: 'tap one. or don’t. I have opinions either way.' },
  { dimension: 'cuisine', title: 'whose kitchen?', sub: 'crossed-out ones would leave you with nothing.' },
  { dimension: 'diet', title: 'any rules today?', sub: 'last one, then the machine takes over.' }
]

const step = computed(() => STEPS[flow.step])

// Options for the current page: dead ends crossed out, go-tos drifting forward.
const options = computed(() => {
  const dimension = step.value.dimension
  return SOURCES[dimension]
    .map((opt, i) => ({
      ...opt,
      disabled:
        flow.filters[dimension] !== opt.id &&
        getPool({ ...flow.filters, [dimension]: opt.id }, blocklist.ids).length === 0,
      _count: stats.countFor(dimension, opt.id),
      _index: i
    }))
    .sort((a, b) => b._count - a._count || a._index - b._index)
})

const tape = computed(() =>
  ['genre', 'cuisine', 'diet'].map((dimension) => {
    const hit = SOURCES[dimension].find((o) => o.id === flow.filters[dimension])
    return {
      dimension,
      color: hit?.color,
      text: hit ? `${hit.icon} ${hit.label}` : `${dimension}…`,
      empty: !hit
    }
  })
)

const barState = (i) => (flow.step > i ? 'done' : flow.step === i ? 'now' : 'todo')
</script>

<template>
  <div class="screen picking">
    <div class="head">
      <div>
        <p class="page-no">page {{ flow.step + 1 }} of 3</p>
        <h2 class="title">{{ step.title }}</h2>
        <p class="sub">{{ step.sub }}</p>
      </div>
      <div class="head-right">
        <span class="counter">{{ flow.poolCount }} still in play</span>
        <div class="bars" aria-hidden="true">
          <span v-for="i in 3" :key="i" class="bar" :class="`bar--${barState(i - 1)}`"></span>
        </div>
      </div>
    </div>

    <div class="tape-strip">
      <span class="note strip-label">taped so far:</span>
      <span v-for="t in tape" :key="t.dimension" class="taped-wrap">
        <button
          type="button"
          class="taped"
          :class="[t.empty ? 'taped--empty' : `taped--${t.color}`]"
          :aria-label="t.empty ? `jump to ${t.dimension}` : `edit ${t.dimension}: ${t.text}`"
          @click="flow.goToStep(t.dimension)"
        >{{ t.text }}</button>
        <button
          v-if="!t.empty"
          type="button"
          class="taped-clear"
          :aria-label="`clear ${t.dimension}`"
          @click.stop="flow.toggleFilter(t.dimension, flow.filters[t.dimension])"
        >×</button>
      </span>
    </div>

    <div class="cluster-area">
      <OptionCluster
        :options="options"
        :model-value="flow.filters[step.dimension]"
        @update:model-value="(id) => flow.toggleFilter(step.dimension, id)"
      />
    </div>

    <div class="footer">
      <button class="link" type="button" @click="flow.prevStep">← back</button>
      <button class="link" type="button" @click="flow.skipStep">🤷 no opinion, skip</button>
      <button class="go" type="button" @click="flow.nextStep">
        {{ flow.step < 2 ? 'next page →' : 'FORK IT 🍴' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.picking {
  min-height: 0;
  animation: fk-pageturn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.page-no {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--coral-600);
  white-space: nowrap;
}

.title {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(26px, 6vw, 44px);
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--coral-900);
  margin-top: 8px;
  text-wrap: balance;
}

.sub {
  font-weight: 800;
  font-size: 13px;
  color: var(--ink-soft);
  margin-top: 8px;
}

.head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.counter {
  background: var(--amber-100);
  border: 2px solid var(--coral-900);
  padding: 6px 11px;
  transform: rotate(3deg);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.bars { display: flex; gap: 6px; }

.bar {
  width: 40px;
  height: 9px;
  border-radius: 99px;
  border: 2px solid var(--coral-900);
}

.bar--done { background: var(--coral-600); }
.bar--now { background: var(--amber-100); }
.bar--todo { background: var(--line); }

.tape-strip {
  margin-top: 18px;
  border-top: 2px dashed var(--line);
  padding-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  flex-shrink: 0;
}

.strip-label {
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 10px;
}

.taped-wrap {
  position: relative;
  display: inline-flex;
  transition: transform 0.15s ease;
}

.taped-wrap:nth-of-type(odd) { transform: rotate(-2.4deg); }
.taped-wrap:nth-of-type(even) { transform: rotate(2deg); }

.taped-wrap:hover { transform: rotate(0deg) translateY(-2px); }

.taped {
  border: 2px solid var(--coral-900);
  padding: 5px 10px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 11px;
  transition: background 0.15s ease;
}

.taped--coral { background: var(--coral-100); color: var(--coral-800); }
.taped--amber { background: var(--amber-100); color: var(--amber-900); }
.taped--teal { background: var(--teal-100); color: var(--teal-800); }
.taped--pink { background: var(--pink-100); color: var(--pink-800); }

.taped--empty {
  background: var(--cream);
  border-style: dashed;
  border-color: var(--line);
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 10px;
}

.taped-clear {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--cream);
  border: 2px solid var(--coral-900);
  color: var(--coral-900);
  font-size: 11px;
  line-height: 1;
  font-weight: 800;
  transition: background 0.15s ease, color 0.15s ease, transform 0.15s ease;
}

.taped-clear:hover {
  background: var(--coral-600);
  border-color: var(--coral-600);
  color: var(--cream);
  transform: scale(1.12);
}

/* The scrollable middle. The padding + matching negative margin gives the chips'
   hover lift a few px of slack, since overflow-y clips overflow-x too. */
.cluster-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 8px 10px;
  margin: 0 -8px;
}

.footer {
  flex-shrink: 0;
  padding-top: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.link {
  font-weight: 800;
  font-size: 13px;
  color: var(--ink-soft);
  text-decoration: underline;
  text-underline-offset: 3px;
  padding: 8px 4px;
  transition: color 0.15s ease;
}

.link:hover { color: var(--coral-600); }

.go {
  flex: 1;
  min-width: 200px;
  padding: 17px 20px;
  border: 3px solid var(--coral-900);
  background: var(--coral-600);
  color: var(--cream);
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(15px, 2.4vw, 19px);
  box-shadow: 6px 6px 0 var(--coral-900);
  transform: rotate(-0.7deg);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.go:hover,
.go:focus-visible {
  transform: rotate(0deg) translateY(-3px);
  box-shadow: 9px 9px 0 var(--coral-900);
}
</style>
