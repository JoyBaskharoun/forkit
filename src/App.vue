<script setup>
import { onMounted, ref } from 'vue'
import { useFlowStore } from './stores/flow'
import { usePointsStore } from './stores/points'
import { usePwaStore } from './stores/pwa'
import HudBar from './components/HudBar.vue'
import HomeMenu from './components/HomeMenu.vue'
import PickingScreen from './components/PickingScreen.vue'
import RollScreen from './components/RollScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import CustomCursor from './components/CustomCursor.vue'

const flow = useFlowStore()
const points = usePointsStore()
const pwa = usePwaStore()
const booting = ref(true)

// Fired by the manifest's home-screen-icon shortcuts ("Surprise me" /
// "Ask me 3 things") — they land on /?action=... instead of a plain launch.
function consumeShortcutAction() {
  const action = new URLSearchParams(window.location.search).get('action')
  if (!action) return
  window.history.replaceState({}, '', window.location.pathname)
  if (action === 'surprise') flow.surpriseMe()
  else if (action === 'pick') flow.goPick()
}

onMounted(() => {
  points.checkDailyOpen()
  pwa.init()
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  setTimeout(() => {
    booting.value = false
    consumeShortcutAction()
  }, prefersReducedMotion ? 0 : 1100)
})
</script>

<template>
  <CustomCursor />
  <template v-if="booting">
    <LoadingScreen message="sharpening the fork…" />
  </template>
  <template v-else>
    <HudBar />
    <main class="main">
      <Transition name="page" mode="out-in">
        <div v-if="flow.screen === 'home'" key="home" class="screen">
          <HomeMenu @surprise="flow.surpriseMe" @pick="flow.goPick" />
        </div>
        <PickingScreen v-else-if="flow.screen === 'picking'" key="picking" />
        <RollScreen v-else-if="flow.screen === 'rolling'" key="rolling" />
        <ResultScreen v-else-if="flow.screen === 'result'" key="result" />
      </Transition>
    </main>
  </template>
</template>

<style>
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.page-enter-from { opacity: 0; transform: translateX(22px); }
.page-leave-to { opacity: 0; transform: translateX(-14px); }

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active { transition: opacity 0.01ms; }
  .page-enter-from,
  .page-leave-to { transform: none; }
}
</style>
