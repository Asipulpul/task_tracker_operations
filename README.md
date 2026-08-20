# TESTOPS — QA Task Console

Web app buat bikin & tracking task testing (bug/case) yang terintegrasi langsung
sama Google Sheets kamu. Dibangun pakai Vue 3 + Vite + Pinia + Tailwind CSS,
backend-nya Google Apps Script (jadi gratis, gak perlu server sendiri).

```
qa-task-tracker/
├── apps-script/Api.gs     ← backend, TAMBAHIN sebagai file baru di Apps Script sheet kamu
├── src/
│   ├── config/options.js  ← EDIT DI SINI: daftar project/status/nama
│   ├── services/api.js    ← komunikasi ke Apps Script (otomatis nyertain token login)
│   ├── stores/
│   │   ├── auth.js        ← session login Google
│   │   └── tasks.js       ← state management task (Pinia)
│   ├── views/             ← Login, Dashboard, TaskList, TaskForm
│   └── components/        ← StatusBadge, StatCard, dll
└── .env.example            ← contoh isi .env
```

> **Catatan buat kamu yang udah pernah bikin script duluan:** file `Api.gs` di
> sini **bukan buat nimpa** `Code.gs` yang udah ada (yang isinya
> `rapikanKolomFG`). Satu project Apps Script bisa punya banyak file
> sekaligus — tinggal tambahin file **baru**, dua-duanya tetep jalan
> berdampingan. Caranya ada di langkah 2 di bawah.

## 1. Setup Login (Google OAuth) — WAJIB dilakukan dulu

Ini yang bikin cuma email tertentu yang bisa masuk ke aplikasinya.

