import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
  auth,
  db,
  isFirebaseConfigured,
  saveFirebaseConfig,
  clearFirebaseConfig,
  getStoredFirebaseConfig
} from "./firebase-config.js";
import { SURAH_LIST, DEMO_USERS, INITIAL_SEED_DATA } from "./surah-data.js";

// State Aplikasi
let currentUser = null;
let state = {
  santri: [],
  logs: []
};
let chartInstance = null;

// Inisialisasi Tanggal Hari Ini
const todayStr = new Date().toISOString().split("T")[0];

// DOM Elements
const loginView = document.getElementById("login-view");
const appView = document.getElementById("app-view");

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const colors = {
    success: "bg-emerald-800 text-white border-emerald-600",
    warning: "bg-amber-600 text-white border-amber-400",
    error: "bg-rose-700 text-white border-rose-500"
  };
  const toast = document.createElement("div");
  toast.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 transition-all ${colors[type] || colors.success}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ==========================================
// 1. DATABASE LAYER (FIRESTORE / LOCAL DEMO)
// ==========================================
function loadLocalDemoState() {
  const saved = localStorage.getItem("halaqahqu_demo_data");
  if (saved) {
    state = JSON.parse(saved);
  } else {
    state = JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
    localStorage.setItem("halaqahqu_demo_data", JSON.stringify(state));
  }
  renderAll();
}

function persistLocalDemoState() {
  localStorage.setItem("halaqahqu_demo_data", JSON.stringify(state));
}

function initFirestoreListeners() {
  if (!isFirebaseConfigured || !db) {
    loadLocalDemoState();
    return;
  }

  // Listener Koleksi Santri
  onSnapshot(collection(db, "santri"), (snapshot) => {
    state.santri = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderAll();
  });

  // Listener Koleksi Mutabaah Logs
  const logsQuery = query(collection(db, "mutabaah_logs"), orderBy("tanggal", "desc"));
  onSnapshot(logsQuery, (snapshot) => {
    state.logs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderAll();
  });
}

async function createLogEntry(payload) {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, "mutabaah_logs"), {
      ...payload,
      createdAt: serverTimestamp()
    });
  } else {
    state.logs.unshift({
      id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      ...payload
    });
    persistLocalDemoState();
    renderAll();
  }
}

async function updateSantriTarget(santriId, newTarget) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "santri", santriId), {
      targetMurojaah: newTarget
    });
  } else {
    const targetObj = state.santri.find((s) => s.id === santriId);
    if (targetObj) targetObj.targetMurojaah = newTarget;
    persistLocalDemoState();
    renderAll();
  }
}

async function createSantriEntry(santriData) {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, "santri"), santriData);
  } else {
    state.santri.push({
      id: "s-" + Date.now(),
      ...santriData
    });
    persistLocalDemoState();
    renderAll();
  }
}

// ==========================================
// 2. ROLE-BASED ACCESS FILTERING (PRIVASI)
// ==========================================
function getAuthorizedSantri() {
  if (!currentUser) return [];
  if (currentUser.role === "admin") return state.santri;
  if (currentUser.role === "guru") {
    return state.santri.filter((s) => s.halaqah === currentUser.scopeLabel);
  }
  if (currentUser.role === "musyrif") {
    return state.santri.filter((s) => s.kamar === currentUser.scopeLabel);
  }
  if (currentUser.role === "ortu") {
    return state.santri.filter((s) => s.wali === currentUser.name);
  }
  return [];
}

function getAuthorizedLogs() {
  const allowedIds = new Set(getAuthorizedSantri().map((s) => s.id));
  return state.logs.filter((log) => allowedIds.has(log.santriId));
}

