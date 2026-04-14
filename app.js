/* ============================================
   @benyoriki — APP.JS
   Sistem Manajemen Toko v3.0 | 2026 Edition
   ============================================ */

// ── STATE ───────────────────────────────────────
let currentUser = null;
let role = "tamu";
let data = [];
let histori = [];
let kas = 0;
let logKas = [];
let editIndex = -1;
let keranjang = [];
let noTransaksi = 0;

const ADMIN_EMAIL = "admin";
const KASIR_EMAIL = "kasir";

// ── HELPERS ─────────────────────────────────────
const el = id => document.getElementById(id);

function rupiah(angka) {
  const abs = Math.abs(angka);
  const prefix = angka < 0 ? "-Rp. " : "Rp. ";
  return prefix + abs.toLocaleString("id-ID");
}

function getEmoji(nama) {
  const n = nama.toLowerCase();
  if (n.includes("mie") || n.includes("noodle") || n.includes("indomie")) return "🍜";
  if (n.includes("beras") || n.includes("rice")) return "🌾";
  if (n.includes("tepung") || n.includes("flour")) return "🌽";
  if (n.includes("gandum") || n.includes("wheat")) return "🌿";
  if (n.includes("roti") || n.includes("bread")) return "🍞";
  if (n.includes("bihun") || n.includes("sohun")) return "🍝";
  if (n.includes("garam") || n.includes("salt")) return "🧂";
  if (n.includes("gula") || n.includes("sugar")) return "🍬";
  if (n.includes("penyedap") || n.includes("micin") || n.includes("msg")) return "🧂";
  if (n.includes("saus") || n.includes("saos") || n.includes("ketchup")) return "🍅";
  if (n.includes("sambal") || n.includes("chili")) return "🌶️";
  if (n.includes("kecap") || n.includes("soy")) return "🍶";
  if (n.includes("kaldu") || n.includes("broth")) return "🍲";
  if (n.includes("minyak") || n.includes("oil")) return "🛢️";
  if (n.includes("air") || n.includes("water") || n.includes("aqua")) return "💧";
  if (n.includes("sirup")) return "🍯";
  if (n.includes("susu") || n.includes("milk")) return "🥛";
  if (n.includes("kental manis")) return "🥫";
  if (n.includes("telur") || n.includes("egg")) return "🥚";
  if (n.includes("keju") || n.includes("cheese")) return "🧀";
  if (n.includes("mentega") || n.includes("butter") || n.includes("margarin")) return "🧈";
  if (n.includes("kopi") || n.includes("coffee")) return "☕";
  if (n.includes("teh") || n.includes("tea")) return "🍵";
  if (n.includes("jus") || n.includes("minuman") || n.includes("drink")) return "🥤";
  if (n.includes("soda") || n.includes("cola")) return "🥤";
  if (n.includes("energi") || n.includes("energy")) return "⚡";
  if (n.includes("snack") || n.includes("keripik") || n.includes("chips")) return "🍟";
  if (n.includes("biskuit") || n.includes("biscuit")) return "🍪";
  if (n.includes("wafer")) return "🧇";
  if (n.includes("cokelat") || n.includes("choco")) return "🍫";
  if (n.includes("permen") || n.includes("candy")) return "🍭";
  if (n.includes("kacang") || n.includes("nuts")) return "🥜";
  if (n.includes("sarden") || n.includes("sardine")) return "🐟";
  if (n.includes("kornet") || n.includes("corned")) return "🥫";
  if (n.includes("abon")) return "🥩";
  if (n.includes("sabun") || n.includes("soap")) return "🧼";
  if (n.includes("deterjen") || n.includes("rinso")) return "🧺";
  if (n.includes("pewangi") || n.includes("softener")) return "🌸";
  if (n.includes("pembersih") || n.includes("cleaner")) return "🧽";
  if (n.includes("karbol")) return "🧴";
  if (n.includes("pemutih") || n.includes("bleach")) return "⚪";
  if (n.includes("sampo") || n.includes("shampoo")) return "🧴";
  if (n.includes("pasta gigi") || n.includes("odol")) return "🪥";
  if (n.includes("sabun mandi")) return "🛁";
  if (n.includes("parfum") || n.includes("deodorant")) return "💐";
  if (n.includes("tisu") || n.includes("tissue")) return "🧻";
  if (n.includes("rokok") || n.includes("cigarette")) return "🚬";
  if (n.includes("gas") || n.includes("elpiji")) return "🔥";
  if (n.includes("lilin") || n.includes("candle")) return "🕯️";
  if (n.includes("plastik") || n.includes("kresek")) return "🛍️";
  if (n.includes("es batu")) return "🧊";
  if (n.includes("air galon")) return "🚰";
  return "📦";
}

