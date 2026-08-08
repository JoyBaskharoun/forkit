import { ref } from 'vue'

// Tiny synthesized SFX — no audio assets, no dependencies. Everything routes
// through one master gain so cancelAll() can silence anything still ringing when
// the user navigates mid-sequence (the old bug: a reroll left the previous
// drum-roll ticks playing over the new screen).

const STORAGE_KEY = 'forkit-sound-v1'

function loadEnabled() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) return raw === '1'
  } catch (e) { /* ignore */ }
  return true
}

export const soundOn = ref(loadEnabled())

let ac = null
let master = null
let timers = []

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ac = new AC()
    master = ac.createGain()
    master.gain.setValueAtTime(1, ac.currentTime)
    master.connect(ac.destination)
  }
  if (ac.state === 'suspended') ac.resume()
  return ac
}

function tone(freq, dur, type = 'triangle', gain = 0.035) {
  if (!soundOn.value || reducedMotion()) return
  try {
    const c = ctx()
    if (!c) return
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, c.currentTime)
    g.gain.setValueAtTime(gain, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur)
    o.connect(g)
    g.connect(master)
    o.start()
    o.stop(c.currentTime + dur)
  } catch (e) { /* no audio, no problem */ }
}

function schedule(ms, fn) {
  timers.push(setTimeout(fn, ms))
}

// Called on every screen change: drops pending blips and ducks the master gain
// for a moment so nothing already scheduled leaks into the next screen.
export function cancelAll() {
  timers.forEach(clearTimeout)
  timers = []
  if (!ac || !master) return
  try {
    master.gain.cancelScheduledValues(ac.currentTime)
    master.gain.setValueAtTime(0.0001, ac.currentTime)
    master.gain.setValueAtTime(1, ac.currentTime + 0.03)
  } catch (e) { /* ignore */ }
}

export function setSound(on) {
  soundOn.value = on
  try { localStorage.setItem(STORAGE_KEY, on ? '1' : '0') } catch (e) { /* ignore */ }
  if (!on) cancelAll()
}

export function toggleSound() {
  setSound(!soundOn.value)
  if (soundOn.value) sfx.tap()
}

// Deliberately quiet and short — one blip per intent, never a chord per tap.
export const sfx = {
  tap: () => tone(560, 0.06, 'triangle', 0.03),
  nope: () => tone(150, 0.12, 'sawtooth', 0.028),
  tick: () => tone(760, 0.035, 'square', 0.016),
  slam: () => tone(220, 0.13, 'triangle', 0.045),
  win: () => [523, 659, 880].forEach((f, i) => schedule(i * 100, () => tone(f, 0.16, 'triangle', 0.04)))
}
