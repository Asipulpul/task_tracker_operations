<script setup>
import { RouterView, RouterLink, useRoute, useRouter } from "vue-router";
import { computed, onMounted, onBeforeUnmount } from "vue";
import { LayoutGrid, ListChecks, PlusCircle, Radio, LogOut } from "lucide-vue-next";
import { useTaskStore } from "./stores/tasks";
import { useAuthStore } from "./stores/auth";

const route = useRoute();
const router = useRouter();
const store = useTaskStore();
const auth = useAuthStore();

const navItems = [
  { name: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { name: "tasks", label: "Semua Task", icon: ListChecks },
  { name: "task-new", label: "Task Baru", icon: PlusCircle },
];

const isActive = (name) => route.name === name;

const statusLabel = computed(() => {
  if (store.loading) return "Syncing…";
  if (store.error) return "Offline";
  return "Online";
});

const statusColor = computed(() => {
  if (store.loading) return "bg-amber-400";
  if (store.error) return "bg-rose-400";
  return "bg-emerald-400";
});

function handleAuthError() {
  router.push({ name: "login" });
}

function handleLogout() {
  auth.logout();
  router.push({ name: "login" });
}

onMounted(() => {
  if (auth.isAuthenticated) store.fetchAll();
  window.addEventListener("testops:auth-error", handleAuthError);
});

onBeforeUnmount(() => {
  window.removeEventListener("testops:auth-error", handleAuthError);
});
</script>

<template>
  <RouterView v-if="route.meta.public" />

  <div v-else class="min-h-screen flex bg-base-950 bg-grid text-ink-100">
    <!-- Desktop sidebar -->
    <aside
      class="hidden md:flex md:flex-col w-64 shrink-0 border-r border-white/[0.06] bg-base-900/80 backdrop-blur-sm px-5 py-6"
    >
      <div class="flex items-center gap-2.5 px-1 mb-9">
        <div
          class="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center shadow-glow"
        >
          <span class="font-mono text-[13px] font-bold text-base-950">T/</span>
        </div>
        <div class="leading-tight">
          <p class="font-display font-700 text-[15px] tracking-wide">TESTOPS</p>
          <p class="text-[11px] text-ink-500 font-mono">QA Task Console</p>
        </div>
      </div>

      <nav class="flex flex-col gap-1">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="
            isActive(item.name)
              ? 'bg-base-800 text-cyan-400 shadow-glow'
              : 'text-ink-500 hover:text-ink-100 hover:bg-base-800/60'
          "
        >
          <component :is="item.icon" :size="18" :stroke-width="2" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="mt-auto pt-6 space-y-3">
        <div class="panel px-3.5 py-3 flex items-center gap-2.5">
          <span class="relative flex h-2 w-2">
            <span
              class="absolute inline-flex h-full w-full rounded-full opacity-75 animate-pulse-soft"
              :class="statusColor"
            ></span>
            <span class="relative inline-flex rounded-full h-2 w-2" :class="statusColor"></span>
          </span>
          <span class="text-xs font-mono text-ink-300">{{ statusLabel }}</span>
          <Radio :size="14" class="ml-auto text-ink-700" />
        </div>

        <div class="panel px-3 py-2.5 flex items-center gap-2.5">
          <img
            v-if="auth.picture"
            :src="auth.picture"
            alt=""
            class="w-7 h-7 rounded-full shrink-0"
            referrerpolicy="no-referrer"
          />
          <div v-else class="w-7 h-7 rounded-full bg-base-700 shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="text-xs text-ink-100 truncate">{{ auth.name }}</p>
          </div>
          <button
            class="text-ink-500 hover:text-rose-400 transition-colors shrink-0"
            aria-label="Logout"
            @click="handleLogout"
          >
            <LogOut :size="15" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Mobile top bar -->
      <header
        class="md:hidden flex items-center justify-between px-4 h-16 border-b border-white/[0.06] bg-base-900/80 backdrop-blur-sm sticky top-0 z-20"
      >
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center"
          >
            <span class="font-mono text-[12px] font-bold text-base-950">T/</span>
          </div>
          <p class="font-display font-700 text-[14px]">TESTOPS</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="relative flex h-2 w-2">
            <span
              class="absolute inline-flex h-full w-full rounded-full opacity-75 animate-pulse-soft"
              :class="statusColor"
            ></span>
            <span class="relative inline-flex rounded-full h-2 w-2" :class="statusColor"></span>
          </span>
          <img
            v-if="auth.picture"
            :src="auth.picture"
            alt=""
            class="w-7 h-7 rounded-full"
            referrerpolicy="no-referrer"
          />
          <button class="text-ink-500" aria-label="Logout" @click="handleLogout">
            <LogOut :size="17" />
          </button>
        </div>
      </header>

      <main class="flex-1 px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-8 max-w-[1400px] w-full mx-auto">
        <RouterView />
      </main>
    </div>

    <!-- Mobile bottom nav -->
    <nav
      class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-base-900/95 backdrop-blur-md border-t border-white/[0.06] flex items-stretch"
      style="padding-bottom: env(safe-area-inset-bottom)"
    >
      <RouterLink
        v-for="item in navItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium"
        :class="isActive(item.name) ? 'text-cyan-400' : 'text-ink-500'"
      >
        <component :is="item.icon" :size="20" :stroke-width="2" />
        {{ item.label }}
      </RouterLink>
    </nav>
  </div>
</template>