// ── TOAST NOTIFICATION ──────────────────────────
function toast(pesan, tipe = "success", durasi = 3000) {
  const t = el("toast");
  if (!t) return;
  t.textContent = pesan;
  t.className = `toast ${tipe}`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = "toast hidden"; }, durasi);
}

// ── GENERATE NO TRANSAKSI ────────────────────────
function generateNoTransaksi() {
  const now = new Date();
  const tgl = now.toLocaleDateString("id-ID", { day:"2-digit", month:"2-digit", year:"2-digit" }).replace(/\//g,"-");
  const jam = now.toLocaleTimeString("id-ID", { hour:"2-digit", minute:"2-digit", second:"2-digit" }).replace(/\./g,"");
  return `TRX-${tgl}-${jam}`;
}

// ── JAM REALTIME ────────────────────────────────
function updateJam() {
  const now  = new Date();
  const hari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][now.getDay()];
  const tgl  = String(now.getDate()).padStart(2,"0");
  const bln  = String(now.getMonth()+1).padStart(2,"0");
  const thn  = now.getFullYear();
  const jam  = String(now.getHours()).padStart(2,"0");
  const mnt  = String(now.getMinutes()).padStart(2,"0");
  const dtk  = String(now.getSeconds()).padStart(2,"0");
  const str  = `${hari}, ${tgl}/${bln}/${thn} ${jam}:${mnt}:${dtk}`;
  if (el("jamSidebar")) el("jamSidebar").innerText = str;
  if (el("jamHeader"))  el("jamHeader").innerText  = str;
}
setInterval(updateJam, 1000);
updateJam();

// ── LOCAL STORAGE ────────────────────────────────
function loadData() {
  const saved = localStorage.getItem("benyoriki_v3");
  if (saved) {
    try {
      const d  = JSON.parse(saved);
      data     = d.data    || [];
      histori  = d.histori || [];
      kas      = d.kas     || 0;
      logKas   = d.logKas  || [];
    } catch(e) {
      // silent fail — corrupted data
    }
  }
  renderAll();
}

function save() {
  localStorage.setItem("benyoriki_v3", JSON.stringify({ data, histori, kas, logKas }));
}

// ── AUTH ─────────────────────────────────────────
function login() {
  const email    = el("email").value.trim();
  const password = el("password").value;

  if (!email || !password) {
    toast("Username & password wajib diisi!", "error"); return;
  }

  const users = [
    { email: "admin", password: "123456", role: "admin" },
    { email: "kasir", password: "123456", role: "kasir" }
  ];

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    shake(el("loginOverlay").querySelector(".login-card"));
    toast("Login gagal! Akun tidak ditemukan.", "error"); return;
  }

  currentUser = user;
  role = user.role;
  localStorage.setItem("loginBenyoriki", JSON.stringify(user));

  el("loginOverlay").classList.add("hidden");
  el("appWrapper").classList.remove("hidden");

  applyRole();
  renderAll();
  showSection("dashboard");
  toast(`Selamat datang, ${role === 'admin' ? 'Administrator' : 'Kasir'}! 👋`);
}

// Shake animation on failed login
function shake(elem) {
  if (!elem) return;
  elem.style.animation = "none";
  elem.offsetHeight; // reflow
  elem.style.animation = "shakeCard 0.4s ease";
  setTimeout(() => { elem.style.animation = ""; }, 400);
}

// Add shake keyframe
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
  @keyframes shakeCard {
    0%,100% { transform: translateX(0); }
    15%     { transform: translateX(-8px); }
    30%     { transform: translateX(8px); }
    45%     { transform: translateX(-6px); }
    60%     { transform: translateX(6px); }
    75%     { transform: translateX(-3px); }
    90%     { transform: translateX(3px); }
  }
