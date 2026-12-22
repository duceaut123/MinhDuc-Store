// ============================================================
// CẢNH BÁO SẮP HẾT HÀNG / HẾT HÀNG (CHỈ DÀNH CHO QUYỀN QUẢN LÝ)
// ============================================================

const CBTK_STORAGE_KEY = "tp_low_stock_threshold";
const CBTK_NGUONG_MAC_DINH = 5;

let cbtkTrangThaiUserCu = "";
let cbtkTapIdDaCanhBao = new Set();
let cbtkChuKyGiaoDienCu = "";
let cbtkTimerToast = null;

// ============================================================
// PHẦN 1: HÀM HỖ TRỢ & KIỂM TRA QUYỀN QUẢN LÝ
// ============================================================

function escapeHtmlCBTK(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function laQuyenQuanLyCBTK() {
  const user = typeof Kho !== "undefined" ? Kho.nguoiDungHienTai : null;
  if (!user) return false;
  const role = String(user.role || "")
    .trim()
    .toLowerCase();
  return role === "admin" || role === "manager" || role === "quanly";
}

function layKhoaPhienQuanLy() {
  const user = typeof Kho !== "undefined" ? Kho.nguoiDungHienTai : null;
  if (!user) return "guest";
  const id = user.username || user.id || user.email || "";
  const role = String(user.role || "")
    .trim()
    .toLowerCase();
  return `${role}:${id}`;
}

function layNguongCanhBao() {
  try {
    const val = Number(localStorage.getItem(CBTK_STORAGE_KEY));
    if (Number.isInteger(val) && val >= 1 && val <= 999) return val;
  } catch (e) {}
  return CBTK_NGUONG_MAC_DINH;
}

function luuNguongCanhBao(val) {
  const n = Math.max(
    1,
    Math.min(999, Math.floor(Number(val) || CBTK_NGUONG_MAC_DINH)),
  );
  try {
    localStorage.setItem(CBTK_STORAGE_KEY, String(n));
  } catch (e) {}
  return n;
}

function layDanhSachCanhBaoKho() {
  const dsSP =
    typeof Kho !== "undefined" && Array.isArray(Kho.sanPham) ? Kho.sanPham : [];
  const nguong = layNguongCanhBao();
  const hetHang = [];
  const sapHet = [];

  dsSP.forEach((sp) => {
    const ton = Math.max(0, Number(sp?.stock) || 0);
    if (ton <= 0) {
      hetHang.push({ sp, ton });
    } else if (ton <= nguong) {
      sapHet.push({ sp, ton });
    }
  });

  hetHang.sort((a, b) =>
    String(a.sp.name || "").localeCompare(String(b.sp.name || ""), "vi"),
  );
  sapHet.sort((a, b) => a.ton - b.ton);

  return {
    nguong,
    hetHang,
    sapHet,
    tatCa: [...hetHang, ...sapHet],
  };
}

function layAnhMacDinhCBTK() {
  return typeof ANH_MAC_DINH !== "undefined" ? ANH_MAC_DINH : "";
}

function layTextKhongBadgeCBTK(el) {
  if (!el) return "";
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".cbtk-nav-badge").forEach((b) => b.remove());
  return (clone.textContent || "").trim().toLowerCase();
}

// ============================================================
// PHẦN 2: CSS CHO CHUÔNG, BADGE, BANNER, TOAST & MODAL
// ============================================================