// ==========================================
// 3. AUTHENTICATION & SESSION HANDLER
// ==========================================
function enterDashboard(userObj) {
  currentUser = userObj;
  loginView.classList.add("hidden");
  appView.classList.remove("hidden");

  // Update Header User Info
  document.getElementById("user-display-name").textContent = userObj.name;
  document.getElementById("user-display-sub").textContent = userObj.scopeLabel;

  const roleLabels = {
    guru: "Guru Tahfidz",
    musyrif: "Musyrif Asrama",
    ortu: "Orang Tua / Wali",
    admin: "Admin Sekolah"
  };
  document.getElementById("role-badge").textContent = roleLabels[userObj.role] || userObj.role;

  // Atur visibilitas tab sesuai hak akses aktor di PRD
  const tabButtons = document.querySelectorAll(".nav-tab");
  tabButtons.forEach((btn) => {
    const tab = btn.dataset.tab;
    let visible = true;
    if (tab === "sekolah" && !["guru", "admin"].includes(userObj.role)) visible = false;
    if (tab === "asrama" && !["musyrif", "admin"].includes(userObj.role)) visible = false;
    if (tab === "rumah" && !["ortu", "admin"].includes(userObj.role)) visible = false;
    if (tab === "admin" && userObj.role !== "admin") visible = false;
    btn.classList.toggle("hidden", !visible);
  });

  switchTab("dashboard");
  initFirestoreListeners();
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.classList.toggle("border-emerald-700", isActive);
    btn.classList.toggle("text-emerald-800", isActive);
    btn.classList.toggle("border-transparent", !isActive);
    btn.classList.toggle("text-slate-600", !isActive);
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
  });
}

// ==========================================
// 4. RENDERING UI COMPONENTS
// ==========================================
function renderAll() {
  if (!currentUser) return;
  const authSantri = getAuthorizedSantri();
  const authLogs = getAuthorizedLogs();

  renderKPIs(authSantri, authLogs);
  renderChart(authSantri);
  renderActiveTargets(authSantri);
  renderSelectOptions(authSantri);
  renderIntegratedFeed(authLogs);
  renderZiyadahTable(authLogs);
  renderBatchAsramaList(authSantri);
  renderRumahHistory(authLogs);
  renderAdminTable(state.santri);
  renderNotificationBanner(authLogs);

  if (window.lucide) window.lucide.createIcons();
}

function renderKPIs(santriList, logsList) {
  document.getElementById("kpi-santri").textContent = santriList.length;

  const avgJuz = santriList.length
    ? (santriList.reduce((acc, s) => acc + Number(s.juz || 0), 0) / santriList.length).toFixed(1)
    : "0";
  document.getElementById("kpi-juz").textContent = `${avgJuz} Juz`;

  const asramaLogs = logsList.filter((l) => l.tipe === "asrama");
  const tuntasCount = asramaLogs.filter((l) => l.status === "Tuntas").length;
  const pctAsrama = asramaLogs.length ? Math.round((tuntasCount / asramaLogs.length) * 100) : 100;
  document.getElementById("kpi-asrama").textContent = `${pctAsrama}%`;

  const rumahLogs = logsList.filter((l) => l.tipe === "rumah");
  document.getElementById("kpi-rumah").textContent = rumahLogs.length;
}

function renderChart(santriList) {
  const ctx = document.getElementById("hafalanChart");
  if (!ctx) return;

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: santriList.map((s) => s.nama),
      datasets: [
        {
          label: "Capaian Hafalan (Juz)",
          data: santriList.map((s) => s.juz),
          backgroundColor: "#047857",
          borderRadius: 8,
          maxBarThickness: 44
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, max: 30, grid: { color: "#f1f5f9" } },
        x: { grid: { display: false } }
      }
    }
  });
}

function renderActiveTargets(santriList) {
  const container = document.getElementById("active-targets-list");
  if (!santriList.length) {
    container.innerHTML = `<p class="text-xs text-slate-400">Belum ada data santri.</p>`;
    return;
  }
  container.innerHTML = santriList
    .map(
      (s) => `
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-900">${s.nama}</span>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">${s.juz} Juz</span>
        </div>
        <p class="text-xs text-amber-800 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1.5 mt-2">
          <strong>Target:</strong> ${s.targetMurojaah || "Belum ditentukan"}
        </p>
      </div>
    `
    )
    .join("");
}