`;
document.head.appendChild(shakeStyle);

// Enter key on login
document.addEventListener("DOMContentLoaded", () => {
  const pwEl = el("password");
  if (pwEl) pwEl.addEventListener("keydown", e => { if (e.key === "Enter") login(); });
  const emEl = el("email");
  if (emEl) emEl.addEventListener("keydown", e => { if (e.key === "Enter") el("password")?.focus(); });
});

function checkLogin() {
  const saved = localStorage.getItem("loginBenyoriki");
  if (saved) {
    try {
      const user = JSON.parse(saved);
      currentUser = user;
      role = user.role;
      el("loginOverlay").classList.add("hidden");
      el("appWrapper").classList.remove("hidden");
    } catch(e) {
      role = "tamu";
    }
  }
  applyRole();
  renderAll();
  showSection("dashboard");
}

function logout() {
  localStorage.removeItem("loginBenyoriki");
  currentUser = null;
  role = "tamu";
  el("loginOverlay").classList.remove("hidden");
  el("appWrapper").classList.add("hidden");
  toast("Berhasil logout. Sampai jumpa! 👋");
}

function loginSebagaiTamu() {
  currentUser = null;
  role = "tamu";
  el("loginOverlay").classList.add("hidden");
  el("appWrapper").classList.remove("hidden");
  applyRole();
  renderAll();
  showSection("dashboard");
}

// ── ROLE UI ──────────────────────────────────────
function applyRole() {
  const avatars = { admin:"A", kasir:"K", tamu:"T" };
  const colors  = {
    admin: "linear-gradient(135deg,#ff6b6b,#ee5a24)",
    kasir: "linear-gradient(135deg,#00d4ff,#0652DD)",
    tamu:  "linear-gradient(135deg,#636e72,#b2bec3)"
  };
  const names = { admin:"Administrator", kasir:"Kasir", tamu:"Tamu" };

  if (el("userAvatar")) {
    el("userAvatar").textContent = avatars[role];
    el("userAvatar").style.background = colors[role];
  }
  if (el("userName"))    el("userName").textContent = names[role];
  if (el("userBadge"))   el("userBadge").textContent = role.toUpperCase();
  if (el("mobileBadge")) el("mobileBadge").textContent = role.toUpperCase();

  document.querySelectorAll(".admin-only").forEach(e => e.classList.toggle("hidden", role !== "admin"));
  document.querySelectorAll(".kasir-only").forEach(e => e.classList.toggle("hidden", role !== "kasir"));

  // Tamu info card
  const tamuInfo = el("tamuInfo");
  if (tamuInfo) tamuInfo.style.display = (role === "tamu") ? "block" : "none";

  // Aksi kolom
  document.querySelectorAll("th.admin-only").forEach(c => c.classList.toggle("hidden", role !== "admin"));
}

// ── NAVIGASI ─────────────────────────────────────
function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  const sec = el("sec-" + id);
  if (sec) sec.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.querySelectorAll(`.nav-item[onclick*="${id}"]`).forEach(n => n.classList.add("active"));

  if (window.innerWidth <= 768) {
    el("sidebar")?.classList.remove("open");
    el("sidebarOverlay")?.classList.remove("active");
  }

  renderSection(id);
}

function renderSection(id) {
  if (id === "dashboard")    renderDashboard();
  if (id === "inventaris")   renderInventaris();
  if (id === "inputBarang")  renderAdminTable();
  if (id === "histori")      renderHistori();
  if (id === "kasir")        { renderPilihBarang(); renderKeranjang(); }
  if (id === "manajemenKas") renderKas();
}

function toggleSidebar() {
  const sb  = el("sidebar");
  const ov  = el("sidebarOverlay");
  const open = sb?.classList.toggle("open");
  if (ov) ov.classList.toggle("active", !!open);
}

// ── RENDER ALL ───────────────────────────────────
function renderAll() {
  renderDashboard();
  const active = document.querySelector(".section.active");
  if (active) renderSection(active.id.replace("sec-",""));
}

// ── DASHBOARD ────────────────────────────────────
function renderDashboard() {
  const totalPenjualan = data.reduce((acc, d) => acc + (d.keluar * d.harga), 0);
  const totalLaba      = data.reduce((acc, d) => acc + (d.keluar * (d.harga - d.modal)), 0);
  const totalProduk    = data.length;

  // Animated counter
  animateCounter("statPenjualan", totalPenjualan, true);
  animateCounter("statLaba",      totalLaba,      true);
  animateCounter("statKas",       kas,            true);
  if (el("statProduk")) el("statProduk").textContent = totalProduk;

  const lowStock = data.filter(d => (d.masuk - d.keluar) <= 20 && (d.masuk - d.keluar) > 0);
  const habis    = data.filter(d => (d.masuk - d.keluar) <= 0);
  const lsEl     = el("lowStockList");
  if (!lsEl) return;

  if (lowStock.length === 0 && habis.length === 0) {
    lsEl.innerHTML = `<p class="empty-state">✅ Semua stok dalam kondisi aman</p>`;
    return;
  }

  lsEl.innerHTML = "";
  habis.forEach(d => {
    lsEl.innerHTML += `
      <div class="low-stock-item" style="border-color:rgba(255,71,87,0.3);background:rgba(255,71,87,0.06);">
        <div class="item-name">${getEmoji(d.nama)} ${d.nama}</div>
        <div class="item-stock" style="color:var(--danger-light);">⛔ STOK HABIS</div>
      </div>`;
  });
  lowStock.forEach(d => {
    const sisa = d.masuk - d.keluar;
    lsEl.innerHTML += `
      <div class="low-stock-item">
        <div class="item-name">${getEmoji(d.nama)} ${d.nama}</div>
        <div class="item-stock">⚠ Sisa: ${sisa} unit</div>
      </div>`;
  });
}

// Counter animation
function animateCounter(id, target, isRupiah = false) {
  const elem = el(id);
  if (!elem) return;
  const duration = 500;
  const start    = Date.now();
  const from     = 0;

  function update() {
    const elapsed  = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease out cubic
    const current  = Math.round(from + (target - from) * eased);
    elem.textContent = isRupiah ? rupiah(current) : current;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── INVENTARIS ───────────────────────────────────
function renderInventaris() {
  const keyword = el("search")?.value?.toLowerCase() || "";
  const tbody   = el("dataTable");
  if (!tbody) return;

  const filtered = data.filter(d => d.nama.toLowerCase().includes(keyword) ||
    (d.kode && d.kode.toLowerCase().includes(keyword)) ||
    (d.kategori && d.kategori.toLowerCase().includes(keyword))
  );
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="13" class="empty-state">Tidak ada barang yang ditemukan</td></tr>`;
    return;
  }

  filtered.forEach((d, i) => {
    const sisa       = d.masuk - d.keluar;
    const totalHarga = d.keluar * d.harga;
    const laba       = d.keluar * (d.harga - d.modal);
    let statusBadge  = "";
    if (sisa <= 0)       statusBadge = `<span class="badge-habis">⛔ Habis</span>`;
    else if (sisa <= 20) statusBadge = `<span class="badge-warning">⚠ Hampir Habis</span>`;
    else                 statusBadge = `<span class="badge-tersedia">✓ Tersedia</span>`;

    const aksiAdmin = role === "admin"
      ? `<button class="btn-icon-edit" onclick="editData(${data.indexOf(d)})"><i class="fa-solid fa-pen"></i> Edit</button>
         <button class="btn-icon-del" onclick="hapus(${data.indexOf(d)})"><i class="fa-solid fa-trash"></i></button>`
      : `<span style="color:var(--text-dim);font-size:11px;">—</span>`;

    const satuanLabel = d.satuan ? d.satuan.split(" ")[0] : "Pcs";

    tbody.innerHTML += `
      <tr>
        <td style="color:var(--text-muted);font-size:12px;">${i+1}</td>
        <td><code style="font-size:11px;color:var(--secondary);background:rgba(0,212,255,0.08);padding:3px 7px;border-radius:5px;">${d.kode || "—"}</code></td>
        <td>
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;">
            <span>${getEmoji(d.nama)}</span> ${d.nama}
          </div>
          <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${d.waktu || ""}</div>
        </td>
        <td><span class="badge-satuan">${satuanLabel}</span></td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px;">${rupiah(d.modal)}</td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;color:var(--primary);">${rupiah(d.harga)}</td>
        <td style="text-align:center;">${d.masuk}</td>
        <td style="text-align:center;">${d.keluar}</td>
        <td style="text-align:center;font-weight:800;color:${sisa <= 0 ? 'var(--danger-light)' : sisa <= 20 ? 'var(--amber)' : 'var(--text)'};">${sisa}</td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px;">${rupiah(totalHarga)}</td>
        <td class="${laba >= 0 ? 'laba-pos' : 'laba-neg'}" style="font-family:'JetBrains Mono',monospace;font-size:12px;">${rupiah(laba)}</td>
        <td>${statusBadge}</td>
        <td class="admin-only ${role !== 'admin' ? 'hidden' : ''}">${aksiAdmin}</td>
      </tr>`;
  });
}

