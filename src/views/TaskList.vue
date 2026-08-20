<script setup>
import { computed, onMounted, reactive } from "vue";
import { RouterLink } from "vue-router";
import { Search, Plus, SlidersHorizontal, X } from "lucide-vue-next";
import { useTaskStore } from "../stores/tasks";
import { PROJECT_OPTIONS, STATUS_OPTIONS } from "../config/options";
import StatusBadge from "../components/StatusBadge.vue";
import EmptyState from "../components/EmptyState.vue";

const store = useTaskStore();
onMounted(() => store.fetchAll());

const filters = reactive({
  q: "",
  project: "",
  status: "",
  from: "",
  to: "",
});

function resetFilters() {
  filters.q = "";
  filters.project = "";
  filters.status = "";
  filters.from = "";
  filters.to = "";
}

const hasActiveFilters = computed(
  () => filters.q || filters.project || filters.status || filters.from || filters.to
);

const filtered = computed(() => {
  return store.items.filter((t) => {
    if (filters.project && t.projectName !== filters.project) return false;
    if (filters.status && t.statusTask !== filters.status) return false;
    if (filters.from && (!t.requestDate || new Date(t.requestDate) < new Date(filters.from)))
      return false;
    if (filters.to && (!t.requestDate || new Date(t.requestDate) > new Date(filters.to)))
      return false;
    if (filters.q) {
      const needle = filters.q.toLowerCase();
      const haystack = `${t.ticketTask} ${t.caseDescription} ${t.requestedBy}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
});

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return value;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-start justify-between flex-wrap gap-4">
      <div>
        <p class="text-xs font-mono text-cyan-400/80 uppercase tracking-wider mb-1.5">// Registry</p>
        <h1 class="font-display text-2xl md:text-3xl font-bold text-ink-100">Semua Task</h1>
        <p class="text-sm text-ink-500 mt-1">{{ filtered.length }} dari {{ store.total }} task ditampilkan.</p>
      </div>
      <RouterLink
        :to="{ name: 'task-new' }"
        class="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-base-950 text-sm font-semibold hover:opacity-90 transition-opacity shadow-glow shrink-0"
      >
        <Plus :size="16" :stroke-width="2.5" />
        Task Baru
      </RouterLink>
    </div>

    <!-- Filters -->
    <div class="panel p-4 space-y-3">
      <div class="flex items-center gap-2 text-ink-500">
        <SlidersHorizontal :size="14" />
        <span class="text-xs font-mono uppercase tracking-wider">Filter</span>
        <button
          v-if="hasActiveFilters"
          class="ml-auto inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
          @click="resetFilters"
        >
          <X :size="12" /> Reset
        </button>
      </div>

      <div class="relative">
        <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" />
        <input
          v-model="filters.q"
          type="text"
          placeholder="Cari no. tiket, deskripsi, atau nama..."
          class="w-full h-10 pl-9 pr-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm placeholder:text-ink-700 focus:border-cyan-400/40 transition-colors"
        />
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <select
          v-model="filters.project"
          class="h-10 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm text-ink-300 focus:border-cyan-400/40 transition-colors"
        >
          <option value="">Semua Project</option>
          <option v-for="p in PROJECT_OPTIONS" :key="p" :value="p">{{ p }}</option>
        </select>

        <select
          v-model="filters.status"
          class="h-10 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm text-ink-300 focus:border-cyan-400/40 transition-colors"
        >
          <option value="">Semua Status</option>
          <option v-for="s in STATUS_OPTIONS" :key="s.value" :value="s.value">{{ s.value }}</option>
        </select>

        <input
          v-model="filters.from"
          type="date"
          class="h-10 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm text-ink-300 focus:border-cyan-400/40 transition-colors"
        />
        <input
          v-model="filters.to"
          type="date"
          class="h-10 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm text-ink-300 focus:border-cyan-400/40 transition-colors"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="store.loading && !store.items.length" class="space-y-2">
      <div v-for="i in 4" :key="i" class="panel h-16 animate-pulse-soft" />
    </div>

    <EmptyState
      v-else-if="!filtered.length"
      title="Gak ada task yang cocok"
      description="Coba ubah filter atau kata kunci pencarian kamu."
    />

    <!-- Desktop table -->
    <div v-else class="panel overflow-hidden hidden md:block">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-white/[0.06] text-left text-xs font-mono text-ink-500 uppercase tracking-wider">
            <th class="px-4 py-3 font-medium">Tiket</th>
            <th class="px-4 py-3 font-medium">Project</th>
            <th class="px-4 py-3 font-medium">Deskripsi</th>
            <th class="px-4 py-3 font-medium">Status</th>
            <th class="px-4 py-3 font-medium">Request</th>
            <th class="px-4 py-3 font-medium">Selesai</th>
            <th class="px-4 py-3 font-medium">PIC</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="task in filtered"
            :key="task.rowIndex"
            class="border-b border-white/[0.04] last:border-0 hover:bg-base-700/30 cursor-pointer transition-colors"
            @click="$router.push({ name: 'task-edit', params: { rowIndex: task.rowIndex } })"
          >
            <td class="px-4 py-3 font-mono text-xs text-cyan-400/90 whitespace-nowrap">{{ task.ticketTask }}</td>
            <td class="px-4 py-3 text-ink-300 whitespace-nowrap">{{ task.projectName }}</td>
            <td class="px-4 py-3 text-ink-100 max-w-[320px] truncate">{{ (task.caseDescription || "").split("\n")[0] }}</td>
            <td class="px-4 py-3"><StatusBadge :status="task.statusTask" /></td>
            <td class="px-4 py-3 text-ink-500 whitespace-nowrap">{{ formatDate(task.requestDate) }}</td>
            <td class="px-4 py-3 text-ink-500 whitespace-nowrap">{{ formatDate(task.completionDate) }}</td>
            <td class="px-4 py-3 text-ink-300 whitespace-nowrap">{{ task.requestedBy || "—" }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile cards -->
    <div v-if="filtered.length" class="md:hidden space-y-2.5">
      <RouterLink
        v-for="task in filtered"
        :key="task.rowIndex"
        :to="{ name: 'task-edit', params: { rowIndex: task.rowIndex } }"
        class="panel block p-4"
      >
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="font-mono text-xs text-cyan-400/90">{{ task.ticketTask }}</span>
          <StatusBadge :status="task.statusTask" />
        </div>
        <p class="text-sm text-ink-100 font-medium line-clamp-2 mb-2">
          {{ (task.caseDescription || "Tanpa deskripsi").split("\n")[0] }}
        </p>
        <div class="flex items-center justify-between text-xs text-ink-500">
          <span>{{ task.projectName }}</span>
          <span>{{ formatDate(task.requestDate) }}</span>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
