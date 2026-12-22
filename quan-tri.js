// ============================================================
// ĐIỀU PHỐI & PHÂN QUYỀN TRANG QUẢN TRỊ (quan-tri.html)
// ============================================================

const BAN_DO_TAB = {
  tabThongKe: "hienThiThongKe",
  tabDonHang: "hienThiBangDonHang",
  tabSanPham: "hienThiBangSanPham",
  tabKho: "hienThiQuanLyKho",
  tabKhachHang: "hienThiBangKhachHang", // Đã gộp sẵn trong js/tai-khoan.js
  tabDanhGia: "hienThiBangDanhGia",
  tabNhanVien: "hienThiQuanLyNhanVien",
  tabTaiKhoan: "hienThiBangTaiKhoan",
  tabMaGiamGia: "hienThiBangMaGiamGia",
  tabChamCong: "hienThiChamCongNhanVien",
};

const TAB_CHI_ADMIN = [
  "tabThongKe",
  "tabKho",
  "tabKhachHang",
  "tabDanhGia",
  "tabNhanVien",
  "tabTaiKhoan",
  "tabMaGiamGia",
];

let _tabHienTaiQT = "";
let _daGanSuKienQT = false;

function _mangAnToanQT(key) {
  const data = docStorage(key, []);
  return Array.isArray(data) ? data : [];
}

function _datHashAnToanQT(tabId) {
  try {
    if (location.hash !== `#${tabId}`) {
      history.replaceState(null, "", `#${tabId}`);
    }
  } catch {
    // Bỏ qua nếu môi trường chặn replaceState
  }
}

function _thoatVeTrangChuQT() {
  if (typeof dungDongHoChamCong === "function") dungDongHoChamCong();
  if (typeof dangXuat === "function") {
    dangXuat();
  } else {
    try {
      localStorage.removeItem("tp_current_user");
    } catch {
      // Bỏ qua lỗi truy cập storage
    }
    Kho.nguoiDungHienTai = null;
  }
  window.location.replace("trang-chu.html");
}

function _dongBoPhienQuanTri() {
  let user = Kho.nguoiDungHienTai || docStorage("tp_current_user", null);
  if (!user) return null;

  const dsUsers = _mangAnToanQT("tp_users");
  if (dsUsers.length > 0) {
    const found = dsUsers.find(
      (u) =>
        String(u?.username || "").toLowerCase() ===
        String(user.username || "").toLowerCase(),
    );
    if (found) {
      if (found.locked || (found.role !== "admin" && found.role !== "staff")) {
        return null;
      }
      const thayDoi = JSON.stringify(found) !== JSON.stringify(user);
      user = { ...found };
      if (thayDoi && typeof luuDuLieu === "function") {
        luuDuLieu("tp_current_user", user);
      }
    }
  }

  if (user.role !== "admin" && user.role !== "staff") return null;
  Kho.nguoiDungHienTai = user;

  const tenEl = document.getElementById("tenNguoiDungQT");
  if (tenEl && tenEl.textContent !== user.fullname) {
    tenEl.textContent = user.fullname;
  }
  return user;
}

function _layDanhSachTabQuanTri(laAdmin) {
  const soDonCho = _mangAnToanQT("tp_orders").filter(
    (d) => d?.status === "Chờ xử lý",
  ).length;
  const soChoDuyet = _mangAnToanQT("tp_reviews").filter(
    (r) => r?.status === "pending",
  ).length;

  return laAdmin
    ? [
        { id: "tabThongKe", ten: "📊 Thống kê" },
        {
          id: "tabDonHang",
          ten: soDonCho ? `📦 Đơn hàng (${soDonCho})` : "📦 Đơn hàng",
        },
        { id: "tabSanPham", ten: "📱 Sản phẩm" },
        { id: "tabKho", ten: "🏭 Quản lý Kho" },
        { id: "tabKhachHang", ten: "🛍️ Khách hàng" },
        {
          id: "tabDanhGia",
          ten: soChoDuyet ? `⭐ Đánh giá (${soChoDuyet})` : "⭐ Đánh giá",
        },
        { id: "tabNhanVien", ten: "🧑‍💼 Nhân viên & Lương" },
        { id: "tabTaiKhoan", ten: "👥 Tài khoản" },
        { id: "tabMaGiamGia", ten: "🎟️ Mã giảm giá" },
      ]
    : [
        { id: "tabChamCong", ten: "⏱️ Chấm công & Lương" },
        {
          id: "tabDonHang",
          ten: soDonCho
            ? `📦 Xử lý Đơn hàng (${soDonCho})`
            : "📦 Xử lý Đơn hàng",
        },
        { id: "tabSanPham", ten: "📱 Tra cứu Kho" },
      ];
}

function capNhatBadgeTabQuanTri() {
  const user = Kho.nguoiDungHienTai;
  if (!user) return;
  const tabs = _layDanhSachTabQuanTri(user.role === "admin");
  tabs.forEach((t) => {
    const btn = document.querySelector(`.tab-btn[data-tab="${t.id}"]`);
    if (btn && btn.textContent !== t.ten) btn.textContent = t.ten;
  });
}

function moKhoNhapSanPham(spId) {
  const user = _dongBoPhienQuanTri();
  if (!user || user.role !== "admin") {
    return hienThongBao("Chức năng này chỉ dành cho Quản lý!");
  }
  window._spChonSanKho = spId;
  chuyenTab("tabKho");
}

