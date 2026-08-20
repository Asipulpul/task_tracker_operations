import { createApp } from "vue";
import { createPinia, setActivePinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { useAuthStore } from "./stores/auth";
import "./style.css";

const pinia = createPinia();
setActivePinia(pinia);
useAuthStore().restore();

createApp(App).use(pinia).use(router).mount("#app");