function renderSelectOptions(santriList) {
  const optionsHtml = santriList
    .map((s) => `<option value="${s.id}">${s.nama} (${s.kelas})</option>`)
    .join("");

  const ziyadahSel = document.getElementById("ziyadah-santri");
  const rumahSel = document.getElementById("rumah-santri");
  const filterSel = document.getElementById("filter-santri-feed");

  if (ziyadahSel) {
    const prev = ziyadahSel.value;
    ziyadahSel.innerHTML = optionsHtml;
    if (prev && santriList.some((s) => s.id === prev)) ziyadahSel.value = prev;
    updatePreSimakanNote();
  }
  if (rumahSel) rumahSel.innerHTML = optionsHtml;
  if (filterSel) {
    filterSel.innerHTML = `<option value="ALL">Semua Santri Terkait</option>` + optionsHtml;
  }
}

function updatePreSimakanNote() {
  const sel = document.getElementById("ziyadah-santri");
  const noteEl = document.getElementById("pre-simakan-text");
  if (!sel || !noteEl || !sel.value) return;

  const lastMurojaah = state.logs.find(
    (l) => l.santriId === sel.value && (l.tipe === "asrama" || l.tipe === "rumah")
  );
  if (lastMurojaah) {
    const sumber = lastMurojaah.tipe === "asrama" ? `Asrama (${lastMurojaah.sesi})` : "Rumah (Wali)";
    noteEl.textContent = `[${lastMurojaah.tanggal} • ${sumber}] ${lastMurojaah.status || lastMurojaah.materi}: ${lastMurojaah.catatan}`;
  } else {
    noteEl.textContent = "Belum ada catatan murojaah terbaru dari asrama maupun rumah.";
  }
}

function renderIntegratedFeed(logsList) {
  const filterVal = document.getElementById("filter-santri-feed")?.value || "ALL";
  const filtered = filterVal === "ALL" ? logsList : logsList.filter((l) => l.santriId === filterVal);

  const container = document.getElementById("integrated-feed");
  if (!filtered.length) {
    container.innerHTML = `<p class="py-6 text-center text-xs text-slate-400">Belum ada riwayat mutabaah tercatat.</p>`;
    return;
  }

  container.innerHTML = filtered
    .map((log) => {
      const badgeMap = {
        sekolah: { label: "Sekolah • Ziyadah", cls: "bg-emerald-100 text-emerald-800" },
        asrama: { label: "Asrama • Murojaah", cls: "bg-teal-100 text-teal-800" },
        rumah: { label: "Rumah • Murojaah", cls: "bg-amber-100 text-amber-800" }
      };
      const b = badgeMap[log.tipe] || badgeMap.sekolah;

      let detailTitle = "";
      if (log.tipe === "sekolah") {
        detailTitle = `${log.surah} (Ayat ${log.ayat}) — Predikat: ${log.predikat}`;
      } else if (log.tipe === "asrama") {
        detailTitle = `${log.sesi} — Status: ${log.status}`;
      } else {
        detailTitle = `${log.materi} (${log.durasi})`;
      }

      return `
        <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${b.cls}">${b.label}</span>
              <span class="text-xs font-bold text-slate-900">${log.santriNama}</span>
              <span class="text-[11px] text-slate-400">• ${log.tanggal}</span>
            </div>
            <p class="text-xs font-semibold text-slate-800">${detailTitle}</p>
            <p class="text-xs text-slate-600">${log.catatan}</p>
          </div>
          <span class="text-[11px] text-slate-400 shrink-0">Oleh: ${log.aktor}</span>
        </div>
      `;
    })
    .join("");
}

function renderZiyadahTable(logsList) {
  const tbody = document.getElementById("table-ziyadah");
  const sekolahLogs = logsList.filter((l) => l.tipe === "sekolah");
  tbody.innerHTML = sekolahLogs
    .map((l) => {
      const pill =
        l.predikat === "Lancar"
          ? "bg-emerald-100 text-emerald-800"
          : l.predikat === "Kurang Lancar"
          ? "bg-amber-100 text-amber-800"
          : "bg-rose-100 text-rose-800";
      return `
        <tr>
          <td class="py-2.5 px-2 whitespace-nowrap text-slate-500">${l.tanggal}</td>
          <td class="py-2.5 px-2 font-semibold text-slate-900">${l.santriNama}</td>
          <td class="py-2.5 px-2">${l.surah} (${l.ayat})</td>
          <td class="py-2.5 px-2"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${pill}">${l.predikat}</span></td>
          <td class="py-2.5 px-2 text-slate-600">${l.targetMurojaah || "-"}</td>
        </tr>
      `;
    })
    .join("");
}

