<script setup>
defineProps({
  message: { type: String, default: 'consulting the food gods...' }
})
</script>

<template>
  <div class="loading-screen" role="status" aria-live="polite">
    <div class="loading-mark" aria-hidden="true">🍴</div>
    <div class="loading-dots" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </div>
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
  gap: 14px;
  padding: 32px;
  text-align: center;
}

.loading-mark {
  font-size: 56px;
  line-height: 1;
  animation: loading-wobble 1.1s ease-in-out infinite;
}

@keyframes loading-wobble {
  0%, 100% {
    transform: rotate(-14deg) scale(1);
  }
  50% {
    transform: rotate(14deg) scale(1.1);
  }
}

.loading-dots {
  display: flex;
  gap: 6px;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--coral-600);
  animation: loading-bounce 1s ease-in-out infinite;
}

.loading-dots span:nth-child(2) {
  animation-delay: 0.15s;
}

.loading-dots span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  40% {
    transform: translateY(-7px);
    opacity: 1;
  }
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
