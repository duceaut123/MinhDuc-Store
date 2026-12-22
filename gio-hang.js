// ============================================================
// GIỎ HÀNG, CHỌN MÃ GIẢM GIÁ THU GỌN, THANH TOÁN & ĐƠN CỦA TÔI
// ============================================================

// ===== SỬA THÔNG TIN & ẢNH QR CỦA BẠN Ở ĐÂY =====
const _GH_CAU_HINH_QR = {
  qrBank: "img/qr.png", // Đường dẫn ảnh QR ngân hàng (hoặc link https://...)

  bankName: "Tên ngân hàng của bạn",
  accountNo: "Số tài khoản của bạn",
  accountName: "TÊN CHỦ TÀI KHOẢN",
};

let maVoucherDangAp = "";
let moDanhSachVoucherGio = false;
let hienThemVoucherGio = false;
let _nhapThanhToanGio = null;
let _userKeyNhapGio = "";
let _tongThanhToanHienTaiGio = 0;

const _GH_PHUONG_THUC_TT = [
  {
    key: "cod",
    label: "💵 Thanh toán khi nhận hàng (COD)",
    desc: "Kiểm tra hàng rồi thanh toán tiền mặt cho shipper.",
  },
  {
    key: "bank",
    label: "🏦 Chuyển khoản ngân hàng (QR / STK)",
    desc: "Chuyển khoản nhanh 24/7 — hiển thị mã QR và thông tin tài khoản bên dưới.",
  },
];

function _ghChuanHoaSdt(sdt) {
  return String(sdt || "")
    .replace(/\D/g, "")
    .slice(0, 10);
}

function _ghHopLeSdt10So(sdt) {
  return /^0\d{9}$/.test(_ghChuanHoaSdt(sdt));
}

function _ghCapNhatTrangThaiSdt(hienLoiKhiTrong = false) {
  const el = document.getElementById("ghSdt");
  const msgEl = document.getElementById("loiGhSdt");
  if (!el) return false;

  const val = _ghChuanHoaSdt(el.value);
  const hopLe = _ghHopLeSdt10So(val);

  if (!val) {
    el.setCustomValidity("Vui lòng nhập số điện thoại gồm 10 chữ số.");
    el.style.borderColor = hienLoiKhiTrong ? "#dc2626" : "#cbd5e1";
    if (msgEl) {
      msgEl.style.color = hienLoiKhiTrong ? "#dc2626" : "#64748b";
      msgEl.textContent = hienLoiKhiTrong
        ? "Vui lòng nhập số điện thoại (10 chữ số, bắt đầu bằng số 0)."
        : "Bắt buộc nhập đúng 10 chữ số, bắt đầu bằng số 0.";
    }
    return false;
  }

  if (hopLe) {
    el.setCustomValidity("");
    el.style.borderColor = "#16a34a";
    if (msgEl) {
      msgEl.style.color = "#16a34a";
      msgEl.textContent = "✓ Số điện thoại hợp lệ (10 số)";
    }
    return true;
  }

  if (!val.startsWith("0")) {
    el.setCustomValidity("Số điện thoại phải bắt đầu bằng số 0.");
    el.style.borderColor = "#dc2626";
    if (msgEl) {
      msgEl.style.color = "#dc2626";
      msgEl.textContent = `SĐT phải bắt đầu bằng số 0 (hiện tại: ${val.length}/10 số).`;
    }
    return false;
  }

  el.setCustomValidity("Số điện thoại phải gồm đúng 10 chữ số.");
  el.style.borderColor = "#dc2626";
  if (msgEl) {
    msgEl.style.color = "#dc2626";
    msgEl.textContent = `SĐT phải gồm đúng 10 chữ số (hiện tại: ${val.length}/10).`;
  }
  return false;
}

function _ghXuLyNhapSdtGio(el) {
  if (el) {
    const sach = _ghChuanHoaSdt(el.value);
    if (el.value !== sach) el.value = sach;
  }
  _ghCapNhatTrangThaiSdt(true);
  const pttt = document.querySelector('input[name="ghPTTT"]:checked')?.value;
  if (pttt === "bank") {
    const infoBox = document.getElementById("khungThongTinPTTT");
    if (infoBox) {
      infoBox.innerHTML = _ghTaoKhungThongTinPTTT(
        "bank",
        _tongThanhToanHienTaiGio,
        el ? el.value : "",
      );
    }
  }
}

function _ghLayNhanPTTT(key) {
  const chuan = key === "bank" ? "bank" : "cod";
  return (
    _GH_PHUONG_THUC_TT.find((x) => x.key === chuan)?.label ||
    "💵 Thanh toán khi nhận hàng (COD)"
  );
}

function _ghAnhMacDinh() {
  return typeof ANH_MAC_DINH !== "undefined" ? ANH_MAC_DINH : "";
}

function _ghMangAnToan(key, fallback = []) {
  const data = docStorage(key, fallback);
  return Array.isArray(data) ? data : [];
}