// ── ADMIN TABLE ──────────────────────────────────
function renderAdminTable() {
  const tbody = el("adminTable");
  if (!tbody) return;
  tbody.innerHTML = "";

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-state">Belum ada barang tersimpan</td></tr>`;
    return;
  }

  data.forEach((d, i) => {
    const sisa = d.masuk - d.keluar;
    const satuanLabel = d.satuan ? d.satuan.split(" ")[0] : "Pcs";
    tbody.innerHTML += `
      <tr>
        <td style="color:var(--text-muted);">${i+1}</td>
        <td><code style="font-size:11px;color:var(--secondary);">${d.kode || "—"}</code></td>
        <td style="font-weight:600;">${getEmoji(d.nama)} ${d.nama}</td>
        <td><span class="badge-satuan">${satuanLabel}</span></td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px;">${rupiah(d.modal)}</td>
        <td style="font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--primary);font-weight:600;">${rupiah(d.harga)}</td>
        <td style="font-weight:700;color:${sisa <= 0 ? 'var(--danger-light)' : sisa <= 20 ? 'var(--amber)' : 'var(--text)'};">${sisa}</td>
        <td>
          <button class="btn-icon-edit" onclick="editData(${i})"><i class="fa-solid fa-pen"></i> Edit</button>
          <button class="btn-icon-del" onclick="hapus(${i})"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>`;
  });
}

