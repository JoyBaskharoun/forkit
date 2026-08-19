<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const cursor = ref(null)
const active = ref(false) // only true on fine-pointer, hover-capable, non-reduced-motion devices
const clicking = ref(false)

let x = 0
let y = 0
let raf = null

function onMove(e) {
  x = e.clientX
  y = e.clientY
  if (raf) return
  raf = requestAnimationFrame(() => {
    if (cursor.value) {
      cursor.value.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
    }
    raf = null
  })
}

function onDown() {
  clicking.value = true
}

function onUp() {
  clicking.value = false
}

function onLeaveWindow() {
  if (cursor.value) cursor.value.style.opacity = '0'
}

function onEnterWindow() {
  if (cursor.value) cursor.value.style.opacity = '1'
}

onMounted(() => {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!canHover || prefersReducedMotion) return

  active.value = true
  document.documentElement.classList.add('custom-cursor-active')

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  document.documentElement.addEventListener('mouseleave', onLeaveWindow)
  document.documentElement.addEventListener('mouseenter', onEnterWindow)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove('custom-cursor-active')
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onDown)
  window.removeEventListener('pointerup', onUp)
  document.documentElement.removeEventListener('mouseleave', onLeaveWindow)
  document.documentElement.removeEventListener('mouseenter', onEnterWindow)
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <!-- Teleported to body so it isn't trapped inside #app's stacking context
       (position: relative + z-index: 1 there makes #app its own stacking
       context — this z-index: 9999 would only win fights inside it). Modals
       and overlays elsewhere Teleport to body too, so this has to match. -->
  <Teleport to="body">
    <div
      v-if="active"
      ref="cursor"
      class="custom-cursor"
      :class="{ 'custom-cursor--click': clicking }"
      aria-hidden="true"
    >
      <svg width="32" height="32" viewBox="0 0 32 32">
      <g transform="translate(8.5 8.5) rotate(180 7.5 7.5)">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M6.25717 7.8517L0.740499 3.47587C0.52476 3.30549 0.347535 3.09137 0.220481 2.84759C0.0934278 2.60381 0.0194239 2.33589 0.0033374 2.06146C-0.0127491 1.78703 0.0294462 1.5123 0.127148 1.25535C0.22485 0.998394 0.375844 0.765034 0.5702 0.570619C0.764556 0.376204 0.997869 0.225139 1.25479 0.127359C1.51172 0.0295789 1.78643 -0.0127002 2.06087 0.00330277C2.33531 0.0193057 2.60325 0.093228 2.84706 0.220207C3.09088 0.347187 3.30506 0.524346 3.4755 0.740033L7.85217 6.25753L8.07717 6.03253C8.32785 5.78195 8.62895 5.58754 8.96049 5.4622C9.29204 5.33685 9.64645 5.28344 10.0002 5.30551C10.354 5.32757 10.699 5.42461 11.0124 5.59018C11.3258 5.75576 11.6004 5.98608 11.818 6.26587L14.783 10.0792C14.8545 10.1651 14.908 10.2645 14.9402 10.3715C14.9725 10.4785 14.983 10.5909 14.9709 10.702C14.9589 10.8131 14.9246 10.9207 14.8702 11.0183C14.8157 11.1158 14.7422 11.2015 14.654 11.2701C14.5657 11.3387 14.4646 11.3889 14.3566 11.4176C14.2486 11.4463 14.1359 11.453 14.0253 11.4373C13.9146 11.4216 13.8083 11.3838 13.7125 11.3261C13.6168 11.2685 13.5336 11.1921 13.468 11.1017L10.5022 7.2892C10.4297 7.19581 10.3381 7.11891 10.2336 7.06361C10.1292 7.00832 10.0141 6.97589 9.8961 6.96848C9.7781 6.96107 9.65989 6.97885 9.54929 7.02064C9.4387 7.06243 9.33827 7.12728 9.25467 7.21087L8.82217 7.6442L12.9472 11.7692C13.099 11.9264 13.183 12.1369 13.1811 12.3554C13.1792 12.5739 13.0915 12.7829 12.937 12.9374C12.7825 13.0919 12.5735 13.1795 12.355 13.1814C12.1365 13.1833 11.926 13.0993 11.7688 12.9475L7.64383 8.82253L7.2105 9.25587C7.12705 9.33946 7.06233 9.43984 7.02062 9.55035C6.97891 9.66086 6.96117 9.77898 6.96858 9.89686C6.97599 10.0147 7.00837 10.1297 7.06358 10.2341C7.1188 10.3386 7.19558 10.43 7.28883 10.5025L11.1013 13.4684C11.1918 13.534 11.2681 13.6172 11.3258 13.7129C11.3834 13.8087 11.4212 13.915 11.4369 14.0257C11.4526 14.1363 11.4459 14.249 11.4172 14.357C11.3885 14.465 11.3383 14.5661 11.2697 14.6543C11.2011 14.7426 11.1155 14.8161 11.0179 14.8705C10.9203 14.925 10.8127 14.9593 10.7016 14.9713C10.5905 14.9833 10.4781 14.9729 10.3711 14.9406C10.2641 14.9083 10.1647 14.8549 10.0788 14.7834L6.2655 11.8184C5.98557 11.6008 5.75513 11.3261 5.58948 11.0126C5.42382 10.6992 5.32674 10.354 5.30467 10.0002C5.2826 9.64631 5.33606 9.2918 5.46148 8.96017C5.58691 8.62855 5.78144 8.32739 6.03217 8.0767L6.25717 7.8517Z"
          fill="#4A1B0C"
        />
      </g>
      </svg>
    </div>
  </Teleport>
</template>

<style scoped>
.custom-cursor {
  position: fixed;
  top: 0;
  left: 0;
  width: 32px;
  height: 32px;
  pointer-events: none;
  z-index: 9999;
  will-change: transform;
  transition: opacity 0.15s ease;
}

.custom-cursor svg {
  display: block;
  transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.custom-cursor--click svg {
  transform: scale(0.72);
  transition: transform 0.08s ease;
}
</style>
