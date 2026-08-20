<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeft, Save, Trash2, Loader2 } from "lucide-vue-next";
import { useTaskStore } from "../stores/tasks";
import { PROJECT_OPTIONS, STATUS_OPTIONS, PEOPLE_OPTIONS } from "../config/options";

const route = useRoute();
const router = useRouter();
const store = useTaskStore();

const rowIndex = computed(() =>
  route.params.rowIndex ? Number(route.params.rowIndex) : null
);
const isEdit = computed(() => rowIndex.value !== null);

const saving = ref(false);
const deleting = ref(false);
const error = ref("");

const form = reactive({
  projectName: PROJECT_OPTIONS[0] || "",
  statusTask: STATUS_OPTIONS[0]?.value || "",
  ticketTask: "",
  caseDescription: "",
  requestDate: new Date().toISOString().slice(0, 10),
  completionDate: "",
  requestedBy: "",
  keterangan: "",
});

function loadExisting() {
  const existing = store.items.find((t) => t.rowIndex === rowIndex.value);
  if (existing) {
    Object.assign(form, {
      projectName: existing.projectName || "",
      statusTask: existing.statusTask || "",
      ticketTask: existing.ticketTask || "",
      caseDescription: existing.caseDescription || "",
      requestDate: (existing.requestDate || "").slice(0, 10),
      completionDate: (existing.completionDate || "").slice(0, 10),
      requestedBy: existing.requestedBy || "",
      keterangan: existing.keterangan || "",
    });
  }
}

onMounted(async () => {
  if (!store.initialized) await store.fetchAll();
  if (isEdit.value) {
    loadExisting();
  } else {
    form.ticketTask = store.generateTicketId();
  }
});

async function handleSubmit() {
  error.value = "";
  saving.value = true;
  try {
    if (isEdit.value) {
      await store.updateTask(rowIndex.value, { ...form });
    } else {
      await store.createTask({ ...form });
    }
    router.push({ name: "tasks" });
  } catch (e) {
    error.value = e.message || "Gagal menyimpan task";
  } finally {
    saving.value = false;
  }
}

async function handleDelete() {
  if (!confirm("Hapus task ini? Tindakan ini gak bisa dibatalin.")) return;
  deleting.value = true;
  error.value = "";
  try {
    await store.deleteTask(rowIndex.value);
    router.push({ name: "tasks" });
  } catch (e) {
    error.value = e.message || "Gagal menghapus task";
    deleting.value = false;
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-5">
    <div class="flex items-center gap-3">
      <button
        class="w-9 h-9 rounded-xl panel flex items-center justify-center text-ink-500 hover:text-ink-100 transition-colors"
        @click="router.back()"
        aria-label="Kembali"
      >
        <ArrowLeft :size="16" />
      </button>
      <div>
        <p class="text-xs font-mono text-cyan-400/80 uppercase tracking-wider mb-0.5">
          {{ isEdit ? "// Edit Entry" : "// New Entry" }}
        </p>
        <h1 class="font-display text-xl md:text-2xl font-bold text-ink-100">
          {{ isEdit ? "Edit Task" : "Task Baru" }}
        </h1>
      </div>
    </div>

    <div v-if="error" class="panel border-rose-400/30 px-4 py-3 text-sm text-rose-400">
      {{ error }}
    </div>

    <form class="panel p-5 md:p-6 space-y-5" @submit.prevent="handleSubmit">
      <div class="grid sm:grid-cols-2 gap-5">
        <div>
          <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Project</label>
          <select
            v-model="form.projectName"
            required
            class="w-full h-11 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm focus:border-cyan-400/40 transition-colors"
          >
            <option v-for="p in PROJECT_OPTIONS" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Status Task</label>
          <select
            v-model="form.statusTask"
            required
            class="w-full h-11 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm focus:border-cyan-400/40 transition-colors"
          >
            <option v-for="s in STATUS_OPTIONS" :key="s.value" :value="s.value">{{ s.value }}</option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">No. Tiket</label>
        <input
          v-model="form.ticketTask"
          type="text"
          readonly
          class="w-full h-11 px-3 rounded-xl bg-base-800 border border-white/[0.06] text-sm font-mono text-cyan-400/90 cursor-not-allowed"
        />
        <p class="text-xs text-ink-700 mt-1.5">Dibuat otomatis, gak bisa diubah manual.</p>
      </div>

      <div>
        <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Case Description</label>
        <textarea
          v-model="form.caseDescription"
          required
          rows="4"
          placeholder="Jelasin bug/case yang ditemukan..."
          class="w-full px-3 py-2.5 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm placeholder:text-ink-700 focus:border-cyan-400/40 transition-colors resize-none"
        />
      </div>

      <div class="grid sm:grid-cols-2 gap-5">
        <div>
          <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Request Date</label>
          <input
            v-model="form.requestDate"
            type="date"
            required
            class="w-full h-11 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm focus:border-cyan-400/40 transition-colors"
          />
        </div>
        <div>
          <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Completion Date</label>
          <input
            v-model="form.completionDate"
            type="date"
            class="w-full h-11 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm focus:border-cyan-400/40 transition-colors"
          />
        </div>
      </div>

      <div>
        <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Requested / Issued By</label>
        <select
          v-model="form.requestedBy"
          class="w-full h-11 px-3 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm focus:border-cyan-400/40 transition-colors"
        >
          <option value="">Pilih nama...</option>
          <option v-for="p in PEOPLE_OPTIONS" :key="p" :value="p">{{ p }}</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-mono text-ink-500 uppercase tracking-wider mb-2">Keterangan</label>
        <textarea
          v-model="form.keterangan"
          rows="3"
          placeholder="Catatan tambahan (opsional)..."
          class="w-full px-3 py-2.5 rounded-xl bg-base-700/50 border border-white/[0.06] text-sm placeholder:text-ink-700 focus:border-cyan-400/40 transition-colors resize-none"
        />
      </div>

      <div class="flex items-center gap-3 pt-2">
        <button
          type="submit"
          :disabled="saving"
          class="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-base-950 text-sm font-semibold hover:opacity-90 transition-opacity shadow-glow disabled:opacity-60"
        >
          <Loader2 v-if="saving" :size="16" class="animate-spin" />
          <Save v-else :size="16" />
          {{ isEdit ? "Simpan Perubahan" : "Buat Task" }}
        </button>

        <button
          v-if="isEdit"
          type="button"
          :disabled="deleting"
          class="inline-flex items-center gap-2 px-4 h-11 rounded-xl border border-rose-400/30 text-rose-400 text-sm font-medium hover:bg-rose-400/10 transition-colors disabled:opacity-60 ml-auto"
          @click="handleDelete"
        >
          <Loader2 v-if="deleting" :size="16" class="animate-spin" />
          <Trash2 v-else :size="16" />
          Hapus
        </button>
      </div>
    </form>
  </div>
</template>
