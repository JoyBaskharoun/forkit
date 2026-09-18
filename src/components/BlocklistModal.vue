<script setup>
import { useBlocklistStore } from '../stores/blocklist'
import cuisines from '../data/cuisines.json'

defineEmits(['close'])
const blocklist = useBlocklistStore()

function cuisineLabel(id) {
  return cuisines.find((c) => c.id === id)?.label || id
}
</script>

<template>
  <Teleport to="body">
    <div class="block-overlay" role="dialog" aria-modal="true" aria-label="Blocked dishes" @click.self="$emit('close')">
      <div class="block-card">
        <span class="tape block-tape" aria-hidden="true"></span>
        <button class="block-close" type="button" aria-label="close" @click="$emit('close')">×</button>

        <p class="block-eyebrow">never again</p>
        <h2 class="block-title">{{ blocklist.count }} blocked</h2>

        <div v-if="blocklist.count" class="block-list">
          <div v-for="d in blocklist.blocked" :key="d.id" class="block-row">
            <span class="block-icon" aria-hidden="true">{{ d.icon }}</span>
            <span class="block-info">
              <span class="block-name">{{ d.name }}</span>
              <span class="block-cuisine">{{ cuisineLabel(d.cuisine) }}</span>
            </span>
            <button class="block-undo" type="button" @click="blocklist.remove(d.id)">unblock</button>
          </div>
        </div>

        <p v-else class="block-empty">
          nothing blocked — tap "never again" on a result you're done with forever.
        </p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.block-overlay {
  position: fixed;
  inset: 0;
  z-index: 501;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 27, 12, 0.55);
  padding: 22px;
}

.block-card {
  position: relative;
  width: 100%;
  max-width: 400px;
  max-height: 82vh;
  overflow-y: auto;
  background: var(--cream);
  border: 4px solid var(--coral-900);
  box-shadow: 10px 10px 0 var(--coral-900);
  padding: 30px 22px 24px;
  transform: rotate(-0.6deg);
  animation: fk-slap 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.block-tape {
  top: -13px;
  left: 50%;
  margin-left: -50px;
  width: 100px;
  --tape-rot: -3deg;
}

.block-close {
  position: absolute;
  top: 12px;
  right: 14px;
  font-size: 20px;
  line-height: 1;
  color: var(--ink-soft);
  transition: color 0.15s ease;
}

.block-close:hover { color: var(--coral-600); }

.block-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--coral-600);
}

.block-title {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 22px;
  color: var(--coral-900);
  margin-top: 4px;
}

.block-list {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.block-row {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px dashed var(--line);
  padding: 8px 10px;
  opacity: 0.85;
}

.block-icon { font-size: 22px; line-height: 1; flex-shrink: 0; filter: grayscale(0.4); }

.block-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.block-name {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 13px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.block-cuisine {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-soft);
}

.block-undo {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  color: var(--ink-soft);
  text-decoration: underline;
  text-underline-offset: 2px;
  flex-shrink: 0;
  padding: 4px 2px;
}

.block-undo:hover { color: var(--coral-600); }

.block-empty {
  margin-top: 18px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-soft);
  line-height: 1.6;
}
</style>
