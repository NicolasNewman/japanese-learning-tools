import './assets/css/main.css'

import { createApp } from 'vue'
// import './style.css'
import ui from '@nuxt/ui/vue-plugin'
import App from './App.vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from './views/HomeView.vue'
import SettingsView from './views/SettingsView.vue'
import MpvView from './views/MpvView.vue'
import SettingsGeneralView from './views/settings/SettingsGeneralView.vue'
import SettingsAnkiView from './views/settings/SettingsAnkiView.vue'
import SettingsWaniKaniView from './views/settings/SettingsWaniKaniView.vue'
import SettingsMpvView from './views/settings/SettingsMpvView.vue'

const pinia = createPinia()
const app = createApp(App)



const router = createRouter({
  routes: [
    {
      path: '/',
      component: HomeView
    },
    {
      path: '/settings',
      component: SettingsView, 
      children: [
        {
          path: '',
          redirect: {path: '/settings/general'}
        },
        {
          path: 'general',
          component: SettingsGeneralView
        },
        {
          path: 'anki',
          component: SettingsAnkiView
        },
        {
          path: 'wanikani',
          component: SettingsWaniKaniView
        },
        {
          path: 'mpv',
          component: SettingsMpvView
        }
      ]
    },
    {
      path: '/mpv',
      component: MpvView
    },
  ],
  history: createWebHistory()
})

app.use(router)
app.use(ui)
app.use(pinia)

app.mount('#app')
