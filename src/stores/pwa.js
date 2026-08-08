import { defineStore } from 'pinia'

// The BeforeInstallPromptEvent itself is kept outside Pinia's reactive state —
// wrapping native browser event objects in a Vue reactive proxy can throw
// ("Cannot redefine property") on some engines. Only plain booleans go in state.
let deferredPrompt = null

function detectIos() {
  if (typeof window === 'undefined') return false
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

export const usePwaStore = defineStore('pwa', {
  state: () => ({
    installAvailable: false,
    installed: false,
    isIos: false,
    isStandalone: false,
    showIosHint: false
  }),

  getters: {
    // Chromium/Edge/Android: a real native prompt we can trigger.
    canInstall: (state) => state.installAvailable && !state.installed && !state.isStandalone,
    // iOS Safari never fires beforeinstallprompt — offer manual instructions instead.
    showInstallButton: (state) =>
      (state.installAvailable || state.isIos) && !state.installed && !state.isStandalone
  },

  actions: {
    init() {
      if (typeof window === 'undefined') return
      this.isStandalone = detectStandalone()
      this.isIos = detectIos()

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault()
        deferredPrompt = e
        this.installAvailable = true
      })

      window.addEventListener('appinstalled', () => {
        this.installed = true
        this.installAvailable = false
        this.showIosHint = false
        deferredPrompt = null
      })
    },

    async promptInstall() {
      if (!deferredPrompt) {
        if (this.isIos) this.showIosHint = true
        return
      }
      deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') this.installed = true
      deferredPrompt = null
      this.installAvailable = false
    },

    dismissIosHint() {
      this.showIosHint = false
    }
  }
})
