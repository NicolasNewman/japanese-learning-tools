<script setup lang="ts">
import { NavigationMenuItem } from "@nuxt/ui";
import { invoke } from "@tauri-apps/api/core";
import { onMounted, ref } from "vue";
import { useKanjiBankStore } from "./store/kanjiBankStore";

const kanjiBank = useKanjiBankStore();
const manifestError = ref("");

onMounted(async () => {
  invoke("install_firefox_manifest").catch((error) => {
    console.error(error);
    manifestError.value = String(error);
  });

  try {
    await kanjiBank.reload();
  } catch (error) {
    console.error(error);
  }
});

const pages: NavigationMenuItem[] = [
  {
    label: "Home",
    icon: "i-lucide-home",
    to: '/',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: 'i-lucide-settings'
  },
  {
    label: 'MPV',
    to: '/mpv',
    icon: 'i-lucide-video'
  }
]


</script>

<template>
  <UApp>
    <div class="flex min-h-screen w-screen">
      <!-- <Sidebar :pages="pages" /> -->
      <div class="flex">
        <USidebar collapsible="none" :style="{ '--sidebar-width': '8rem' }" :ui="{
          container: 'h-full',
          inner: 'bg-elevated/25 divide-transparent',
          header: 'hidden',
          body: 'py-0 mt-2'
        }">
          <!-- <template #header class="hidden"/> -->
          <UNavigationMenu :items="pages" orientation="vertical" :ui="{ link: 'p-1.5 overflow-hidden' }" />
        </USidebar>
      </div>
      <div class="flex h-dvh w-full overflow-hidden">
        <UContainer class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-2">
          <UAlert v-if="kanjiBank.error" color="error" title="Kanji bank error" :description="kanjiBank.error" />
          <UAlert v-if="manifestError" color="error" title="Firefox extension setup failed" :description="manifestError" />
          <RouterView />
        </UContainer>
      </div>
      <!-- <div class="p-2">
        <RouterView />
      </div> -->
    </div>
  </UApp>
</template>
<!-- 
<style scoped>
.logo.vite:hover {
  filter: drop-shadow(0 0 2em #747bff);
}

.logo.vue:hover {
  filter: drop-shadow(0 0 2em #249b73);
}

</style>
<style>
:root {
  font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 24px;
  font-weight: 400;

  color: #0f0f0f;
  background-color: #f6f6f6;

  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-text-size-adjust: 100%;
}

.container {
  margin: 0;
  padding-top: 10vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
}

.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: 0.75s;
}

.logo.tauri:hover {
  filter: drop-shadow(0 0 2em #24c8db);
}

.row {
  display: flex;
  justify-content: center;
}

a {
  font-weight: 500;
  color: #646cff;
  text-decoration: inherit;
}

a:hover {
  color: #535bf2;
}

h1 {
  text-align: center;
}

input,
button {
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 0.6em 1.2em;
  font-size: 1em;
  font-weight: 500;
  font-family: inherit;
  color: #0f0f0f;
  background-color: #ffffff;
  transition: border-color 0.25s;
  box-shadow: 0 2px 2px rgba(0, 0, 0, 0.2);
}

button {
  cursor: pointer;
}

button:hover {
  border-color: #396cd8;
}
button:active {
  border-color: #396cd8;
  background-color: #e8e8e8;
}

input,
button {
  outline: none;
}

#greet-input {
  margin-right: 5px;
}

@media (prefers-color-scheme: dark) {
  :root {
    color: #f6f6f6;
    background-color: #2f2f2f;
  }

  a:hover {
    color: #24c8db;
  }

  input,
  button {
    color: #ffffff;
    background-color: #0f0f0f98;
  }
  button:active {
    background-color: #0f0f0f69;
  }
}

</style> -->