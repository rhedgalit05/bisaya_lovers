import { createApp } from 'vue'
import '@/assets/css/all.min.css'
import '@/style.css'
import { createPinia } from 'pinia'
import 'vue3-toastify/dist/index.css'

import App from './App.vue'
import router from './router'
import { i18n } from './config/i18n'  // ✅ import i18n config

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n) // ✅ add i18n plugin

app.mount('#app')
