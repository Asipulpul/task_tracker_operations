import { defineStore } from "pinia";
import { api } from "../services/api";
import { STATUS_OPTIONS, TICKET_PREFIX } from "../config/options";

export const useTaskStore = defineStore("tasks", {
  state: () => ({
    items: [],
    loading: false,
    error: "",
    initialized: false,
  }),

  getters: {
    total: (state) => state.items.length,

    doneCount: (state) =>
      state.items.filter((t) => t.statusTask === "06. Done").length,

    openCount: (state) =>
      state.items.filter((t) => t.statusTask !== "06. Done").length,

    byStatus: (state) => {
      const map = {};
      STATUS_OPTIONS.forEach((s) => (map[s.value] = 0));
      state.items.forEach((t) => {
        map[t.statusTask] = (map[t.statusTask] || 0) + 1;
      });
      return map;
    },

    byProject: (state) => {
      const map = {};
      state.items.forEach((t) => {
        map[t.projectName] = (map[t.projectName] || 0) + 1;
      });
      return map;
    },

    recent: (state) =>
      [...state.items]
        .sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate))
        .slice(0, 6),
  },

  actions: {
    async fetchAll(force = false) {
      if (this.initialized && !force) return;
      this.loading = true;
      this.error = "";
      try {
        this.items = await api.listTasks();
        this.initialized = true;
      } catch (e) {
        this.error = e.message || "Gagal memuat data";
      } finally {
        this.loading = false;
      }
    },

    generateTicketId() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      const datePart = `${y}${m}${d}`;
      const todayCount = this.items.filter((t) =>
        (t.ticketTask || "").includes(datePart)
      ).length;
      const seq = String(todayCount + 1).padStart(3, "0");
      return `${TICKET_PREFIX}${datePart}${seq}`;
    },

    async createTask(task) {
      const created = await api.createTask(task);
      this.items.unshift(created);
      return created;
    },

    async updateTask(rowIndex, task) {
      const updated = await api.updateTask(rowIndex, task);
      const idx = this.items.findIndex((t) => t.rowIndex === rowIndex);
      if (idx !== -1) this.items[idx] = updated;
      return updated;
    },

    async deleteTask(rowIndex) {
      await api.deleteTask(rowIndex);
      this.items = this.items.filter((t) => t.rowIndex !== rowIndex);
    },
  },
});
