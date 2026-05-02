// ============================================================
//  MBG DISTRIBUSI — Google Apps Script (Code.gs)
//  Deploy sebagai Web App untuk diakses dari website
// ============================================================

// ✅ Isi dengan ID Spreadsheet kamu
// Ambil dari URL: https://docs.google.com/spreadsheets/d/ ID_INI /edit
const SPREADSHEET_ID = "1NmRvcJG0YZvBVfOLrOSOWHakQDlbJNFm3WW5FGjGW3U";
const SHEET_NAME     = "MBG"; // Nama tab di spreadsheet

// ============================================================
//  doGet — Ambil semua data (support JSONP)
// ============================================================
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet) return respond(e, { success: false, error: 'Sheet "MBG" tidak ditemukan' });

    const rows = sheet.getDataRange().getValues();
    const data = [];

    // Mulai dari baris ke-2 (index 1), baris 1 = header
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row[0] && !row[1]) continue; // skip baris kosong

      data.push({
        nama_kelas:   String(row[0] || ""),
        jumlah_siswa: String(row[1] || ""),
        jumlah_porsi: String(row[2] || ""),
        status:       String(row[3] || "Belum"),
        tanggal:      row[4] ? Utilities.formatDate(new Date(row[4]), "Asia/Jakarta", "yyyy-MM-dd") : "",
      });
    }

    return respond(e, { success: true, data: data });

  } catch (err) {
    return respond(e, { success: false, error: err.message });
  }
}

// ============================================================
//  doPost — Tambah data baru atau Update status
// ============================================================
function doPost(e) {
  try {
    const body  = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet) return respond(e, { success: false, error: 'Sheet "MBG" tidak ditemukan' });

    // Update status saja
    if (body.action === "updateStatus") {
      sheet.getRange(body.index, 4).setValue(body.status); // Kolom ke-4 = Status
      return respond(e, { success: true, message: "Status berhasil diperbarui" });
    }

    // Tambah baris baru
    sheet.appendRow([
      body.nama_kelas   || "",
      body.jumlah_siswa || "",
      body.jumlah_porsi || "",
      body.status       || "Belum",
      body.tanggal      || "",  // simpan sebagai string yyyy-MM-dd
    ]);

    return respond(e, { success: true, message: "Data berhasil disimpan!" });

  } catch (err) {
    return respond(e, { success: false, error: err.message });
  }
}

// ============================================================
//  Helper — JSON biasa atau JSONP (jika ada ?callback=...)
// ============================================================
function respond(e, obj) {
  const json     = JSON.stringify(obj);
  const callback = e && e.parameter && e.parameter.callback;

  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + json + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}
