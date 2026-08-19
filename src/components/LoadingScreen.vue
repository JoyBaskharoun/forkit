<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'

defineProps({
  message: { type: String, default: 'consulting the food gods...' }
})

const mark = ref(null)
let anim = null

onMounted(async () => {
  const [{ default: lottie }, { default: mushroomBros }] = await Promise.all([
    import('lottie-web/build/player/lottie_light'),
    import('../assets/mushroom-bros.json')
  ])
  if (!mark.value) return // unmounted before the chunk arrived
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  anim = lottie.loadAnimation({
    container: mark.value,
    renderer: 'svg',
    loop: true,
    autoplay: !reducedMotion,
    animationData: mushroomBros
  })
  if (reducedMotion) anim.goToAndStop(Math.floor(mushroomBros.op / 2), true)
})

onBeforeUnmount(() => {
  anim?.destroy()
})
</script>

<template>
  <div class="loading-screen" role="status" aria-live="polite">
    <div ref="mark" class="loading-mark" aria-hidden="true"></div>
    <p class="loading-message">{{ message }}</p>
    <span class="sr-only">Loading, please wait.</span>
  </div>
</template>

<style scoped>
.loading-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 32px;
  text-align: center;
}

.loading-mark {
  width: clamp(150px, 46vw, 210px);
  height: clamp(150px, 46vw, 210px);
}

.loading-message {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
