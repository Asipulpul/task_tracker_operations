<script setup>
import { computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { ListTodo, CircleCheck, Clock, FolderKanban, RefreshCw, Plus } from "lucide-vue-next";
import { useTaskStore } from "../stores/tasks";
import StatCard from "../components/StatCard.vue";
import StatusPipeline from "../components/StatusPipeline.vue";
import ProjectBreakdown from "../components/ProjectBreakdown.vue";
import TaskCard from "../components/TaskCard.vue";
import EmptyState from "../components/EmptyState.vue";

const store = useTaskStore();

onMounted(() => store.fetchAll());

const projectCount = computed(() => Object.keys(store.byProject).length);
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-start justify-between flex-wrap gap-4">
      <div>
        <p class="text-xs font-mono text-cyan-400/80 uppercase tracking-wider mb-1.5">// Overview</p>
        <h1 class="font-display text-2xl md:text-3xl font-bold text-ink-100">Dashboard</h1>
        <p class="text-sm text-ink-500 mt-1">Progress task testing kamu, real-time dari spreadsheet.</p>
      </div>
      <div class="flex items-center gap-2">
        <button
          class="w-9 h-9 rounded-xl panel flex items-center justify-center text-ink-500 hover:text-cyan-400 transition-colors"
          :class="store.loading && 'animate-spin'"
          @click="store.fetchAll(true)"
          aria-label="Refresh data"
        >
          <RefreshCw :size="16" />
        </button>
        <RouterLink
          :to="{ name: 'task-new' }"
          class="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-base-950 text-sm font-semibold hover:opacity-90 transition-opacity shadow-glow"
        >
          <Plus :size="16" :stroke-width="2.5" />
          Task Baru
        </RouterLink>
      </div>
    </div>

    <div
      v-if="store.error"
      class="panel border-rose-400/30 px-4 py-3 text-sm text-rose-400"
    >
      {{ store.error }}
    </div>

    <!-- Stat cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Task" :value="store.total" :icon="ListTodo" accent="cyan" />
      <StatCard label="Selesai" :value="store.doneCount" :icon="CircleCheck" accent="emerald" />
      <StatCard label="Berjalan" :value="store.openCount" :icon="Clock" accent="amber" />
      <StatCard label="Project Aktif" :value="projectCount" :icon="FolderKanban" accent="violet" />
    </div>

    <!-- Charts -->
    <div class="grid lg:grid-cols-2 gap-4">
      <StatusPipeline :by-status="store.byStatus" />
      <ProjectBreakdown :by-project="store.byProject" />
    </div>

    <!-- Recent tasks -->
    <div>
      <div class="flex items-center justify-between mb-3">
        <p class="text-xs font-mono text-ink-500 uppercase tracking-wider">Task Terbaru</p>
        <RouterLink :to="{ name: 'tasks' }" class="text-xs text-cyan-400 hover:underline">
          Lihat semua →
        </RouterLink>
      </div>

      <div v-if="store.loading && !store.items.length" class="space-y-2">
        <div v-for="i in 3" :key="i" class="panel h-20 animate-pulse-soft" />
      </div>

      <EmptyState
        v-else-if="!store.recent.length"
        title="Belum ada task"
        description="Task yang kamu buat bakal muncul di sini."
      />

      <div v-else class="space-y-2.5">
        <TaskCard v-for="task in store.recent" :key="task.rowIndex" :task="task" />
      </div>
    </div>
  </div>
</template>
