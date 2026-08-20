<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  icon: { type: [Object, Function], default: null },
  accent: { type: String, default: "cyan" }, // cyan | violet | emerald | rose | amber
});

const accentMap = {
  cyan: "from-cyan-400/15 to-transparent text-cyan-400",
  violet: "from-violet-400/15 to-transparent text-violet-400",
  emerald: "from-emerald-400/15 to-transparent text-emerald-400",
  rose: "from-rose-400/15 to-transparent text-rose-400",
  amber: "from-amber-400/15 to-transparent text-amber-400",
};
</script>

<template>
  <div class="panel relative overflow-hidden p-5">
    <div
      class="absolute inset-0 bg-gradient-to-br pointer-events-none"
      :class="accentMap[accent]"
    />
    <div class="relative flex items-start justify-between">
      <div>
        <p class="text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">{{ label }}</p>
        <p class="text-3xl font-display font-bold text-ink-100">{{ value }}</p>
      </div>
      <div
        v-if="icon"
        class="w-9 h-9 rounded-lg bg-base-700/60 flex items-center justify-center"
        :class="accentMap[accent].split(' ').pop()"
      >
        <component :is="icon" :size="18" :stroke-width="2" />
      </div>
    </div>
  </div>
</template>
