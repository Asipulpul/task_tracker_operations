<script setup>
import { RouterLink } from "vue-router";
import { ChevronRight, Calendar, User } from "lucide-vue-next";
import StatusBadge from "./StatusBadge.vue";

defineProps({
  task: { type: Object, required: true },
});

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return value;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
</script>

<template>
  <RouterLink
    :to="{ name: 'task-edit', params: { rowIndex: task.rowIndex } }"
    class="panel flex items-center gap-4 p-4 hover:border-cyan-400/30 hover:shadow-glow transition-all group"
  >
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        <span class="font-mono text-xs text-cyan-400/90">{{ task.ticketTask || "—" }}</span>
        <span class="text-ink-700">·</span>
        <span class="text-xs text-ink-500">{{ task.projectName }}</span>
      </div>
      <p class="text-sm text-ink-100 font-medium line-clamp-1 mb-2">
        {{ (task.caseDescription || "Tanpa deskripsi").split("\n")[0] }}
      </p>
      <div class="flex items-center gap-3 text-xs text-ink-500 flex-wrap">
        <span class="inline-flex items-center gap-1"><Calendar :size="12" />{{ formatDate(task.requestDate) }}</span>
        <span v-if="task.requestedBy" class="inline-flex items-center gap-1"><User :size="12" />{{ task.requestedBy }}</span>
      </div>
    </div>
    <StatusBadge :status="task.statusTask" class="shrink-0 hidden sm:inline-flex" />
    <ChevronRight :size="18" class="text-ink-700 group-hover:text-cyan-400 transition-colors shrink-0" />
  </RouterLink>
</template>