function napCssCanhBaoTonKho() {
  if (document.getElementById("cssCanhBaoTonKhoUI")) return;
  const style = document.createElement("style");
  style.id = "cssCanhBaoTonKhoUI";
  style.textContent = `
    .cbtk-has-badge { position: relative !important; }
    .cbtk-nav-badge {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 19px; height: 19px; padding: 0 5px; margin-left: 6px;
      border-radius: 999px; background: #dc2626; color: #fff;
      font-size: 0.72rem; font-weight: 800; line-height: 1;
      border: 1.5px solid #fff; box-shadow: 0 2px 6px rgba(220,38,38,0.45);
      vertical-align: middle;
    }

    /* Nút chuông nổi góc dưới phải */
    #cbtkFloatingWrap {
      position: fixed; right: 20px; bottom: 20px; z-index: 9980;
    }
    .cbtk-fab {
      display: inline-flex; align-items: center; gap: 8px;
      border: none; border-radius: 999px; padding: 11px 16px;
      font-weight: 700; font-size: 0.88rem; cursor: pointer;
      color: #fff; box-shadow: 0 10px 24px rgba(15,23,42,0.24);
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .cbtk-fab:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(15,23,42,0.3); }
    .cbtk-fab.alert { background: linear-gradient(135deg, #dc2626, #ea580c); animation: cbtkPulse 2.2s infinite; }
    .cbtk-fab.warn { background: linear-gradient(135deg, #d97706, #ea580c); }
    .cbtk-fab.ok { background: linear-gradient(135deg, #059669, #10b981); }
    .cbtk-fab-count {
      background: #fff; color: #b91c1c; border-radius: 999px;
      min-width: 22px; height: 22px; padding: 0 6px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.78rem; font-weight: 800;
    }
    @keyframes cbtkPulse {
      0%, 100% { box-shadow: 0 10px 24px rgba(220,38,38,0.32), 0 0 0 0 rgba(220,38,38,0.45); }
      50% { box-shadow: 0 10px 24px rgba(220,38,38,0.32), 0 0 0 9px rgba(220,38,38,0); }
    }

    /* Banner cảnh báo trong tab Kho & Thống kê */
    .cbtk-banner {
      border-radius: 12px; padding: 14px 16px; margin-bottom: 16px;
      display: flex; justify-content: space-between; align-items: center;
      gap: 14px; flex-wrap: wrap; border: 1px solid #fecaca;
      background: linear-gradient(90deg, #fef2f2 0%, #fff7ed 100%);
      color: #7f1d1d; box-shadow: 0 2px 8px rgba(220,38,38,0.06);
    }
    .cbtk-banner.warn-only {
      border-color: #fde68a;
      background: linear-gradient(90deg, #fffbeb 0%, #fff7ed 100%);
      color: #92400e;
    }
    .cbtk-banner-info { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 240px; }
    .cbtk-banner-title { font-size: 0.96rem; font-weight: 800; }
    .cbtk-banner-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .cbtk-chip {
      border: 1px solid #fca5a5; background: #fff; color: #991b1b;
      border-radius: 999px; padding: 3px 10px; font-size: 0.78rem; font-weight: 600;
      cursor: pointer; transition: all 0.14s;
    }
    .cbtk-chip:hover { background: #fee2e2; }
    .cbtk-chip.warn { border-color: #fcd34d; color: #92400e; }
    .cbtk-chip.warn:hover { background: #fef3c7; }
    .cbtk-banner-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .cbtk-btn {
      border: none; border-radius: 8px; padding: 8px 13px;
      font-size: 0.84rem; font-weight: 700; cursor: pointer; transition: opacity 0.15s;
    }
    .cbtk-btn:hover { opacity: 0.9; }
    .cbtk-btn-danger { background: #dc2626; color: #fff; }
    .cbtk-btn-primary { background: #2563eb; color: #fff; }
    .cbtk-btn-light { background: #fff; color: #334155; border: 1px solid #cbd5e1; }

    /* Toast cảnh báo tự động */
    #cbtkToastWrap {
      position: fixed; left: 20px; bottom: 20px; z-index: 9985;
      max-width: 380px; width: calc(100% - 40px);
    }
    .cbtk-toast {
      background: #0f172a; color: #fff; border-left: 5px solid #ef4444;
      border-radius: 12px; padding: 14px 16px;
      box-shadow: 0 18px 36px rgba(15,23,42,0.35);
      display: flex; flex-direction: column; gap: 8px;
      animation: cbtkSlideUp 0.22s ease;
    }
    @keyframes cbtkSlideUp {
      from { transform: translateY(16px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .cbtk-toast-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .cbtk-toast-close {
      background: transparent; border: none; color: #94a3b8;
      font-size: 1.05rem; cursor: pointer; padding: 0 4px;
    }
    .cbtk-toast-close:hover { color: #fff; }
    .cbtk-toast-body { font-size: 0.85rem; color: #e2e8f0; line-height: 1.45; }

    /* Modal danh sách cảnh báo chi tiết */
    .cbtk-overlay {
      position: fixed; inset: 0; background: rgba(15,23,42,0.62);
      backdrop-filter: blur(4px); z-index: 10000; display: flex;
      justify-content: center; align-items: center; padding: 16px;
    }
    .cbtk-modal {
      background: #fff; width: 100%; max-width: 720px; max-height: 88vh;
      border-radius: 16px; overflow: hidden; display: flex; flex-direction: column;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.35);
    }
    .cbtk-modal-head {
      padding: 16px 20px; border-bottom: 1px solid #e2e8f0;
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      background: #f8fafc;
    }
    .cbtk-modal-title { margin: 0; font-size: 1.12rem; font-weight: 800; color: #0f172a; }
    .cbtk-close-btn {
      width: 32px; height: 32px; border-radius: 50%; border: none;
      background: #e2e8f0; color: #334155; font-size: 1rem; cursor: pointer;
    }
    .cbtk-close-btn:hover { background: #fee2e2; color: #dc2626; }
    .cbtk-modal-toolbar {
      padding: 12px 20px; border-bottom: 1px solid #f1f5f9;
      display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
      font-size: 0.86rem; color: #334155;
    }
    .cbtk-threshold-form { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .cbtk-threshold-input {
      width: 68px; padding: 6px 8px; border: 1px solid #cbd5e1;
      border-radius: 7px; font-weight: 700; text-align: center;
    }
    .cbtk-modal-body {
      padding: 16px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px;
    }
    .cbtk-sec-title {
      font-size: 0.9rem; font-weight: 800; margin: 0 0 8px; display: flex; align-items: center; gap: 6px;
    }
    .cbtk-sec-title.red { color: #b91c1c; }
    .cbtk-sec-title.amber { color: #b45309; }
    .cbtk-item {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: 10px; border: 1px solid #e2e8f0; margin-bottom: 8px;
      background: #fff;
    }
    .cbtk-item.het { border-color: #fecaca; background: #fef2f2; }
    .cbtk-item.sap { border-color: #fde68a; background: #fffbeb; }
    .cbtk-item-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .cbtk-item-img {
      width: 44px; height: 44px; object-fit: cover; border-radius: 8px;
      border: 1px solid #e2e8f0; background: #fff; flex-shrink: 0;
    }
    .cbtk-item-name { font-weight: 700; color: #0f172a; font-size: 0.92rem; }
    .cbtk-item-meta { font-size: 0.78rem; color: #475569; margin-top: 2px; }
    .cbtk-item-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .cbtk-stock-pill {
      padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 800;
      white-space: nowrap;
    }
    .cbtk-stock-pill.het { background: #dc2626; color: #fff; }
    .cbtk-stock-pill.sap { background: #f59e0b; color: #fff; }
    .cbtk-empty {
      text-align: center; padding: 28px 16px; color: #059669;
      background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px;
      font-weight: 600;
    }
    .cbtk-modal-foot {
      padding: 12px 20px; border-top: 1px solid #e2e8f0; background: #f8fafc;
      display: flex; justify-content: flex-end; gap: 8px;
    }

    @media (max-width: 600px) {
      #cbtkFloatingWrap { right: 12px; bottom: 12px; }
      #cbtkToastWrap { left: 12px; bottom: 72px; width: calc(100% - 24px); }
      .cbtk-item { flex-direction: column; align-items: flex-start; }
      .cbtk-item-right { width: 100%; justify-content: space-between; }
    }
  `;
  document.head.appendChild(style);
}