// ── HISTORI ──────────────────────────────────────
function renderHistori() {
  const list = el("historiList");
  if (!list) return;
  if (histori.length === 0) {
    list.innerHTML = `<p class="empty-state">Belum ada histori transaksi</p>`;
    return;
  }
  list.innerHTML = "";
  histori.slice().reverse().forEach(h => {
    list.innerHTML += `
      <div class="histori-item">
        <div class="histori-dot"></div>
        <div>
          <div class="histori-aksi">${h.aksi}</div>
          <div class="histori-waktu">${h.waktu}</div>
        </div>
      </div>`;
  });
}

function hapusHistori() {
  if (!confirm("Hapus semua histori transaksi?\nAksi ini tidak dapat dibatalkan.")) return;
  histori = [];
  save();
  renderHistori();
  toast("Histori berhasil dihapus");
}

function tambahHistori(aksi) {
  histori.push({ aksi, waktu: new Date().toLocaleString("id-ID") });
}

// ── INPUT BARANG ─────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const btnTambah = el("btnTambah");
  if (btnTambah) {
    btnTambah.onclick = () => {
      if (role !== "admin") { toast("Akses ditolak!", "error"); return; }

      const modalSatuan = +el("modal").value;
      const jumlahMasuk = +el("qty").value;
      const hargaJual   = +el("harga").value;
      const namaBarang  = el("nama").value.trim();
      const kodeBarang  = el("kode").value.trim();

      if (!namaBarang || !modalSatuan || !hargaJual || !jumlahMasuk) {
        toast("Lengkapi semua field yang wajib diisi!", "warning"); return;
      }
      if (hargaJual < modalSatuan) {
        toast("⚠️ Perhatian: Harga jual lebih rendah dari modal!", "warning");
      }

      const totalModal = modalSatuan * jumlahMasuk;
      const now    = new Date();
      const waktu  = now.toLocaleDateString("id-ID", { day:"2-digit", month:"short", year:"numeric" })
                   + " " + now.toLocaleTimeString("id-ID", { hour:"2-digit", minute:"2-digit" });

      const item = {
        kode: kodeBarang,
        nama: namaBarang,
        modal: modalSatuan,
        harga: hargaJual,
        masuk: jumlahMasuk,
        keluar: 0,
        kategori: el("kategori")?.value || "",
        satuan: el("satuan")?.value || "Pcs",
        waktu
      };

      if (editIndex >= 0) {
        data[editIndex] = { ...data[editIndex], ...item, keluar: data[editIndex].keluar };
        tambahHistori(`Edit barang: ${item.nama}`);
        editIndex = -1;
        if (el("formTitle")) el("formTitle").innerHTML = `<i class="fa-solid fa-plus"></i> Tambah Barang Baru`;
      } else {
        if (kas < totalModal) { toast(`❌ Kas tidak cukup! Butuh ${rupiah(totalModal)}`, "error"); return; }
        kas -= totalModal;
        tambahHistori(`Tambah barang: ${item.nama} (${jumlahMasuk} unit @ ${rupiah(modalSatuan)})`);
        data.push(item);
      }

      save();
      clearForm();
      renderAdminTable();
      renderDashboard();
      toast(`✅ Barang "${item.nama}" berhasil disimpan!`);
    };
  }

  // Kas button
  const btnKas = el("btnKas");
  if (btnKas) {
    btnKas.onclick = () => {
      const jumlah     = parseInt(el("kasInput").value);
      const tipe       = el("tipeKas").value;
      const keterangan = el("keterKas")?.value || (tipe === "masuk" ? "Kas Masuk" : "Kas Keluar");

      if (!jumlah || jumlah <= 0) { toast("Masukkan jumlah yang valid!", "warning"); return; }
      if (tipe === "keluar" && kas < jumlah) { toast("❌ Saldo kas tidak mencukupi!", "error"); return; }

      if (tipe === "masuk") kas += jumlah;
      else                  kas -= jumlah;

      logKas.push({ keterangan, jumlah, tipe, waktu: new Date().toLocaleString("id-ID") });
      tambahHistori(`${tipe === "masuk" ? "Kas Masuk" : "Kas Keluar"}: ${rupiah(jumlah)} — ${keterangan}`);
      save();
      renderKas();
      renderDashboard();
      el("kasInput").value = "";
      if (el("keterKas")) el("keterKas").value = "";
      toast(`✅ Kas ${tipe === "masuk" ? "masuk" : "keluar"} berhasil diupdate`);
    };
  }

  loadData();
  checkLogin();
});

