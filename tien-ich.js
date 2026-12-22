// ============================================================
// TIỆN ÍCH DÙNG CHUNG CHO CẢ TRANG CHỦ & QUẢN TRỊ
// ============================================================

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dinhDangTien(soTien) {
  return Math.round(Number(soTien) || 0).toLocaleString("vi-VN") + "đ";
}

function docStorage(key, macDinh = []) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return macDinh;
    const data = JSON.parse(raw);
    if (Array.isArray(macDinh)) return Array.isArray(data) ? data : macDinh;
    return data ?? macDinh;
  } catch {
    return macDinh;
  }
}

function luuDuLieu(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function layNgayHomNayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function hienThongBao(msg) {
  let el = document.getElementById("tpToastGlobal");
  if (!el) {
    el = document.createElement("div");
    el.id = "tpToastGlobal";
    el.className = "tp-toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), 3000);
}

// Tạo ảnh SVG smartphone sắc nét (chống lỗi ô xám TechPhone khi mất ảnh/offline)
function taoAnhDienThoaiSvg(
  label,
  color1 = "#1e293b",
  color2 = "#334155",
  accent = "#38bdf8",
) {
  const ten = escapeHtml(String(label || "TechPhone").slice(0, 14));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 260">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
      <linearGradient id="sc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.95"/>
        <stop offset="55%" stop-color="${color2}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect x="42" y="10" width="136" height="240" rx="26" fill="url(#bg)" stroke="#ffffff" stroke-opacity="0.28" stroke-width="3"/>
    <rect x="50" y="19" width="120" height="222" rx="20" fill="url(#sc)"/>
    <rect x="86" y="27" width="48" height="12" rx="6" fill="#090d16"/>
    <circle cx="152" cy="33" r="3.5" fill="#1e293b"/>
    <circle cx="110" cy="115" r="42" fill="${accent}" fill-opacity="0.25"/>
    <rect x="66" y="168" width="88" height="28" rx="9" fill="#000000" fill-opacity="0.38"/>
    <text x="110" y="186" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#ffffff">${ten}</text>
    <rect x="92" y="227" width="36" height="4" rx="2" fill="#ffffff" fill-opacity="0.65"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function xuLyLoiAnh(imgEl) {
  imgEl.onerror = null;
  const brand = (imgEl.dataset.brand || "TechPhone").toLowerCase();
  if (brand.includes("apple") || brand.includes("iphone"))
    imgEl.src = taoAnhDienThoaiSvg("iPhone", "#3b3733", "#1c1917", "#f59e0b");
  else if (brand.includes("samsung"))
    imgEl.src = taoAnhDienThoaiSvg(
      "Galaxy AI",
      "#1e3a8a",
      "#0f172a",
      "#38bdf8",
    );
  else if (brand.includes("xiaomi"))
    imgEl.src = taoAnhDienThoaiSvg("Xiaomi", "#9a3412", "#1c1917", "#fb923c");
  else imgEl.src = taoAnhDienThoaiSvg("OPPO", "#065f46", "#0f172a", "#34d399");
}

function moModal(tieuDe, noiDungHtml, footerHtml = "", wide = false) {
  dongModal();
  const wrap = document.createElement("div");
  wrap.id = "tpModalWrap";
  wrap.className = "tp-modal-backdrop";
  wrap.innerHTML = `
    <div class="tp-modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true">
      <div class="tp-modal-head">
        <h3>${tieuDe}</h3>
        <button type="button" class="tp-modal-close" aria-label="Đóng" onclick="dongModal()">×</button>
      </div>
      <div class="tp-modal-body">${noiDungHtml}</div>
      ${footerHtml ? `<div class="tp-modal-foot">${footerHtml}</div>` : ""}
    </div>
  `;
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap) dongModal();
  });
  document.body.appendChild(wrap);
}

function dongModal() {
  document.getElementById("tpModalWrap")?.remove();
}

function chuyenManHinh(manHinh) {
  if (typeof dungDongHoChamCong === "function") dungDongHoChamCong();
  if (manHinh === "quan-tri") {
    const user = typeof Kho !== "undefined" ? Kho.nguoiDungHienTai : null;
    if (!user || (user.role !== "admin" && user.role !== "staff")) {
      return hienThongBao(
        "Vui lòng đăng nhập tài khoản Quản lý hoặc Nhân viên!",
      );
    }
    window.location.href = "quan-tri.html";
    return;
  }
  window.location.href = "trang-chu.html";
}