// ============================================================
// PHẦN 3: ĐIỀU HƯỚNG SANG TAB KHO & CHỌN SẴN SẢN PHẨM ĐỂ NHẬP
// ============================================================

function diToiNhapKhoCBTK(spId) {
  dongModalCanhBaoKho();
  dongToastCanhBaoKho();

  const tabKhoEl = document.getElementById("tabKho");
  let khuQuanTriDangMo = Boolean(tabKhoEl && tabKhoEl.offsetParent !== null);

  if (tabKhoEl && tabKhoEl.parentElement && !khuQuanTriDangMo) {
    khuQuanTriDangMo = Array.from(tabKhoEl.parentElement.children).some(
      (ch) => ch.offsetParent !== null && ch.id && ch.id.startsWith("tab"),
    );
  }

  // Nếu đang ở ngoài trang chủ thì bấm nút "⚙ Quản lý" trên thanh điều hướng
  if (!khuQuanTriDangMo) {
    const danhSachNut = Array.from(
      document.querySelectorAll("header button, nav button, header a, nav a"),
    ).filter(
      (el) => el.offsetParent !== null && !el.closest("#cbtkFloatingWrap"),
    );

    const nutQuanLy =
      danhSachNut.find((el) => {
        const text = layTextKhongBadgeCBTK(el);
        const oc = (el.getAttribute("onclick") || "").toLowerCase();
        return (
          (oc.includes("quantri") ||
            oc.includes("admin") ||
            text.includes("⚙")) &&
          !text.includes("đăng xuất")
        );
      }) ||
      danhSachNut.find((el) => {
        const text = layTextKhongBadgeCBTK(el);
        return text === "quản lý" || text.includes("quản lý");
      });

    if (nutQuanLy) nutQuanLy.click();
  }

  setTimeout(() => {
    const nutTabKho = Array.from(
      document.querySelectorAll("button, .tab-btn, .admin-tab"),
    ).find((el) => {
      if (
        el.closest("#tabKho") ||
        el.closest("#cbtkFloatingWrap") ||
        el.closest("#cbtkModalOverlay") ||
        el.offsetParent === null
      ) {
        return false;
      }
      const text = layTextKhongBadgeCBTK(el);
      const oc = (el.getAttribute("onclick") || "").toLowerCase();
      return (
        oc.includes("tabkho") ||
        oc.includes("'kho'") ||
        oc.includes('"kho"') ||
        text === "kho" ||
        text === "quản lý kho" ||
        text.includes("📦 kho")
      );
    });

    if (nutTabKho) nutTabKho.click();

    setTimeout(() => {
      if (typeof doiTabConKho === "function") {
        doiTabConKho("ton-kho");
      } else if (typeof hienThiQuanLyKho === "function") {
        hienThiQuanLyKho();
      }

      if (
        spId !== undefined &&
        spId !== null &&
        spId !== "" &&
        typeof chonNhanhPhieuKho === "function"
      ) {
        setTimeout(() => chonNhanhPhieuKho(spId, "import"), 60);
      }
    }, 80);
  }, 80);
}