function clearForm() {
  ["kode","nama","modal","harga","qty","kategori"].forEach(id => {
    if (el(id)) el(id).value = "";
  });
  if (el("satuan")) el("satuan").value = "";
  editIndex = -1;
  if (el("formTitle")) el("formTitle").innerHTML = `<i class="fa-solid fa-plus"></i> Tambah Barang Baru`;
}

function editData(i) {
  const d = data[i];
  if (!d) return;
  if (el("kode"))     el("kode").value     = d.kode || "";
  if (el("nama"))     el("nama").value     = d.nama || "";
  if (el("modal"))    el("modal").value    = d.modal || "";
  if (el("harga"))    el("harga").value    = d.harga || "";
  if (el("qty"))      el("qty").value      = d.masuk || "";
  if (el("kategori")) el("kategori").value = d.kategori || "";
  if (el("satuan"))   el("satuan").value   = d.satuan   || "";
  editIndex = i;
  if (el("formTitle")) el("formTitle").innerHTML = `<i class="fa-solid fa-pen"></i> Edit: ${d.nama}`;
  showSection("inputBarang");
  el("kode")?.focus();
}

function hapus(i) {
  if (!confirm(`Hapus barang "${data[i].nama}"?\nAksi ini tidak dapat dibatalkan.`)) return;
  tambahHistori(`Hapus barang: ${data[i].nama}`);
  data.splice(i, 1);
  save();
  renderAdminTable();
  renderInventaris();
  renderDashboard();
  toast("Barang berhasil dihapus");
}

// ── KAS ──────────────────────────────────────────
function renderKas() {
  if (el("kasBalance")) el("kasBalance").textContent = rupiah(kas);

  const list = el("logKasList");
  if (!list) return;

  if (logKas.length === 0) {
    list.innerHTML = `<p class="empty-state">Belum ada log kas</p>`;
    return;
  }

  list.innerHTML = "";
  logKas.slice().reverse().forEach(l => {
    list.innerHTML += `
      <div class="log-kas-item">
        <div>
          <div class="log-kas-keterangan">${l.keterangan}</div>
          <div class="log-kas-waktu">${l.waktu}</div>
        </div>
        <div class="log-kas-jumlah ${l.tipe === 'masuk' ? 'log-kas-masuk' : 'log-kas-keluar'}">
          ${l.tipe === 'masuk' ? '+' : '−'}${rupiah(l.jumlah)}
        </div>
      </div>`;
  });
}

// ── KASIR: PILIH BARANG ───────────────────────────
function renderPilihBarang() {
  const keyword = el("searchKasir")?.value?.toLowerCase() || "";
  const grid    = el("produkGrid");
  if (!grid) return;

  const filtered = data.filter(d =>
    d.nama.toLowerCase().includes(keyword) ||
    (d.kategori && d.kategori.toLowerCase().includes(keyword))
  );
  grid.innerHTML = "";

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-state" style="grid-column:1/-1;">Tidak ada produk ditemukan</p>`;
    return;
  }

  filtered.forEach(d => {
    const sisa = d.masuk - d.keluar;
    const idx  = data.indexOf(d);
    const inCart = keranjang.find(k => k.dataIdx === idx);
    grid.innerHTML += `
      <div class="produk-card ${sisa <= 0 ? 'habis' : ''}" onclick="tambahKeKeranjang(${idx})">
        ${inCart ? `<div style="position:absolute;top:6px;right:6px;width:18px;height:18px;background:var(--primary);color:#000;border-radius:50%;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;">${inCart.qty}</div>` : ''}
        <div class="produk-emoji">${getEmoji(d.nama)}</div>
        <div class="produk-name">${d.nama}</div>
        <div class="produk-harga">${rupiah(d.harga)}</div>
        <div class="produk-stok" style="color:${sisa <= 0 ? 'var(--danger-light)' : sisa <= 10 ? 'var(--amber)' : 'var(--text-muted)'};">
          ${sisa <= 0 ? '⛔ Habis' : `📦 ${sisa}`}
        </div>
      </div>`;
  });
}

// ── KERANJANG ────────────────────────────────────
function tambahKeKeranjang(dataIdx) {
  const d    = data[dataIdx];
  const sisa = d.masuk - d.keluar;

  if (sisa <= 0) { toast("⛔ Stok habis!", "error"); return; }

  const existing = keranjang.find(k => k.dataIdx === dataIdx);
  if (existing) {
    if (existing.qty >= sisa) { toast(`⚠ Stok maksimal: ${sisa}`, "warning"); return; }
    existing.qty++;
  } else {
    keranjang.push({ dataIdx, nama: d.nama, harga: d.harga, qty: 1, stokMax: sisa });
  }

  renderKeranjang();
  renderPilihBarang(); // update badge di produk
  toast(`${d.nama} ditambahkan ✓`, "success", 1500);
}