function _ganSuKienHeThongQT() {
  if (_daGanSuKienQT) return;
  _daGanSuKienQT = true;

  window.addEventListener("hashchange", () => {
    const user = _dongBoPhienQuanTri();
    if (!user) return _thoatVeTrangChuQT();

    const hash = location.hash.replace("#", "");
    if (!hash || hash === _tabHienTaiQT) return;

    // Chỉ chuyển khi tab đó có nút tương ứng với vai trò hiện tại
    const nutHopLe = document.querySelector(`.tab-btn[data-tab="${hash}"]`);
    if (!nutHopLe) {
      if (_tabHienTaiQT) _datHashAnToanQT(_tabHienTaiQT);
      if (TAB_CHI_ADMIN.includes(hash) && user.role !== "admin") {
        hienThongBao("Chức năng này chỉ dành cho Quản lý!");
      }
      return;
    }
    chuyenTab(hash, nutHopLe);
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "tp_users" || e.key === "tp_current_user" || e.key === null) {
      const userTruoc = Kho.nguoiDungHienTai;
      const userSau = _dongBoPhienQuanTri();
      if (!userSau) return _thoatVeTrangChuQT();
      if (userTruoc && userTruoc.role !== userSau.role) {
        khoiTaoBangDieuKhien();
        return;
      }
    }
    if (e.key === "tp_orders" || e.key === "tp_reviews" || e.key === null) {
      capNhatBadgeTabQuanTri();
    }
  });
}

function khoiTaoBangDieuKhien() {
  const user = _dongBoPhienQuanTri();
  if (!user) {
    _thoatVeTrangChuQT();
    return;
  }

  const laAdmin = user.role === "admin";
  const tenEl = document.getElementById("tenNguoiDungQT");
  if (tenEl) tenEl.textContent = user.fullname;

  const roleEl = document.getElementById("vaiTroQT");
  if (roleEl) {
    roleEl.textContent = laAdmin ? "Quản lý" : "Nhân viên";
    roleEl.classList.toggle("staff", !laAdmin);
  }

  const tieuDeEl = document.getElementById("tieuDeQuanTri");
  if (tieuDeEl) {
    tieuDeEl.textContent = laAdmin
      ? "👑 Khu vực Quản Lý"
      : "🧑‍💼 Khu vực Nhân Viên";
  }

  const moTaEl = document.getElementById("moTaQuanTri");
  if (moTaEl) {
    moTaEl.textContent = laAdmin
      ? "Toàn quyền: Thống kê, Đơn hàng, Sản phẩm, Kho & NCC, Khách hàng, Đánh giá, Nhân sự, Tài khoản, Voucher."
      : "Quyền nhân viên: Chấm công & tính lương tự động, xử lý đơn hàng và tra cứu tồn kho.";
  }

  const tabs = _layDanhSachTabQuanTri(laAdmin);
  const thanhTab = document.getElementById("thanhTabQuanTri");
  if (thanhTab) {
    thanhTab.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="tab-btn" data-tab="${t.id}" onclick="chuyenTab('${t.id}', this)">${escapeHtml(t.ten)}</button>`,
      )
      .join("");
  }

  _ganSuKienHeThongQT();

  const hash = location.hash.replace("#", "");
  chuyenTab(tabs.some((t) => t.id === hash) ? hash : tabs[0].id);
}

function chuyenTab(tabId, nutBam) {
  const user = _dongBoPhienQuanTri();
  if (!user) {
    _thoatVeTrangChuQT();
    return;
  }

  if (!BAN_DO_TAB[tabId]) {
    return hienThongBao("Không tìm thấy mục quản trị này!");
  }
  if (TAB_CHI_ADMIN.includes(tabId) && user.role !== "admin") {
    if (_tabHienTaiQT) _datHashAnToanQT(_tabHienTaiQT);
    return hienThongBao("Chức năng này chỉ dành cho Quản lý!");
  }

  const panel = document.getElementById(tabId);
  if (!panel) {
    return hienThongBao(`Thiếu vùng hiển thị #${tabId} trong quan-tri.html!`);
  }

  if (typeof dungDongHoChamCong === "function") dungDongHoChamCong();

  document
    .querySelectorAll(".tab-panel")
    .forEach((p) => p.classList.add("hidden"));
  panel.classList.remove("hidden");

  document
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.remove("active"));
  (
    nutBam || document.querySelector(`.tab-btn[data-tab="${tabId}"]`)
  )?.classList.add("active");

  _tabHienTaiQT = tabId;
  _datHashAnToanQT(tabId);

  const tenHam = BAN_DO_TAB[tabId];
  const ham = window[tenHam];
  if (typeof ham !== "function") {
    panel.innerHTML = `<div class="qt-alert-card"><b>⚠️ Chưa nạp được tab ${escapeHtml(tabId)}:</b> Không tìm thấy hàm <code>${escapeHtml(tenHam)}()</code>. Kiểm tra lại thẻ &lt;script&gt; trong <code>quan-tri.html</code>.</div>`;
    return;
  }

  try {
    ham();
  } catch (err) {
    console.error(`Lỗi render tab ${tabId}:`, err);
    panel.innerHTML = `<div class="qt-alert-card"><b>⚠️ Lỗi tab ${escapeHtml(tabId)}:</b> ${escapeHtml(err?.message || String(err))}</div>`;
  }

  capNhatBadgeTabQuanTri();
}

function dangXuatQuanTri() {
  if (typeof dungDongHoChamCong === "function") dungDongHoChamCong();
  if (typeof dangXuat === "function") {
    dangXuat();
  } else {
    try {
      localStorage.removeItem("tp_current_user");
    } catch {
      // Bỏ qua lỗi truy cập storage
    }
    Kho.nguoiDungHienTai = null;
  }
  window.location.href = "trang-chu.html";
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("manHinhQuanTri")) khoiTaoBangDieuKhien();
});
