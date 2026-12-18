const authDialog = document.querySelector("#auth-dialog");
const contentDialog = document.querySelector("#content-dialog");
const authForm = document.querySelector("#auth-form");
const authTitle = document.querySelector("#auth-title");
const authSubtitle = document.querySelector("#auth-subtitle");
const authSubmit = document.querySelector(".dialog-submit");
const authSwitch = document.querySelector(".dialog-switch");
const drawer = document.querySelector(".side-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
let authMode = "login";

const liveJackpot = document.querySelector("#live-jackpot");
if (liveJackpot) {
  let jackpotValue = Number(localStorage.getItem("hokybet11-jackpot") || "14581253140");
  const formatJackpot = (value) => new Intl.NumberFormat("id-ID").format(value);

  liveJackpot.textContent = formatJackpot(jackpotValue);
  window.setInterval(() => {
    const increment = 100 + Math.floor(Math.random() * 900);
    jackpotValue += increment;
    liveJackpot.animate(
      [{ opacity: 0.72, transform: "translateY(-1px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 220, easing: "ease-out" }
    );
    liveJackpot.textContent = formatJackpot(jackpotValue);
    localStorage.setItem("hokybet11-jackpot", String(jackpotValue));
  }, 2400);
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

function openDrawer(open) {
  drawer.classList.toggle("open", open);
  drawerBackdrop.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  drawerBackdrop.setAttribute("aria-hidden", String(!open));
}

function setAuthMode(mode) {
  authMode = mode;
  const register = mode === "register";
  authTitle.textContent = register ? "Daftar Akun Baru" : "Masuk Akun";
  authSubtitle.textContent = register
    ? "Lengkapi data untuk membuat akun Hokybet11."
    : "Masukkan kredensial akun Anda.";
  authSubmit.textContent = register ? "Daftar Sekarang" : "Masuk Sekarang";
  document.querySelector("#name-field").hidden = !register;
  document.querySelector("#phone-field").hidden = !register;
  authForm.elements.password.autocomplete = register ? "new-password" : "current-password";
  authSwitch.textContent = register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar";
}

function openAuth(mode = "login") {
  setAuthMode(mode);
  authForm.reset();
  authDialog.showModal();
}

function openContent(title, body) {
  document.querySelector("#content-title").textContent = title;
  document.querySelector("#content-body").innerHTML = body;
  contentDialog.showModal();
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Permintaan gagal");
  return data;
}

async function openPromotions() {
  openContent("Promosi Eksklusif", '<div class="content-loading">Memuat promosi…</div>');
  try {
    const data = await apiRequest("/api/promotions");
    const items = data.items?.length ? data.items : [
      { title: "Bonus New Member 100%", description: "Penawaran sambutan untuk member baru.", badge: "EXCLUSIVE" },
      { title: "Cashback Mingguan", description: "Dapatkan kembali sebagian aktivitas Anda setiap minggu.", badge: "WEEKLY" },
      { title: "Reward VIP", description: "Nikmati keuntungan khusus untuk member VIP.", badge: "VIP" },
    ];
    document.querySelector("#content-body").innerHTML = `<div class="promotion-list">${items.map((item) => `
      <article class="promotion-card">
        <span>${item.badge || "PROMO"}</span>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <button type="button" data-claim="${item.title}">Ambil Promo</button>
      </article>`).join("")}</div>`;
  } catch (error) {
    document.querySelector("#content-body").innerHTML =
      '<div class="content-state"><strong>Promosi belum tersedia</strong><p>Periksa koneksi atau hubungi layanan pelanggan.</p></div>';
  }
}

function openAccount() {
  openContent("Akun Saya", `
    <div class="account-panel">
      <div class="account-avatar">H</div>
      <div><small>Saldo tersedia</small><strong>Rp 0</strong></div>
    </div>
    <div class="account-actions">
      <button data-account-action="deposit">Deposit</button>
      <button data-account-action="withdraw">Penarikan</button>
      <button data-account-action="history">Riwayat</button>
    </div>
  `);
}

function openBanking() {
  openContent("Banking", `
    <div class="account-panel">
      <div class="account-avatar">H</div>
      <div><small>Saldo tersedia</small><strong>Rp 0</strong></div>
    </div>
    <div class="account-actions">
      <button data-account-action="deposit">Deposit</button>
      <button data-account-action="withdraw">Penarikan</button>
      <button data-account-action="history">Riwayat</button>
    </div>
    <p class="banking-note">Silakan masuk untuk melihat metode pembayaran yang tersedia.</p>
  `);
}

function openHelp() {
  openContent("Hubungi Kami", `
    <div class="help-options">
      <button data-help="Live Chat"><span>◉</span><div><strong>Live Chat</strong><small>Respons cepat 24/7</small></div><i>›</i></button>
      <button data-help="WhatsApp"><span>W</span><div><strong>WhatsApp</strong><small>Bantuan resmi</small></div><i>›</i></button>
      <button data-help="Telegram"><span>T</span><div><strong>Telegram</strong><small>Update dan dukungan</small></div><i>›</i></button>
    </div>
  `);
}

function openCatalog(category = "Semua Game") {
  const games = [
    ["Royal Fortune", "crimson", "Popular"],
    ["Lucky Gold", "emerald", "Slot"],
    ["Dragon King", "violet", "Live Casino"],
    ["Black Jack 11", "blue", "Live Casino"],
  ];
  const filtered = category === "Popular" || category === "Semua Game"
    ? games
    : games.filter((game) => game[2] === category);
  const visible = filtered.length ? filtered : games;
  openContent(category, `
    <div class="catalog-filter">
      ${["Semua Game","Popular","Slot","Live Casino","Olahraga","Poker"].map((item) =>
        `<button class="${item === category ? "active" : ""}" data-catalog="${item}">${item}</button>`
      ).join("")}
    </div>
    <div class="catalog-grid">
      ${visible.map((game) => `
        <article class="${game[1]}" data-game="${game[0]}">
          <span>MAIN</span>
          <h3>${game[0]}</h3>
        </article>`).join("")}
    </div>
  `);
}

function openGame(title) {
  openContent(title, `
    <div class="game-detail ${title === "Lucky Gold" ? "emerald" : title === "Dragon King" ? "violet" : title === "Black Jack 11" ? "blue" : "crimson"}">
      <div class="game-detail-emblem">${title === "Dragon King" ? "龍" : title === "Lucky Gold" ? "●" : title === "Black Jack 11" ? "♠" : "♛"}</div>
    </div>
    <div class="game-detail-info">
      <div><small>Game</small><strong>${title}</strong></div>
      <div><small>Status</small><strong class="online">Tersedia</strong></div>
    </div>
    <button class="dialog-submit game-play-button" type="button">Masuk untuk Bermain</button>
  `);
}

document.querySelectorAll(".category").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    openCatalog(button.dataset.category);
  });
});

