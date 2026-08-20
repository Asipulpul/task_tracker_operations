<script setup>
import { computed } from "vue";
import { STATUS_OPTIONS } from "../config/options";

const props = defineProps({
  byStatus: { type: Object, required: true },
});

const total = computed(() =>
  Object.values(props.byStatus).reduce((a, b) => a + b, 0)
);

const dotClasses = {
  rose: "bg-rose-400",
  amber: "bg-amber-400",
  violet: "bg-violet-400",
  cyan: "bg-cyan-400",
  emerald: "bg-emerald-400",
  white: "bg-white",
};

const barClasses = {
  rose: "bg-rose-400/80",
  amber: "bg-amber-400/80",
  violet: "bg-violet-400/80",
  cyan: "bg-cyan-400/80",
  emerald: "bg-emerald-400/80",
  whie: "bg-white/80",
};

function pct(count) {
  if (!total.value) return 0;
  return Math.round((count / total.value) * 100);
}
</script>

<template>
  <div class="panel p-5">
    <div class="flex items-center justify-between mb-5">
      <p class="text-xs font-mono text-ink-500 uppercase tracking-wider">Status Pipeline</p>
      <p class="text-xs font-mono text-ink-700">{{ total }} total</p>
    </div>

    <div v-if="total === 0" class="text-sm text-ink-500 py-6 text-center">
      Belum ada task buat ditampilkan.
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="status in STATUS_OPTIONS"
        :key="status.value"
        class="flex items-center gap-3"
      >
        <span class="w-2 h-2 rounded-full shrink-0" :class="dotClasses[status.color]" />
        <span class="text-xs font-mono text-ink-300 w-[168px] shrink-0 truncate">{{ status.value }}</span>
        <div class="flex-1 h-2 rounded-full bg-base-700/60 overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="barClasses[status.color]"
            :style="{ width: pct(byStatus[status.value] || 0) + '%' }"
          />
        </div>
        <span class="text-xs font-mono text-ink-500 w-8 text-right shrink-0">{{
          byStatus[status.value] || 0
        }}</span>
      </div>
    </div>
  </div>
</template>
