import { defineStore } from "pinia";

const STORAGE_KEY = "testops_auth";

function decodeJwt(token) {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
  return JSON.parse(jsonPayload);
}

export const useAuthStore = defineStore("auth", {
  state: () => ({
    idToken: null,
    email: "",
    name: "",
    picture: "",
  }),

  getters: {
    isAuthenticated: (state) => !!state.idToken,
  },

  actions: {
    // Baca session yang tersimpan dari kunjungan sebelumnya.
    restore() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        this.idToken = data.idToken || null;
        this.email = data.email || "";
        this.name = data.name || "";
        this.picture = data.picture || "";
      } catch {
        // sesi rusak/gak valid, biarin kosong
      }
    },

    // Dipanggil setelah user berhasil login lewat Google Sign-In button.
    setCredential(credential) {
      const payload = decodeJwt(credential);
      this.idToken = credential;
      this.email = payload.email || "";
      this.name = payload.name || payload.email || "";
      this.picture = payload.picture || "";
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          idToken: this.idToken,
          email: this.email,
          name: this.name,
          picture: this.picture,
        })
      );
    },

    logout() {
      this.idToken = null;
      this.email = "";
      this.name = "";
      this.picture = "";
      localStorage.removeItem(STORAGE_KEY);
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
    },
  },
});