function renderBatchAsramaList(santriList) {
  const container = document.getElementById("batch-asrama-list");
  container.innerHTML = santriList
    .map(
      (s) => `
      <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-xs font-bold text-slate-900">${s.nama} <span class="text-slate-400 font-normal">(${s.kamar})</span></p>
            <p class="text-[11px] text-amber-800 mt-0.5">Target Guru: ${s.targetMurojaah || "Murojaah harian"}</p>
          </div>
          <label class="inline-flex items-center gap-1.5 cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-slate-200">
            <input type="checkbox" class="asrama-check rounded text-teal-700 focus:ring-teal-600" data-santri-id="${s.id}" data-santri-nama="${s.nama}" checked />
            <span class="text-xs font-bold text-teal-800">Tuntas</span>
          </label>
        </div>
        <input type="text" class="asrama-note w-full text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5" data-santri-id="${s.id}" placeholder="Catatan kelancaran/kedisiplinan (opsional)..." value="Hadir tepat waktu & menyetorkan target murojaah." />
      </div>
    `
    )
    .join("");
}

function renderRumahHistory(logsList) {
  const container = document.getElementById("list-laporan-rumah");
  const rumahLogs = logsList.filter((l) => l.tipe === "rumah");
  if (!rumahLogs.length) {
    container.innerHTML = `<p class="text-xs text-slate-400">Belum ada laporan murojaah rumah.</p>`;
    return;
  }
  container.innerHTML = rumahLogs
    .map(
      (l) => `
      <div class="p-3.5 rounded-xl border border-amber-100 bg-amber-50/40">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-900">${l.santriNama} • ${l.materi}</span>
          <span class="text-[11px] font-semibold text-amber-800">${l.tanggal} (${l.durasi})</span>
        </div>
        <p class="text-xs text-slate-700 mt-1">${l.catatan}</p>
      </div>
    `
    )
    .join("");
}

function renderAdminTable(allSantri) {
  const tbody = document.getElementById("table-admin-santri");
  if (!tbody) return;
  tbody.innerHTML = allSantri
    .map(
      (s) => `
      <tr>
        <td class="py-2.5 px-2 font-bold text-slate-900">${s.nama} <span class="text-slate-400 font-normal">(${s.kelas})</span></td>
        <td class="py-2.5 px-2 text-emerald-800 font-medium">${s.halaqah}</td>
        <td class="py-2.5 px-2 text-teal-800 font-medium">${s.kamar}</td>
        <td class="py-2.5 px-2 text-slate-600">${s.wali}</td>
        <td class="py-2.5 px-2 text-right font-bold">${s.juz} Juz</td>
      </tr>
    `
    )
    .join("");
}

function renderNotificationBanner(logsList) {
  const banner = document.getElementById("notification-banner");
  const textEl = document.getElementById("notification-text");
  if (!logsList.length) {
    banner.classList.add("hidden");
    return;
  }
  const latest = logsList[0];
  banner.classList.remove("hidden");
  if (latest.tipe === "sekolah") {
    textEl.textContent = `Setoran baru ${latest.santriNama} (${latest.surah} ayat ${latest.ayat}) dinilai "${latest.predikat}" oleh ${latest.aktor}. Target murojaah: ${latest.targetMurojaah}.`;
  } else if (latest.tipe === "asrama") {
    textEl.textContent = `Rekap Murojaah Asrama (${latest.sesi}) untuk ${latest.santriNama}: ${latest.status} — ${latest.catatan}`;
  } else {
    textEl.textContent = `Laporan Murojaah Rumah dari ${latest.aktor} untuk ${latest.santriNama}: ${latest.materi} (${latest.durasi}).`;
  }
}

