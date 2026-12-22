// ============================================================
// CHI TIẾT SẢN PHẨM + KHÓA BẮT BUỘC ĐĂNG NHẬP KHI MUA HÀNG
// ============================================================

let idSanPhamDangXem = null;
let saoDangChon = 5;

// ============================================================
// PHẦN 1: KIỂM TRA & BẮT BUỘC ĐĂNG NHẬP KHI MUA HÀNG
// ============================================================

function daDangNhap() {
  const user = typeof Kho !== "undefined" ? Kho.nguoiDungHienTai : null;
  return Boolean(user && (user.username || user.id || user.email));
}

function napCssYeuCauDangNhap() {
  if (document.getElementById("cssYeuCauDangNhap")) return;
  const style = document.createElement("style");
  style.id = "cssYeuCauDangNhap";
  style.textContent = `
    .ycdn-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px); z-index: 10001; display: flex;
      justify-content: center; align-items: center; padding: 16px;
      animation: ctspFadeIn 0.18s ease;
    }
    .ycdn-box {
      background: #fff; width: 100%; max-width: 400px; border-radius: 16px;
      padding: 26px 24px; text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    }
    .ycdn-icon {
      width: 58px; height: 58px; border-radius: 50%; background: #eff6ff;
      color: #2563eb; font-size: 1.7rem; display: flex; align-items: center;
      justify-content: center; margin: 0 auto 12px;
    }
    .ycdn-title { font-size: 1.2rem; font-weight: 800; color: #0f172a; margin: 0 0 8px; }
    .ycdn-desc { font-size: 0.92rem; color: #475569; line-height: 1.55; margin: 0 0 20px; }
    .ycdn-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .ycdn-btn-cancel {
      background: #f1f5f9; color: #334155; border: none; padding: 11px;
      border-radius: 10px; font-weight: 600; font-size: 0.92rem; cursor: pointer;
    }
    .ycdn-btn-cancel:hover { background: #e2e8f0; }
    .ycdn-btn-login {
      background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #fff; border: none;
      padding: 11px; border-radius: 10px; font-weight: 700; font-size: 0.92rem; cursor: pointer;
    }
    .ycdn-btn-login:hover { opacity: 0.92; }
  `;
  document.head.appendChild(style);
}

function dongModalYeuCauDangNhap() {
  const modal = document.getElementById("modalYeuCauDangNhap");
  if (modal) modal.remove();
  if (!document.getElementById("modalChiTietSP")) {
    document.body.style.overflow = "";
  }
}

function thucHienChuyenDangNhap() {
  dongModalYeuCauDangNhap();
  dongChiTietSanPham();

  // 1. Gọi trực tiếp hàm mở form đăng nhập nếu có sẵn trong dự án
  const cacHamMoDN = [
    "moModalDangNhap",
    "moDangNhap",
    "hienModalDangNhap",
    "moFormDangNhap",
    "chuyenSangDangNhap",
  ];
  for (const ten of cacHamMoDN) {
    if (typeof window[ten] === "function") {
      window[ten]();
      return;
    }
  }

  // 2. Tự tìm nút / liên kết "Đăng nhập" đang hiển thị trên header/nav và nhấn
  const danhSachUuTien = [
    ...document.querySelectorAll("header button, header a, nav button, nav a"),
    ...document.querySelectorAll("button, a"),
  ];
  const nutDangNhap = danhSachUuTien.find((el) => {
    if (
      el.closest("#modalYeuCauDangNhap") ||
      el.closest("#modalChiTietSP") ||
      el.closest("form") ||
      el.offsetParent === null
    ) {
      return false;
    }
    const text = (el.textContent || "").trim().toLowerCase();
    return text === "đăng nhập" || text.includes("đăng nhập");
  });

  if (nutDangNhap) {
    nutDangNhap.click();
    return;
  }

  // 3. Dự phòng nếu dự án dùng trang đăng nhập riêng
  window.location.href = "dang-nhap.html";
}

