// ============================================================
// KIỂM TRA & CHẶN VƯỢT QUÁ SỐ LƯỢNG TỒN KHO (MUA HÀNG & XUẤT KHO)
// ============================================================

function escapeHtmlTonKho(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layDanhSachSanPhamKho() {
  if (typeof Kho !== "undefined" && Array.isArray(Kho.sanPham)) {
    return Kho.sanPham;
  }
  return [];
}

function timSanPhamTrongKho(spId) {
  return (
    layDanhSachSanPhamKho().find((p) => String(p.id) === String(spId)) || null
  );
}

function layGioHangHienTai() {
  if (typeof Kho !== "undefined" && Array.isArray(Kho.gioHang)) {
    return Kho.gioHang;
  }
  try {
    if (typeof gioHang !== "undefined" && Array.isArray(gioHang)) {
      return gioHang;
    }
  } catch (e) {}
  try {
    const tuStorage = JSON.parse(localStorage.getItem("tp_cart") || "[]");
    if (Array.isArray(tuStorage)) return tuStorage;
  } catch (e) {}
  return [];
}

function laySoLuongTrongGio(spId) {
  return layGioHangHienTai().reduce((tong, item) => {
    const idItem = item.id ?? item.productId;
    if (String(idItem) === String(spId)) {
      return tong + (Number(item.qty ?? item.quantity ?? 1) || 0);
    }
    return tong;
  }, 0);
}

// Hỗ trợ cả hàm truyền productId lẫn hàm truyền index trong mảng giỏ hàng
function xacDinhSanPhamGioHang(idHoacIndex) {
  const cart = layGioHangHienTai();
  const spTheoId = timSanPhamTrongKho(idHoacIndex);
  if (spTheoId && laySoLuongTrongGio(spTheoId.id) > 0) {
    return spTheoId;
  }
  const idx = Number(idHoacIndex);
  if (Number.isInteger(idx) && idx >= 0 && idx < cart.length) {
    const item = cart[idx];
    const spTheoIndex = timSanPhamTrongKho(item.id ?? item.productId);
    if (spTheoIndex) return spTheoIndex;
  }
  return spTheoId;
}

// ============================================================
// GIAO DIỆN HỘP THOẠI BÁO LỖI TỒN KHO
// ============================================================

function napCssCanhBaoTonKho() {
  if (document.getElementById("cssCanhBaoTonKho")) return;
  const style = document.createElement("style");
  style.id = "cssCanhBaoTonKho";
  style.textContent = `
    .kttk-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px); z-index: 10002; display: flex;
      justify-content: center; align-items: center; padding: 16px;
    }
    .kttk-box {
      background: #fff; width: 100%; max-width: 440px; border-radius: 16px;
      padding: 26px 24px; text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    }
    .kttk-icon {
      width: 58px; height: 58px; border-radius: 50%; background: #fef2f2;
      color: #dc2626; font-size: 1.75rem; display: flex; align-items: center;
      justify-content: center; margin: 0 auto 12px;
    }
    .kttk-title {
      font-size: 1.18rem; font-weight: 800; color: #991b1b; margin: 0 0 10px;
    }
    .kttk-desc {
      font-size: 0.92rem; color: #334155; line-height: 1.55; margin: 0 0 20px;
    }
    .kttk-list {
      text-align: left; background: #fef2f2; border: 1px solid #fecaca;
      border-radius: 10px; padding: 10px 14px 10px 28px; margin: 10px 0 0;
      font-size: 0.87rem; color: #7f1d1d; display: flex; flex-direction: column; gap: 6px;
    }
    .kttk-btn {
      background: linear-gradient(135deg, #dc2626, #b91c1c); color: #fff;
      border: none; padding: 11px 28px; border-radius: 10px;
      font-weight: 700; font-size: 0.94rem; cursor: pointer; width: 100%;
    }
    .kttk-btn:hover { opacity: 0.92; }
  `;
  document.head.appendChild(style);
}

function dongModalLoiTonKho() {
  const modal = document.getElementById("modalLoiTonKho");
  if (modal) modal.remove();
  if (
    !document.getElementById("modalChiTietSP") &&
    !document.getElementById("modalYeuCauDangNhap")
  ) {
    document.body.style.overflow = "";
  }
}

function hienLoiTonKho(tieuDe, noiDungHtml, thongBaoNgan) {
  if (typeof hienThongBao === "function" && thongBaoNgan) {
    hienThongBao(thongBaoNgan);
  }

  napCssCanhBaoTonKho();
  const cu = document.getElementById("modalLoiTonKho");
  if (cu) cu.remove();

  const overlay = document.createElement("div");
  overlay.id = "modalLoiTonKho";
  overlay.className = "kttk-overlay";
  overlay.onclick = (e) => {
    if (e.target === overlay) dongModalLoiTonKho();
  };

  overlay.innerHTML = `
    <div class="kttk-box">
      <div class="kttk-icon">⚠️</div>
      <h3 class="kttk-title">${escapeHtmlTonKho(tieuDe)}</h3>
      <div class="kttk-desc">${noiDungHtml}</div>
      <button type="button" class="kttk-btn" onclick="dongModalLoiTonKho()">Đã hiểu</button>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
}

// ============================================================
// HÀM KIỂM TRA DÙNG CHUNG (GỌI ĐƯỢC TRỰC TIẾP TỪ quan-ly-kho.js)
// ============================================================

function kiemTraSoLuongTonKho(spId, soLuongMuon, tuyChon = {}) {
  const {
    tinhCaGioHang = false,
    nhanHanhDong = "mua",
    imLang = false,
  } = tuyChon;

  const sp = timSanPhamTrongKho(spId);
  if (!sp) {
    if (!imLang) {
      hienLoiTonKho(
        "Không tìm thấy sản phẩm",
        "Sản phẩm này không còn tồn tại trong dữ liệu kho hàng.",
        "Không tìm thấy sản phẩm trong kho!",
      );
    }
    return { hopLe: false, tonKho: 0, sp: null };
  }

  const tonKho = Math.max(0, Number(sp.stock) || 0);
  const sl = Number(soLuongMuon);
  const tenSP = escapeHtmlTonKho(sp.name);

  if (!Number.isFinite(sl) || sl <= 0 || !Number.isInteger(sl)) {
    if (!imLang) {
      hienLoiTonKho(
        "Số lượng không hợp lệ",
        `Vui lòng nhập số lượng nguyên lớn hơn <b>0</b> cho sản phẩm <b>${tenSP}</b>.`,
        "Số lượng phải là số nguyên lớn hơn 0!",
      );
    }
    return { hopLe: false, tonKho, sp };
  }

  if (tonKho <= 0) {
    if (!imLang) {
      hienLoiTonKho(
        "Sản phẩm đã hết hàng",
        `Sản phẩm <b>${tenSP}</b> hiện đã <b>hết hàng trong kho</b> (còn 0 máy). Không thể ${escapeHtmlTonKho(nhanHanhDong)} thêm.`,
        `${sp.name} đã hết hàng trong kho!`,
      );
    }
    return { hopLe: false, tonKho, sp };
  }

  const slTrongGio = tinhCaGioHang ? laySoLuongTrongGio(sp.id) : 0;
  const tongCan = slTrongGio + sl;

  if (tongCan > tonKho) {
    if (!imLang) {
      const chiTietGio =
        tinhCaGioHang && slTrongGio > 0
          ? `<br/>Trong giỏ hiện đã có <b>${slTrongGio}</b> máy, bạn chọn thêm <b>${sl}</b> máy (tổng <b>${tongCan}</b> máy).`
          : `<br/>Bạn đang yêu cầu ${escapeHtmlTonKho(nhanHanhDong)} <b>${sl}</b> máy.`;

      hienLoiTonKho(
        "Vượt quá số lượng trong kho",
        `Sản phẩm <b>${tenSP}</b> chỉ còn <b>${tonKho}</b> máy trong kho.${chiTietGio}<br/>Vui lòng chỉ ${escapeHtmlTonKho(nhanHanhDong)} tối đa <b>${tonKho}</b> máy!`,
        `Không đủ hàng! ${sp.name} chỉ còn ${tonKho} máy trong kho.`,
      );
    }
    return { hopLe: false, tonKho, sp };
  }

  return { hopLe: true, tonKho, sp };
}

function kiemTraToanBoGioHang() {
  const cart = layGioHangHienTai();
  if (!cart.length) return true;

  // Gom tổng số lượng theo từng mã sản phẩm
  const nhomTheoSP = new Map();
  cart.forEach((item) => {
    const id = item.id ?? item.productId;
    const qty = Number(item.qty ?? item.quantity ?? 1) || 0;
    const khoa = String(id);
    nhomTheoSP.set(khoa, {
      id,
      name: item.name || "",
      qty: (nhomTheoSP.get(khoa)?.qty || 0) + qty,
    });
  });

  const dsLoi = [];
  nhomTheoSP.forEach((muc) => {
    const kq = kiemTraSoLuongTonKho(muc.id, muc.qty, {
      tinhCaGioHang: false,
      imLang: true,
    });
    if (!kq.hopLe) {
      const ten = escapeHtmlTonKho(kq.sp?.name || muc.name || `SP #${muc.id}`);
      if (!kq.sp) {
        dsLoi.push(`<li><b>${ten}</b>: không còn tồn tại trong kho.</li>`);
      } else if (kq.tonKho <= 0) {
        dsLoi.push(`<li><b>${ten}</b>: đã hết hàng (còn 0 máy).</li>`);
      } else {
        dsLoi.push(
          `<li><b>${ten}</b>: đang chọn <b>${muc.qty}</b> máy, trong kho chỉ còn <b>${kq.tonKho}</b> máy.</li>`,
        );
      }
    }
  });

  if (dsLoi.length > 0) {
    hienLoiTonKho(
      "Số lượng vượt quá tồn kho",
      `Không thể tiếp tục vì một số sản phẩm vượt quá số lượng hiện có trong kho:<ul class="kttk-list">${dsLoi.join("")}</ul>`,
      "Có sản phẩm vượt quá số lượng trong kho!",
    );
    return false;
  }

  return true;
}