function _ghLayTrangThaiVC(v) {
  if (!v || typeof v !== "object") {
    return { key: "paused", label: "Không hợp lệ", badge: "badge-muted" };
  }
  if (typeof layTrangThaiVoucher === "function") return layTrangThaiVoucher(v);
  if (v.active === false) {
    return { key: "paused", label: "Tạm dừng", badge: "badge-muted" };
  }
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const qty = Number(v.quantity) || 0;
  const used = Number(v.used) || 0;
  if (v.startDate && today < v.startDate) {
    return { key: "upcoming", label: "Sắp diễn ra", badge: "badge-warn" };
  }
  if (v.endDate && today > v.endDate) {
    return { key: "expired", label: "Hết hạn", badge: "badge-danger" };
  }
  if (qty > 0 && used >= qty) {
    return { key: "out", label: "Hết lượt", badge: "badge-danger" };
  }
  return { key: "active", label: "Đang chạy", badge: "badge-ok" };
}

function _ghCoTheHuyDon(don) {
  if (typeof coTheHuyDon === "function") return coTheHuyDon(don);
  return Boolean(don && don.status === "Chờ xử lý");
}

function _ghTaoKhungThongTinPTTT(pttt, tongTien, sdt = "") {
  const c = _GH_CAU_HINH_QR;
  const soTien = Math.max(0, Math.round(Number(tongTien) || 0));
  const sdtSach = _ghChuanHoaSdt(sdt);
  const nd = `TECHPHONE ${sdtSach || "SDT"}`;

  if (pttt === "bank") {
    const qrSrc = String(c.qrBank || "").trim();
    return `
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:9px;padding:12px;font-size:0.81rem;color:#1e3a8a;line-height:1.5;display:flex;flex-direction:column;align-items:center;gap:8px;">
        ${
          qrSrc
            ? `<img src="${escapeHtml(qrSrc)}" alt="Mã QR chuyển khoản" style="width:220px;max-width:100%;height:auto;border-radius:10px;border:1px solid #cbd5e1;background:#fff;padding:6px;" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';" />
               <div style="display:none;color:#b91c1c;font-size:0.78rem;text-align:center;">
                 ⚠️ Không tìm thấy ảnh <code>${escapeHtml(qrSrc)}</code> — kiểm tra lại thư mục, tên file và đuôi (.png / .jpg).
               </div>`
            : ""
        }
        <div style="width:100%;">
          • Ngân hàng: <b>${escapeHtml(c.bankName)}</b> • STK: <b>${escapeHtml(c.accountNo)}</b><br/>
          • Chủ TK: <b>${escapeHtml(c.accountName)}</b><br/>
          • Số tiền: <b style="color:#dc2626;">${dinhDangTien(soTien)}</b><br/>
          • Nội dung CK: <b>${escapeHtml(nd)}</b>
        </div>
      </div>
    `;
  }

  return `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:8px 12px;font-size:0.8rem;color:#475569;">
      Quý khách kiểm tra máy và thanh toán tiền mặt <b style="color:#0f172a;">${dinhDangTien(soTien)}</b> trực tiếp khi nhận hàng.
    </div>
  `;
}

function _ghLuuTamFormGio() {
  const ten = document.getElementById("ghTen");
  const sdt = document.getElementById("ghSdt");
  const diaChi = document.getElementById("ghDiaChi");
  const ghiChu = document.getElementById("ghGhiChu");
  const pttt = document.querySelector('input[name="ghPTTT"]:checked');
  if (!ten && !sdt && !diaChi && !ghiChu && !pttt) return;

  _userKeyNhapGio = Kho.nguoiDungHienTai?.username || "guest";
  const ptttVal = pttt ? pttt.value : _nhapThanhToanGio?.pttt || "cod";
  _nhapThanhToanGio = {
    ten: ten ? ten.value : "",
    sdt: sdt ? _ghChuanHoaSdt(sdt.value) : "",
    diaChi: diaChi ? diaChi.value : "",
    ghiChu: ghiChu ? ghiChu.value : "",
    pttt: ptttVal === "bank" ? "bank" : "cod",
  };
}

function chonPhuongThucThanhToanGio(loai) {
  const chuan = loai === "bank" ? "bank" : "cod";
  _ghLuuTamFormGio();
  if (!_nhapThanhToanGio) {
    _nhapThanhToanGio = {
      ten: "",
      sdt: "",
      diaChi: "",
      ghiChu: "",
      pttt: chuan,
    };
  } else {
    _nhapThanhToanGio.pttt = chuan;
  }

  document.querySelectorAll(".gh-pttt-opt").forEach((el) => {
    const chon = el.dataset.pttt === chuan;
    el.style.borderColor = chon ? "#2563eb" : "#cbd5e1";
    el.style.background = chon ? "#eff6ff" : "#fff";
  });

  const infoBox = document.getElementById("khungThongTinPTTT");
  if (infoBox) {
    const sdt = document.getElementById("ghSdt")?.value || "";
    infoBox.innerHTML = _ghTaoKhungThongTinPTTT(
      chuan,
      _tongThanhToanHienTaiGio,
      sdt,
    );
  }
}

