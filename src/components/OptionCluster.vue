<script setup>
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: String, default: null }
})
const emit = defineEmits(['update:modelValue'])

const BLOBS = [
  '63% 37% 54% 46% / 43% 41% 59% 57%',
  '37% 63% 44% 56% / 54% 38% 62% 46%',
  '52% 48% 68% 32% / 36% 58% 42% 64%',
  '68% 32% 40% 60% / 60% 44% 56% 40%',
  '44% 56% 62% 38% / 48% 62% 38% 52%',
  '58% 42% 46% 54% / 62% 40% 60% 38%'
]

function blobFor(i) {
  return BLOBS[i % BLOBS.length]
}
function colorClass(c) {
  return `bubble--${c || 'coral'}`
}
</script>

<template>
  <div class="cluster">
    <button
      v-for="(opt, i) in options"
      :key="opt.id"
      class="bubble"
      type="button"
      :class="[
        colorClass(opt.color),
        {
          'bubble--active': modelValue === opt.id,
          'bubble--disabled': opt.disabled,
          'bubble--veg': opt.id === 'vegan'
        }
      ]"
      :style="{ borderRadius: blobFor(i) }"
      :disabled="opt.disabled"
      :aria-pressed="modelValue === opt.id"
      @click="emit('update:modelValue', opt.id)"
    >
      <span class="bubble-icon" aria-hidden="true">{{ opt.icon }}</span>
      <span class="bubble-label">{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.cluster {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px 12px;
  padding: 10px 4px 24px;
}

.bubble {
  aspect-ratio: 6 / 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 0 6px;
  border: 3px solid var(--coral-900);
  box-shadow: 3px 3px 0 var(--coral-900);
  transition: border-radius 0.35s ease, transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.bubble:hover,
.bubble:focus-visible {
  border-radius: 50% !important;
  transform: translateY(-3px) scale(1.03);
  box-shadow: 5px 5px 0 var(--coral-900);
}

.bubble-icon {
  font-size: 20px;
  line-height: 1;
}

.bubble-label {
  font-family: var(--font-display);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
}

.bubble--active {
  border-color: var(--coral-600);
  box-shadow: 3px 3px 0 var(--coral-600);
}

.bubble--active:hover {
  box-shadow: 5px 5px 0 var(--coral-600);
}

.bubble--coral { background: var(--coral-100); color: var(--coral-900); }
.bubble--amber { background: var(--amber-100); color: var(--amber-900); }
.bubble--teal { background: var(--teal-100); color: var(--teal-800); }
.bubble--pink { background: var(--pink-100); color: var(--pink-800); }

.bubble--disabled {
  opacity: 0.35;
  filter: grayscale(0.6);
  box-shadow: none;
  transform: none !important;
  border-color: var(--line);
  pointer-events: none;
}

/* A little extra love for the plant-based option, wherever it shows up. */
.bubble--veg .bubble-icon {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.bubble--veg:hover .bubble-icon,
.bubble--veg:focus-visible .bubble-icon {
  animation: veg-wiggle 0.7s ease-in-out;
}

@keyframes veg-wiggle {
  0%, 100% {
    transform: scale(1) rotate(0deg);
  }
  25% {
    transform: scale(1.35) rotate(-12deg);
  }
  50% {
    transform: scale(1.15) rotate(10deg);
  }
  75% {
    transform: scale(1.25) rotate(-6deg);
  }
}

@media (min-width: 760px) {
  .cluster {
    grid-template-columns: repeat(4, 1fr);
    gap: 18px 16px;
  }

  .bubble-icon {
    font-size: 34px;
  }

  .bubble-label {
    font-size: 13px;
  }
}

@media (min-width: 1080px) {
  .cluster {
    grid-template-columns: repeat(5, 1fr);
    gap: 22px 20px;
  }

  .bubble {
    border-width: 4px;
    box-shadow: 4px 4px 0 var(--coral-900);
  }

  .bubble--active {
    box-shadow: 4px 4px 0 var(--coral-600);
  }

  .bubble:hover,
  .bubble:focus-visible {
    box-shadow: 7px 7px 0 var(--coral-900);
  }

  .bubble--active:hover {
    box-shadow: 7px 7px 0 var(--coral-600);
  }

  .bubble-icon {
    font-size: 40px;
  }

  .bubble-label {
    font-size: 14px;
  }
}
</style>