1. Buka [console.cloud.google.com](https://console.cloud.google.com/).
2. Kalau belum punya project: klik dropdown project di kiri atas →
   **New Project** → kasih nama (misal `TESTOPS QA Console`) → **Create**.
   Tunggu sampai project-nya aktif (cek notifikasi lonceng).
3. Di search bar atas, ketik **"OAuth consent screen"** → buka halamannya.
4. **User Type**: pilih **External** (kalau pakai akun Gmail biasa, bukan
   Google Workspace) → **Create**.
5. Isi:
   - **App name**: `TESTOPS` (atau bebas)
   - **User support email**: email kamu
   - **Developer contact information**: email kamu
   → **Save and Continue**.
6. Halaman **Scopes**: langsung **Save and Continue** aja, gak perlu nambah apa-apa.
7. Halaman **Test users**: klik **+ Add Users**, masukin email-email tim
   kamu yang boleh login (misal punya kamu + Fahri + Erny) → **Save and Continue**.
   (Selama app-nya masih status "Testing", cuma email yang terdaftar di sini
   yang bisa lewat layar consent Google-nya.)
8. Balik ke search bar, ketik **"Credentials"** → buka.
9. Klik **+ Create Credentials** → **OAuth client ID**.
10. **Application type**: `Web application`. **Name**: bebas (misal `TESTOPS Web`).
11. Di **Authorized JavaScript origins**, klik **+ Add URI** dan tambahin:
    - `http://localhost:5173` (buat development di laptop kamu)
    - Nanti kalau udah deploy ke Vercel, balik lagi ke sini dan tambahin
      URL Vercel-nya juga (misal `https://testops-xxx.vercel.app`)
12. **Authorized redirect URIs**: kosongin aja, gak perlu diisi.
13. Klik **Create**. Popup bakal nampilin **Client ID** kamu (bentuknya
    panjang, diakhiri `.apps.googleusercontent.com`) — **copy**, ini
    dipakai di 2 tempat pada langkah berikutnya.

## 2. Setup Backend (Apps Script)

1. Buka spreadsheet **Task Testing X Black Box JTOS - 2026** kamu.
2. Klik tab sheet yang isinya kolom Project Name / Status Task / dst (yang
   ada label "detailTable" di pojok kiri atas). **Catat nama tab-nya
   persis** — klik kanan tab di bagian bawah buat lihat/copy namanya.
3. Di menu atas: **Extensions → Apps Script**. Ini buka editor yang nempel
   ke spreadsheet kamu — punya `Code.gs` yang udah ada isinya
   (`rapikanKolomFG`), **biarin aja, jangan dihapus**.
4. Di panel **Files** sebelah kiri, klik ikon **+** di sebelah "Files" →
   pilih **Script**. Kasih nama `Api` (jadi filenya `Api.gs`).
5. Hapus isi default file baru itu, ganti dengan isi file
   **`apps-script/Api.gs`** dari folder ini.
6. Di baris-baris paling atas script, isi 3 konstanta ini:
   ```js
   const SHEET_NAME = 'detailTable'; // nama tab dari langkah 2.2
   const GOOGLE_CLIENT_ID = 'xxxxx.apps.googleusercontent.com'; // dari langkah 1.13
   const ALLOWED_EMAILS = [
     'emailkamu@gmail.com',
     'emailfahri@gmail.com',
   ];
   ```
7. Kalau urutan kolom A-H di sheet kamu beda dari:
   `Project Name, Status Task, Ticket Task, Case Description, Request Date, Completion Date, Requested/Issued by, Keterangan`
   — sesuaikan urutan array `COLUMNS` juga.
8. **Save** (ikon disket).
9. Klik **Deploy → New deployment**.
10. Klik ikon gear di sebelah "Select type" → pilih **Web app**.
11. Isi:
    - **Execute as**: `Me`
    - **Who has access**: `Anyone`
12. Klik **Deploy**. Kalau diminta authorize: klik akun kamu → **Advanced**
    → **Go to (nama project) (unsafe)** → **Allow**. Normal, karena script
    ini buatan sendiri, belum di-review Google.
13. Copy **URL Web App**-nya (`https://script.google.com/macros/s/xxxxx/exec`).

> **Penting:** tiap kali kamu **edit** `Api.gs` di kemudian hari (misal
> nambah email baru ke `ALLOWED_EMAILS`), kamu harus bikin **New
> deployment** lagi (atau edit versi di "Manage deployments") biar
> perubahannya kepakai — sekadar Save aja gak otomatis update yang udah
> di-deploy.

## 3. Setup Frontend

1. Buka folder ini di VS Code / terminal, install dependency:
   ```bash
   npm install
   ```
2. Copy `.env.example` jadi `.env`:
   ```bash
   cp .env.example .env
   ```
3. Buka `.env`, isi 2 value-nya:
   ```
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/xxxxx/exec
   VITE_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
   ```
   (Client ID-nya harus **sama persis** kayak yang kamu isi di `Api.gs`.)
4. Jalanin lokal:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:5173` — bakal muncul halaman login, klik tombol
   Google Sign-In, pilih akun yang ada di `ALLOWED_EMAILS`.

## 4. Sesuaikan pilihan dropdown

Buka **`src/config/options.js`** — di situ ada 3 daftar yang perlu kamu
cocokkan sama data validation di sheet kamu:

```js
export const PROJECT_OPTIONS = ["JTOS", "JALA Era", "Portal Jalaera"];

export const STATUS_OPTIONS = [
  { value: "01. Open", color: "rose" },
  { value: "02. In Progress", color: "amber" },
  // ...
];

export const PEOPLE_OPTIONS = ["Fahri", "Asipul", "Erny"];
```

Tinggal edit array-nya sesuai daftar asli kamu (klik cell yang ada
dropdown-nya di sheet → **Data → Data validation** buat lihat daftar
lengkapnya). Urutan `STATUS_OPTIONS` juga dipakai buat urutan pipeline di
Dashboard, jadi urutin dari status paling awal ke paling akhir.

## 4. Fitur yang ada

- **Login** — cuma email yang ada di `ALLOWED_EMAILS` (Api.gs) yang bisa
  masuk, diverifikasi asli oleh Google di sisi server (bukan cuma dicek di
  frontend, jadi gak bisa di-akalin).
- **Dashboard** — total task, jumlah selesai/berjalan, jumlah project aktif,
  visualisasi pipeline per status, breakdown per project, dan daftar task
  terbaru.
- **Semua Task** — list lengkap dengan search (no. tiket/deskripsi/nama),
  filter project, filter status, dan filter rentang tanggal request.
- **Task Baru / Edit** — form buat bikin task baru (no. tiket digenerate
  otomatis, format `TJ` + tanggal + urutan) atau edit task yang udah ada,
  termasuk hapus task.
- Semua perubahan langsung ditulis ke Google Sheets kamu.
- Responsif — sidebar di desktop, bottom tab bar di mobile/tablet.

## 5. Deploy ke Vercel (opsional, biar bisa diakses dari HP kapan aja)

1. Push folder ini ke repo GitHub baru.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → import repo
   itu.
3. Framework preset otomatis kedeteksi **Vite**. Sebelum deploy, tambahin
   Environment Variables:
   - `VITE_APPS_SCRIPT_URL` → URL Web App Apps Script kamu
   - `VITE_GOOGLE_CLIENT_ID` → Client ID Google kamu
4. Klik **Deploy**.
5. Setelah dapet URL Vercel-nya (misal `https://testops-xxx.vercel.app`),
   **balik lagi ke Google Cloud Console** → Credentials → klik OAuth client
   ID kamu → tambahin URL Vercel itu ke **Authorized JavaScript origins** →
   Save. (Tanpa langkah ini, tombol Google Sign-In bakal error di domain
   Vercel-nya.)

## Troubleshooting

- **Halaman login muncul error "VITE_GOOGLE_CLIENT_ID belum diisi"** → cek
  `.env` kamu udah keisi, dan restart `npm run dev` (env var cuma kebaca
  pas server start, gak auto-reload).
- **Tombol Google Sign-In muncul tapi abis diklik error/gak masuk-masuk** →
  biasanya origin (`localhost:5173` atau domain Vercel) belum ditambahin
  di Authorized JavaScript origins, atau email kamu belum ada di Test users
  (langkah 1.7) maupun `ALLOWED_EMAILS` (langkah 2.6).
- **Muncul pesan "Email ... belum diizinin akses"** → tambahin email itu ke
  `ALLOWED_EMAILS` di `Api.gs`, lalu **deploy ulang** (bukan cuma Save).
- **Tiba-tiba ke-logout sendiri** → token login Google cuma berlaku ±1 jam,
  ini normal, tinggal login lagi.
- **Dashboard nampilin "Offline" / error saat load** → cek lagi
  `VITE_APPS_SCRIPT_URL` di `.env` udah bener, dan Web App Apps Script-nya
  udah ke-deploy dengan akses "Anyone".
- **Data gak sesuai kolom** → cek urutan `COLUMNS` di `Api.gs` match sama
  urutan kolom asli di sheet kamu.
- **Habis edit Api.gs tapi gak ada perubahan** → inget, harus deploy ulang,
  gak cukup cuma Save.