document.querySelectorAll(".bottom-nav button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".bottom-nav button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const page = button.dataset.page;
    if (page === "Promosi") openPromotions();
    if (page === "Masuk") openAuth("login");
    if (page === "Games") openCatalog("Popular");
    if (page === "Bantuan") openHelp();
    if (page === "Banking") openBanking();
    if (page === "Akun") openAccount();
    if (page === "Beranda") window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

document.querySelectorAll(".quick-actions button").forEach((button, index) => {
  button.addEventListener("click", () => {
    if (index === 0) openAuth("register");
    if (index === 1) openAuth("login");
    if (index === 2) openPromotions();
    if (index === 3) openHelp();
  });
});

document.querySelectorAll("[data-auth-action]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-action]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    openAuth(button.dataset.authAction);
  });
});

document.querySelector(".gold-button")?.addEventListener("click", openPromotions);
document.querySelector(".menu-button").addEventListener("click", () => openDrawer(true));
document.querySelector(".drawer-close").addEventListener("click", () => openDrawer(false));
drawerBackdrop.addEventListener("click", () => openDrawer(false));
document.querySelector(".notification-button")?.addEventListener("click", () => {
  openContent("Notifikasi", `
    <div class="notification-list">
      <article><span>◆</span><div><strong>Selamat datang di Hokybet11</strong><p>Promosi eksklusif siap Anda nikmati.</p></div></article>
      <article><span>●</span><div><strong>Pelayanan 24 Jam</strong><p>Tim bantuan selalu siap melayani.</p></div></article>
    </div>
  `);
  document.querySelector(".notice-dot").style.display = "none";
});
document.querySelector(".support-button")?.addEventListener("click", openHelp);