// ============================================================
// PHẦN 4: HIỂN THỊ CHUÔNG, BADGE, BANNER, TOAST & MODAL
// ============================================================

function xoaHetGiaoDienCanhBao() {
  [
    "cbtkFloatingWrap",
    "cbtkModalOverlay",
    "cbtkToastWrap",
    "cbtkKhoBanner",
    "cbtkTkBanner",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll(".cbtk-nav-badge").forEach((b) => b.remove());
  document
    .querySelectorAll(".cbtk-has-badge")
    .forEach((el) => el.classList.remove("cbtk-has-badge"));
  if (cbtkTimerToast) {
    clearTimeout(cbtkTimerToast);
    cbtkTimerToast = null;
  }
  cbtkChuKyGiaoDienCu = "";
}

function ganBadgeVaoNut(el, soLuong) {
  if (!el) return;
  let badge = el.querySelector(":scope > .cbtk-nav-badge");

  if (soLuong <= 0) {
    if (badge) badge.remove();
    el.classList.remove("cbtk-has-badge");
    return;
  }

  el.classList.add("cbtk-has-badge");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "cbtk-nav-badge";
    el.appendChild(badge);
  }
  badge.title = `${soLuong} sản phẩm hết hàng / sắp hết hàng`;
  badge.textContent = soLuong > 99 ? "99+" : String(soLuong);
}

function capNhatBadgeDieuHuong(tongCanhBao) {
  // 1. Nút "⚙ Quản lý" trên thanh header
  const dsNutHeader = Array.from(
    document.querySelectorAll("header button, nav button, header a, nav a"),
  ).filter((el) => !el.closest("#cbtkFloatingWrap"));

  const nutQuanLy = dsNutHeader.find((el) => {
    const text = layTextKhongBadgeCBTK(el);
    const oc = (el.getAttribute("onclick") || "").toLowerCase();
    return (
      !text.includes("đăng xuất") &&
      (oc.includes("quantri") ||
        oc.includes("admin") ||
        text.includes("⚙") ||
        text === "quản lý")
    );
  });
  ganBadgeVaoNut(nutQuanLy, tongCanhBao);

  // 2. Nút tab "Kho" bên trong giao diện quản lý
  const nutTabKho = Array.from(
    document.querySelectorAll("button, .tab-btn, .admin-tab"),
  ).find((el) => {
    if (
      el.closest("#tabKho") ||
      el.closest("#cbtkFloatingWrap") ||
      el.closest("#cbtkModalOverlay")
    ) {
      return false;
    }
    const text = layTextKhongBadgeCBTK(el);
    const oc = (el.getAttribute("onclick") || "").toLowerCase();
    return (
      oc.includes("tabkho") ||
      oc.includes("'kho'") ||
      oc.includes('"kho"') ||
      text === "kho" ||
      text === "quản lý kho" ||
      text.includes("📦 kho")
    );
  });
  ganBadgeVaoNut(nutTabKho, tongCanhBao);
}

