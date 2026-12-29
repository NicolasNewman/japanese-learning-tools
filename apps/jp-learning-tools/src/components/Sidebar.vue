<script setup lang="ts">
import { NavigationMenuItem } from '@nuxt/ui';

const props = defineProps<{
  pages: Array<NavigationMenuItem>
}>()
</script>

<template>
    <div class="flex">
      <USidebar collapsible="none" :ui="{
        container: 'h-full',
        inner: 'bg-elevated/25 divide-transparent',
        body: 'py-0'
      }">       
          <UNavigationMenu :items="pages" orientation="vertical" :ui="{ link: 'p-1.5 overflow-hidden' }" />
      </USidebar>
    </div>
</template>