function capNhatBadgeGio() {
  const el = document.getElementById("soLuongGio");
  if (!el) return;
  Kho.gioHang = _ghMangAnToan("tp_cart", Kho.gioHang);
  el.textContent = Kho.gioHang.reduce(
    (t, i) => t + Math.max(0, Number(i?.qty) || 0),
    0,
  );
}

function themVaoGio(spId, moSau = false) {
  Kho.sanPham = _ghMangAnToan("tp_products", Kho.sanPham);
  Kho.gioHang = _ghMangAnToan("tp_cart", Kho.gioHang);
  const sp = Kho.sanPham.find((x) => String(x.id) === String(spId));
  if (!sp) return hienThongBao("Không tìm thấy sản phẩm!");
  const ton = Math.max(0, Number(sp.stock) || 0);
  if (ton <= 0) return hienThongBao("Sản phẩm đã hết hàng!");

  const item = Kho.gioHang.find((x) => String(x.productId) === String(sp.id));
  if (item) {
    if ((Number(item.qty) || 0) + 1 > ton) {
      return hienThongBao(`Kho chỉ còn ${ton} máy "${sp.name}"!`);
    }
    item.qty = (Number(item.qty) || 0) + 1;
  } else {
    Kho.gioHang.push({ productId: sp.id, qty: 1 });
  }
  luuDuLieu("tp_cart", Kho.gioHang);
  capNhatBadgeGio();
  if (moSau) moGioHang();
  else hienThongBao(`Đã thêm "${sp.name}" vào giỏ!`);
}

function muaNgay(spId) {
  themVaoGio(spId, true);
}

function doiSoLuongGio(spId, buoc) {
  _ghLuuTamFormGio();
  Kho.sanPham = _ghMangAnToan("tp_products", Kho.sanPham);
  Kho.gioHang = _ghMangAnToan("tp_cart", Kho.gioHang);

  const item = Kho.gioHang.find((x) => String(x.productId) === String(spId));
  const sp = Kho.sanPham.find((x) => String(x.id) === String(spId));
  if (!item) return;

  const ton = Math.max(0, Number(sp?.stock) || 0);
  const moi = (Number(item.qty) || 0) + buoc;
  if (moi <= 0) {
    Kho.gioHang = Kho.gioHang.filter(
      (x) => String(x.productId) !== String(spId),
    );
  } else if (moi > ton) {
    return hienThongBao(`Kho chỉ còn ${ton} máy!`);
  } else {
    item.qty = moi;
  }

  luuDuLieu("tp_cart", Kho.gioHang);
  capNhatBadgeGio();
  moGioHang();
}

function tinhGiamVoucher(codeRaw, tamTinh) {
  const code = String(codeRaw || "")
    .trim()
    .toUpperCase();
  if (!code) return { ok: true, discount: 0, voucher: null, msg: "" };

  Kho.maGiamGia = _ghMangAnToan("tp_vouchers", Kho.maGiamGia);
  const v = Kho.maGiamGia.find(
    (x) => x && String(x.code || "").toUpperCase() === code,
  );
  if (!v) {
    return {
      ok: false,
      discount: 0,
      voucher: null,
      msg: "Mã giảm giá không tồn tại!",
    };
  }

  const tt = _ghLayTrangThaiVC(v);
  if (tt.key !== "active") {
    return {
      ok: false,
      discount: 0,
      voucher: null,
      msg: `Mã ${code} hiện không khả dụng (${tt.label}).`,
    };
  }
  if (tamTinh < (Number(v.minOrder) || 0)) {
    return {
      ok: false,
      discount: 0,
      voucher: null,
      msg: `Đơn tối thiểu ${dinhDangTien(v.minOrder)} để dùng mã ${code}.`,
    };
  }

  let giam =
    v.type === "percent"
      ? Math.round((tamTinh * (Number(v.value) || 0)) / 100)
      : Number(v.value) || 0;
  const max = Number(v.maxDiscount) || 0;
  if (v.type === "percent" && max > 0) giam = Math.min(giam, max);
  giam = Math.min(Math.max(0, giam), tamTinh);

  return {
    ok: true,
    discount: giam,
    voucher: v,
    msg: `Đã áp mã ${code}: giảm ${dinhDangTien(giam)}`,
  };
}

function layDanhSachVoucherChoGio(tamTinh) {
  Kho.maGiamGia = _ghMangAnToan("tp_vouchers", Kho.maGiamGia);
  // Chỉ lấy mã đang chạy và được Admin bật hiển thị trong giỏ (showInCart !== false)
  return Kho.maGiamGia
    .filter(
      (v) =>
        v && _ghLayTrangThaiVC(v).key === "active" && v.showInCart !== false,
    )
    .map((v) => ({
      v,
      duDieuKien: tamTinh >= (Number(v.minOrder) || 0),
      thieu: Math.max(0, (Number(v.minOrder) || 0) - tamTinh),
    }))
    .sort(
      (a, b) =>
        Number(b.duDieuKien) - Number(a.duDieuKien) ||
        (Number(a.v.minOrder) || 0) - (Number(b.v.minOrder) || 0),
    );
}