function veChuongNoi(duLieu) {
  let wrap = document.getElementById("cbtkFloatingWrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "cbtkFloatingWrap";
    document.body.appendChild(wrap);
  }

  const tong = duLieu.tatCa.length;
  const coHetHang = duLieu.hetHang.length > 0;
  const loai = tong === 0 ? "ok" : coHetHang ? "alert" : "warn";
  const nhan =
    tong === 0
      ? `✅ Tồn kho ổn định`
      : coHetHang
        ? `🚨 Cảnh báo kho <span class="cbtk-fab-count">${tong}</span>`
        : `⚠️ Sắp hết hàng <span class="cbtk-fab-count">${tong}</span>`;

  wrap.innerHTML = `
    <button type="button" class="cbtk-fab ${loai}" onclick="moModalCanhBaoKho()" title="Xem danh sách sản phẩm sắp hết / hết hàng">
      ${nhan}
    </button>
  `;
}

function taoHtmlBanner(duLieu, bannerId, hienNutVaoKho) {
  const { nguong, hetHang, sapHet, tatCa } = duLieu;
  const chiSapHet = hetHang.length === 0;
  const danhSachChip = tatCa
    .slice(0, 5)
    .map(
      ({ sp, ton }) => `
      <button type="button" class="cbtk-chip ${ton <= 0 ? "" : "warn"}" data-sp-id="${escapeHtmlCBTK(sp.id)}" title="Nhấn để nhập hàng sản phẩm này">
        ${ton <= 0 ? "⛔" : "⚠️"} ${escapeHtmlCBTK(sp.name)} (${ton})
      </button>`,
    )
    .join("");
  const conLai =
    tatCa.length > 5
      ? `<span style="font-size:0.78rem; font-weight:700; align-self:center;">+${tatCa.length - 5} máy khác</span>`
      : "";

  const phanThongKe = [
    hetHang.length ? `<b>${hetHang.length}</b> hết hàng` : "",
    sapHet.length ? `<b>${sapHet.length}</b> sắp hết (≤ ${nguong} máy)` : "",
  ]
    .filter(Boolean)
    .join(" • ");

  return `
    <div id="${bannerId}" class="cbtk-banner ${chiSapHet ? "warn-only" : ""}">
      <div class="cbtk-banner-info">
        <div class="cbtk-banner-title">
          ${chiSapHet ? "⚠️" : "🚨"} Cảnh báo tồn kho cho Quản lý: ${phanThongKe}
        </div>
        <div class="cbtk-banner-chips">
          ${danhSachChip}${conLai}
        </div>
      </div>
      <div class="cbtk-banner-actions">
        <button type="button" class="cbtk-btn cbtk-btn-light" onclick="moModalCanhBaoKho()">Xem tất cả</button>
        ${
          hienNutVaoKho
            ? `<button type="button" class="cbtk-btn cbtk-btn-danger" onclick="diToiNhapKhoCBTK()">📦 Vào nhập hàng</button>`
            : ""
        }
      </div>
    </div>
  `;
}

function ganSuKienChipNhapHang(container) {
  if (!container || container.dataset.cbtkBound === "1") return;
  container.dataset.cbtkBound = "1";
  container.addEventListener("click", (e) => {
    const nut = e.target.closest("[data-sp-id]");
    if (!nut) return;
    diToiNhapKhoCBTK(nut.dataset.spId);
  });
}

function veBannerTrongTab(
  tabId,
  wrapSelector,
  bannerId,
  hienNutVaoKho,
  duLieu,
) {
  const tab = document.getElementById(tabId);
  const cu = document.getElementById(bannerId);
  if (!tab) return;

  if (duLieu.tatCa.length === 0) {
    if (cu) cu.remove();
    return;
  }

  const host = tab.querySelector(wrapSelector) || tab;
  if (cu) cu.remove();

  host.insertAdjacentHTML(
    "afterbegin",
    taoHtmlBanner(duLieu, bannerId, hienNutVaoKho),
  );
  ganSuKienChipNhapHang(document.getElementById(bannerId));
}

function dongToastCanhBaoKho() {
  const wrap = document.getElementById("cbtkToastWrap");
  if (wrap) wrap.remove();
  if (cbtkTimerToast) {
    clearTimeout(cbtkTimerToast);
    cbtkTimerToast = null;
  }
}

