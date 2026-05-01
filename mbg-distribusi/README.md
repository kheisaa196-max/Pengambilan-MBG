# 🍱 MBG Distribusi — Sistem Distribusi Makanan Bergizi Gratis

Aplikasi web untuk mencatat dan memantau distribusi MBG per kelas, dengan penyimpanan data di **Google Sheets**.

---

## ✨ Fitur

- Input distribusi MBG dengan pemilihan Tingkat + Jurusan + Nomor Kelas
- Nama kelas otomatis terbentuk, contoh: `11 TKJ 2`
- Tabel data dengan status **Sudah** / **Belum**
- Toggle status langsung dari tabel
- Filter berdasarkan Tingkat, Jurusan, Status
- Progress bar distribusi hari ini
- Statistik: Total, Sudah, Belum
- Responsive (mobile friendly)

---

## 📁 Struktur File

```
mbg-distribusi/
├── index.html   → Halaman utama
├── style.css    → Styling pink pastel
├── script.js    → Logika JavaScript
├── Code.gs      → Google Apps Script API
└── README.md    → Dokumentasi ini
```

---

## 🛠️ Cara Setup

### 1. Buat Google Spreadsheet
1. Buka [sheets.google.com](https://sheets.google.com) → buat spreadsheet baru
2. Rename tab sheet menjadi **`MBG`**
3. Isi header di baris pertama:

   | A | B | C | D | E |
   |---|---|---|---|---|
   | Nama Kelas | Jumlah Siswa | Jumlah Porsi | Status | Tanggal |

4. Salin **ID Spreadsheet** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/  ID_INI  /edit
   ```

### 2. Setup Google Apps Script
1. Di Spreadsheet → **Extensions → Apps Script**
2. Hapus kode default, paste seluruh isi `Code.gs`
3. Ganti `SPREADSHEET_ID`:
   ```javascript
   const SPREADSHEET_ID = "ID_SPREADSHEET_KAMU";
   ```
4. Simpan (Ctrl+S)

### 3. Deploy sebagai Web App
1. Klik **Deploy → New deployment**
2. Klik ⚙️ → pilih **Web app**
3. Atur:
   - Execute as: **Me**
   - Who has access: **Anyone** ← wajib!
4. Klik **Deploy** → izinkan akses
5. **Salin URL** yang muncul

### 4. Hubungkan ke Website
Buka `script.js`, ganti baris ini:
```javascript
const API_URL = "GANTI_DENGAN_URL_APPS_SCRIPT_KAMU";
```
Menjadi:
```javascript
const API_URL = "https://script.google.com/macros/s/URL_KAMU/exec";
```

### 5. Jalankan
Buka `index.html` di browser — selesai! 🎉

> Gunakan **Live Server** di VS Code untuk hasil terbaik.

---

## 🎨 Tampilan
- Tema pink pastel aesthetic
- Progress bar distribusi
- Badge hijau = Sudah, pink = Belum
- Responsive untuk HP dan laptop