function moGioHang() {
  Kho.sanPham = _ghMangAnToan("tp_products", Kho.sanPham);
  Kho.gioHang = _ghMangAnToan("tp_cart", Kho.gioHang);

  // Tự dọn các SP đã bị xóa khỏi cửa hàng để badge và giỏ luôn khớp
  const items = Kho.gioHang
    .map((c) => ({
      ...c,
      qty: Math.max(1, Number(c?.qty) || 1),
      sp: Kho.sanPham.find((p) => String(p.id) === String(c?.productId)),
    }))
    .filter((x) => x.sp);

  if (items.length !== Kho.gioHang.length) {
    Kho.gioHang = items.map((x) => ({ productId: x.sp.id, qty: x.qty }));
    luuDuLieu("tp_cart", Kho.gioHang);
    capNhatBadgeGio();
  }

  if (!items.length) {
    moDanhSachVoucherGio = false;
    hienThemVoucherGio = false;
    _nhapThanhToanGio = null;
    return moModal(
      "🛒 Giỏ hàng của bạn",
      `<p class="muted" style="text-align:center;margin:20px 0;">Giỏ hàng đang trống. Hãy chọn thêm sản phẩm nhé!</p>`,
      `<button type="button" class="btn btn-primary" onclick="dongModal()">Tiếp tục mua sắm</button>`,
    );
  }

  const tamTinh = items.reduce(
    (t, i) => t + (Number(i.sp.price) || 0) * i.qty,
    0,
  );
  const kqVC = tinhGiamVoucher(maVoucherDangAp, tamTinh);
  const thanhTien = Math.max(0, tamTinh - kqVC.discount);
  _tongThanhToanHienTaiGio = thanhTien;

  const dsVoucher = layDanhSachVoucherChoGio(tamTinh);
  const soDuDK = dsVoucher.filter((x) => x.duDieuKien).length;
  const dsHien = hienThemVoucherGio ? dsVoucher : dsVoucher.slice(0, 2);

  const user = Kho.nguoiDungHienTai;
  const curUserKey = user?.username || "guest";
  if (_userKeyNhapGio && _userKeyNhapGio !== curUserKey) {
    _nhapThanhToanGio = null;
  }

  const tenMacDinh = _nhapThanhToanGio?.ten ?? user?.fullname ?? "";
  const sdtTuUser =
    user?.phone && user.phone !== "—" ? _ghChuanHoaSdt(user.phone) : "";
  const sdtMacDinh =
    _nhapThanhToanGio?.sdt !== undefined
      ? _ghChuanHoaSdt(_nhapThanhToanGio.sdt)
      : sdtTuUser;
  const diaChiMacDinh = _nhapThanhToanGio?.diaChi ?? user?.address ?? "";
  const ghiChuMacDinh = _nhapThanhToanGio?.ghiChu ?? "";
  const ptttChon = _nhapThanhToanGio?.pttt === "bank" ? "bank" : "cod";

  const html = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <div style="flex-shrink:0;max-height:240px;overflow-y:auto;padding-right:2px;">
        ${items
          .map((i) => {
            const ton = Math.max(0, Number(i.sp.stock) || 0);
            const vuotTon = i.qty > ton;
            return `
          <div class="cart-row">
            <img src="${escapeHtml(i.sp.image || _ghAnhMacDinh())}" data-brand="${escapeHtml(i.sp.brand)}" onerror="xuLyLoiAnh(this)" />
            <div style="flex:1;min-width:0;">
              <b>${escapeHtml(i.sp.name)}</b>
              <div style="color:#dc2626;font-weight:700;font-size:0.88rem;">${dinhDangTien(i.sp.price)}</div>
              ${vuotTon ? `<div style="color:#dc2626;font-size:0.74rem;font-weight:600;">⚠️ Chỉ còn ${ton} máy trong kho</div>` : ""}
            </div>
            <div class="cart-qty">
              <button type="button" data-id="${escapeHtml(i.productId)}" onclick="doiSoLuongGio(this.dataset.id, -1)">−</button>
              <b>${i.qty}</b>
              <button type="button" data-id="${escapeHtml(i.productId)}" onclick="doiSoLuongGio(this.dataset.id, 1)">+</button>
            </div>
          </div>`;
          })
          .join("")}
      </div>

      <div style="flex-shrink:0;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;gap:8px;">
          <input id="oMaGiamGia" value="${escapeHtml(maVoucherDangAp)}" placeholder="Nhập hoặc chọn mã giảm giá..." onkeydown="if(event.key==='Enter'){event.preventDefault();apDungVoucherGio();}" style="flex:1;padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;text-transform:uppercase;" />
          <button type="button" class="btn btn-outline" onclick="apDungVoucherGio()">Áp dụng</button>
          ${maVoucherDangAp ? `<button type="button" class="btn btn-outline" onclick="boChonVoucherGio()">Bỏ</button>` : ""}
        </div>

        ${
          dsVoucher.length
            ? `
          <button type="button" class="vc-picker-toggle" onclick="_ghLuuTamFormGio();moDanhSachVoucherGio=!moDanhSachVoucherGio;moGioHang();">
            <span>🎟️ Chọn mã giảm giá (${soDuDK}/${dsVoucher.length} mã dùng được ngay)</span>
            <span>${moDanhSachVoucherGio ? "▲ Thu gọn" : "▾ Chọn mã"}</span>
          </button>
          ${
            moDanhSachVoucherGio
              ? `
            <div class="vc-picker-box">
              ${dsHien
                .map(({ v, duDieuKien, thieu }) => {
                  const dangChon =
                    String(v.code || "").toUpperCase() === maVoucherDangAp;
                  return `
                <div class="vc-pick-row ${duDieuKien ? "" : "disabled"}">
                  <div style="font-size:0.82rem;">
                    <div class="vc-pick-code">${escapeHtml(v.code)} — ${v.type === "percent" ? `Giảm ${v.value}%` : `Giảm ${dinhDangTien(v.value)}`}</div>
                    <div class="muted" style="font-size:0.75rem;">Đơn tối thiểu ${dinhDangTien(v.minOrder || 0)}${duDieuKien ? "" : ` • Mua thêm ${dinhDangTien(thieu)}`}</div>
                  </div>
                  <button type="button" class="btn btn-sm ${dangChon ? "btn-primary" : "btn-outline"}" ${duDieuKien ? "" : "disabled"} data-code="${escapeHtml(v.code)}" onclick="chonVoucherTuDanhSach(this.dataset.code)">
                    ${dangChon ? "Đã chọn" : "Chọn"}
                  </button>
                </div>
              `;
                })
                .join("")}
              ${
                dsVoucher.length > 2
                  ? `
                <button type="button" class="btn btn-outline btn-sm" style="align-self:center;" onclick="_ghLuuTamFormGio();hienThemVoucherGio=!hienThemVoucherGio;moGioHang();">
                  ${hienThemVoucherGio ? "Thu gọn bớt" : `Xem thêm ${dsVoucher.length - 2} mã khác`}
                </button>
              `
                  : ""
              }
            </div>
          `
              : ""
          }
        `
            : ""
        }
        ${kqVC.msg ? `<div style="font-size:0.83rem;font-weight:600;color:${kqVC.ok ? "#16a34a" : "#dc2626"};">${escapeHtml(kqVC.msg)}</div>` : ""}
      </div>

      <div class="summary-box" style="flex-shrink:0;">
        <div class="summary-row"><span>Tạm tính</span><b>${dinhDangTien(tamTinh)}</b></div>
        <div class="summary-row"><span>Giảm giá voucher</span><b style="color:#16a34a;">−${dinhDangTien(kqVC.discount)}</b></div>
        <div class="summary-row summary-total"><span>Tổng thanh toán</span><span>${dinhDangTien(thanhTien)}</span></div>
      </div>

      <form id="formDatHang" novalidate onsubmit="datHang(event)" style="flex-shrink:0;display:flex;flex-direction:column;gap:11px;border-top:1px solid #e2e8f0;padding-top:12px;">
        <div style="font-weight:800;font-size:0.95rem;color:#0f172a;">📍 Thông tin nhận hàng</div>
        <div class="form-grid">
          <div class="form-group"><label>Họ tên người nhận *</label><input id="ghTen" required value="${escapeHtml(tenMacDinh)}" /></div>
          <div class="form-group">
            <label>Số điện thoại (10 số) *</label>
            <input id="ghSdt" type="tel" inputmode="numeric" maxlength="16" required placeholder="VD: 0912345678" value="${escapeHtml(sdtMacDinh)}" oninput="_ghXuLyNhapSdtGio(this)" />
            <small id="loiGhSdt" style="display:block;margin-top:3px;font-size:0.75rem;"></small>
          </div>
        </div>
        <div class="form-group"><label>Địa chỉ giao hàng *</label><input id="ghDiaChi" required value="${escapeHtml(diaChiMacDinh)}" placeholder="Số nhà, đường, phường/xã, tỉnh/TP" /></div>
        <div class="form-group"><label>Ghi chú đơn hàng</label><input id="ghGhiChu" value="${escapeHtml(ghiChuMacDinh)}" placeholder="VD: Giao giờ hành chính..." /></div>

        <div style="display:flex;flex-direction:column;gap:7px;">
          <div style="font-weight:800;font-size:0.95rem;color:#0f172a;">💳 Phương thức thanh toán</div>
          ${_GH_PHUONG_THUC_TT
            .map((pt) => {
              const chon = pt.key === ptttChon;
              return `
              <label class="gh-pttt-opt" data-pttt="${pt.key}" style="display:flex;align-items:flex-start;gap:9px;padding:9px 11px;border:1.5px solid ${chon ? "#2563eb" : "#cbd5e1"};background:${chon ? "#eff6ff" : "#fff"};border-radius:10px;cursor:pointer;">
                <input type="radio" name="ghPTTT" value="${pt.key}" ${chon ? "checked" : ""} onchange="chonPhuongThucThanhToanGio('${pt.key}')" style="margin-top:3px;" />
                <div style="font-size:0.84rem;line-height:1.35;">
                  <b>${escapeHtml(pt.label)}</b>
                  <div class="muted" style="font-size:0.75rem;">${escapeHtml(pt.desc)}</div>
                </div>
              </label>
            `;
            })
            .join("")}
          <div id="khungThongTinPTTT">${_ghTaoKhungThongTinPTTT(ptttChon, thanhTien, sdtMacDinh)}</div>
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;font-size:0.95rem;">✅ Xác nhận đặt hàng (${dinhDangTien(thanhTien)})</button>
      </form>
    </div>
  `;

  moModal("🛒 Giỏ hàng & Thanh toán", html, "", true);
  _ghCapNhatTrangThaiSdt(Boolean(sdtMacDinh));
}

function apDungVoucherGio() {
  _ghLuuTamFormGio();
  maVoucherDangAp = (document.getElementById("oMaGiamGia")?.value || "")
    .trim()
    .toUpperCase();
  moGioHang();
}

function chonVoucherTuDanhSach(code) {
  _ghLuuTamFormGio();
  maVoucherDangAp = String(code || "")
    .trim()
    .toUpperCase();
  moDanhSachVoucherGio = false;
  moGioHang();
}

function boChonVoucherGio() {
  _ghLuuTamFormGio();
  maVoucherDangAp = "";
  moGioHang();
}

function datHang(e) {
  e.preventDefault();
  Kho.sanPham = _ghMangAnToan("tp_products", Kho.sanPham);
  Kho.gioHang = _ghMangAnToan("tp_cart", Kho.gioHang);

  const items = Kho.gioHang
    .map((c) => ({
      ...c,
      qty: Math.max(1, Number(c?.qty) || 1),
      sp: Kho.sanPham.find((p) => String(p.id) === String(c?.productId)),
    }))
    .filter((x) => x.sp);
  if (!items.length) return hienThongBao("Giỏ hàng trống!");

  const elTen = document.getElementById("ghTen");
  const elSdt = document.getElementById("ghSdt");
  const elDiaChi = document.getElementById("ghDiaChi");

  const ten = (elTen?.value || "").trim();
  const sdt = _ghChuanHoaSdt(elSdt?.value || "");
  const diaChi = (elDiaChi?.value || "").trim();
  const ghiChu = (document.getElementById("ghGhiChu")?.value || "").trim();
  const pttt =
    document.querySelector('input[name="ghPTTT"]:checked')?.value === "bank"
      ? "bank"
      : "cod";

  if (!ten) {
    elTen?.focus();
    return hienThongBao("Vui lòng nhập họ tên người nhận!");
  }
  if (!_ghHopLeSdt10So(sdt)) {
    if (elSdt) {
      elSdt.value = sdt;
      elSdt.focus();
    }
    _ghCapNhatTrangThaiSdt(true);
    return hienThongBao(
      "Vui lòng nhập đúng số điện thoại 10 chữ số (bắt đầu bằng số 0)!",
    );
  }
  if (!diaChi) {
    elDiaChi?.focus();
    return hienThongBao("Vui lòng nhập địa chỉ giao hàng!");
  }

  for (const i of items) {
    if (i.qty > Math.max(0, Number(i.sp.stock) || 0)) {
      return hienThongBao(
        `"${i.sp.name}" chỉ còn ${Math.max(0, Number(i.sp.stock) || 0)} máy trong kho!`,
      );
    }
  }

  const tamTinh = items.reduce(
    (t, i) => t + (Number(i.sp.price) || 0) * i.qty,
    0,
  );
  const kqVC = tinhGiamVoucher(maVoucherDangAp, tamTinh);
  if (maVoucherDangAp && !kqVC.ok) return hienThongBao(kqVC.msg);

  items.forEach((i) => {
    i.sp.stock = Math.max(0, (Number(i.sp.stock) || 0) - i.qty);
    i.sp.sold = (Number(i.sp.sold) || 0) + i.qty;
  });
  luuDuLieu("tp_products", Kho.sanPham);

  if (kqVC.voucher) {
    kqVC.voucher.used = (Number(kqVC.voucher.used) || 0) + 1;
    luuDuLieu("tp_vouchers", Kho.maGiamGia);
  }

  const donMoi = {
    id: Date.now(),
    code: "DH" + String(Date.now()).slice(-6),
    time: new Date().toLocaleString("vi-VN"),
    customerUsername: Kho.nguoiDungHienTai?.username || "guest",
    customerName: ten,
    phone: sdt,
    address: diaChi,
    note: ghiChu,
    paymentMethod: pttt,
    paymentMethodLabel: _ghLayNhanPTTT(pttt),
    paymentStatus:
      pttt === "bank"
        ? "Chờ xác nhận chuyển khoản"
        : "Thanh toán khi nhận hàng",
    items: items.map((i) => ({
      productId: i.sp.id,
      name: i.sp.name,
      price: Number(i.sp.price) || 0,
      qty: i.qty,
    })),
    subtotal: tamTinh,
    discount: kqVC.discount,
    voucherCode: kqVC.voucher ? kqVC.voucher.code : "",
    total: Math.max(0, tamTinh - kqVC.discount),
    status: "Chờ xử lý",
    cancelReason: "",
    cancelledBy: "",
    cancelledAt: "",
  };

  Kho.donHang = _ghMangAnToan("tp_orders", Kho.donHang);
  Kho.donHang.unshift(donMoi);
  luuDuLieu("tp_orders", Kho.donHang);

  Kho.gioHang = [];
  maVoucherDangAp = "";
  moDanhSachVoucherGio = false;
  hienThemVoucherGio = false;
  _nhapThanhToanGio = null;
  luuDuLieu("tp_cart", Kho.gioHang);
  capNhatBadgeGio();
  dongModal();
  if (typeof hienThiFlashSale === "function") hienThiFlashSale();
  if (typeof hienThiSanPham === "function") hienThiSanPham();
  hienThongBao(`Đặt hàng thành công mã ${donMoi.code}!`);
}

function _ghHuyDonTuKhach(orderId) {
  const sauKhiHuy = () => {
    if (typeof hienThiSanPham === "function") hienThiSanPham();
    if (typeof hienThiFlashSale === "function") hienThiFlashSale();
    moDonCuaToi();
  };
  if (typeof moModalHuyDonChung === "function") {
    return moModalHuyDonChung(orderId, "customer", sauKhiHuy);
  }
  _ghMoModalHuyDonNoiBo(orderId, sauKhiHuy);
}

function _ghMoModalHuyDonNoiBo(orderId, callback) {
  Kho.donHang = _ghMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => String(x.id) === String(orderId));
  if (!don) return hienThongBao("Không tìm thấy đơn hàng!");
  if (!_ghCoTheHuyDon(don)) {
    return hienThongBao("⛔ Đơn hàng đã được xác nhận, không thể hủy!");
  }

  const lyDoMau = [
    "Đổi ý, không muốn mua nữa",
    "Muốn đổi sang sản phẩm / màu khác",
    "Đặt nhầm số lượng hoặc địa chỉ",
    "Tìm được mức giá tốt hơn",
  ];

  moModal(
    `✖ Hủy đơn hàng ${escapeHtml(don.code)}`,
    `<form data-id="${escapeHtml(don.id)}" onsubmit="_ghXacNhanHuyDonNoiBo(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:10px 12px;font-size:0.86rem;">
        Đơn <b>${escapeHtml(don.code)}</b> (${dinhDangTien(don.total)}) đang <b>Chờ xử lý</b> nên bạn có thể hủy.
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${lyDoMau.map((ld) => `<button type="button" data-reason="${escapeHtml(ld)}" onclick="document.getElementById('oLyDoHuyNoiBoGH').value=this.dataset.reason;" style="border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:0.78rem;font-weight:600;padding:5px 10px;border-radius:999px;cursor:pointer;">${escapeHtml(ld)}</button>`).join("")}
      </div>
      <div class="form-group">
        <label>Lý do hủy đơn (bắt buộc) *</label>
        <textarea id="oLyDoHuyNoiBoGH" rows="3" required minlength="5" placeholder="Nhập lý do hủy đơn (tối thiểu 5 ký tự)..." style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;font-family:inherit;"></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>
        <button type="submit" class="btn btn-danger">Xác nhận hủy đơn</button>
      </div>
    </form>`,
  );
  window._ghSauKhiHuy = callback;
}

function _ghXacNhanHuyDonNoiBo(e, orderId) {
  e.preventDefault();
  const reason = (
    document.getElementById("oLyDoHuyNoiBoGH")?.value || ""
  ).trim();
  if (reason.length < 5) {
    return hienThongBao("Vui lòng nhập lý do hủy tối thiểu 5 ký tự!");
  }

  Kho.donHang = _ghMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => String(x.id) === String(orderId));
  if (!don || !_ghCoTheHuyDon(don)) {
    dongModal();
    return hienThongBao("⛔ Đơn hàng không còn ở trạng thái cho phép hủy!");
  }

  Kho.sanPham = _ghMangAnToan("tp_products", Kho.sanPham);
  (Array.isArray(don.items) ? don.items : []).forEach((i) => {
    const sp = Kho.sanPham.find((p) => String(p.id) === String(i.productId));
    if (sp) {
      sp.stock = Math.max(0, Number(sp.stock) || 0) + (Number(i.qty) || 0);
      sp.sold = Math.max(0, (Number(sp.sold) || 0) - (Number(i.qty) || 0));
    }
  });
  luuDuLieu("tp_products", Kho.sanPham);

  if (don.voucherCode) {
    Kho.maGiamGia = _ghMangAnToan("tp_vouchers", Kho.maGiamGia);
    const vc = Kho.maGiamGia.find(
      (v) =>
        v &&
        String(v.code || "").toUpperCase() ===
          String(don.voucherCode).toUpperCase(),
    );
    if (vc) {
      vc.used = Math.max(0, (Number(vc.used) || 0) - 1);
      luuDuLieu("tp_vouchers", Kho.maGiamGia);
    }
  }

  don.status = "Đã hủy";
  don.cancelReason = reason;
  don.cancelledBy = Kho.nguoiDungHienTai
    ? `${Kho.nguoiDungHienTai.fullname} (Khách hàng)`
    : "Khách hàng";
  don.cancelledAt = new Date().toLocaleString("vi-VN");
  luuDuLieu("tp_orders", Kho.donHang);

  dongModal();
  hienThongBao(`Đã hủy đơn ${don.code}!`);
  if (typeof window._ghSauKhiHuy === "function") window._ghSauKhiHuy();
}

function moDonCuaToi() {
  Kho.donHang = _ghMangAnToan("tp_orders", Kho.donHang);
  const user = Kho.nguoiDungHienTai;
  const ds = user
    ? user.role === "admin"
      ? Kho.donHang
      : Kho.donHang.filter((d) => d.customerUsername === user.username)
    : Kho.donHang.filter((d) => d.customerUsername === "guest");

  if (!ds.length) {
    return moModal(
      "📋 Đơn hàng của tôi",
      `<p class="muted" style="text-align:center;">Bạn chưa có đơn hàng nào.</p>`,
    );
  }
  const mau = {
    "Chờ xử lý": "#d97706",
    "Đã xác nhận": "#0284c7",
    "Đang giao": "#2563eb",
    "Hoàn thành": "#16a34a",
    "Đã hủy": "#dc2626",
  };

  moModal(
    "📋 Đơn hàng của tôi",
    ds
      .map((d) => {
        const items = Array.isArray(d.items) ? d.items : [];
        const huyDuoc = _ghCoTheHuyDon(d);
        return `
        <div class="order-card">
          <div class="order-head">
            <b>${escapeHtml(d.code)} • ${escapeHtml(d.time)}</b>
            <span style="font-weight:800;font-size:0.82rem;color:${mau[d.status] || "#334155"};">${escapeHtml(d.status)}</span>
          </div>
          <div style="font-size:0.85rem;color:#334155;">${items.map((x) => `${escapeHtml(x.name)} × ${x.qty}`).join(", ")}</div>
          ${d.paymentMethodLabel ? `<div class="muted" style="font-size:0.78rem;margin-top:4px;">${escapeHtml(d.paymentMethodLabel)}${d.paymentStatus ? ` • ${escapeHtml(d.paymentStatus)}` : ""}</div>` : ""}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:0.88rem;gap:10px;flex-wrap:wrap;">
            <span class="muted">Giao tới: ${escapeHtml(d.address)}</span>
            <b style="color:#dc2626;">${dinhDangTien(d.total)}</b>
          </div>

          ${
            d.status === "Đã hủy"
              ? `
            <div class="cancel-info-box">
              <b>Lý do hủy:</b> ${escapeHtml(d.cancelReason || "Không ghi nhận")}<br/>
              <span style="font-size:0.75rem;">Bởi: ${escapeHtml(d.cancelledBy || "—")} • ${escapeHtml(d.cancelledAt || "")}</span>
            </div>
          `
              : ""
          }

          <div style="display:flex;justify-content:flex-end;gap:7px;flex-wrap:wrap;margin-top:8px;">
            ${huyDuoc ? `<button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(d.id)}" onclick="_ghHuyDonTuKhach(this.dataset.id)">✖ Hủy đơn hàng</button>` : ""}
            ${d.status === "Đã xác nhận" || d.status === "Đang giao" ? `<span class="muted" style="font-size:0.78rem;">🔒 Đơn đã xác nhận, không thể hủy</span>` : ""}
            ${d.status === "Hoàn thành" && typeof moModalDanhGiaSP === "function" ? items.map((x) => `<button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(x.productId)}" data-code="${escapeHtml(d.code)}" onclick="moModalDanhGiaSP(this.dataset.id, this.dataset.code)">⭐ Đánh giá ${escapeHtml(String(x.name).slice(0, 18))}...</button>`).join("") : ""}
          </div>
        </div>
      `;
      })
      .join(""),
    "",
    true,
  );
}

document.addEventListener("DOMContentLoaded", capNhatBadgeGio);
