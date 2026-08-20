<script setup>
import { computed } from "vue";
import { statusColor } from "../config/options";

const props = defineProps({
  status: { type: String, default: "" },
});

const color = computed(() => statusColor(props.status));

const colorClasses = {
  rose: "text-rose-400 bg-rose-400/10 ring-rose-400/20",
  amber: "text-amber-400 bg-amber-400/10 ring-amber-400/20",
  violet: "text-violet-400 bg-violet-400/10 ring-violet-400/20",
  cyan: "text-cyan-400 bg-cyan-400/10 ring-cyan-400/20",
  emerald: "text-emerald-400 bg-emerald-400/10 ring-emerald-400/20",
  white: "text-white bg-white/10 ring-white/20",
  ink: "text-ink-300 bg-ink-500/10 ring-ink-500/20",
};

const dotClasses = {
  rose: "bg-rose-400",
  amber: "bg-amber-400",
  violet: "bg-violet-400",
  cyan: "bg-cyan-400",
  emerald: "bg-emerald-400",
  white: "bg-white",
  ink: "bg-ink-500",
};
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium font-mono ring-1 whitespace-nowrap"
    :class="colorClasses[color]"
  >
    <span class="w-1.5 h-1.5 rounded-full" :class="dotClasses[color]" />
    {{ status || "—" }}
  </span>
</template>