// ============================================================
// TỰ ĐỘNG BỌC BẢO VỆ CÁC HÀM MUA HÀNG, GIỎ HÀNG & XUẤT KHO
// ============================================================

function bocHamBaoVeTonKho() {
  // 1. Bọc hàm thêm vào giỏ (chạy sau kiểm tra đăng nhập)
  if (
    typeof window.themVaoGio === "function" &&
    !window.themVaoGio.__daBaoVeTonKho
  ) {
    const hamGoc = window.themVaoGio;
    const hamMoi = function (...args) {
      if (typeof window.daDangNhap === "function" && !window.daDangNhap()) {
        return hamGoc.apply(this, args);
      }
      const spId = args[0];
      const slThem = args.length >= 2 ? Number(args[1]) : 1;
      const kq = kiemTraSoLuongTonKho(spId, slThem, {
        tinhCaGioHang: true,
        nhanHanhDong: "mua",
      });
      if (!kq.hopLe) return false;
      const res = hamGoc.apply(this, args);
      return res === false ? false : true;
    };
    hamMoi.__daBaoVeTonKho = true;
    window.themVaoGio = hamMoi;
  }

  // 2. Bọc nút Mua ngay trong modal chi tiết để không tự đóng modal khi vượt tồn kho
  if (
    typeof window.muaNgayTuChiTiet === "function" &&
    !window.muaNgayTuChiTiet.__daBaoVeTonKho
  ) {
    const hamMoi = function (spId) {
      if (
        typeof window.yeuCauDangNhapDeMua === "function" &&
        !window.yeuCauDangNhapDeMua()
      ) {
        return false;
      }
      if (typeof window.themVaoGio === "function") {
        const ok = window.themVaoGio(spId);
        if (ok === false) return false;
      }
      if (typeof window.dongChiTietSanPham === "function") {
        window.dongChiTietSanPham();
      }
      if (typeof window.moGioHang === "function") {
        window.moGioHang();
      }
      return true;
    };
    hamMoi.__daBaoVeTonKho = true;
    window.muaNgayTuChiTiet = hamMoi;
  }

  // 3. Bọc các hàm tăng / cập nhật số lượng trong giỏ hàng
  const hamTangSL = ["tangSoLuong", "congSoLuong", "tangSoLuongGio"];
  hamTangSL.forEach((tenHam) => {
    const hamGoc = window[tenHam];
    if (typeof hamGoc !== "function" || hamGoc.__daBaoVeTonKho) return;
    const hamMoi = function (...args) {
      const sp = xacDinhSanPhamGioHang(args[0]);
      if (sp) {
        const kq = kiemTraSoLuongTonKho(sp.id, 1, {
          tinhCaGioHang: true,
          nhanHanhDong: "mua",
        });
        if (!kq.hopLe) return false;
      }
      return hamGoc.apply(this, args);
    };
    hamMoi.__daBaoVeTonKho = true;
    window[tenHam] = hamMoi;
  });

  const hamCapNhatSL = [
    "capNhatSoLuong",
    "doiSoLuong",
    "thayDoiSoLuong",
    "suaSoLuongGio",
    "capNhatSoLuongGio",
  ];
  hamCapNhatSL.forEach((tenHam) => {
    const hamGoc = window[tenHam];
    if (typeof hamGoc !== "function" || hamGoc.__daBaoVeTonKho) return;
    const hamMoi = function (...args) {
      const sp = xacDinhSanPhamGioHang(args[0]);
      const giaTri = Number(args[1]);

      if (sp && args.length >= 2) {
        if (giaTri < 0 || giaTri === 0) {
          return hamGoc.apply(this, args);
        }
        const evTarget = window.event?.target;
        const laNutCong =
          evTarget?.closest?.("button")?.textContent?.trim() === "+";
        const tenLaDelta =
          tenHam.toLowerCase().includes("doi") ||
          tenHam.toLowerCase().includes("thaydoi");
        const tinhLaCongThem = giaTri === 1 && (laNutCong || tenLaDelta);

        const kq = kiemTraSoLuongTonKho(sp.id, giaTri, {
          tinhCaGioHang: tinhLaCongThem,
          nhanHanhDong: "mua",
        });
        if (!kq.hopLe) {
          // Nếu nhập trực tiếp vào ô input vượt tồn kho thì trả lại giá trị hợp lệ
          if (evTarget && evTarget.tagName === "INPUT") {
            evTarget.value = kq.tonKho > 0 ? kq.tonKho : 1;
          }
          return false;
        }
      }
      return hamGoc.apply(this, args);
    };
    hamMoi.__daBaoVeTonKho = true;
    window[tenHam] = hamMoi;
  });

  // 4. Bọc bước thanh toán & đặt hàng (kiểm tra lại toàn bộ giỏ với tồn kho hiện tại)
  const hamDatHang = [
    "moThanhToan",
    "hienThiThanhToan",
    "datHang",
    "xuLyDatHang",
    "xacNhanDatHang",
  ];
  hamDatHang.forEach((tenHam) => {
    const hamGoc = window[tenHam];
    if (typeof hamGoc !== "function" || hamGoc.__daBaoVeTonKho) return;
    const hamMoi = function (...args) {
      if (typeof window.daDangNhap === "function" && !window.daDangNhap()) {
        return hamGoc.apply(this, args);
      }
      if (!kiemTraToanBoGioHang()) return false;
      return hamGoc.apply(this, args);
    };
    hamMoi.__daBaoVeTonKho = true;
    window[tenHam] = hamMoi;
  });

  // 5. Bọc các hàm XUẤT KHO bên Quản lý kho (không chạm tới hàm Nhập kho)
  const hamXuatKho = [
    "xuatKho",
    "xuLyXuatKho",
    "luuPhieuXuat",
    "taoPhieuXuat",
    "xuatHang",
    "truTonKho",
  ];
  hamXuatKho.forEach((tenHam) => {
    const hamGoc = window[tenHam];
    if (typeof hamGoc !== "function" || hamGoc.__daBaoVeTonKho) return;
    const hamMoi = function (...args) {
      if (args.length >= 2) {
        const kq = kiemTraSoLuongTonKho(args[0], args[1], {
          tinhCaGioHang: false,
          nhanHanhDong: "xuất kho",
        });
        if (!kq.hopLe) return false;
      }
      return hamGoc.apply(this, args);
    };
    hamMoi.__daBaoVeTonKho = true;
    window[tenHam] = hamMoi;
  });
}

bocHamBaoVeTonKho();
document.addEventListener("DOMContentLoaded", bocHamBaoVeTonKho);
window.addEventListener("load", bocHamBaoVeTonKho);

// Phím ESC đóng popup báo lỗi tồn kho trước tiên
document.addEventListener(
  "keydown",
  function (e) {
    if (e.key === "Escape" && document.getElementById("modalLoiTonKho")) {
      e.stopPropagation();
      dongModalLoiTonKho();
    }
  },
  true,
);