function ubahQtyKeranjang(dataIdx, delta) {
  const item = keranjang.find(k => k.dataIdx === dataIdx);
  if (!item) return;
  const sisa = data[dataIdx].masuk - data[dataIdx].keluar;
  item.qty += delta;

  if (item.qty <= 0) {
    keranjang = keranjang.filter(k => k.dataIdx !== dataIdx);
  } else if (item.qty > sisa) {
    item.qty = sisa;
    toast(`⚠ Stok maksimal ${sisa}`, "warning");
  }

  renderKeranjang();
  renderPilihBarang();
}

function clearKeranjang() {
  keranjang = [];
  renderKeranjang();
  renderPilihBarang();
  if (el("uangDiterima")) el("uangDiterima").value = "";
  if (el("kembalian"))    el("kembalian").textContent = "Rp. 0";
}

function renderKeranjang() {
  const list = el("keranjangList");
  if (!list) return;

  if (keranjang.length === 0) {
    list.innerHTML = `<p class="empty-state">Keranjang kosong 🛒</p>`;
    if (el("subtotal"))   el("subtotal").textContent   = "Rp. 0";
    if (el("grandTotal")) el("grandTotal").textContent = "Rp. 0";
    return;
  }

  list.innerHTML = "";
  let total = 0;

  keranjang.forEach(item => {
    const subtotalItem = item.harga * item.qty;
    total += subtotalItem;
    list.innerHTML += `
      <div class="keranjang-item">
        <div class="keranjang-item-info">
          <div class="keranjang-item-name">${getEmoji(item.nama)} ${item.nama}</div>
          <div class="keranjang-item-price">${rupiah(item.harga)} × ${item.qty} = <b style="color:var(--primary);">${rupiah(subtotalItem)}</b></div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="ubahQtyKeranjang(${item.dataIdx}, -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="ubahQtyKeranjang(${item.dataIdx}, 1)">+</button>
        </div>
      </div>`;
  });

  if (el("subtotal"))   el("subtotal").textContent   = rupiah(total);
  if (el("grandTotal")) el("grandTotal").textContent = rupiah(total);
  hitungKembalian();
}

function hitungKembalian() {
  const total    = keranjang.reduce((acc, k) => acc + k.harga * k.qty, 0);
  const diterima = +(el("uangDiterima")?.value || 0);
  const kembali  = diterima - total;

  if (el("kembalian")) {
    el("kembalian").textContent = kembali >= 0
      ? rupiah(kembali)
      : "Kurang " + rupiah(Math.abs(kembali));
    el("kembalian").style.color = kembali >= 0
      ? "var(--primary)"
      : "var(--danger-light)";
  }
}

// ── CHECKOUT ─────────────────────────────────────
function checkout() {
  if (keranjang.length === 0) { toast("⚠️ Keranjang masih kosong!", "warning"); return; }

  const total    = keranjang.reduce((acc, k) => acc + k.harga * k.qty, 0);
  const diterima = +(el("uangDiterima")?.value || 0);
  const kembali  = diterima - total;

  if (diterima < total) { toast("❌ Uang diterima kurang!", "error"); return; }

  // Update stok
  keranjang.forEach(item => { data[item.dataIdx].keluar += item.qty; });

  // Update kas
  kas += total;
  logKas.push({
    keterangan: `Penjualan kasir (${keranjang.length} item)`,
    jumlah: total,
    tipe: "masuk",
    waktu: new Date().toLocaleString("id-ID")
  });

  const itemList = keranjang.map(k => `${k.qty}x ${k.nama}`).join(", ");
  tambahHistori(`Penjualan: ${itemList} | Total: ${rupiah(total)}`);

  save();
  tampilkanNota(keranjang, total, diterima, kembali);

  keranjang = [];
  renderKeranjang();
  renderPilihBarang();
  renderDashboard();
  if (el("uangDiterima")) el("uangDiterima").value = "";
  if (el("kembalian"))    el("kembalian").textContent = "Rp. 0";
}