// ==========================================
// 5. EVENT LISTENERS & INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Isi dropdown 114 Surah & tanggal default
  const surahSel = document.getElementById("ziyadah-surah");
  surahSel.innerHTML = SURAH_LIST.map((s) => `<option value="${s}">${s}</option>`).join("");
  document.getElementById("ziyadah-tanggal").value = todayStr;
  document.getElementById("asrama-tanggal").value = todayStr;
  document.getElementById("rumah-tanggal").value = todayStr;

  // Update indikator status database Firebase
  if (isFirebaseConfigured) {
    document.getElementById("db-status-dot").classList.replace("bg-amber-400", "bg-emerald-400");
    document.getElementById("db-status-text").textContent = "Firebase Terhubung";
    document.getElementById("app-db-dot").classList.replace("bg-amber-500", "bg-emerald-500");
    document.getElementById("app-db-label").textContent = "Cloud Firestore Aktif";
  }

  // Demo Login Buttons
  document.querySelectorAll(".demo-login-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.demoRole;
      enterDashboard(DEMO_USERS[role]);
      showToast(`Masuk sebagai ${DEMO_USERS[role].name}`);
    });
  });

  // Firebase Auth Login Form
  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!isFirebaseConfigured || !auth) {
      showToast("Gunakan tombol Akses Cepat Simulasi di bawah atau hubungkan Firebase.", "warning");
      return;
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", cred.user.uid));
      if (userDoc.exists()) {
        enterDashboard({ uid: cred.user.uid, email, ...userDoc.data() });
      } else {
        enterDashboard({
          uid: cred.user.uid,
          name: email.split("@")[0],
          role: "guru",
          scopeLabel: "Halaqah Abu Bakar (Ust. Ahmad)",
          email
        });
      }
    } catch (err) {
      showToast("Login gagal: " + err.message, "error");
    }
  });

  // Logout
  document.getElementById("logout-btn").addEventListener("click", async () => {
    if (isFirebaseConfigured && auth) await signOut(auth);
    currentUser = null;
    appView.classList.add("hidden");
    loginView.classList.remove("hidden");
  });

  // Tab Navigation
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Filter Feed & Pre-Simakan Note
  document.getElementById("filter-santri-feed").addEventListener("change", () => {
    renderIntegratedFeed(getAuthorizedLogs());
  });
  document.getElementById("ziyadah-santri").addEventListener("change", updatePreSimakanNote);

  // Submit Form Ziyadah (Sekolah)
  document.getElementById("form-ziyadah").addEventListener("submit", async (e) => {
    e.preventDefault();
    const santriId = document.getElementById("ziyadah-santri").value;
    const santriObj = state.santri.find((s) => s.id === santriId);
    const targetMurojaah = document.getElementById("ziyadah-target").value.trim();

    await createLogEntry({
      santriId,
      santriNama: santriObj ? santriObj.nama : "Santri",
      tipe: "sekolah",
      tanggal: document.getElementById("ziyadah-tanggal").value,
      surah: document.getElementById("ziyadah-surah").value,
      ayat: document.getElementById("ziyadah-ayat").value.trim(),
      predikat: document.getElementById("ziyadah-predikat").value,
      catatan: document.getElementById("ziyadah-tajwid").value.trim(),
      targetMurojaah,
      aktor: currentUser.name
    });

    await updateSantriTarget(santriId, targetMurojaah);
    e.target.reset();
    document.getElementById("ziyadah-tanggal").value = todayStr;
    showToast("Setoran ziyadah & target murojaah berhasil disimpan!");
  });

  // Batch Check All Asrama
  document.getElementById("btn-check-all-asrama").addEventListener("click", () => {
    document.querySelectorAll(".asrama-check").forEach((cb) => (cb.checked = true));
    showToast("Seluruh santri di kamar ditandai tuntas.");
  });

  // Submit Batch Murojaah Asrama
  document.getElementById("form-batch-asrama").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sesi = document.getElementById("asrama-waktu").value;
    const tanggal = document.getElementById("asrama-tanggal").value;
    const checkboxes = document.querySelectorAll(".asrama-check");

    for (const cb of checkboxes) {
      const santriId = cb.dataset.santriId;
      const santriNama = cb.dataset.santriNama;
      const noteInput = document.querySelector(`.asrama-note[data-santri-id="${santriId}"]`);
      await createLogEntry({
        santriId,
        santriNama,
        tipe: "asrama",
        tanggal,
        sesi,
        status: cb.checked ? "Tuntas" : "Perlu Pendampingan",
        catatan: noteInput ? noteInput.value.trim() : "-",
        aktor: currentUser.name
      });
    }
    showToast(`Rekap murojaah ${sesi} (${checkboxes.length} santri) tersimpan!`);
  });

  // Submit Form Murojaah Rumah
  document.getElementById("form-rumah").addEventListener("submit", async (e) => {
    e.preventDefault();
    const santriId = document.getElementById("rumah-santri").value;
    const santriObj = state.santri.find((s) => s.id === santriId);

    await createLogEntry({
      santriId,
      santriNama: santriObj ? santriObj.nama : "Ananda",
      tipe: "rumah",
      tanggal: document.getElementById("rumah-tanggal").value,
      durasi: document.getElementById("rumah-durasi").value,
      materi: document.getElementById("rumah-materi").value.trim(),
      catatan: document.getElementById("rumah-catatan").value.trim(),
      aktor: currentUser.name
    });

    e.target.reset();
    document.getElementById("rumah-tanggal").value = todayStr;
    showToast("Laporan murojaah rumah berhasil dikirim ke guru & musyrif!");
  });

  // Submit Form Admin Santri
  document.getElementById("form-admin-santri").addEventListener("submit", async (e) => {
    e.preventDefault();
    await createSantriEntry({
      nama: document.getElementById("admin-nama").value.trim(),
      kelas: document.getElementById("admin-kelas").value.trim(),
      juz: parseFloat(document.getElementById("admin-juz").value) || 0,
      halaqah: document.getElementById("admin-halaqah").value,
      kamar: document.getElementById("admin-kamar").value,
      wali: document.getElementById("admin-wali").value.trim(),
      targetMurojaah: "Murojaah hafalan terakhir 3x sehari"
    });
    e.target.reset();
    showToast("Data santri & pemetaan halaqah/asrama berhasil ditambahkan!");
  });

  // Modal Konfigurasi Firebase
  const modal = document.getElementById("firebase-modal");
  const openModal = () => {
    const cfg = getStoredFirebaseConfig();
    document.getElementById("fb-apiKey").value = cfg.apiKey || "";
    document.getElementById("fb-authDomain").value = cfg.authDomain || "";
    document.getElementById("fb-projectId").value = cfg.projectId || "";
    document.getElementById("fb-storageBucket").value = cfg.storageBucket || "";
    document.getElementById("fb-appId").value = cfg.appId || "";
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };
  const closeModal = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  document.getElementById("open-firebase-modal-login").addEventListener("click", openModal);
  document.getElementById("open-firebase-modal-app").addEventListener("click", openModal);
  document.getElementById("close-firebase-modal").addEventListener("click", closeModal);
  document.getElementById("cancel-firebase-btn").addEventListener("click", closeModal);

  document.getElementById("firebase-config-form").addEventListener("submit", (e) => {
    e.preventDefault();
    saveFirebaseConfig({
      apiKey: document.getElementById("fb-apiKey").value.trim(),
      authDomain: document.getElementById("fb-authDomain").value.trim(),
      projectId: document.getElementById("fb-projectId").value.trim(),
      storageBucket: document.getElementById("fb-storageBucket").value.trim(),
      appId: document.getElementById("fb-appId").value.trim()
    });
    window.location.reload();
  });

  document.getElementById("reset-firebase-btn").addEventListener("click", () => {
    clearFirebaseConfig();
    window.location.reload();
  });

  if (window.lucide) window.lucide.createIcons();
});