function hienToastCanhBaoKho(duLieu, danhSachMoi) {
  dongToastCanhBaoKho();
  const wrap = document.createElement("div");
  wrap.id = "cbtkToastWrap";

  const tieuDe =
    duLieu.hetHang.length > 0
      ? "🚨 Cảnh báo: Có hàng hết / sắp hết!"
      : "⚠️ Cảnh báo: Sản phẩm sắp hết hàng!";

  const dongTomTat =
    danhSachMoi && danhSachMoi.length
      ? `Sản phẩm cần chú ý: <b>${danhSachMoi
          .slice(0, 3)
          .map((x) => `${escapeHtmlCBTK(x.sp.name)} (còn ${x.ton})`)
          .join(
            ", ",
          )}</b>${danhSachMoi.length > 3 ? ` và ${danhSachMoi.length - 3} sản phẩm khác.` : "."}`
      : `Hiện có <b>${duLieu.hetHang.length}</b> sản phẩm hết hàng và <b>${duLieu.sapHet.length}</b> sản phẩm sắp hết (≤ ${duLieu.nguong} máy).`;

  wrap.innerHTML = `
    <div class="cbtk-toast">
      <div class="cbtk-toast-head">
        <b style="font-size:0.92rem;">${tieuDe}</b>
        <button type="button" class="cbtk-toast-close" onclick="dongToastCanhBaoKho()" title="Đóng">✕</button>
      </div>
      <div class="cbtk-toast-body">${dongTomTat}</div>
      <div style="display:flex; gap:8px; justify-content:flex-end;">
        <button type="button" class="cbtk-btn cbtk-btn-light" style="padding:6px 10px; font-size:0.78rem;" onclick="moModalCanhBaoKho()">Xem danh sách</button>
        <button type="button" class="cbtk-btn cbtk-btn-danger" style="padding:6px 10px; font-size:0.78rem;" onclick="diToiNhapKhoCBTK()">Nhập hàng ngay</button>
      </div>
    </div>
  `;

  document.body.appendChild(wrap);
  cbtkTimerToast = setTimeout(dongToastCanhBaoKho, 7000);
}

function taoDanhSachItemModal(danhSach, laHetHang) {
  const anhMacDinh = layAnhMacDinhCBTK();
  const anhMacDinhSafe = escapeHtmlCBTK(anhMacDinh);
  const cls = laHetHang ? "het" : "sap";

  return danhSach
    .map(
      ({ sp, ton }) => `
      <div class="cbtk-item ${cls}">
        <div class="cbtk-item-left">
          <img class="cbtk-item-img" src="${escapeHtmlCBTK(sp.image || anhMacDinh)}"
               onerror="this.onerror=null; this.src='${anhMacDinhSafe}';"
               alt="${escapeHtmlCBTK(sp.name)}" />
          <div>
            <div class="cbtk-item-name">${escapeHtmlCBTK(sp.name)}</div>
            <div class="cbtk-item-meta">
              ${escapeHtmlCBTK(sp.brand || "Chính hãng")} • NCC: ${escapeHtmlCBTK(sp.supplier || "Chưa gán")}
            </div>
          </div>
        </div>
        <div class="cbtk-item-right">
          <span class="cbtk-stock-pill ${cls}">
            ${laHetHang ? "Hết hàng (0)" : `Còn ${ton} máy`}
          </span>
          <button type="button" class="cbtk-btn cbtk-btn-primary" data-sp-id="${escapeHtmlCBTK(sp.id)}">
            📥 Nhập hàng
          </button>
        </div>
      </div>`,
    )
    .join("");
}

function dongModalCanhBaoKho() {
  const modal = document.getElementById("cbtkModalOverlay");
  if (modal) modal.remove();
  if (
    !document.getElementById("modalChiTietSP") &&
    !document.getElementById("modalYeuCauDangNhap") &&
    !document.getElementById("modalLoiTonKho")
  ) {
    document.body.style.overflow = "";
  }
}

function luuNguongCanhBaoTuModal(e) {
  e.preventDefault();
  const input = document.getElementById("cbtkInputNguong");
  if (!input) return;
  const n = luuNguongCanhBao(input.value);
  if (typeof hienThongBao === "function") {
    hienThongBao(`Đã cập nhật ngưỡng cảnh báo sắp hết hàng: ≤ ${n} máy.`);
  }
  cbtkTapIdDaCanhBao = new Set();
  capNhatCanhBaoTonKho(false);
  moModalCanhBaoKho();
}

