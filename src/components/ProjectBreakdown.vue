<script setup>
import { computed } from "vue";

const props = defineProps({
  byProject: { type: Object, required: true },
});

const entries = computed(() =>
  Object.entries(props.byProject).sort((a, b) => b[1] - a[1])
);

const max = computed(() => Math.max(1, ...entries.value.map(([, v]) => v)));

const palette = ["cyan", "violet", "amber", "emerald", "rose"];
const barMap = {
  cyan: "bg-cyan-400/80",
  violet: "bg-violet-400/80",
  amber: "bg-amber-400/80",
  emerald: "bg-emerald-400/80",
  rose: "bg-rose-400/80",
  white: "bg-white/80",
};
</script>

<template>
  <div class="panel p-5">
    <p class="text-xs font-mono text-ink-500 uppercase tracking-wider mb-5">Per Project</p>

    <div v-if="entries.length === 0" class="text-sm text-ink-500 py-6 text-center">
      Belum ada task buat ditampilkan.
    </div>

    <div v-else class="space-y-4">
      <div v-for="([name, count], i) in entries" :key="name" class="flex items-center gap-3">
        <span class="text-xs text-ink-300 w-28 shrink-0 truncate">{{ name }}</span>
        <div class="flex-1 h-2 rounded-full bg-base-700/60 overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="barMap[palette[i % palette.length]]"
            :style="{ width: (count / max) * 100 + '%' }"
          />
        </div>
        <span class="text-xs font-mono text-ink-500 w-6 text-right shrink-0">{{ count }}</span>
      </div>
    </div>
  </div>
</template>
