<script setup>
import { ref } from 'vue'
import { useFlowStore } from '../stores/flow'
import { usePointsStore } from '../stores/points'
import { usePwaStore } from '../stores/pwa'
import { soundOn, toggleSound } from '../utils/sfx'
import BadgesModal from './BadgesModal.vue'

const flow = useFlowStore()
const points = usePointsStore()
const pwa = usePwaStore()
const showBadges = ref(false)
</script>

<template>
  <header class="hud">
    <h1 class="brand">
      <button type="button" class="brand-link" @click="flow.goHome" aria-label="Forkit — back to home">
        forkit<span class="brand-dot">.</span>
      </button>
    </h1>
    <div class="actions">
      <button
        class="sound-btn"
        type="button"
        :aria-pressed="soundOn"
        :title="soundOn ? 'sound on' : 'sound off'"
        @click="toggleSound"
      >
        <span aria-hidden="true">{{ soundOn ? '🔊' : '🔇' }}</span>
        <span class="sr-only">{{ soundOn ? 'turn sound off' : 'turn sound on' }}</span>
      </button>

      <button class="points" type="button" @click="showBadges = true">
        <span aria-hidden="true">⭐ {{ points.points }}</span>
        <span class="points-lvl" aria-hidden="true">lvl {{ points.level }}</span>
        <span class="sr-only">{{ points.points }} points, level {{ points.level }}. View badges.</span>
      </button>

      <div v-if="pwa.showInstallButton" class="install-wrap">
        <button class="install-btn" type="button" @click="pwa.promptInstall">
          <svg class="install-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              d="M8 1.5v8m0 0L4.5 6M8 9.5L11.5 6M2 11v1.5A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5V11"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>Install</span>
        </button>

        <div v-if="pwa.showInstallHint" class="install-hint" role="dialog" aria-label="Install instructions">
          <button class="install-hint-close" type="button" aria-label="close" @click="pwa.dismissInstallHint">×</button>
          <p>{{ pwa.installHintText }}</p>
        </div>
      </div>
    </div>

    <BadgesModal v-if="showBadges" @close="showBadges = false" />
  </header>
</template>

<style scoped>
.hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px var(--shell-pad-x) 8px;
  flex-shrink: 0;
  gap: 12px;
}

.brand-link {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--coral-900);
  transition: color 0.15s ease, transform 0.15s ease;
}

.brand-dot { color: var(--coral-600); }

.brand-link:hover { color: var(--coral-600); transform: translateY(-1px); }

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sound-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 2px solid var(--coral-900);
  background: var(--cream);
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease, transform 0.15s ease;
}

.sound-btn:hover { background: var(--amber-50); transform: translateY(-1px); }

.points {
  display: flex;
  align-items: center;
  gap: 7px;
  background: var(--coral-100);
  border: 2px solid var(--coral-900);
  border-radius: 999px;
  padding: 5px 12px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 12px;
  color: var(--coral-900);
  white-space: nowrap;
  transform: rotate(-1.5deg);
}

.points-lvl {
  font-family: var(--font-mono);
  font-weight: 400;
  opacity: 0.7;
}

.install-wrap { position: relative; }

.install-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 800;
  padding: 7px 14px 7px 10px;
  border-radius: 999px;
  background: var(--coral-800);
  color: var(--coral-50);
  border: 2px solid var(--coral-900);
  transition: background 0.15s ease, transform 0.15s ease;
}

.install-btn:hover { background: var(--coral-900); transform: translateY(-1px); }

.install-icon { width: 13px; height: 13px; flex-shrink: 0; }

.install-hint {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 220px;
  background: var(--paper);
  border: 2px solid var(--coral-900);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  font-size: 12px;
  color: var(--ink);
  box-shadow: 0 8px 20px rgba(74, 27, 12, 0.18);
  z-index: 10;
}

.install-hint p { line-height: 1.5; }

.install-hint-close {
  position: absolute;
  top: 6px;
  right: 8px;
  font-size: 16px;
  line-height: 1;
  color: var(--ink-soft);
}

@media (min-width: 760px) {
  .hud { padding: 22px var(--shell-pad-x) 10px; }
  .brand-link { font-size: 30px; }
}

@media (min-width: 1080px) {
  .hud { padding: 28px var(--shell-pad-x) 12px; }
  .brand-link { font-size: 34px; }
}
</style>
