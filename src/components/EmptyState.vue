<script setup>
import { Inbox } from "lucide-vue-next";

defineProps({
  title: { type: String, default: "Belum ada data" },
  description: { type: String, default: "" },
});
</script>

<template>
  <div class="panel flex flex-col items-center justify-center text-center px-6 py-16">
    <div class="w-12 h-12 rounded-xl bg-base-700/60 flex items-center justify-center mb-4 text-ink-500">
      <Inbox :size="22" />
    </div>
    <p class="font-display font-semibold text-ink-100 mb-1">{{ title }}</p>
    <p v-if="description" class="text-sm text-ink-500 max-w-sm">{{ description }}</p>
    <slot />
  </div>
</template>
