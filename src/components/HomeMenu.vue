<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { dishes } from '../utils/pickDish'

const emit = defineEmits(['surprise', 'pick'])

// Three hero pitches, picked from the current hour so it rotates on its own
// roughly hourly instead of flickering on every reload.
const HERO = [
  { line: 'stop scrolling.\nstart chewing.', sub: 'you have been staring at delivery apps for 20 minutes' },
  { line: 'your stomach\nfiled a complaint.', sub: 'we are legally obligated to feed you something' },
  { line: 'decide.\nwe dare you.', sub: 'or let a fork do it, which is honestly fine' }
]

const hero = computed(() => {
  const hour = Math.floor(Date.now() / 3600000)
  const mixed = Math.abs((hour * 2654435761) % 2147483647)
  return HERO[mixed % HERO.length]
})

// Purely decorative die-cut stickers filling the space beside the two cards.
const stickers = [
  { icon: '🍕', color: 'amber', cls: 's1' },
  { icon: '🌮', color: 'coral', cls: 's2' },
  { icon: '🍜', color: 'teal', cls: 's3' },
  { icon: '🍰', color: 'pink', cls: 's4' },
  { icon: '🌱', color: 'amber-soft', cls: 's5' }
]

// Scrolling the page still scrolls the page (important on short screens,
// where the home page can genuinely run taller than the viewport). Only
// scrolling *over the sticker cloud itself* gets hijacked into a breathing
// wave through the stickers — each one rides the same wave at its own phase,
// so it ripples across them rather than pulsing all five in flat unison.
// The listener lives on the sticker-field element (display: none below
// 1080px), so it's naturally a no-op on mobile — nothing extra to gate.
const stickerT = ref(0)
const stickerField = ref(null)
let pendingDelta = 0
let rafId = null
let reducedMotionMQ = null

function stickerStyle(i) {
  const wave = Math.sin(stickerT.value + i * 0.55)
  const scale = 0.74 + 0.5 * (wave * 0.5 + 0.5)
  return {
    '--scroll-scale': scale.toFixed(3),
    '--scroll-spin': `${(wave * 12).toFixed(1)}deg`
  }
}

function onWheel(e) {
  if (reducedMotionMQ?.matches) return // let it scroll like normal
  e.preventDefault()
  pendingDelta += e.deltaY
  if (rafId) return
  rafId = requestAnimationFrame(() => {
    stickerT.value += pendingDelta * 0.0016
    pendingDelta = 0
    rafId = null
  })
}

onMounted(() => {
  reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)')
  stickerField.value?.addEventListener('wheel', onWheel, { passive: false })
})