function moModalCanhBaoKho() {
  if (!laQuyenQuanLyCBTK()) return;
  napCssCanhBaoTonKho();
  dongToastCanhBaoKho();

  const cu = document.getElementById("cbtkModalOverlay");
  if (cu) cu.remove();

  const { nguong, hetHang, sapHet, tatCa } = layDanhSachCanhBaoKho();

  const overlay = document.createElement("div");
  overlay.id = "cbtkModalOverlay";
  overlay.className = "cbtk-overlay";
  overlay.onclick = (e) => {
    if (e.target === overlay) dongModalCanhBaoKho();
  };

  let noiDungHtml = "";
  if (tatCa.length === 0) {
    noiDungHtml = `
      <div class="cbtk-empty">
        ✅ Tuyệt vời! Tất cả sản phẩm hiện đều có số lượng tồn kho trên ${nguong} máy.
      </div>`;
  } else {
    if (hetHang.length > 0) {
      noiDungHtml += `
        <div>
          <div class="cbtk-sec-title red">⛔ Đã hết hàng (${hetHang.length} sản phẩm)</div>
          ${taoDanhSachItemModal(hetHang, true)}
        </div>`;
    }
    if (sapHet.length > 0) {
      noiDungHtml += `
        <div>
          <div class="cbtk-sec-title amber">⚠️ Sắp hết hàng — từ 1 đến ${nguong} máy (${sapHet.length} sản phẩm)</div>
          ${taoDanhSachItemModal(sapHet, false)}
        </div>`;
    }
  }

  overlay.innerHTML = `
    <div class="cbtk-modal">
      <div class="cbtk-modal-head">
        <h3 class="cbtk-modal-title">🔔 Cảnh báo tồn kho (Quản lý)</h3>
        <button type="button" class="cbtk-close-btn" onclick="dongModalCanhBaoKho()" title="Đóng">✕</button>
      </div>

      <div class="cbtk-modal-toolbar">
        <div>
          Hết hàng: <b style="color:#dc2626;">${hetHang.length}</b> •
          Sắp hết: <b style="color:#d97706;">${sapHet.length}</b>
        </div>
        <form class="cbtk-threshold-form" onsubmit="luuNguongCanhBaoTuModal(event)">
          <label for="cbtkInputNguong">Báo sắp hết khi ≤</label>
          <input id="cbtkInputNguong" class="cbtk-threshold-input" type="number" min="1" max="999" value="${nguong}" />
          <span>máy</span>
          <button type="submit" class="cbtk-btn cbtk-btn-light" style="padding:6px 10px;">Lưu</button>
        </form>
      </div>

      <div class="cbtk-modal-body" id="cbtkModalBody">${noiDungHtml}</div>

      <div class="cbtk-modal-foot">
        <button type="button" class="cbtk-btn cbtk-btn-light" onclick="dongModalCanhBaoKho()">Đóng</button>
        <button type="button" class="cbtk-btn cbtk-btn-primary" onclick="diToiNhapKhoCBTK()">📦 Mở Quản lý kho</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
  ganSuKienChipNhapHang(document.getElementById("cbtkModalBody"));
}

// ============================================================
// PHẦN 5: ĐỒNG BỘ TỰ ĐỘNG & BỌC HOOK AN TOÀN
// ============================================================

function capNhatCanhBaoTonKho(batBuocToast = false) {
  const khoaPhien = layKhoaPhienQuanLy();
  const doiPhien = khoaPhien !== cbtkTrangThaiUserCu;
  cbtkTrangThaiUserCu = khoaPhien;

  if (!laQuyenQuanLyCBTK()) {
    cbtkTapIdDaCanhBao = new Set();
    xoaHetGiaoDienCanhBao();
    return;
  }

  napCssCanhBaoTonKho();
  const duLieu = layDanhSachCanhBaoKho();
  const { nguong, hetHang, sapHet, tatCa } = duLieu;

  const tapHienTai = new Set(
    tatCa.map(({ sp, ton }) => `${sp.id}:${ton <= 0 ? "0" : "low"}`),
  );
  const coMatHangMoi = tatCa.filter(
    ({ sp, ton }) =>
      !cbtkTapIdDaCanhBao.has(`${sp.id}:${ton <= 0 ? "0" : "low"}`),
  );

  // Luôn kiểm tra gắn badge & banner nếu UI vừa được vẽ lại
  const tabKho = document.getElementById("tabKho");
  const tabTK = document.getElementById("tabThongKe");
  const chuKy = [
    nguong,
    hetHang.map((x) => `${x.sp.id}:${x.ton}`).join(","),
    sapHet.map((x) => `${x.sp.id}:${x.ton}`).join(","),
    tabKho ? "kho1" : "kho0",
    tabTK ? "tk1" : "tk0",
    document.getElementById("cbtkKhoBanner") ? "bk1" : "bk0",
    document.getElementById("cbtkTkBanner") ? "bt1" : "bt0",
  ].join("|");

  if (doiPhien || chuKy !== cbtkChuKyGiaoDienCu) {
    cbtkChuKyGiaoDienCu = chuKy;
    veChuongNoi(duLieu);
    capNhatBadgeDieuHuong(tatCa.length);
    veBannerTrongTab("tabKho", ".kho-pro-wrap", "cbtkKhoBanner", false, duLieu);
    veBannerTrongTab(
      "tabThongKe",
      ".tk-pro-wrap",
      "cbtkTkBanner",
      true,
      duLieu,
    );
  }

  // Hiện toast 1 lần khi Quản lý vừa đăng nhập/tải trang, hoặc khi có sản phẩm mới chạm ngưỡng / hết hàng
  if (
    tatCa.length > 0 &&
    (doiPhien || batBuocToast || coMatHangMoi.length > 0)
  ) {
    hienToastCanhBaoKho(duLieu, doiPhien ? null : coMatHangMoi);
  }

  cbtkTapIdDaCanhBao = tapHienTai;
}

function ganHookCanhBaoTonKho() {
  // Bọc hàm lưu dữ liệu để cập nhật cảnh báo ngay khi thêm/sửa/mua/xuất sản phẩm
  if (
    typeof window.luuDuLieu === "function" &&
    !window.luuDuLieu.__daGanCanhBao
  ) {
    const hamGoc = window.luuDuLieu;
    const hamMoi = function (key, value) {
      const kq = hamGoc.apply(this, arguments);
      if (key === "tp_products") {
        setTimeout(() => capNhatCanhBaoTonKho(false), 30);
      }
      return kq;
    };
    hamMoi.__daGanCanhBao = true;
    window.luuDuLieu = hamMoi;
  }

  // Bọc vẽ tab Kho để giữ thanh cảnh báo ở đầu trang
  if (
    typeof window.hienThiQuanLyKho === "function" &&
    !window.hienThiQuanLyKho.__daGanCanhBao
  ) {
    const hamGoc = window.hienThiQuanLyKho;
    const hamMoi = function (...args) {
      const kq = hamGoc.apply(this, args);
      if (laQuyenQuanLyCBTK()) {
        const duLieu = layDanhSachCanhBaoKho();
        veBannerTrongTab(
          "tabKho",
          ".kho-pro-wrap",
          "cbtkKhoBanner",
          false,
          duLieu,
        );
        capNhatBadgeDieuHuong(duLieu.tatCa.length);
      }
      return kq;
    };
    hamMoi.__daGanCanhBao = true;
    window.hienThiQuanLyKho = hamMoi;
  }

  // Bọc vẽ tab Thống kê để hiển thị thanh cảnh báo ngay trên Dashboard
  if (
    typeof window.hienThiThongKe === "function" &&
    !window.hienThiThongKe.__daGanCanhBao
  ) {
    const hamGoc = window.hienThiThongKe;
    const hamMoi = function (...args) {
      const kq = hamGoc.apply(this, args);
      if (laQuyenQuanLyCBTK()) {
        const duLieu = layDanhSachCanhBaoKho();
        veBannerTrongTab(
          "tabThongKe",
          ".tk-pro-wrap",
          "cbtkTkBanner",
          true,
          duLieu,
        );
        capNhatBadgeDieuHuong(duLieu.tatCa.length);
      }
      return kq;
    };
    hamMoi.__daGanCanhBao = true;
    window.hienThiThongKe = hamMoi;
  }
}

ganHookCanhBaoTonKho();
document.addEventListener("DOMContentLoaded", () => {
  ganHookCanhBaoTonKho();
  capNhatCanhBaoTonKho(false);
});
window.addEventListener("load", () => {
  ganHookCanhBaoTonKho();
  capNhatCanhBaoTonKho(false);
});

// Đồng bộ khi thay đổi đăng nhập/đăng xuất hoặc tồn kho ở tab trình duyệt khác
window.addEventListener("storage", (e) => {
  if (e.key === "tp_products" || e.key === CBTK_STORAGE_KEY) {
    capNhatCanhBaoTonKho(false);
  }
});
setInterval(() => {
  capNhatCanhBaoTonKho(false);
}, 1000);

// Phím ESC đóng popup cảnh báo tồn kho
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Escape") return;
    if (
      document.getElementById("modalLoiTonKho") ||
      document.getElementById("modalYeuCauDangNhap")
    ) {
      return;
    }
    if (document.getElementById("cbtkModalOverlay")) {
      e.stopPropagation();
      dongModalCanhBaoKho();
    }
  },
  true,
);
