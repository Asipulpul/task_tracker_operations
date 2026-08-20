<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { GOOGLE_CLIENT_ID } from "../config/options";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const buttonEl = ref(null);
const errorMsg = ref("");
let pollTimer = null;

function handleCredentialResponse(response) {
  auth.setCredential(response.credential);
  const redirect =
    typeof route.query.redirect === "string" ? route.query.redirect : "/";
  router.replace(redirect);
}

function initGoogle() {
  if (GOOGLE_CLIENT_ID.includes("PASTE_")) {
    errorMsg.value =
      "VITE_GOOGLE_CLIENT_ID belum diisi. Cek README.md bagian Setup Login.";
    return;
  }
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleCredentialResponse,
  });
  window.google.accounts.id.renderButton(buttonEl.value, {
    theme: "filled_black",
    size: "large",
    shape: "pill",
    text: "signin_with",
    width: 280,
  });
}

onMounted(() => {
  if (auth.isAuthenticated) {
    router.replace("/");
    return;
  }

  if (window.google?.accounts?.id) {
    initGoogle();
    return;
  }

  // Script GIS mungkin masih kebuka async, tunggu sampai siap.
  pollTimer = setInterval(() => {
    if (window.google?.accounts?.id) {
      clearInterval(pollTimer);
      initGoogle();
    }
  }, 200);
  setTimeout(() => {
    if (pollTimer) clearInterval(pollTimer);
    if (!window.google?.accounts?.id) {
      errorMsg.value =
        "Gagal load Google Sign-In. Cek koneksi internet kamu, lalu refresh.";
    }
  }, 8000);
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-base-950 bg-grid px-4"
  >
    <div class="panel p-8 max-w-sm w-full text-center">
      <div
        class="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center mx-auto mb-5 shadow-glow"
      >
        <span class="font-mono text-sm font-bold text-base-950">Task</span>
      </div>
      <h1 class="font-display text-xl font-bold text-ink-100 mb-1.5">
        TESTOPS
      </h1>
      <p class="text-sm text-ink-500 mb-8">
        Masuk pakai akun Google buat lanjut.
      </p>

      <div ref="buttonEl" class="flex justify-center min-h-[44px]"></div>

      <p v-if="errorMsg" class="text-xs text-rose-400 mt-4">{{ errorMsg }}</p>
      <p class="text-xs text-ink-700 mt-6">
        Cuma email yang diizinin admin yang bisa masuk.
      </p>
    </div>
  </div>
</template>