document.querySelectorAll(".hero-dots button").forEach((dot) => {
  dot.addEventListener("click", () => {
    document.querySelectorAll(".hero-dots button").forEach((item) => item.classList.remove("active"));
    dot.classList.add("active");
  });
});

document.querySelectorAll(".game-card").forEach((card) => {
  card.addEventListener("click", () => {
    const title = card.querySelector("h3").textContent;
    openGame(title);
  });
});

document.querySelector(".hero").addEventListener("click", openPromotions);
document.querySelector(".games-section .section-heading button").addEventListener("click", () => {
  openCatalog("Semua Game");
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  closeDialog(contentDialog);
  closeDialog(authDialog);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

drawer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  openDrawer(false);
  const action = button.dataset.action;
  if (action === "register") openAuth("register");
  if (action === "login") openAuth("login");
  if (action === "promotions") openPromotions();
  if (action === "account") openAccount();
  if (action === "help") openHelp();
  if (action === "home") window.scrollTo({ top: 0, behavior: "smooth" });
});

authSwitch.addEventListener("click", () => setAuthMode(authMode === "login" ? "register" : "login"));

authForm.addEventListener("submit", async (event) => {
  event.preventEventDefault?.();
  event.preventDefault();
  const formData = new FormData(authForm);
  const payload = Object.fromEntries(formData.entries());
  authSubmit.disabled = true;
  authSubmit.textContent = "Memproses…";
  try {
    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const data = await apiRequest(endpoint, { method: "POST", body: JSON.stringify(payload) });
    closeDialog(authDialog);
    showToast(data.message || (authMode === "register" ? "Pendaftaran berhasil" : "Login berhasil"));
  } catch (error) {
    showToast(error.message);
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent = authMode === "register" ? "Daftar Sekarang" : "Masuk Sekarang";
  }
});

document.addEventListener("click", (event) => {
  const close = event.target.closest(".dialog-close");
  if (close) closeDialog(close.closest("dialog"));

  const catalog = event.target.closest("[data-catalog]");
  if (catalog) openCatalog(catalog.dataset.catalog);

  const game = event.target.closest("[data-game]");
  if (game) openGame(game.dataset.game);

  const gamePlay = event.target.closest(".game-play-button");
  if (gamePlay) {
    closeDialog(contentDialog);
    openAuth("login");
  }

  const claim = event.target.closest("[data-claim]");
  if (claim) {
    closeDialog(contentDialog);
    openAuth("register");
    showToast(`Promo ${claim.dataset.claim} dipilih`);
  }
  const help = event.target.closest("[data-help]");
  if (help) showToast(`Membuka ${help.dataset.help}`);
  const accountAction = event.target.closest("[data-account-action]");
  if (accountAction) {
    const action = accountAction.dataset.accountAction;
    const titles = { deposit: "Deposit", withdraw: "Penarikan", history: "Riwayat Transaksi" };
    openContent(titles[action], `
      <div class="account-form">
        ${action === "history"
          ? '<div class="empty-state"><strong>Belum ada transaksi</strong><p>Riwayat Anda akan tampil di sini.</p></div>'
          : `
            <label>Nominal
              <input type="number" min="10000" step="10000" placeholder="Minimal Rp 10.000">
            </label>
            <label>Metode
              <select><option>Bank Transfer</option><option>E-Wallet</option><option>QRIS</option></select>
            </label>
            <button class="dialog-submit" type="button" data-account-submit="${action}">Lanjutkan</button>
          `}
      </div>
    `);
  }

  const accountSubmit = event.target.closest("[data-account-submit]");
  if (accountSubmit) showToast(`Permintaan ${accountSubmit.dataset.accountSubmit} diproses`);
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
  });
});