onBeforeUnmount(() => {
  stickerField.value?.removeEventListener('wheel', onWheel)
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="home">
    <div class="home-copy">
      <p class="kicker">{{ dishes.length }} dishes · 0 opinions of your own</p>
      <h2 class="hero">{{ hero.line }}</h2>
      <p class="hero-sub">{{ hero.sub }}</p>

      <div class="cards">
        <button class="card card--surprise" type="button" @click="emit('surprise')">
          <span class="tape tape--mint card-tape" aria-hidden="true"></span>
          <span class="card-icon" aria-hidden="true">🎲</span>
          <span class="card-text">
            <span class="card-label">surprise me</span>
            <span class="card-sub">zero taps, all trust</span>
          </span>
        </button>

        <button class="card card--pick" type="button" @click="emit('pick')">
          <span class="card-icon" aria-hidden="true">🎯</span>
          <span class="card-text">
            <span class="card-label">ask me 3 things</span>
            <span class="card-sub">then I'll decide anyway</span>
          </span>
        </button>

        <p class="note nudge">↑ pick one. the fridge isn't going to fix itself.</p>
      </div>
    </div>

    <div class="sticker-field" aria-hidden="true" ref="stickerField">
      <span
        v-for="(s, i) in stickers"
        :key="s.cls"
        class="sticker"
        :class="[s.cls, `sticker--${s.color}`]"
        :style="stickerStyle(i)"
      >{{ s.icon }}</span>
      <span class="note field-note">all real. all edible. probably.</span>
    </div>
  </div>
</template>

<style scoped>
.home {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 26px;
  animation: fk-pageturn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  /* The rotated cards/note (transform + box-shadow) paint a few px past their
     own layout box — pure ink overflow, but Chromium/WebKit still count it
     toward the page's scrollable area, which was showing up as a phantom
     vertical scrollbar. Nothing here is meant to bleed past .home, so clip it.
     The small block padding is a buffer so rotated edge elements (the kicker
     up top, the nudge note / stickers down low) have room to paint their tilt
     without the clip catching their corners. */
  padding-block: 8px;
  overflow: hidden;
}

.home-copy { min-width: 0; }

.kicker {
  display: inline-block;
  background: var(--amber-100);
  border: 2px solid var(--coral-900);
  padding: 5px 12px;
  transform: rotate(-2deg);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 18px;
}

.hero {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(36px, 9vw, 56px);
  line-height: 1.08;
  letter-spacing: -0.035em;
  color: var(--coral-900);
  white-space: pre-line;
  text-wrap: balance;
}

.hero-sub {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--coral-600);
  margin-top: 14px;
  transform: rotate(-0.8deg);
  border-bottom: 3px solid var(--amber-100);
  display: inline-block;
  padding-bottom: 3px;
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 28px;
  max-width: 480px;
}

.card {
  position: relative;
  border: 3px solid var(--coral-900);
  box-shadow: 6px 6px 0 var(--coral-900);
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  text-align: left;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.card--surprise { background: var(--pink-100); transform: rotate(-1.4deg); }
.card--pick { background: var(--teal-100); transform: rotate(1.1deg); }

.card:hover,
.card:focus-visible {
  transform: rotate(0deg) translateY(-3px);
  box-shadow: 9px 9px 0 var(--coral-900);
}

.card-tape {
  top: -11px;
  left: 22px;
  width: 74px;
  --tape-rot: -5deg;
}

.card-icon { font-size: 40px; line-height: 1; }

.card-label {
  display: block;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(19px, 5vw, 24px);
  line-height: 1.05;
}

.card-sub {
  display: block;
  font-family: var(--font-mono);
  font-size: 11px;
  opacity: 0.8;
  margin-top: 4px;
}

.card--surprise .card-label,
.card--surprise .card-sub { color: var(--pink-800); }

.card--pick .card-label,
.card--pick .card-sub { color: var(--teal-800); }

.nudge {
  margin-left: 6px;
  transform: rotate(-0.6deg);
}

/* Die-cut stickers: round, thin-bordered, ringed in the page colour so they read
   as loose stickers rather than more buttons. Hidden on phones, where the two
   cards already fill the screen. */
.sticker-field { display: none; }

.sticker {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 3px solid var(--coral-900);
  box-shadow: 0 0 0 5px var(--cream), 0 10px 18px rgba(74, 27, 12, 0.14);
  animation: fk-float 5s ease-in-out infinite;
  transform: rotate(calc(var(--r) + var(--scroll-spin, 0deg))) scale(var(--scroll-scale, 1));
}

.sticker--coral { background: var(--coral-100); }
.sticker--amber { background: var(--amber-100); }
.sticker--amber-soft { background: var(--amber-50); }
.sticker--teal { background: var(--teal-100); }
.sticker--pink { background: var(--pink-100); }

.s1 { left: 4%; top: 4%; width: 92px; height: 92px; font-size: 44px; --r: -12deg; animation-delay: 0s; }
.s2 { right: 6%; top: 12%; width: 74px; height: 74px; font-size: 34px; --r: 10deg; animation-delay: 0.5s; }
.s3 { left: 30%; top: 40%; width: 104px; height: 104px; font-size: 48px; --r: 6deg; animation-delay: 1s; }
.s4 { right: 10%; bottom: 16%; width: 68px; height: 68px; font-size: 32px; --r: -8deg; animation-delay: 0.2s; }
.s5 { left: 8%; bottom: 8%; width: 62px; height: 62px; font-size: 28px; --r: 8deg; animation-delay: 1.4s; }

.field-note {
  position: absolute;
  right: 26%;
  bottom: 0;
  transform: rotate(-4deg);
}

@media (min-width: 760px) {
  .hero { font-size: clamp(46px, 7vw, 64px); }
  .hero-sub { font-size: 13px; }
  .cards { gap: 18px; }
  .card { padding: 20px 22px; }
  .card-icon { font-size: 46px; }
}

@media (min-width: 1080px) {
  .home {
    flex-direction: row;
    align-items: center;
    gap: 40px;
  }

  .home-copy { flex: 1 1 560px; max-width: 640px; }
  .hero { font-size: clamp(56px, 4.6vw, 72px); }

  .sticker-field {
    display: block;
    position: relative;
    flex: 1 1 360px;
    max-width: 440px;
    height: 420px;
  }
}
</style>
