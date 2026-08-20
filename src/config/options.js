// =============================================================
// KONFIGURASI — edit file ini sesuai data validation di sheet kamu
// =============================================================

// URL Web App Apps Script kamu (lihat README.md cara dapetinnya).
// Bisa juga diisi lewat file .env sebagai VITE_APPS_SCRIPT_URL.
export const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL || "PASTE_URL_WEB_APP_KAMU_DISINI";

// Client ID dari Google Cloud Console buat Sign in with Google.
// Lihat README.md bagian "Setup Login (Google OAuth)".
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || "PASTE_GOOGLE_CLIENT_ID_KAMU_DISINI";

// Daftar Project Name — cocokkan dengan dropdown "Project Name" di sheet.
export const PROJECT_OPTIONS = ["JTOS", "JALA Era", "Portal Jalaera"];

// Daftar Status Task — urutannya dipakai juga buat pipeline di dashboard.
// Format "0X. Label" biar konsisten sama pola yang udah ada di sheet kamu.
export const STATUS_OPTIONS = [
  { value: "01. Open", color: "rose" },
  { value: "02. In Progress", color: "amber" },
  { value: "03. Need Re-Test", color: "violet" },
  { value: "04. Adjustment", color: "cyan" },
  { value: "05. Stuck", color: "violet" },
  { value: "06. Done", color: "emerald" },
  { value: "07. Hold", color: "white" }
];

// Daftar nama yang bisa dipilih di "Requested / Issued by".
export const PEOPLE_OPTIONS = ["Fahri", "Asipul", "Hadid", "Saraya"];

// Prefix nomor tiket otomatis, formatnya: PREFIX + YYYYMMDD + urutan 3 digit
export const TICKET_PREFIX = "TJ";

export function statusColor(status) {
  const found = STATUS_OPTIONS.find((s) => s.value === status);
  return found ? found.color : "ink";
}