function yeuCauDangNhapDeMua(thongDiep) {
  if (daDangNhap()) return true;

  const msg = thongDiep || "Vui lòng đăng nhập tài khoản để mua hàng!";
  if (typeof hienThongBao === "function") {
    hienThongBao(msg);
  }

  napCssYeuCauDangNhap();
  if (document.getElementById("modalYeuCauDangNhap")) return false;

  const overlay = document.createElement("div");
  overlay.id = "modalYeuCauDangNhap";
  overlay.className = "ycdn-overlay";
  overlay.onclick = (e) => {
    if (e.target === overlay) dongModalYeuCauDangNhap();
  };

  overlay.innerHTML = `
    <div class="ycdn-box">
      <div class="ycdn-icon">🔐</div>
      <h3 class="ycdn-title">Yêu cầu đăng nhập</h3>
      <p class="ycdn-desc">
        Bạn cần đăng nhập tài khoản <b>TechPhone Store</b> trước khi thêm sản phẩm vào giỏ và tiến hành mua hàng.
      </p>
      <div class="ycdn-actions">
        <button type="button" class="ycdn-btn-cancel" onclick="dongModalYeuCauDangNhap()">Để sau</button>
        <button type="button" class="ycdn-btn-login" onclick="thucHienChuyenDangNhap()">Đăng nhập ngay</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
  return false;
}

// Tự động bọc bảo vệ các hàm mua hàng / đặt hàng toàn cục trong gio-hang.js
function khoiTaoBaoVeMuaHang() {
  const cacHamCanKhoa = [
    "themVaoGio",
    "moThanhToan",
    "hienThiThanhToan",
    "datHang",
    "xuLyDatHang",
    "xacNhanDatHang",
  ];

  cacHamCanKhoa.forEach((tenHam) => {
    const hamGoc = window[tenHam];
    if (typeof hamGoc !== "function" || hamGoc.__daBaoVeDangNhap) return;

    const hamMoi = function (...args) {
      if (!yeuCauDangNhapDeMua()) return;
      return hamGoc.apply(this, args);
    };
    hamMoi.__daBaoVeDangNhap = true;
    window[tenHam] = hamMoi;
  });
}

// Chặn luôn sự kiện click ở giai đoạn capture cho các nút Mua / Giỏ / Đặt hàng khi chưa đăng nhập
document.addEventListener(
  "click",
  function (e) {
    if (daDangNhap()) return;
    if (e.target.closest("#modalYeuCauDangNhap")) return;

    const nut = e.target.closest("button, a.btn");
    if (!nut) return;

    const text = (nut.textContent || "").trim().toLowerCase();
    const laNutChoPhep =
      text.includes("đăng nhập") ||
      text.includes("đăng ký") ||
      text.includes("để sau") ||
      text.includes("đóng") ||
      text.includes("hủy");
    if (laNutChoPhep) return;

    const trongTheSanPham = Boolean(nut.closest(".product-card"));
    const laHanhDongMua =
      trongTheSanPham ||
      text.includes("mua ngay") ||
      text.includes("thêm vào giỏ") ||
      text.includes("đặt hàng") ||
      text.includes("thanh toán");

    if (laHanhDongMua) {
      e.preventDefault();
      e.stopPropagation();
      yeuCauDangNhapDeMua();
    }
  },
  true,
);

// Chặn submit form thanh toán / đặt hàng nếu người dùng chưa đăng nhập
document.addEventListener(
  "submit",
  function (e) {
    if (daDangNhap()) return;
    const form = e.target;
    const dinhDanh = (
      (form.id || "") +
      " " +
      (form.className || "")
    ).toLowerCase();
    if (
      dinhDanh.includes("thanhtoan") ||
      dinhDanh.includes("dathang") ||
      dinhDanh.includes("checkout") ||
      dinhDanh.includes("giohang")
    ) {
      e.preventDefault();
      e.stopPropagation();
      yeuCauDangNhapDeMua();
    }
  },
  true,
);

khoiTaoBaoVeMuaHang();
document.addEventListener("DOMContentLoaded", khoiTaoBaoVeMuaHang);
window.addEventListener("load", khoiTaoBaoVeMuaHang);

// ============================================================
// PHẦN 2: CHI TIẾT SẢN PHẨM (MÔ TẢ + THÔNG SỐ + ĐÁNH GIÁ)
// ============================================================

function napCssChiTietSP() {
  if (document.getElementById("cssChiTietSP")) return;
  const style = document.createElement("style");
  style.id = "cssChiTietSP";
  style.textContent = `
    .ctsp-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px); z-index: 9999; display: flex;
      justify-content: center; align-items: flex-start; overflow-y: auto;
      padding: 28px 14px; animation: ctspFadeIn 0.2s ease;
    }
    @keyframes ctspFadeIn { from { opacity: 0; } to { opacity: 1; } }

    .ctsp-modal {
      background: #f8fafc; width: 100%; max-width: 1040px; border-radius: 16px;
      overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.35);
      position: relative; margin: auto;
    }
    .ctsp-topbar {
      background: #fff; padding: 14px 22px; border-bottom: 1px solid #e2e8f0;
      display: flex; justify-content: space-between; align-items: center;
      position: sticky; top: 0; z-index: 10;
    }
    .ctsp-breadcrumb { font-size: 0.88rem; color: #64748b; }
    .ctsp-breadcrumb b { color: #0f172a; }
    .ctsp-close {
      border: none; background: #f1f5f9; width: 34px; height: 34px; border-radius: 50%;
      font-size: 1.1rem; cursor: pointer; color: #334155; display: flex;
      align-items: center; justify-content: center; transition: all 0.15s;
    }
    .ctsp-close:hover { background: #fee2e2; color: #dc2626; }

    .ctsp-body { padding: 22px; display: flex; flex-direction: column; gap: 20px; }

    .ctsp-hero {
      background: #fff; border-radius: 14px; padding: 22px; border: 1px solid #e2e8f0;
      display: grid; grid-template-columns: 400px 1fr; gap: 28px; align-items: start;
    }
    @media (max-width: 820px) { .ctsp-hero { grid-template-columns: 1fr; } }

    .ctsp-img-box {
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;
      padding: 20px; text-align: center; position: relative;
    }
    .ctsp-img-box img {
      width: 100%; max-height: 340px; object-fit: contain; transition: transform 0.25s;
    }
    .ctsp-img-box:hover img { transform: scale(1.04); }

    .ctsp-trust-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px;
    }
    .ctsp-trust-item {
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
      padding: 8px 10px; font-size: 0.78rem; color: #334155; display: flex; gap: 6px; align-items: center;
    }

    .ctsp-title { font-size: 1.55rem; font-weight: 800; color: #0f172a; margin: 0 0 8px 0; }
    .ctsp-meta-row {
      display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
      font-size: 0.88rem; color: #64748b; margin-bottom: 14px;
    }
    .ctsp-price-box {
      background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px;
      padding: 14px 18px; margin-bottom: 16px; display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap;
    }
    .ctsp-price-now { font-size: 1.75rem; font-weight: 800; color: #dc2626; }
    .ctsp-price-old { font-size: 1rem; color: #94a3b8; text-decoration: line-through; }
    .ctsp-discount-tag {
      background: #dc2626; color: #fff; font-size: 0.76rem; font-weight: 700;
      padding: 3px 8px; border-radius: 6px;
    }

    .ctsp-option-label { font-size: 0.86rem; font-weight: 700; color: #334155; margin-bottom: 8px; }
    .ctsp-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .ctsp-chip {
      padding: 7px 14px; border: 1.5px solid #cbd5e1; border-radius: 8px; background: #fff;
      font-size: 0.85rem; font-weight: 600; color: #334155; cursor: pointer; transition: all 0.15s;
    }
    .ctsp-chip.active { border-color: #2563eb; background: #eff6ff; color: #2563eb; }

    .ctsp-promo-box {
      border: 1px solid #bfdbfe; background: #eff6ff; border-radius: 10px;
      padding: 12px 14px; margin-bottom: 14px; font-size: 0.86rem; color: #1e3a8a;
    }
    .ctsp-promo-box ul { margin: 6px 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 4px; }

    .ctsp-login-note {
      background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412;
      padding: 10px 12px; border-radius: 8px; font-size: 0.86rem; font-weight: 600;
      margin-bottom: 12px;
    }

    .ctsp-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .ctsp-btn-buy {
      background: linear-gradient(135deg, #dc2626, #b91c1c); color: #fff; border: none;
      padding: 13px; border-radius: 10px; font-weight: 700; font-size: 0.96rem; cursor: pointer;
    }
    .ctsp-btn-cart {
      background: #eff6ff; color: #2563eb; border: 1.5px solid #2563eb;
      padding: 13px; border-radius: 10px; font-weight: 700; font-size: 0.96rem; cursor: pointer;
    }
    .ctsp-btn-buy:hover { opacity: 0.92; }
    .ctsp-btn-cart:hover { background: #dbeafe; }

    .ctsp-grid-2 { display: grid; grid-template-columns: 1.35fr 1fr; gap: 20px; align-items: start; }
    @media (max-width: 820px) { .ctsp-grid-2 { grid-template-columns: 1fr; } }

    .ctsp-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px;
    }
    .ctsp-card h3 {
      margin: 0 0 14px 0; font-size: 1.08rem; color: #0f172a;
      padding-bottom: 10px; border-bottom: 1px solid #f1f5f9;
    }

    .ctsp-spec-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .ctsp-spec-table tr:nth-child(odd) { background: #f8fafc; }
    .ctsp-spec-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    .ctsp-spec-table td:first-child { color: #64748b; width: 42%; font-weight: 500; }
    .ctsp-spec-table td:last-child { color: #0f172a; font-weight: 600; }

    .ctsp-rating-summary {
      display: grid; grid-template-columns: 160px 1fr; gap: 20px; align-items: center;
      background: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 18px;
    }
    @media (max-width: 560px) { .ctsp-rating-summary { grid-template-columns: 1fr; text-align: center; } }
    .ctsp-score-big { font-size: 2.4rem; font-weight: 800; color: #f59e0b; line-height: 1; }
    .ctsp-bar-row { display: flex; align-items: center; gap: 8px; font-size: 0.82rem; margin: 4px 0; }
    .ctsp-bar-track { flex: 1; height: 8px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
    .ctsp-bar-fill { height: 100%; background: #f59e0b; border-radius: 99px; }

    .ctsp-star-picker { display: flex; gap: 6px; font-size: 1.6rem; cursor: pointer; margin: 6px 0 12px; }
    .ctsp-star-picker span { color: #cbd5e1; transition: transform 0.1s; }
    .ctsp-star-picker span.active { color: #f59e0b; }
    .ctsp-star-picker span:hover { transform: scale(1.15); }

    .ctsp-review-item { padding: 14px 0; border-bottom: 1px solid #f1f5f9; }
    .ctsp-review-item:last-child { border-bottom: none; }
    .ctsp-review-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .ctsp-avatar {
      width: 32px; height: 32px; border-radius: 50%; background: #2563eb; color: #fff;
      font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.85rem; margin-right: 8px;
    }

    .ctsp-related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
    .ctsp-related-item {
      border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #fff;
      cursor: pointer; transition: all 0.15s; text-align: center;
    }
    .ctsp-related-item:hover { border-color: #2563eb; transform: translateY(-2px); }
    .ctsp-related-item img { width: 100%; height: 110px; object-fit: contain; margin-bottom: 8px; }
  `;
  document.head.appendChild(style);
}

function layDanhGiaTheoSP(spId) {
  const tatCa = JSON.parse(localStorage.getItem("tp_reviews") || "{}");
  if (tatCa[spId] && tatCa[spId].length) return tatCa[spId];

  return [
    {
      id: 1,
      author: "Nguyễn Minh Tuấn",
      rating: 5,
      date: "12/12/2026",
      comment:
        "Máy đẹp, nguyên seal chính hãng, nhân viên tư vấn nhiệt tình và giao hàng rất nhanh!",
    },
    {
      id: 2,
      author: "Trần Thu Hà",
      rating: 5,
      date: "05/12/2026",
      comment:
        "Pin trâu, camera chụp sắc nét. Mức giá ở TechPhone Store tốt hơn nhiều nơi khác.",
    },
  ];
}

function luuDanhGiaMoi(spId, review) {
  const tatCa = JSON.parse(localStorage.getItem("tp_reviews") || "{}");
  const ds = tatCa[spId] ? [...tatCa[spId]] : layDanhGiaTheoSP(spId);
  ds.unshift(review);
  tatCa[spId] = ds;
  localStorage.setItem("tp_reviews", JSON.stringify(tatCa));
}

function moChiTietSanPham(spId) {
  const sp = (Kho.sanPham || []).find((p) => p.id === spId);
  if (!sp) return;

  napCssChiTietSP();
  idSanPhamDangXem = spId;
  saoDangChon = 5;

  const danhGia = layDanhGiaTheoSP(spId);
  const tongDG = danhGia.length;
  const diemTB = tongDG
    ? (danhGia.reduce((s, r) => s + r.rating, 0) / tongDG).toFixed(1)
    : "5.0";

  const giaGoc = Math.round(sp.price * 1.12);
  const nguoiDung = Kho.nguoiDungHienTai;
  const tenMacDinh = nguoiDung ? nguoiDung.fullname || nguoiDung.username : "";

  const mangCauHinh = (sp.specs || "Chính hãng VN/A • Bảo hành 12 tháng")
    .split("•")
    .map((s) => s.trim())
    .filter(Boolean);

  const spTuongTu = (Kho.sanPham || [])
    .filter((p) => p.id !== sp.id)
    .slice(0, 4);

  dongChiTietSanPham();

  const overlay = document.createElement("div");
  overlay.id = "modalChiTietSP";
  overlay.className = "ctsp-overlay";
  overlay.onclick = (e) => {
    if (e.target === overlay) dongChiTietSanPham();
  };

  overlay.innerHTML = `
    <div class="ctsp-modal">
      <div class="ctsp-topbar">
        <div class="ctsp-breadcrumb">
          Trang chủ / Điện thoại / ${sp.brand || "Chính hãng"} / <b>${sp.name}</b>
        </div>
        <button class="ctsp-close" onclick="dongChiTietSanPham()" title="Đóng">✕</button>
      </div>

      <div class="ctsp-body">
        <div class="ctsp-hero">
          <div>
            <div class="ctsp-img-box">
              <img src="${sp.image || ANH_MAC_DINH}" onerror="this.src='${ANH_MAC_DINH}'" alt="${sp.name}" />
            </div>
            <div class="ctsp-trust-grid">
              <div class="ctsp-trust-item">🛡️ Bảo hành chính hãng 12 tháng</div>
              <div class="ctsp-trust-item">🔄 1 đổi 1 trong 30 ngày nếu lỗi</div>
              <div class="ctsp-trust-item">🚚 Giao hàng nhanh toàn quốc</div>
              <div class="ctsp-trust-item">💳 Hỗ trợ trả góp 0% lãi suất</div>
            </div>
          </div>

          <div>
            <h2 class="ctsp-title">${sp.name}</h2>
            <div class="ctsp-meta-row">
              <span style="color:#f59e0b; font-weight:700;">⭐ ${diemTB} / 5</span>
              <span>(${tongDG} đánh giá)</span>
              <span>•</span>
              <span>Hãng: <b>${sp.brand || "Chính hãng"}</b></span>
              <span>•</span>
              <span style="color:${sp.stock > 0 ? "#16a34a" : "#dc2626"}; font-weight:600;">
                ${sp.stock > 0 ? `✓ Còn ${sp.stock} sản phẩm` : "✕ Tạm hết hàng"}
              </span>
            </div>

            <div class="ctsp-price-box">
              <span class="ctsp-price-now">${dinhDangTien(sp.price)}</span>
              <span class="ctsp-price-old">${dinhDangTien(giaGoc)}</span>
              <span class="ctsp-discount-tag">-12%</span>
            </div>

            <div class="ctsp-option-label">Chọn màu sắc:</div>
            <div class="ctsp-chips">
              <button type="button" class="ctsp-chip active" onclick="chonChipCTSP(this)">Titan Tự Nhiên</button>
              <button type="button" class="ctsp-chip" onclick="chonChipCTSP(this)">Đen Không Gian</button>
              <button type="button" class="ctsp-chip" onclick="chonChipCTSP(this)">Trắng Ánh Sao</button>
              <button type="button" class="ctsp-chip" onclick="chonChipCTSP(this)">Xanh Đại Dương</button>
            </div>

            <div class="ctsp-promo-box">
              <b>🎁 Ưu đãi đặc quyền tại TechPhone Store:</b>
              <ul>
                <li>Tặng ốp lưng trong suốt & dán cường lực chính hãng trị giá 350.000đ.</li>
                <li>Giảm thêm đến 500.000đ khi nhập mã giảm giá tại giỏ hàng.</li>
                <li>Thu cũ đổi mới trợ giá lên đến 2.000.000đ.</li>
              </ul>
            </div>

            ${
              !daDangNhap()
                ? `<div class="ctsp-login-note">🔒 Bạn cần đăng nhập tài khoản để thêm vào giỏ hoặc mua hàng.</div>`
                : ""
            }

            <div class="ctsp-actions">
              <button class="ctsp-btn-buy" ${sp.stock <= 0 ? "disabled" : ""} onclick="muaNgayTuChiTiet(${sp.id})">
                ⚡ MUA NGAY
              </button>
              <button class="ctsp-btn-cart" ${sp.stock <= 0 ? "disabled" : ""} onclick="themVaoGioTuChiTiet(${sp.id})">
                🛒 Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        </div>

        <div class="ctsp-grid-2">
          <div class="ctsp-card">
            <h3>📝 Mô tả chi tiết sản phẩm</h3>
            <p style="line-height: 1.7; color: #334155; margin: 0 0 12px 0;">
              <b>${sp.name}</b> là mẫu smartphone cao cấp nổi bật của thương hiệu <b>${sp.brand || "hàng đầu"}</b>,
              sở hữu thiết kế sang trọng, hoàn thiện tỉ mỉ cùng hiệu năng vượt trội đáp ứng mượt mà mọi tác vụ từ công việc,
              chụp ảnh chuyên nghiệp đến giải trí đồ họa cao.
            </p>
            <p style="line-height: 1.7; color: #334155; margin: 0;">
              <b>Điểm nổi bật:</b> ${sp.specs || "Thiết kế cao cấp, hiệu năng mạnh mẽ, pin bền bỉ cả ngày dài."}
              Sản phẩm được phân phối chính hãng tại <b>TechPhone Store</b>, đầy đủ hộp và phụ kiện nguyên seal từ nhà sản xuất.
            </p>
          </div>

          <div class="ctsp-card">
            <h3>⚙️ Thông số kỹ thuật</h3>
            <table class="ctsp-spec-table">
              <tr><td>Tên sản phẩm</td><td>${sp.name}</td></tr>
              <tr><td>Thương hiệu</td><td>${sp.brand || "Chính hãng"}</td></tr>
              <tr><td>Cấu hình chính</td><td>${mangCauHinh[0] || "Tiêu chuẩn"}</td></tr>
              ${mangCauHinh[1] ? `<tr><td>Vi xử lý / Tính năng</td><td>${mangCauHinh[1]}</td></tr>` : ""}
              ${mangCauHinh[2] ? `<tr><td>Thiết kế / Chất liệu</td><td>${mangCauHinh[2]}</td></tr>` : ""}
              <tr><td>Nhà phân phối</td><td>${sp.supplier || "TechPhone Official"}</td></tr>
              <tr><td>Tình trạng</td><td>Mới 100%, nguyên seal</td></tr>
              <tr><td>Bảo hành</td><td>12 tháng chính hãng</td></tr>
            </table>
          </div>
        </div>

        <div class="ctsp-card">
          <h3>⭐ Đánh giá & Nhận xét về ${sp.name}</h3>

          <div class="ctsp-rating-summary">
            <div style="text-align:center;">
              <div class="ctsp-score-big">${diemTB}/5</div>
              <div style="color:#f59e0b; font-size:1.1rem; margin:4px 0;">★★★★★</div>
              <div class="muted" style="font-size:0.84rem;">${tongDG} lượt đánh giá</div>
            </div>
            <div>
              ${[5, 4, 3, 2, 1]
                .map((sao) => {
                  const dem = danhGia.filter((r) => r.rating === sao).length;
                  const pct = tongDG ? Math.round((dem / tongDG) * 100) : 0;
                  return `
                    <div class="ctsp-bar-row">
                      <span style="width:36px; font-weight:600;">${sao} ★</span>
                      <div class="ctsp-bar-track"><div class="ctsp-bar-fill" style="width:${pct}%"></div></div>
                      <span style="width:42px; text-align:right;" class="muted">${dem}</span>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>

          <form onsubmit="guiDanhGiaSP(event, ${sp.id})" style="background:#f8fafc; padding:16px; border-radius:12px; margin-bottom:18px;">
            <div style="font-weight:700; color:#0f172a; margin-bottom:4px;">Viết đánh giá của bạn:</div>
            <div class="ctsp-star-picker" id="khungChonSao">
              ${[1, 2, 3, 4, 5]
                .map(
                  (s) =>
                    `<span class="${s <= saoDangChon ? "active" : ""}" onclick="chonSoSao(${s})">★</span>`,
                )
                .join("")}
            </div>
            <div style="display:grid; grid-template-columns: 240px 1fr; gap:10px; margin-bottom:10px;">
              <input type="text" id="dgTenKhach" value="${tenMacDinh}" placeholder="Họ tên của bạn *" required
                     style="padding:9px 12px; border:1px solid #cbd5e1; border-radius:8px;" />
              <input type="text" id="dgNoiDung" placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này... *" required
                     style="padding:9px 12px; border:1px solid #cbd5e1; border-radius:8px;" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">📤 Gửi đánh giá</button>
          </form>

          <div>
            ${danhGia
              .map(
                (r) => `
                <div class="ctsp-review-item">
                  <div class="ctsp-review-head">
                    <div>
                      <span class="ctsp-avatar">${(r.author || "K").charAt(0).toUpperCase()}</span>
                      <b>${r.author}</b>
                      <span style="color:#16a34a; font-size:0.78rem; margin-left:6px;">✓ Đã mua tại TechPhone</span>
                    </div>
                    <span class="muted" style="font-size:0.8rem;">${r.date}</span>
                  </div>
                  <div style="color:#f59e0b; font-size:0.95rem; margin-bottom:4px;">
                    ${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}
                  </div>
                  <div style="color:#334155; font-size:0.92rem; line-height:1.5;">${r.comment}</div>
                </div>
              `,
              )
              .join("")}
          </div>
        </div>

        ${
          spTuongTu.length
            ? `
          <div class="ctsp-card">
            <h3>📱 Sản phẩm tương tự</h3>
            <div class="ctsp-related-grid">
              ${spTuongTu
                .map(
                  (p) => `
                  <div class="ctsp-related-item" onclick="moChiTietSanPham(${p.id})">
                    <img src="${p.image || ANH_MAC_DINH}" onerror="this.src='${ANH_MAC_DINH}'" alt="${p.name}" />
                    <div style="font-weight:700; font-size:0.88rem; color:#0f172a; margin-bottom:4px;">${p.name}</div>
                    <div style="color:#dc2626; font-weight:800; font-size:0.92rem;">${dinhDangTien(p.price)}</div>
                  </div>
                `,
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
}

function dongChiTietSanPham() {
  const modal = document.getElementById("modalChiTietSP");
  if (modal) modal.remove();
  if (!document.getElementById("modalYeuCauDangNhap")) {
    document.body.style.overflow = "";
  }
}

function chonChipCTSP(btn) {
  btn.parentElement
    .querySelectorAll(".ctsp-chip")
    .forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
}

function chonSoSao(sao) {
  saoDangChon = sao;
  const spans = document.querySelectorAll("#khungChonSao span");
  spans.forEach((sp, idx) => sp.classList.toggle("active", idx < sao));
}

function guiDanhGiaSP(e, spId) {
  e.preventDefault();
  const author = document.getElementById("dgTenKhach").value.trim();
  const comment = document.getElementById("dgNoiDung").value.trim();
  if (!author || !comment) return;

  luuDanhGiaMoi(spId, {
    id: Date.now(),
    author,
    rating: saoDangChon,
    date: new Date().toLocaleDateString("vi-VN"),
    comment,
  });

  if (typeof hienThongBao === "function") {
    hienThongBao("Cảm ơn bạn đã gửi đánh giá!");
  }
  moChiTietSanPham(spId);
}

function themVaoGioTuChiTiet(spId) {
  if (!yeuCauDangNhapDeMua()) return;
  if (typeof themVaoGio === "function") {
    themVaoGio(spId);
  }
}

function muaNgayTuChiTiet(spId) {
  if (!yeuCauDangNhapDeMua()) return;
  if (typeof themVaoGio === "function") {
    themVaoGio(spId);
  }
  dongChiTietSanPham();
  if (typeof moGioHang === "function") moGioHang();
}

// ============================================================
// TỰ ĐỘNG BẮT SỰ KIỆN CLICK VÀO THẺ SẢN PHẨM TRÊN TRANG CHỦ
// ============================================================
document.addEventListener("click", function (e) {
  if (e.target.closest("button")) return;

  const card = e.target.closest(".product-card");
  if (!card) return;

  const tieuDeEl = card.querySelector("h3, h4, .product-name, .product-title");
  if (!tieuDeEl || !Array.isArray(Kho.sanPham)) return;

  const ten = tieuDeEl.textContent.trim();
  const sp = Kho.sanPham.find((p) => p.name.trim() === ten);
  if (sp) moChiTietSanPham(sp.id);
});

// Đóng bằng phím ESC (ưu tiên đóng popup yêu cầu đăng nhập trước)
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  if (document.getElementById("modalYeuCauDangNhap")) {
    dongModalYeuCauDangNhap();
  } else {
    dongChiTietSanPham();
  }
});
