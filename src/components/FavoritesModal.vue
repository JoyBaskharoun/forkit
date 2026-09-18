<script setup>
import { ref } from 'vue'
import { useFavoritesStore } from '../stores/favorites'
import { useBlocklistStore } from '../stores/blocklist'
import { useFlowStore } from '../stores/flow'
import cuisines from '../data/cuisines.json'
import BlocklistModal from './BlocklistModal.vue'
import Icon from './Icon.vue'

const emit = defineEmits(['close'])
const favorites = useFavoritesStore()
const blocklist = useBlocklistStore()
const flow = useFlowStore()
const showBlocklist = ref(false)

function cuisineLabel(id) {
  return cuisines.find((c) => c.id === id)?.label || id
}

function forkIt(dish) {
  flow.showDish(dish)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div class="fav-overlay" role="dialog" aria-modal="true" aria-label="Favorites" @click.self="$emit('close')">
      <div class="fav-card">
        <span class="tape tape--mint fav-tape" aria-hidden="true"></span>
        <button class="fav-close" type="button" aria-label="close" @click="$emit('close')">×</button>

        <p class="fav-eyebrow">favorites</p>
        <h2 class="fav-title">{{ favorites.count }} saved</h2>

        <div v-if="favorites.count" class="fav-list">
          <div v-for="d in favorites.saved" :key="d.id" class="fav-row">
            <span class="fav-icon" aria-hidden="true">{{ d.icon }}</span>
            <span class="fav-info">
              <span class="fav-name">{{ d.name }}</span>
              <span class="fav-cuisine">{{ cuisineLabel(d.cuisine) }}</span>
            </span>
            <button class="fav-forkit" type="button" title="fork it again" @click="forkIt(d)"><Icon name="fork" /></button>
            <button class="fav-remove" type="button" aria-label="remove from favorites" title="remove" @click="favorites.remove(d.id)">×</button>
          </div>
        </div>

        <p v-else class="fav-empty">
          nothing saved yet — tap the heart on a result you want to remember.
        </p>

        <button class="fav-blocklist-link" type="button" @click="showBlocklist = true">
          <Icon name="block" /> never-again list{{ blocklist.count ? ` (${blocklist.count})` : '' }}
        </button>
      </div>
    </div>

    <BlocklistModal v-if="showBlocklist" @close="showBlocklist = false" />
  </Teleport>
</template>

<style scoped>
.fav-overlay {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 27, 12, 0.5);
  padding: 22px;
}

.fav-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  max-height: 82vh;
  overflow-y: auto;
  background: var(--cream);
  border: 4px solid var(--coral-900);
  box-shadow: 10px 10px 0 var(--coral-900);
  padding: 30px 22px 24px;
  transform: rotate(0.8deg);
  animation: fk-slap 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.fav-tape {
  top: -13px;
  left: 50%;
  margin-left: -55px;
  width: 110px;
  --tape-rot: 2deg;
}

.fav-close {
  position: absolute;
  top: 12px;
  right: 14px;
  font-size: 20px;
  line-height: 1;
  color: var(--ink-soft);
  transition: color 0.15s ease;
}

.fav-close:hover { color: var(--coral-600); }

.fav-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--coral-600);
}

.fav-title {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 24px;
  color: var(--coral-900);
  margin-top: 4px;
}

.fav-list {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fav-row {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px solid var(--line);
  background: var(--paper);
  padding: 8px 10px;
}

.fav-icon { font-size: 24px; line-height: 1; flex-shrink: 0; }

.fav-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.fav-name {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 13px;
  color: var(--coral-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fav-cuisine {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-soft);
}

.fav-forkit,
.fav-remove {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: var(--cream);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.fav-forkit:hover,
.fav-remove:hover { border-color: var(--coral-600); transform: translateY(-1px); }

.fav-remove { font-size: 15px; color: var(--ink-soft); }

.fav-empty {
  margin-top: 20px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-soft);
  line-height: 1.6;
}

.fav-blocklist-link {
  display: block;
  margin: 22px auto 0;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-soft);
  text-decoration: underline;
  text-underline-offset: 2px;
  opacity: 0.7;
}

.fav-blocklist-link:hover { color: var(--coral-600); opacity: 1; }
</style>
