import { APPS_SCRIPT_URL } from "../config/options";
import { useAuthStore } from "../stores/auth";

class ApiError extends Error {}

// Dispatch event global kalau backend nolak sesi (token invalid/expired/
// email gak diizinin) — App.vue dengerin ini buat redirect ke halaman login
// tanpa bikin api.js "kenal" router (biar gak circular import).
function notifyAuthError() {
  window.dispatchEvent(new CustomEvent("testops:auth-error"));
}

async function callApi(payload) {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("PASTE_URL")) {
    throw new ApiError(
      "APPS_SCRIPT_URL belum diisi. Cek README.md bagian setup backend."
    );
  }

  const auth = useAuthStore();
  const body = { ...payload, idToken: auth.idToken };

  // Dikirim sebagai text/plain supaya browser tidak melakukan CORS
  // preflight (OPTIONS) — Apps Script Web App tidak bisa merespons
  // preflight, jadi ini trik standar biar fetch-nya jalan mulus.
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body),
    redirect: "follow",
  });

  if (!res.ok) {
    throw new ApiError(`Request gagal (${res.status})`);
  }

  const json = await res.json();
  if (!json.ok) {
    const message = json.error || "Terjadi kesalahan di server";
    if (message.startsWith("AUTH:")) {
      auth.logout();
      notifyAuthError();
    }
    throw new ApiError(message);
  }
  return json.data;
}

export const api = {
  listTasks() {
    return callApi({ action: "list" });
  },
  createTask(task) {
    return callApi({ action: "create", task });
  },
  updateTask(rowIndex, task) {
    return callApi({ action: "update", rowIndex, task });
  },
  deleteTask(rowIndex) {
    return callApi({ action: "delete", rowIndex });
  },
};

export { ApiError };
