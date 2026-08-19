import { defineStore } from 'pinia'

// The BeforeInstallPromptEvent itself is kept outside Pinia's reactive state —
// wrapping native browser event objects in a Vue reactive proxy can throw
// ("Cannot redefine property") on some engines. Only plain booleans go in state.
let deferredPrompt = null

function detectIos() {
  if (typeof window === 'undefined') return false
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

// Firefox never fires beforeinstallprompt on any platform, and Firefox
// Desktop has no install feature at all without an extension — but Firefox
// for Android does support installing manually via its menu, so that's the
// one Firefox case worth pointing someone to.
function detectFirefoxAndroid() {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  return /firefox/i.test(ua) && /android/i.test(ua)
}

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

const INSTALL_HINTS = {
  ios: 'Tap Share, then Add to Home Screen.',
  firefoxAndroid: 'Open the ⋮ menu, then tap Install (or Add to Home screen).'
}

export const usePwaStore = defineStore('pwa', {
  state: () => ({
    installAvailable: false,
    installed: false,
    isIos: false,
    isFirefoxAndroid: false,
    isStandalone: false,
    showInstallHint: false
  }),

  getters: {
    // Chromium/Edge/Samsung Internet: a real native prompt we can trigger.
    canInstall: (state) => state.installAvailable && !state.installed && !state.isStandalone,
    // iOS Safari and Firefox (Android) both support installing but never fire
    // beforeinstallprompt — show the button anyway and explain the manual step.
    showInstallButton: (state) =>
      (state.installAvailable || state.isIos || state.isFirefoxAndroid) &&
      !state.installed && !state.isStandalone,
    installHintText: (state) => {
      if (state.isIos) return INSTALL_HINTS.ios
      if (state.isFirefoxAndroid) return INSTALL_HINTS.firefoxAndroid
      return ''
    }
  },

  actions: {
    init() {
      if (typeof window === 'undefined') return
      this.isStandalone = detectStandalone()
      this.isIos = detectIos()
      this.isFirefoxAndroid = detectFirefoxAndroid()

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault()
        deferredPrompt = e
        this.installAvailable = true
      })

      window.addEventListener('appinstalled', () => {
        this.installed = true
        this.installAvailable = false
        this.showInstallHint = false
        deferredPrompt = null
      })
    },

    async promptInstall() {
      if (!deferredPrompt) {
        if (this.isIos || this.isFirefoxAndroid) this.showInstallHint = true
        return
      }
      deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') this.installed = true
      deferredPrompt = null
      this.installAvailable = false
    },

    dismissInstallHint() {
      this.showInstallHint = false
    }
  }
})
