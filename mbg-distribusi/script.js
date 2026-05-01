// ============================================================
//  MBG DISTRIBUSI — script.js
//  Sistem Distribusi Makanan Bergizi Gratis
// ============================================================

// ⚠️  Ganti dengan URL Apps Script kamu setelah deploy
const API_URL = "https://script.google.com/macros/s/AKfycbzuokgEylkuEJRVjxH2d91PuCcRASuOvh6m47tP7-hRABKqFmhRGVpXZ6RClf2pQLI/exec";

const IS_DEMO = API_URL.includes("GANTI_DENGAN") || API_URL === "";

let allData = [];

// ============================================================
//  INISIALISASI
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  // Set default tanggal = hari ini
  document.getElementById("tanggal").value = getTodayStr();

  // Jumlah porsi otomatis ikut jumlah siswa
  document.getElementById("jumlahSiswa").addEventListener("input", function() {
    document.getElementById("jumlahPorsi").value = this.value;
  });

  if (IS_DEMO) showDemoBanner();

  loadData();
});

// ============================================================
//  LOAD DATA — fetch dulu, fallback ke JSONP
// ============================================================
async function loadData() {
  showState("loading");

  if (IS_DEMO) {
    setTimeout(loadDemoData, 500);
    return;
  }

  // Coba fetch biasa (works di Live Server / hosting)
  try {
    const res  = await fetch(API_URL, { redirect: "follow" });
    const text = await res.text();
    const json = JSON.parse(text);
    if (json && json.success) {
      processData(json.data);
      return;
    }
  } catch (e) {
    // fetch gagal (misal dari file://), coba JSONP
  }

  loadViaJSONP();
}

// ============================================================
//  JSONP fallback (untuk buka dari file://)
// ============================================================
function loadViaJSONP() {
  const old = document.getElementById("_jsonp");
  if (old) old.remove();

  const cb   = "_cb" + Date.now();
  let   done = false;

  const timer = setTimeout(() => {
    if (!done) {
      done = true;
      delete window[cb];
      showToast("Timeout koneksi ke Sheets", "error");
      loadDemoData();
    }
  }, 8000);

  window[cb] = (json) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    delete window[cb];
    document.getElementById("_jsonp")?.remove();

    if (json && json.success) {
      processData(json.data);
    } else {
      showToast("Error: " + (json?.error || "unknown"), "error");
      loadDemoData();
    }
  };

  const s = document.createElement("script");
  s.id    = "_jsonp";
  s.src   = API_URL + "?callback=" + cb + "&t=" + Date.now();
  s.onerror = () => {
    if (!done) { done = true; clearTimeout(timer); delete window[cb]; loadDemoData(); }
  };
  document.head.appendChild(s);
}

// ============================================================
//  PROSES DATA dari Sheets
// ============================================================
function processData(raw) {
  // Buang baris header yang ikut terbaca
  allData = (raw || []).filter(r =>
    r.nama_kelas &&
    r.nama_kelas.toLowerCase() !== "nama kelas" &&
    r.nama_kelas.toLowerCase() !== "nama_kelas"
  );
  renderTable(allData);
  updateStats(allData);
}

// ============================================================
//  DATA DEMO
// ============================================================
function loadDemoData() {
  const today = getTodayStr();
  allData = [
    { nama_kelas: "10 RPL 1", jumlah_siswa: "36", jumlah_porsi: "36", status: "Sudah",  tanggal: today },
    { nama_kelas: "10 RPL 2", jumlah_siswa: "35", jumlah_porsi: "35", status: "Sudah",  tanggal: today },
    { nama_kelas: "10 TKJ 1", jumlah_siswa: "36", jumlah_porsi: "36", status: "Belum",  tanggal: today },
    { nama_kelas: "11 RPL 1", jumlah_siswa: "34", jumlah_porsi: "34", status: "Sudah",  tanggal: today },
    { nama_kelas: "11 TKJ 1", jumlah_siswa: "36", jumlah_porsi: "36", status: "Belum",  tanggal: today },
    { nama_kelas: "12 PG 1",  jumlah_siswa: "30", jumlah_porsi: "30", status: "Belum",  tanggal: today },
  ];
  renderTable(allData);
  updateStats(allData);
  showToast("⚠️ Mode demo aktif — atur API_URL di script.js", "info");
}

