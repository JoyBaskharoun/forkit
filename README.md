# Forkit — let fate pick your lunch

A fast, no-nonsense food picker for people who can't decide what to eat. Vue 3 + Vite, installable as a PWA, no login or account — everything (points, saved diet, pick history) lives in `localStorage` on-device.

Two ways in from the home screen: **surprise me** (zero questions, one tap, a dish appears) or **let me pick** (a single screen of optional genre/cuisine/diet filters — tap whatever you care about, skip the rest, hit "fork it").

## Setup

```
npm install
npm run dev
```

Build for production with `npm run build`, preview the build with `npm run preview`.

## How it's organized

**Data** (`src/data/`)
- `genres.json`, `cuisines.json`, `diets.json` — the filter option lists, each entry an `{ id, label, icon, color }` (icon is an emoji; color picks which of the app's 4 tints — coral/amber/teal/pink — the bubble uses).
- `dishes.json` — 45 seed dishes, each tagged with `genre`, `cuisine`, `diet` (an array — a dish can be both vegan and vegetarian, for instance), `spice` (0-3), `price` (1-3), and an emoji `icon`. This is the easiest file to hand-edit to swap in your own dish list.

**Stores** (`src/stores/`)
- `flow.js` — screen state (`home` / `picking` / `result`), the current filters, lock state per filter (used by reroll on the result screen), and the current dish. Actions: `goPick`, `surpriseMe`, `toggleFilter`, `forkIt`, `backToPicking` (returns to the filter screen without losing your picks), `shuffle`, `toggleLock`, `goHome`.
- `stats.js` — counts how many times each genre/cuisine/diet option has actually been chosen (incremented on `forkIt`/`surpriseMe`, i.e. on commit, not on every tap), persisted to `localStorage`. The picking screen sorts each cluster by this count, so frequently-picked options drift to the front over time instead of staying in a fixed order forever.
- `profile.js` — remembers the user's diet preference after their first pick. It comes pre-selected (but still changeable) next time they open the filter screen.
- `points.js` — a small points system, no login: opening the app once a day gives a point, completing a pick ("yes chef") gives 5. Level is `points / 25`. There's an internal streak counter too, kept for a possible future pass but not currently shown in the UI.
- `pwa.js` — install-prompt handling. Captures `beforeinstallprompt` on Chromium/Android/desktop for a real native install; iOS Safari never fires that event, so it shows a manual "tap Share → Add to Home Screen" hint instead. Drives the install button in `HudBar.vue`.

**Components** (`src/components/`)
- `HomeMenu.vue` — the two-tile entry screen, plus a decorative scatter of food stickers filling the empty space (a full 3x3 grid on desktop, two small rows above/below the tiles on mobile/tablet — purely visual, `aria-hidden`).
- `PickingScreen.vue` — the single filter screen. All three groups (genre/cuisine/diet) are visible at once; any option that would combine with what's already picked to leave zero matching dishes is greyed out and untappable, so there's no path to a dead end. Picking an option smooth-scrolls to the next group. Sorted by `stats.js` pick counts (see above).
- `OptionCluster.vue` — the blob-shaped option bubbles (organic border-radius that morphs to a clean circle on hover), used everywhere options are shown. Handles the disabled/greyed state and has a small extra wiggle animation reserved for the vegan option specifically.
- `ResultScreen.vue` — the dish reveal: a "poster" card with a fixed-size diagonal corner accent (deliberately capped in px, not a percentage of the card, so it can't grow tall enough on mobile to collide with the dish name), lock/reroll chips per active filter, a full-screen celebrate animation on commit, and an "edit filters" link back to the picking screen that keeps your selections intact.
- `LoadingScreen.vue` — a lightweight CSS-only animation (wobbling fork + bouncing dots), shown on app boot and during the brief pause before a result appears. No external animation library or asset — respects `prefers-reduced-motion` automatically via the global CSS rule in `style.css`.
- `HudBar.vue` — the "Forkit" home link, points pill, and install button/iOS install hint.
- `CustomCursor.vue` — a JS-driven custom cursor (a fork glyph) on devices with a fine pointer and hover support; falls back to a static cursor image (`public/cursor-fork.svg`) elsewhere. Includes a small squish-and-bounce on click.

## Current state

- Visual/copy pass is done across all three screens — bold sticker-style borders and offset shadows, a consistent voice ("bold, unhinged, funny, friendly but never disrespectful"), custom cursor, responsive layout from mobile through desktop.
- Dish set (45 dishes) has real vegan/vegetarian coverage in every genre except seafood, and is scoped to what's actually familiar/available in Egypt rather than reaching for generic global dishes.
- The dead-end case (a filter combination with zero matching dishes) is architecturally prevented, not just handled gracefully — verified with a 20k-session random-tap simulation.
- Favicon and PWA install icon are both set (a fork glyph matching the cursor, SVG favicon with PNG fallback, maskable-safe icon for Android's adaptive icon shapes).
- No unnecessary dependencies — `lottie-web` and the two-Lottie-animation loading screen were removed in favor of a CSS-only one; dead code (`OptionGrid.vue`, `ArrowIcon.vue`, an old `fork.svg` no longer referenced) has been cleaned up.

## Ideas for next steps

- Repeat-dish fatigue: with 45 dishes, reroll only avoids the immediately-previous dish — worth remembering a short recent-history window across sessions so the same picks don't resurface too often.
- A share button on the result card.
- A fresh accessibility pass — the last one predates the picking-screen and result-screen redesigns.
- "Submit a dish" flow so other people can add their own.