// ── NOTA ─────────────────────────────────────────
function tampilkanNota(items, total, diterima, kembali) {
  const noTrx = generateNoTransaksi();
  const now   = new Date();
  const hari  = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][now.getDay()];
  const tgl   = String(now.getDate()).padStart(2,"0");
  const bln   = String(now.getMonth()+1).padStart(2,"0");
  const thn   = now.getFullYear();
  const jam   = String(now.getHours()).padStart(2,"0");
  const mnt   = String(now.getMinutes()).padStart(2,"0");
  const waktu = `${hari}, ${tgl}/${bln}/${thn}  ${jam}:${mnt}`;
  const kasirNama = currentUser?.email === KASIR_EMAIL ? "Kasir" : "Admin";

  let itemsHTML = "";
  items.forEach(item => {
    const sub = item.harga * item.qty;
    itemsHTML += `
      <div class="nota-item">
        <div class="nota-item-name">${item.nama}</div>
        <div class="nota-item-detail">
          <span>${item.qty} x ${rupiah(item.harga)}</span>
          <span>${rupiah(sub)}</span>
        </div>
      </div>`;
  });

  el("notaContent").innerHTML = `
    <div class="nota-header">
      <div class="nota-toko">CV. ASA MANDIRI</div>
      <div class="nota-sub">Grosir Lengkap · Harga Bersahabat</div>
      <div class="nota-sub">Jl. Raya Jampang Kp. Binong</div>
      <div class="nota-sub">Tlp: 0899-6875-232</div>
    </div>
    <div class="nota-info">
      No  : ${noTrx}<br>
      Tgl : ${waktu}<br>
      Oleh: ${kasirNama}
    </div>
    <div class="nota-items">${itemsHTML}</div>
    <div class="nota-totals">
      <div class="nota-total-row"><span>Subtotal</span><span>${rupiah(total)}</span></div>
      <div class="nota-total-row grand"><span>TOTAL</span><span>${rupiah(total)}</span></div>
      <div class="nota-total-row"><span>Bayar</span><span>${rupiah(diterima)}</span></div>
      <div class="nota-total-row"><span>Kembali</span><span>${rupiah(kembali)}</span></div>
    </div>
    <div class="nota-footer">
      <div class="nota-thanks">— TERIMA KASIH —</div>
      <div class="nota-sub">BCA 8801047246 a/n ALI MUDHOFIR</div>
      <div class="nota-sub">Simpan struk sebagai bukti pembelian.</div>
      <div class="nota-sub">Barang yang sudah dibeli tidak dapat dikembalikan.</div>
    </div>
  `;

  el("notaModal").classList.remove("hidden");
}

function tutupNota() { el("notaModal").classList.add("hidden"); }

function printNota() { window.print(); }

function downloadNota() {
  const nota = el("notaContent");
  html2canvas(nota, { backgroundColor: "#ffffff", scale: 2, useCORS: true })
    .then(canvas => {
      const link = document.createElement("a");
      link.download = `Nota-ASA-${new Date().toLocaleDateString("id-ID").replace(/\//g,"-")}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
      toast("✅ Nota berhasil disimpan!");
    })
    .catch(() => toast("Gagal download, coba lagi", "error"));
}

// ── RESET DATABASE ────────────────────────────────
function resetDatabase() {
  if (role !== "admin") { toast("⛔ Hanya admin yang bisa reset!", "error"); return; }
  if (!confirm("⚠️ RESET TOTAL?\n\nSemua data produk, histori, kas, dan log akan dihapus permanen!\n\nLanjutkan?")) return;
  data = []; histori = []; kas = 0; logKas = [];
  save();
  renderAll();
  toast("✅ Database berhasil direset!", "success");
}

// ── THEME TOGGLE ─────────────────────────────────
function toggleTheme() {
  const isLight = document.body.getAttribute("data-theme") === "light";
  if (isLight) {
    document.body.removeAttribute("data-theme");
    localStorage.setItem("themeASA", "dark");
    toast("🌙 Mode gelap aktif");
  } else {
    document.body.setAttribute("data-theme", "light");
    localStorage.setItem("themeASA", "light");
    toast("☀️ Mode terang aktif");
  }
}

// Init theme
const savedTheme = localStorage.getItem("themeASA");
if (savedTheme === "light") document.body.setAttribute("data-theme", "light");

// ── KEYBOARD SHORTCUTS ────────────────────────────
document.addEventListener("keydown", e => {
  // ESC closes nota modal
  if (e.key === "Escape") {
    const nota = el("notaModal");
    if (nota && !nota.classList.contains("hidden")) tutupNota();
    // Close sidebar on mobile
    el("sidebar")?.classList.remove("open");
    el("sidebarOverlay")?.classList.remove("active");
  }
});

// ── PULSE ANIMATION FOR LOW STOCK ─────────────────
const pulseStyle = document.createElement("style");
pulseStyle.textContent = `
  @keyframes pulseBadge {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  .badge-habis { animation: pulseBadge 1.5s ease-in-out infinite; }
`;
document.head.appendChild(pulseStyle);