// ============================================================
//  RENDER TABEL
// ============================================================
function renderTable(data) {
  const tbody = document.getElementById("dataTableBody");
  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    showState("empty");
    return;
  }

  showState("table");

  data.forEach((row, i) => {
    const tr = document.createElement("tr");

    const isSudah   = row.status === "Sudah";
    const badgeCls  = isSudah ? "badge-sudah" : "badge-belum";
    const badgeIcon = isSudah ? "🟢" : "🔴";
    const btnCls    = isSudah ? "sudah" : "";
    const btnText   = isSudah ? "↩ Belum" : "✔ Sudah";

    tr.innerHTML = `
      <td class="td-num">${i + 1}</td>
      <td class="td-kelas">${escHtml(row.nama_kelas)}</td>
      <td class="td-num-val">${escHtml(row.jumlah_siswa)}</td>
      <td class="td-num-val">${escHtml(row.jumlah_porsi)}</td>
      <td style="color:var(--gray-600);font-size:12px">${formatTanggal(row.tanggal)}</td>
      <td><span class="badge ${badgeCls}">${badgeIcon} ${row.status}</span></td>
      <td>
        <button class="btn-toggle ${btnCls}" onclick="toggleStatus(${i})">
          ${btnText}
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ============================================================
//  PREVIEW NAMA KELAS (otomatis gabungkan)
// ============================================================
function updatePreview() {
  const tingkat = document.getElementById("tingkat").value;
  const jurusan = document.getElementById("jurusan").value;
  const nomor   = document.getElementById("nomorKelas").value.trim();
  const preview = document.getElementById("previewKelas");

  if (tingkat && jurusan && nomor) {
    preview.textContent = `${tingkat} ${jurusan} ${nomor}`;
    preview.style.color = "var(--pink-600)";
  } else {
    preview.textContent = "— Belum dipilih —";
    preview.style.color = "var(--gray-400)";
  }
}

// ============================================================
//  SUBMIT FORM
// ============================================================
async function submitData(e) {
  e.preventDefault();

  const tingkat = document.getElementById("tingkat").value;
  const jurusan = document.getElementById("jurusan").value;
  const nomor   = document.getElementById("nomorKelas").value.trim();

  // Validasi nomor kelas
  if (!nomor || isNaN(nomor) || parseInt(nomor) < 1) {
    showToast("Nomor kelas harus berupa angka positif!", "error");
    return;
  }

  const namaKelas = `${tingkat} ${jurusan} ${nomor}`;

  const data = {
    nama_kelas:   namaKelas,
    jumlah_siswa: document.getElementById("jumlahSiswa").value,
    jumlah_porsi: document.getElementById("jumlahPorsi").value,
    status:       document.getElementById("status").value,
    tanggal:      document.getElementById("tanggal").value,
  };

  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';

  if (IS_DEMO) {
    allData.unshift(data);
    renderTable(allData);
    updateStats(allData);
    showToast(`✅ ${namaKelas} berhasil ditambahkan! (mode demo)`, "success");
    resetForm();
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Simpan Data';
    return;
  }

  try {
    const res  = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(data),
      redirect: "follow",
    });
    const text = await res.text();
    const json = JSON.parse(text);

    if (json && json.success) {
      showToast(`🎉 ${namaKelas} berhasil disimpan ke Google Sheets!`, "success");
      resetForm();
      loadData();
    } else {
      throw new Error(json?.error || "Gagal");
    }
  } catch (err) {
    // Simpan lokal sebagai fallback
    allData.unshift(data);
    renderTable(allData);
    updateStats(allData);
    showToast(`✅ ${namaKelas} tersimpan! (refresh untuk sync)`, "success");
    resetForm();
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Simpan Data';
  }
}

// ============================================================
//  TOGGLE STATUS — Belum ↔ Sudah
// ============================================================
async function toggleStatus(index) {
  const filtered  = filterCurrentData();
  const row       = filtered[index];
  const realIndex = allData.findIndex(r =>
    r.nama_kelas === row.nama_kelas && r.tanggal === row.tanggal
  );
  if (realIndex === -1) return;

  const newStatus = allData[realIndex].status === "Sudah" ? "Belum" : "Sudah";
  allData[realIndex].status = newStatus;

  renderTable(filterCurrentData());
  updateStats(allData);

  const icon = newStatus === "Sudah" ? "🟢" : "🔴";
  showToast(`${icon} ${row.nama_kelas} → ${newStatus}`, "success");

  if (!IS_DEMO) {
    try {
      await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify({ action: "updateStatus", index: realIndex + 2, status: newStatus }),
        redirect: "follow",
      });
    } catch (err) { /* silent */ }
  }
}

// ============================================================
//  FILTER
// ============================================================
function filterData() { renderTable(filterCurrentData()); }

function filterCurrentData() {
  const search  = document.getElementById("searchInput").value.toLowerCase().trim();
  const tingkat = document.getElementById("filterTingkat").value;
  const jurusan = document.getElementById("filterJurusan").value;
  const status  = document.getElementById("filterStatus").value;

  return allData.filter(row => {
    const kelas = (row.nama_kelas || "").toLowerCase();
    const matchSearch  = !search  || kelas.includes(search);
    const matchTingkat = !tingkat || kelas.startsWith(tingkat);
    const matchJurusan = !jurusan || kelas.includes(jurusan.toLowerCase());
    const matchStatus  = !status  || row.status === status;
    return matchSearch && matchTingkat && matchJurusan && matchStatus;
  });
}

function resetFilter() {
  document.getElementById("searchInput").value   = "";
  document.getElementById("filterTingkat").value = "";
  document.getElementById("filterJurusan").value = "";
  document.getElementById("filterStatus").value  = "";
  renderTable(allData);
}

// ============================================================
//  RESET FORM
// ============================================================
function resetForm() {
  document.getElementById("mbgForm").reset();
  document.getElementById("tanggal").value = getTodayStr();
  document.getElementById("previewKelas").textContent = "— Belum dipilih —";
  document.getElementById("previewKelas").style.color = "var(--gray-400)";
}

// ============================================================
//  UPDATE STATISTIK & PROGRESS
//  Progress dihitung dari data hari ini saja
// ============================================================
function updateStats(data) {
  const today = getTodayStr();

  // Hitung semua data (header stats)
  const total = data.length;
  const sudah = data.filter(r => r.status === "Sudah").length;
  const belum = total - sudah;

  // Progress bar: khusus data hari ini
  const dataHariIni   = data.filter(r => r.tanggal === today);
  const sudahHariIni  = dataHariIni.filter(r => r.status === "Sudah").length;
  const totalHariIni  = dataHariIni.length;
  const pct = totalHariIni > 0 ? Math.round((sudahHariIni / totalHariIni) * 100) : 0;

  document.getElementById("statTotal").textContent    = total;
  document.getElementById("statSudah").textContent    = sudah;
  document.getElementById("statBelum").textContent    = belum;
  document.getElementById("progressPct").textContent  = pct + "%";
  document.getElementById("progressFill").style.width = pct + "%";

  // Update label progress bar agar informatif
  const label = document.querySelector(".progress-label");
  if (label) {
    label.textContent = totalHariIni > 0
      ? `Progress Hari Ini — ${sudahHariIni} dari ${totalHariIni} kelas sudah menerima`
      : "Progress Hari Ini — belum ada data hari ini";
  }
}

// ============================================================
//  SHOW STATE
// ============================================================
function showState(state) {
  document.getElementById("loadingState").style.display = state === "loading" ? "block" : "none";
  document.getElementById("emptyState").style.display   = state === "empty"   ? "block" : "none";
  document.getElementById("tableWrap").style.display    = state === "table"   ? "block" : "none";
}

// ============================================================
//  DEMO BANNER
// ============================================================
function showDemoBanner() {
  const banner = document.createElement("div");
  banner.style.cssText = `
    background: linear-gradient(135deg,#fff3cd,#ffeaa7);
    border-left: 4px solid #f39c12;
    padding: 12px 20px;
    font-size: 13px;
    color: #856404;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 10px;
    border-radius: 0 0 12px 12px;
  `;
  banner.innerHTML = `
    <span style="font-size:18px">⚠️</span>
    <span><strong>Mode Demo Aktif</strong> — Isi <code style="background:#fff;padding:2px 6px;border-radius:4px">API_URL</code>
    di <strong>script.js</strong> dengan URL Apps Script kamu untuk koneksi ke Google Sheets.</span>
  `;
  document.querySelector(".main").insertAdjacentElement("afterbegin", banner);
}

// ============================================================
//  HELPERS
// ============================================================
function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function showToast(message, type = "info") {
  const wrap  = document.getElementById("toastWrap");
  const icons = { success: "fa-circle-check", error: "fa-circle-xmark", info: "fa-circle-info" };
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
  wrap.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = "slideOut 0.3s ease forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
