<script setup>
import { useBadgesStore } from '../stores/badges'
import Icon from './Icon.vue'

defineEmits(['close'])
const badges = useBadgesStore()
</script>

<template>
  <Teleport to="body">
    <div class="badges-overlay" role="dialog" aria-modal="true" aria-label="Badges" @click.self="$emit('close')">
      <div class="badges-card">
        <span class="tape tape--pink badges-tape" aria-hidden="true"></span>
        <button class="badges-close" type="button" aria-label="close" @click="$emit('close')">×</button>

        <p class="badges-eyebrow">badges</p>
        <h2 class="badges-title">{{ badges.earnedCount }} / {{ badges.list.length }} earned</h2>

        <div class="badges-grid">
          <div
            v-for="b in badges.list"
            :key="b.id"
            class="badge"
            :class="{ 'badge--earned': b.earned }"
          >
            <span class="badge-icon" aria-hidden="true">
              <template v-if="b.earned">{{ b.icon }}</template>
              <Icon v-else name="lock-closed" />
            </span>
            <span class="badge-label">{{ b.label }}</span>
            <span class="badge-desc">{{ b.desc }}</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.badges-overlay {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 27, 12, 0.5);
  padding: 22px;
}

.badges-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  max-height: 82vh;
  overflow-y: auto;
  background: var(--cream);
  border: 4px solid var(--coral-900);
  box-shadow: 10px 10px 0 var(--coral-900);
  padding: 30px 22px 24px;
  transform: rotate(-0.8deg);
  animation: fk-slap 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.badges-tape {
  top: -13px;
  left: 50%;
  margin-left: -55px;
  width: 110px;
  --tape-rot: -2deg;
}

.badges-close {
  position: absolute;
  top: 12px;
  right: 14px;
  font-size: 20px;
  line-height: 1;
  color: var(--ink-soft);
  transition: color 0.15s ease;
}

.badges-close:hover { color: var(--coral-600); }

.badges-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--coral-600);
}

.badges-title {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 24px;
  color: var(--coral-900);
  margin-top: 4px;
}

.badges-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.badge {
  border: 2px dashed var(--line);
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  opacity: 0.55;
}

.badge--earned {
  border-style: solid;
  border-color: var(--coral-900);
  background: var(--paper);
  opacity: 1;
}

.badge-icon { font-size: 26px; line-height: 1; }

.badge-label {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 12px;
  color: var(--coral-900);
}

.badge-desc {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-soft);
}
</style>
