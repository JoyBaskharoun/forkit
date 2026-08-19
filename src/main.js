import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { inject } from '@vercel/analytics'
import App from './App.vue'

// Display font — bold, blocky, does the heavy lifting on headlines/brand moments.
import '@fontsource/unbounded/700.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/unbounded/900.css'
// Body font — stays readable at small sizes.
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
// Margin-note font — tape labels, page counters, dish meta. Self-hosted like the
// others rather than a Google Fonts link, so the app stays fully offline-capable.
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'

import './style.css'

// Framework-agnostic import (not @vercel/analytics/vue) since Forkit has no
// vue-router — that entry expects one. Only reports anything once deployed
// on Vercel; logs to console instead of sending in local dev.
inject()

createApp(App).use(createPinia()).mount('#app')
