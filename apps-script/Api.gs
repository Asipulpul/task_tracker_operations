/**
 * TESTOPS — Backend API buat sheet "detailTable"
 * ------------------------------------------------
 * WAJIB DIISI sebelum deploy:
 * 1. SHEET_NAME - nama tab sheet kamu
 * 2. GOOGLE_CLIENT_ID - Client ID dari Google Cloud Console (harus SAMA
 *    persis dengan VITE_GOOGLE_CLIENT_ID di frontend)
 * 3. ALLOWED_EMAILS - daftar email yang boleh login
 */
const SHEET_NAME = 'GANTI_DENGAN_NAMA_TAB_SHEET_KAMU';

const GOOGLE_CLIENT_ID = 'GANTI_DENGAN_GOOGLE_CLIENT_ID_KAMU.apps.googleusercontent.com';

const ALLOWED_EMAILS = [
  'email1@gmail.com',
  'email2@gmail.com',
];

// Urutan kolom A..H di sheet. Ubah urutan ini kalau kolom kamu beda.
const COLUMNS = [
  'projectName',     // A - Project Name
  'statusTask',       // B - Status Task
  'ticketTask',        // C - Ticket Task
  'caseDescription',  // D - Case Description
  'requestDate',      // E - Request Date
  'completionDate',   // F - Completion Date
  'requestedBy',      // G - Requested / Issued by
  'keterangan',       // H - Keterangan
];

function doGet(e) {
  try {
    verifyUser(e.parameter.idToken);
    const sheet = getSheet();
    return jsonResponse({ ok: true, data: listTasks(sheet) });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse(e.postData.contents);
    const user = verifyUser(payload.idToken);
    const sheet = getSheet();
    let data;

    switch (payload.action) {
      case 'list':
        data = listTasks(sheet);
        break;
      case 'create':
        data = createTask(sheet, payload.task || {});
        break;
      case 'update':
        data = updateTask(sheet, payload.rowIndex, payload.task || {});
        break;
      case 'delete':
        data = deleteTask(sheet, payload.rowIndex);
        break;
      default:
        throw new Error('Action tidak dikenali: ' + payload.action);
    }

    return jsonResponse({ ok: true, data: data, user: user });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Verifikasi ID token Google lewat endpoint tokeninfo resmi Google.
 * Ini validasi di SISI SERVER — jadi gak bisa di-bypass cuma dengan
 * ngakalin frontend-nya aja. Melempar Error (diawali "AUTH:") kalau
 * token gak valid/expired atau emailnya belum diizinin.
 */
function verifyUser(idToken) {
  if (!idToken) {
    throw new Error('AUTH: Sesi login gak ada. Silakan login ulang.');
  }

  const res = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true }
  );

  let body;
  try {
    body = JSON.parse(res.getContentText());
  } catch (e) {
    throw new Error('AUTH: Sesi login gak valid. Silakan login ulang.');
  }

  if (res.getResponseCode() !== 200 || body.error) {
    throw new Error('AUTH: Sesi login udah expired atau gak valid. Silakan login ulang.');
  }

  if (body.aud !== GOOGLE_CLIENT_ID) {
    throw new Error('AUTH: Token bukan buat aplikasi ini.');
  }

  if (body.email_verified !== 'true' && body.email_verified !== true) {
    throw new Error('AUTH: Email Google kamu belum diverifikasi.');
  }

  const email = String(body.email || '').toLowerCase();
  const allowed = ALLOWED_EMAILS.map(function (item) {
    return String(item).toLowerCase();
  });

  if (allowed.indexOf(email) === -1) {
    throw new Error(
      'AUTH: Email "' + email + '" belum diizinin akses. Hubungi admin buat ditambahin.'
    );
  }

  return { email: email, name: body.name || '' };
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error(
      'Sheet "' + SHEET_NAME + '" gak ketemu. Cek konstanta SHEET_NAME di Code.gs.'
    );
  }
  return sheet;
}

function listTasks(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues();
  const tasks = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const isEmpty = row.every((cell) => cell === '' || cell === null);
    if (isEmpty) continue;
    tasks.push(rowToTask(row, i + 2));
  }

  return tasks.reverse(); // task terbaru duluan
}

function createTask(sheet, task) {
  const row = taskToRow(task);
  sheet.appendRow(row);
  const rowIndex = sheet.getLastRow();
  return rowToTask(row, rowIndex);
}

function updateTask(sheet, rowIndex, task) {
  if (!rowIndex) throw new Error('rowIndex wajib diisi buat update.');
  const row = taskToRow(task);
  sheet.getRange(rowIndex, 1, 1, COLUMNS.length).setValues([row]);
  return rowToTask(row, rowIndex);
}

function deleteTask(sheet, rowIndex) {
  if (!rowIndex) throw new Error('rowIndex wajib diisi buat delete.');
  sheet.deleteRow(rowIndex);
  return { rowIndex: rowIndex };
}

// ---- helpers ----

function rowToTask(row, rowIndex) {
  const task = { rowIndex: rowIndex };
  COLUMNS.forEach((key, i) => {
    const value = row[i];
    task[key] =
      key === 'requestDate' || key === 'completionDate'
        ? formatDateCell(value)
        : value || '';
  });
  return task;
}

function taskToRow(task) {
  return COLUMNS.map((key) => {
    const value = task[key] || '';
    if (key === 'requestDate' || key === 'completionDate') {
      return parseDateInput(value);
    }
    return value;
  });
}

function formatDateCell(value) {
  if (!value) return '';
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(value);
}

function parseDateInput(value) {
  if (!value) return '';
  const parts = String(value).split('-');
  if (parts.length !== 3) return value;
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
