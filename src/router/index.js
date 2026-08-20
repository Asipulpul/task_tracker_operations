import { createRouter, createWebHistory } from "vue-router";
import Dashboard from "../views/Dashboard.vue";
import TaskList from "../views/TaskList.vue";
import TaskForm from "../views/TaskForm.vue";
import Login from "../views/Login.vue";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", name: "login", component: Login, meta: { title: "Login", public: true } },
    { path: "/", name: "dashboard", component: Dashboard, meta: { title: "Dashboard" } },
    { path: "/tasks", name: "tasks", component: TaskList, meta: { title: "Semua Task" } },
    { path: "/tasks/new", name: "task-new", component: TaskForm, meta: { title: "Task Baru" } },
    { path: "/tasks/:rowIndex/edit", name: "task-edit", component: TaskForm, meta: { title: "Edit Task" }, props: true },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  if (to.meta.public) return true;
  const auth = useAuthStore();
  if (!auth.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  return true;
});

export default router;
