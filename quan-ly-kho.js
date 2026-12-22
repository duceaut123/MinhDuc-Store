// ============================================================
// QUẢN LÝ KHO PRO — ĐỒNG BỘ SẢN PHẨM, ĐA DÒNG & LỊCH SỬ NCC
// (Gộp trực tiếp vào file sẵn có — không giới hạn 100 sản phẩm)
// ============================================================

let tabConKho = "ton-kho";
let boLocLichSuKho = "all";
let boLocNCCLichSu = "all";
let tuKhoaLichSuKho = "";
let tuKhoaTonKho = "";
let trangLSKho = 1;
let kichThuocTrangLSKho = 50; // 20 / 50 / 100 / 200 / 0 (Tất cả)
let gioPhieuKho = []; // Hàng đợi nhiều dòng SP trong cùng 1 phiếu

// State modal lịch sử nhà cung cấp
let nccDangXemLS = "";
let tuKhoaLSNCCModal = "";
let trangLSNCCModal = 1;
let kichThuocTrangLSNCCModal = 25; // 25 / 50 / 100 / 0 (Tất cả)

function layDanhSachNCC() {
  return docStorage("tp_suppliers", NCC_MAC_DINH);
}
function layLichSuKho() {
  return docStorage("tp_stock_history", []);
}
function layTonKhoSo(sp) {
  return Math.max(0, Number(sp?.stock) || 0);
}
function layDonGiaPhieu(item) {
  const p = Number(item?.unitPrice);
  return Number.isFinite(p) && p > 0 ? p : 0;
}
function layThanhTienPhieu(item) {
  const t = Number(item?.total);
  return Number.isFinite(t) && t > 0
    ? t
    : Math.max(0, Number(item?.qty) || 0) * layDonGiaPhieu(item);
}
function _anhMacDinhKho() {
  return typeof ANH_MAC_DINH !== "undefined" ? ANH_MAC_DINH : "";
}
function _chuanHoaTenNCC(s) {
  return String(s || "").trim();
}

function layGiaNhapGanNhat(sp, lichSuCache) {
  if (!sp) return null;
  const ds = Array.isArray(lichSuCache) ? lichSuCache : layLichSuKho();
  const phieu = ds.find(
    (x) =>
      x.type === "import" &&
      layDonGiaPhieu(x) > 0 &&
      (x.productId != null
        ? String(x.productId) === String(sp.id)
        : String(x.productName || "").toLowerCase() ===
          String(sp.name || "").toLowerCase()),
  );
  if (phieu) return layDonGiaPhieu(phieu);
  const g = Number(sp.lastImportPrice || 0);
  return g > 0 ? g : null;
}

function hienLoiFormKho(msg) {
  const el = document.getElementById("khoLoiInline");
  if (!el) return;
  el.style.display = msg ? "block" : "none";
  el.textContent = msg || "";
}

function _phanTrangKhoHtml(
  trang,
  tongTrang,
  tongDong,
  start,
  kichThuoc,
  hamChuyen,
) {
  if (kichThuoc <= 0 || tongDong <= kichThuoc) {
    return `<div class="muted" style="font-size:0.8rem;margin-top:8px;">Đang hiển thị toàn bộ ${tongDong.toLocaleString("vi-VN")} dòng.</div>`;
  }
  const end = Math.min(start + kichThuoc, tongDong);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:0.84rem;">
      <span class="muted">Hiển thị ${start + 1}–${end} / ${tongDong.toLocaleString("vi-VN")} dòng</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" ${trang <= 1 ? "disabled" : ""} onclick="${hamChuyen}(1)">«</button>
        <button type="button" class="btn btn-outline btn-sm" ${trang <= 1 ? "disabled" : ""} onclick="${hamChuyen}(${trang - 1})">‹ Trước</button>
        <b>Trang ${trang}/${tongTrang}</b>
        <button type="button" class="btn btn-outline btn-sm" ${trang >= tongTrang ? "disabled" : ""} onclick="${hamChuyen}(${trang + 1})">Sau ›</button>
        <button type="button" class="btn btn-outline btn-sm" ${trang >= tongTrang ? "disabled" : ""} onclick="${hamChuyen}(${tongTrang})">»</button>
      </div>
    </div>
  `;
}

// ============================================================
// MÀN HÌNH CHÍNH QUẢN LÝ KHO
// ============================================================
function hienThiQuanLyKho() {
  const khung = document.getElementById("tabKho");
  if (!khung) return;
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  const dsSP = Kho.sanPham;
  const dsNCC = layDanhSachNCC();
  const lichSu = layLichSuKho();

  const tongMay = dsSP.reduce((t, sp) => t + layTonKhoSo(sp), 0);
  const tongGiaTri = dsSP.reduce(
    (t, sp) => t + layTonKhoSo(sp) * (Number(sp.price) || 0),
    0,
  );
  const sapHet = dsSP.filter((sp) => layTonKhoSo(sp) <= 5).length;
  const phieuNhap = lichSu.filter((x) => x.type === "import");
  const tongSLNhap = phieuNhap.reduce((t, x) => t + (Number(x.qty) || 0), 0);
  const tongTienNhap = phieuNhap.reduce((t, x) => t + layThanhTienPhieu(x), 0);

  // Nhận sản phẩm được chọn từ tab Sản phẩm ("Nhập kho" / "Vào Kho")
  if (window._spChonSanKho) tabConKho = "ton-kho";

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">📦</div><div><div class="kpi-label">Tổng hàng tồn kho</div><div class="kpi-val">${tongMay.toLocaleString("vi-VN")} máy</div><div class="kpi-sub">${dsSP.length} dòng sản phẩm (đồng bộ 100%)</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">💰</div><div><div class="kpi-label">Giá trị tồn kho</div><div class="kpi-val" style="color:#059669;">${dinhDangTien(tongGiaTri)}</div><div class="kpi-sub">Theo giá bán niêm yết</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f5f3ff;color:#7c3aed;">🧾</div><div><div class="kpi-label">Tổng đã nhập kho</div><div class="kpi-val" style="color:#7c3aed;">${dinhDangTien(tongTienNhap)}</div><div class="kpi-sub">${tongSLNhap.toLocaleString("vi-VN")} máy • ${phieuNhap.length} dòng lịch sử</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:${sapHet ? "#fef2f2" : "#f0fdf4"};color:${sapHet ? "#dc2626" : "#16a34a"};">⚠️</div><div><div class="kpi-label">Cảnh báo sắp hết (≤ 5)</div><div class="kpi-val" style="color:${sapHet ? "#dc2626" : "#16a34a"};">${sapHet} sản phẩm</div></div></div>
      </div>

      <div class="kho-subtabs">
        <button type="button" class="kho-subtab-btn ${tabConKho === "ton-kho" ? "active" : ""}" onclick="tabConKho='ton-kho';hienThiQuanLyKho();">📦 Tồn kho &amp; Nhập/Xuất</button>
        <button type="button" class="kho-subtab-btn ${tabConKho === "lich-su" ? "active" : ""}" onclick="tabConKho='lich-su';hienThiQuanLyKho();">📜 Lịch sử Nhập/Xuất (${lichSu.length})</button>
        <button type="button" class="kho-subtab-btn ${tabConKho === "nha-cung-cap" ? "active" : ""}" onclick="tabConKho='nha-cung-cap';hienThiQuanLyKho();">🏢 Nhà cung cấp &amp; Lịch sử (${dsNCC.length})</button>
      </div>
      <div id="noiDungTabConKho"></div>
    </div>
  `;

  if (tabConKho === "ton-kho") veTabTonKhoVaPhieu();
  else if (tabConKho === "lich-su") veTabLichSuKho();
  else veTabNhaCungCap();
}

// ============================================================
// TAB CON 1: TỒN KHO & TẠO PHIẾU NHẬP/XUẤT (ĐA DÒNG, KHÔNG GIỚI HẠN)
// ============================================================
function veTabTonKhoVaPhieu() {
  const khung = document.getElementById("noiDungTabConKho");
  const dsSP = Kho.sanPham;
  const dsNCC = layDanhSachNCC();

  khung.innerHTML = `
    <div class="kho-layout-2col">
      <div class="admin-card">
        <div class="admin-card-head">
          <h4>📝 Tạo phiếu Nhập / Xuất</h4>
          <span class="muted" style="font-size:0.75rem;">Không giới hạn số lượng</span>
        </div>
        <form class="kho-form" novalidate onsubmit="xuLyPhieuKho(event)">
          <div class="form-group">
            <label>Loại phiếu *</label>
            <select id="khoLoaiPhieu" onchange="doiLoaiPhieuKho(true)">
              <option value="import">📥 Nhập hàng vào kho (+)</option>
              <option value="export">📤 Xuất hàng khỏi kho (-)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Sản phẩm *</label>
            <select id="khoSanPham" onchange="doiSanPhamPhieuKho()">
              ${
                dsSP.length
                  ? dsSP
                      .map(
                        (sp) =>
                          `<option value="${escapeHtml(sp.id)}">${escapeHtml(sp.name)} (Tồn: ${layTonKhoSo(sp)})</option>`,
                      )
                      .join("")
                  : `<option value="">— Chưa có sản phẩm nào —</option>`
              }
            </select>
          </div>
          <div class="form-group" id="nhomNhaCungCapKho">
            <label>Nhà cung cấp</label>
            <select id="khoNhaCungCap">
              ${dsNCC.map((n) => `<option value="${escapeHtml(n.name)}">${escapeHtml(n.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Số lượng *</label>
            <input type="number" id="khoSoLuong" min="1" step="1" value="1" oninput="capNhatTinhToanKho()" />
            <div class="kho-price-chips">
              <button type="button" class="kho-quick-btn" onclick="congNhanhSLKho(10)">+10</button>
              <button type="button" class="kho-quick-btn" onclick="congNhanhSLKho(50)">+50</button>
              <button type="button" class="kho-quick-btn" onclick="congNhanhSLKho(100)">+100</button>
              <button type="button" class="kho-quick-btn" onclick="datNhanhSLKho(150)">Đặt 150</button>
            </div>
            <div id="khoGoiYSL" class="kho-hint"></div>
          </div>
          <div class="form-group">
            <label id="nhanDonGiaKho">Đơn giá nhập (VNĐ) *</label>
            <input type="number" id="khoDonGia" min="1" step="1" placeholder="VD: 20000000" oninput="capNhatTinhToanKho()" />
            <div id="khoGoiYGia" class="kho-hint"></div>
            <div id="nhomChipGia" class="kho-price-chips"></div>
          </div>
          <div id="khoTomTatTien" class="kho-total-box"></div>
          <div class="form-group">
            <label>Ghi chú</label>
            <input type="text" id="khoGhiChu" placeholder="VD: Nhập lô mới, chiết khấu..." />
          </div>

          <button type="button" class="btn btn-outline btn-sm" style="width:100%;" onclick="themDongVaoGioPhieu()">
            ➕ Thêm dòng này vào phiếu chờ (nhiều SP cùng lúc)
          </button>
          <div id="khungGioPhieuKho"></div>

          <div id="khoLoiInline" class="kho-inline-error"></div>
          <button type="submit" id="nutSubmitKho" class="btn btn-primary" style="width:100%;">✅ Xác nhận nhập kho</button>
          <div id="ghiChuGioPhieuKho" class="muted" style="font-size:0.74rem;text-align:center;"></div>
        </form>
      </div>

      <div class="admin-card">
        <div class="admin-card-head">
          <div>
            <h4>📊 Tình trạng tồn kho</h4>
            <span class="muted" style="font-size:0.76rem;">Nhập/xuất bao nhiêu — tab Sản phẩm hiển thị đúng bấy nhiêu.</span>
          </div>
          <input type="text" class="search-input" placeholder="🔍 Tìm tên máy, hãng..." value="${escapeHtml(tuKhoaTonKho)}" oninput="tuKhoaTonKho=this.value;veBangTonKho();" />
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead><tr><th>Sản phẩm</th><th>Nhà cung cấp gần nhất</th><th>Tồn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody id="bangTonKhoChiTiet"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  if (window._spChonSanKho) {
    const sel = document.getElementById("khoSanPham");
    if (sel) sel.value = String(window._spChonSanKho);
    window._spChonSanKho = null;
  }

  veBangTonKho();
  doiLoaiPhieuKho(false);
  veGioPhieuKho();
}

function congNhanhSLKho(them) {
  const el = document.getElementById("khoSoLuong");
  if (!el) return;
  el.value = String(Math.max(1, (Number(el.value) || 0) + them));
  capNhatTinhToanKho();
}

function datNhanhSLKho(val) {
  const el = document.getElementById("khoSoLuong");
  if (!el) return;
  el.value = String(val);
  capNhatTinhToanKho();
}

function laySPDangChonKho() {
  const id = document.getElementById("khoSanPham")?.value;
  return Kho.sanPham.find((x) => String(x.id) === String(id)) || null;
}

function doiSanPhamPhieuKho() {
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  const inGia = document.getElementById("khoDonGia");
  const giaCu = layGiaNhapGanNhat(laySPDangChonKho());
  if (inGia) inGia.value = loai === "import" && giaCu ? String(giaCu) : "";
  veChipGiaNhap();
  capNhatTinhToanKho();
}

function doiLoaiPhieuKho(xoaGioNeuDoi = true) {
  if (xoaGioNeuDoi && gioPhieuKho.length) {
    gioPhieuKho = [];
    veGioPhieuKho();
    hienThongBao("Đã làm trống phiếu chờ do đổi loại phiếu.");
  }
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  const grpNCC = document.getElementById("nhomNhaCungCapKho");
  const lblGia = document.getElementById("nhanDonGiaKho");
  if (grpNCC) grpNCC.style.display = loai === "import" ? "flex" : "none";
  if (lblGia) {
    lblGia.textContent =
      loai === "import"
        ? "Đơn giá nhập (VNĐ) *"
        : "Đơn giá xuất (VNĐ - tùy chọn)";
  }
  doiSanPhamPhieuKho();
  capNhatNutSubmitKho();
}

function capNhatNutSubmitKho() {
  const nut = document.getElementById("nutSubmitKho");
  const note = document.getElementById("ghiChuGioPhieuKho");
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  if (!nut) return;

  if (gioPhieuKho.length > 0) {
    const tongSL = gioPhieuKho.reduce((t, x) => t + x.qty, 0);
    nut.textContent = `✅ Lưu phiếu ${loai === "import" ? "nhập" : "xuất"} (${gioPhieuKho.length} dòng / ${tongSL.toLocaleString("vi-VN")} máy)`;
    if (note) {
      note.textContent = `Đang lưu theo danh sách chờ (${gioPhieuKho.length} dòng). Muốn thêm dòng đang nhập, bấm "Thêm dòng này vào phiếu chờ".`;
    }
  } else {
    nut.textContent =
      loai === "import" ? "✅ Xác nhận nhập kho" : "✅ Xác nhận xuất kho";
    if (note) note.textContent = "";
  }
  nut.className = loai === "import" ? "btn btn-primary" : "btn btn-danger";
}

function veChipGiaNhap() {
  const khung = document.getElementById("nhomChipGia");
  if (!khung) return;
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  const sp = laySPDangChonKho();
  if (loai !== "import" || !sp) {
    khung.innerHTML = "";
    return;
  }
  const giaCu = layGiaNhapGanNhat(sp);
  const giaBan = Number(sp.price) || 0;
  const chips = [];
  if (giaCu) {
    chips.push(
      `<button type="button" class="kho-quick-btn" onclick="dienGiaKho(${giaCu})">↺ Giá cũ (${dinhDangTien(giaCu)})</button>`,
    );
  }
  if (giaBan > 0) {
    chips.push(
      `<button type="button" class="kho-quick-btn" onclick="dienGiaKho(${Math.round((giaBan * 0.8) / 1000) * 1000})">80% giá bán</button>`,
    );
    chips.push(
      `<button type="button" class="kho-quick-btn" onclick="dienGiaKho(${Math.round((giaBan * 0.85) / 1000) * 1000})">85% giá bán</button>`,
    );
  }
  khung.innerHTML = chips.join("");
}

function dienGiaKho(val) {
  const el = document.getElementById("khoDonGia");
  if (el) {
    el.value = String(val);
    capNhatTinhToanKho();
  }
}

function laySLDangTrongGioPhieu(spId) {
  return gioPhieuKho
    .filter((x) => String(x.productId) === String(spId))
    .reduce((t, x) => t + x.qty, 0);
}

function capNhatTinhToanKho() {
  hienLoiFormKho("");
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  const sp = laySPDangChonKho();
  if (!sp) return;

  const ton = layTonKhoSo(sp);
  const daChon = laySLDangTrongGioPhieu(sp.id);
  const giaBan = Number(sp.price) || 0;
  const slRaw = (document.getElementById("khoSoLuong")?.value || "").trim();
  const sl = Number(slRaw);
  const giaRaw = (document.getElementById("khoDonGia")?.value || "").trim();
  const gia = giaRaw === "" ? 0 : Number(giaRaw);
  const slOk = slRaw !== "" && Number.isInteger(sl) && sl > 0;
  const giaOk =
    loai === "import"
      ? giaRaw !== "" && Number.isInteger(gia) && gia > 0
      : giaRaw === "" || (Number.isInteger(gia) && gia >= 0);

  const gySL = document.getElementById("khoGoiYSL");
  if (gySL) {
    if (loai === "export") {
      const conLai = Math.max(0, ton - daChon);
      gySL.className =
        conLai <= 0 || (slOk && sl > conLai) || !slOk
          ? "kho-hint error"
          : "kho-hint";
      gySL.textContent =
        conLai <= 0
          ? "⛔ Không còn hàng khả dụng để xuất thêm!"
          : slOk && sl > conLai
            ? `⛔ Vượt tồn khả dụng (chỉ còn ${conLai} máy)!`
            : `Tồn hiện tại: ${ton} máy${daChon ? ` (đã chờ xuất: ${daChon})` : ""}.`;
    } else {
      gySL.className = !slOk ? "kho-hint error" : "kho-hint";
      gySL.textContent = !slOk
        ? "⚠️ Nhập số nguyên lớn hơn 0"
        : `Tồn hiện tại: ${ton} → sau khi nhập: ${(ton + daChon + sl).toLocaleString("vi-VN")} máy.`;
    }
  }

  const giaCu = layGiaNhapGanNhat(sp);
  const gyGia = document.getElementById("khoGoiYGia");
  if (gyGia) {
    gyGia.className = giaRaw !== "" && !giaOk ? "kho-hint error" : "kho-hint";
    gyGia.textContent =
      loai === "import"
        ? `${giaCu ? "Nhập gần nhất: " + dinhDangTien(giaCu) : "Chưa có giá nhập cũ"} • Giá bán: ${dinhDangTien(giaBan)}`
        : "Để trống nếu xuất chuyển kho / bảo hành (0đ).";
  }

  const tomTat = document.getElementById("khoTomTatTien");
  if (!tomTat) return;
  if (loai === "import") {
    if (!giaOk) {
      tomTat.innerHTML = `<div class="kho-total-row"><span class="muted">Thành tiền dòng này</span><b class="muted">Nhập đơn giá để tính</b></div>`;
      return;
    }
    const lai = giaBan - gia;
    const bien = giaBan > 0 ? Math.round((lai / giaBan) * 100) : 0;
    const note =
      giaBan > 0
        ? lai < 0
          ? `<div class="kho-margin-note kho-margin-danger">⚠️ Giá nhập cao hơn giá bán (lỗ ${dinhDangTien(Math.abs(lai))}/máy)!</div>`
          : lai === 0
            ? `<div class="kho-margin-note kho-margin-warn">⚠️ Giá nhập bằng giá bán (không có lãi).</div>`
            : `<div class="kho-margin-note kho-margin-ok">📈 Lãi gộp dự kiến: +${dinhDangTien(lai)}/máy (biên ${bien}%)</div>`
        : "";
    tomTat.innerHTML = `<div class="kho-total-row"><span>Đơn giá × SL</span><b>${dinhDangTien(gia)} × ${slOk ? sl.toLocaleString("vi-VN") : "?"}</b></div><div class="kho-total-row kho-total-final"><span>Tổng tiền dòng</span><span style="color:#7c3aed;">${slOk ? dinhDangTien(gia * sl) : "—"}</span></div>${note}`;
  } else {
    tomTat.innerHTML = `<div class="kho-total-row kho-total-final"><span>Tổng giá trị xuất</span><span style="color:#dc2626;">${gia > 0 && slOk ? dinhDangTien(gia * sl) : "0đ (không ghi giá)"}</span></div>`;
  }
}

function docDongHienTaiPhieu() {
  const loai = document.getElementById("khoLoaiPhieu")?.value || "import";
  const sp = laySPDangChonKho();
  const slRaw = (document.getElementById("khoSoLuong")?.value || "").trim();
  const sl = Number(slRaw);
  const giaRaw = (document.getElementById("khoDonGia")?.value || "").trim();
  const gia = giaRaw === "" ? 0 : Number(giaRaw);
  const ncc =
    loai === "import"
      ? _chuanHoaTenNCC(document.getElementById("khoNhaCungCap")?.value) ||
        "Không rõ"
      : "—";
  const note = (document.getElementById("khoGhiChu")?.value || "").trim();

  if (!sp) return { ok: false, msg: "Không tìm thấy sản phẩm!" };
  if (!slRaw || !Number.isInteger(sl) || sl <= 0) {
    return { ok: false, msg: "Số lượng phải là số nguyên lớn hơn 0!" };
  }

  const ton = layTonKhoSo(sp);
  const daChon = laySLDangTrongGioPhieu(sp.id);

  if (loai === "import") {
    if (!giaRaw || !Number.isInteger(gia) || gia <= 0) {
      return {
        ok: false,
        msg: "Vui lòng nhập Đơn giá nhập hợp lệ (lớn hơn 0đ)!",
      };
    }
  } else {
    if (daChon + sl > ton) {
      return {
        ok: false,
        msg: `Không đủ hàng để xuất! "${sp.name}" chỉ còn ${ton} máy${daChon ? ` (đã chờ ${daChon})` : ""}.`,
      };
    }
    if (giaRaw !== "" && (!Number.isInteger(gia) || gia < 0)) {
      return { ok: false, msg: "Đơn giá xuất không hợp lệ!" };
    }
  }

  return {
    ok: true,
    dong: {
      type: loai,
      productId: sp.id,
      productName: sp.name,
      supplier: ncc,
      qty: sl,
      unitPrice: gia,
      total: gia > 0 ? sl * gia : 0,
      note: note || (loai === "import" ? "Nhập kho" : "Xuất kho"),
    },
  };
}

function themDongVaoGioPhieu() {
  const kq = docDongHienTaiPhieu();
  if (!kq.ok) return hienLoiFormKho(kq.msg);

  // Nếu trùng đúng SP + NCC + đơn giá + ghi chú thì cộng dồn SL cho gọn
  const d = kq.dong;
  const trung = gioPhieuKho.find(
    (x) =>
      x.type === d.type &&
      String(x.productId) === String(d.productId) &&
      x.supplier === d.supplier &&
      x.unitPrice === d.unitPrice &&
      x.note === d.note,
  );
  if (trung) {
    trung.qty += d.qty;
    trung.total = trung.unitPrice > 0 ? trung.qty * trung.unitPrice : 0;
  } else {
    gioPhieuKho.push(d);
  }

  hienLoiFormKho("");
  veGioPhieuKho();
  capNhatTinhToanKho();
  hienThongBao(
    `Đã thêm "${d.productName}" (×${d.qty.toLocaleString("vi-VN")}) vào phiếu chờ!`,
  );
}

function xoaDongGioPhieu(idx) {
  gioPhieuKho.splice(idx, 1);
  veGioPhieuKho();
  capNhatTinhToanKho();
}

function xoaHetGioPhieu() {
  gioPhieuKho = [];
  veGioPhieuKho();
  capNhatTinhToanKho();
}

function veGioPhieuKho() {
  const khung = document.getElementById("khungGioPhieuKho");
  capNhatNutSubmitKho();
  if (!khung) return;
  if (!gioPhieuKho.length) {
    khung.innerHTML = "";
    return;
  }
  const tongSL = gioPhieuKho.reduce((t, x) => t + x.qty, 0);
  const tongTien = gioPhieuKho.reduce((t, x) => t + x.total, 0);

  khung.innerHTML = `
    <div style="border:1px solid #cbd5e1;border-radius:10px;padding:9px;background:#f8fafc;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;">
        <b>Phiếu chờ (${gioPhieuKho.length} dòng • ${tongSL.toLocaleString("vi-VN")} máy)</b>
        <button type="button" class="kho-quick-btn" onclick="xoaHetGioPhieu()">Xóa hết</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:7px;max-height:220px;overflow-y:auto;">
        ${gioPhieuKho
          .map(
            (d, idx) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:6px 9px;font-size:0.8rem;">
            <div>
              <b>${escapeHtml(d.productName)}</b>
              <div class="muted" style="font-size:0.73rem;">${escapeHtml(d.supplier)} • ×${d.qty.toLocaleString("vi-VN")} • ${d.total > 0 ? dinhDangTien(d.total) : "0đ"}</div>
            </div>
            <button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px;" onclick="xoaDongGioPhieu(${idx})">×</button>
          </div>`,
          )
          .join("")}
      </div>
      <div style="text-align:right;font-size:0.82rem;margin-top:6px;">
        Tổng phiếu: <b style="color:#7c3aed;">${dinhDangTien(tongTien)}</b>
      </div>
    </div>
  `;
}

function veBangTonKho() {
  const tbody = document.getElementById("bangTonKhoChiTiet");
  if (!tbody) return;
  const q = tuKhoaTonKho.trim().toLowerCase();
  const lichSu = layLichSuKho();
  const ds = Kho.sanPham.filter(
    (sp) =>
      String(sp.name).toLowerCase().includes(q) ||
      String(sp.brand).toLowerCase().includes(q),
  );

  tbody.innerHTML = ds.length
    ? ds
        .map((sp) => {
          const ton = layTonKhoSo(sp);
          const giaCu = layGiaNhapGanNhat(sp, lichSu);
          const badge =
            ton <= 0
              ? `<span class="badge badge-danger">Hết hàng</span>`
              : ton <= 5
                ? `<span class="badge badge-warn">Sắp hết</span>`
                : `<span class="badge badge-ok">Ổn định</span>`;
          return `<tr>
      <td><div class="kho-prod-cell"><img class="kho-prod-thumb" src="${escapeHtml(sp.image || _anhMacDinhKho())}" data-brand="${escapeHtml(sp.brand)}" onerror="xuLyLoiAnh(this)" /><div><b>${escapeHtml(sp.name)}</b><div class="muted" style="font-size:0.78rem;">Bán: ${dinhDangTien(sp.price)}</div>${giaCu ? `<span class="kho-cost-tag">Nhập gần nhất: ${dinhDangTien(giaCu)}</span>` : ""}</div></div></td>
      <td>${escapeHtml(sp.supplier || "Chưa gán")}</td>
      <td><b>${ton.toLocaleString("vi-VN")}</b></td>
      <td>${badge}</td>
      <td><button type="button" class="btn btn-sm btn-outline" data-id="${escapeHtml(sp.id)}" onclick="chonNhanhKho(this.dataset.id,'import')">📥</button> <button type="button" class="btn btn-sm btn-outline" data-id="${escapeHtml(sp.id)}" onclick="chonNhanhKho(this.dataset.id,'export')">📤</button></td>
    </tr>`;
        })
        .join("")
    : `<tr><td colspan="5" style="text-align:center;">Không tìm thấy sản phẩm.</td></tr>`;
}

function chonNhanhKho(id, loai) {
  const selLoai = document.getElementById("khoLoaiPhieu");
  const selSP = document.getElementById("khoSanPham");
  if (!selLoai || !selSP) return;
  selLoai.value = loai;
  selSP.value = String(id);
  doiLoaiPhieuKho(false);
  document.getElementById("khoSoLuong")?.focus();
}

function xuLyPhieuKho(e) {
  e.preventDefault();
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);

  let danhSachLuu = [];
  if (gioPhieuKho.length > 0) {
    danhSachLuu = [...gioPhieuKho];
  } else {
    const kq = docDongHienTaiPhieu();
    if (!kq.ok) return hienLoiFormKho(kq.msg);
    danhSachLuu = [kq.dong];
  }

  const loai = danhSachLuu[0].type;

  // Kiểm tra tồn kho gộp trước khi trừ
  if (loai === "export") {
    const canXuat = {};
    danhSachLuu.forEach((d) => {
      canXuat[String(d.productId)] =
        (canXuat[String(d.productId)] || 0) + d.qty;
    });
    for (const [spId, slCan] of Object.entries(canXuat)) {
      const sp = Kho.sanPham.find((p) => String(p.id) === spId);
      if (!sp || slCan > layTonKhoSo(sp)) {
        return hienLoiFormKho(
          `Không đủ hàng để xuất "${sp?.name || spId}" (cần ${slCan}, tồn ${layTonKhoSo(sp)}).`,
        );
      }
    }
  }

  const ma = (loai === "import" ? "PN" : "PX") + String(Date.now()).slice(-6);
  const timeStr = new Date().toLocaleString("vi-VN");
  const staffName = Kho.nguoiDungHienTai?.fullname || "Quản lý";
  const lichSu = layLichSuKho();

  danhSachLuu.forEach((d, idx) => {
    const sp = Kho.sanPham.find((p) => String(p.id) === String(d.productId));
    if (!sp) return;
    if (d.type === "import") {
      sp.stock = layTonKhoSo(sp) + d.qty;
      sp.lastImportPrice = d.unitPrice;
      sp.supplier = d.supplier;
    } else {
      sp.stock = Math.max(0, layTonKhoSo(sp) - d.qty);
    }

    // Lưu trực tiếp vào lịch sử, TUYỆT ĐỐI KHÔNG cắt giới hạn 100 phần tử
    lichSu.unshift({
      id: Date.now() + idx,
      code: ma,
      time: timeStr,
      type: d.type,
      productId: sp.id,
      productName: sp.name,
      supplier: d.supplier,
      qty: d.qty,
      unitPrice: d.unitPrice,
      total: d.total,
      staff: staffName,
      note: d.note,
    });
  });

  luuDuLieu("tp_products", Kho.sanPham);
  luuDuLieu("tp_stock_history", lichSu);

  const tongSL = danhSachLuu.reduce((t, x) => t + x.qty, 0);
  const tongTien = danhSachLuu.reduce((t, x) => t + x.total, 0);
  gioPhieuKho = [];
  trangLSKho = 1;
  hienThongBao(
    `${loai === "import" ? "Nhập" : "Xuất"} thành công ${danhSachLuu.length} dòng (${tongSL.toLocaleString("vi-VN")} máy) — ${ma}${tongTien > 0 ? ` • ${dinhDangTien(tongTien)}` : ""}!`,
  );
  hienThiQuanLyKho();
}

// ============================================================
// TAB CON 2: LỊCH SỬ NHẬP / XUẤT (KHÔNG GIỚI HẠN 100 DÒNG)
// ============================================================
function veTabLichSuKho() {
  const khung = document.getElementById("noiDungTabConKho");
  const lichSu = layLichSuKho();
  const tapNCC = new Set(layDanhSachNCC().map((n) => _chuanHoaTenNCC(n.name)));
  lichSu.forEach((x) => {
    const ten = _chuanHoaTenNCC(x.supplier);
    if (x.type === "import" && ten && ten !== "—") tapNCC.add(ten);
  });

  khung.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head">
        <div>
          <h4>📜 Nhật ký Nhập / Xuất hàng (tất cả ${lichSu.length.toLocaleString("vi-VN")} dòng)</h4>
          <span class="muted" style="font-size:0.76rem;">Lưu toàn bộ lịch sử, không giới hạn 100 sản phẩm hay 100 dòng.</span>
        </div>
        <div class="toolbar" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="tabConKho='ton-kho';hienThiQuanLyKho();">➕ Tạo phiếu nhập/xuất</button>
          <input type="text" class="search-input" placeholder="🔍 Tìm mã phiếu, SP, NCC, ghi chú..." value="${escapeHtml(tuKhoaLichSuKho)}" oninput="tuKhoaLichSuKho=this.value;trangLSKho=1;veBangLichSuKho();" />
          <select class="search-input" style="min-width:160px;" onchange="boLocNCCLichSu=this.value;trangLSKho=1;veBangLichSuKho();">
            <option value="all" ${boLocNCCLichSu === "all" ? "selected" : ""}>Tất cả NCC</option>
            ${Array.from(tapNCC)
              .map(
                (ten) =>
                  `<option value="${escapeHtml(ten)}" ${boLocNCCLichSu === ten ? "selected" : ""}>${escapeHtml(ten)}</option>`,
              )
              .join("")}
          </select>
          <select class="search-input" style="min-width:125px;" onchange="kichThuocTrangLSKho=Number(this.value);trangLSKho=1;veBangLichSuKho();">
            ${[
              [20, "20 dòng/trang"],
              [50, "50 dòng/trang"],
              [100, "100 dòng/trang"],
              [200, "200 dòng/trang"],
              [0, "Hiện tất cả"],
            ]
              .map(
                ([v, l]) =>
                  `<option value="${v}" ${kichThuocTrangLSKho === v ? "selected" : ""}>${l}</option>`,
              )
              .join("")}
          </select>
          <button type="button" class="btn btn-sm ${boLocLichSuKho === "all" ? "btn-primary" : "btn-outline"}" onclick="boLocLichSuKho='all';trangLSKho=1;veTabLichSuKho();">Tất cả</button>
          <button type="button" class="btn btn-sm ${boLocLichSuKho === "import" ? "btn-primary" : "btn-outline"}" onclick="boLocLichSuKho='import';trangLSKho=1;veTabLichSuKho();">Nhập</button>
          <button type="button" class="btn btn-sm ${boLocLichSuKho === "export" ? "btn-primary" : "btn-outline"}" onclick="boLocLichSuKho='export';trangLSKho=1;veTabLichSuKho();">Xuất</button>
        </div>
      </div>
      <div id="tomTatLSKho" class="kho-hist-summary"></div>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Mã phiếu</th><th>Thời gian</th><th>Loại</th><th>Sản phẩm</th><th>NCC</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th>Ghi chú</th></tr></thead>
          <tbody id="bangLSKho"></tbody>
        </table>
      </div>
      <div id="pagerLSKho"></div>
    </div>
  `;
  veBangLichSuKho();
}

function chuyenTrangLSKho(p) {
  trangLSKho = p;
  veBangLichSuKho();
}

function veBangLichSuKho() {
  const q = tuKhoaLichSuKho.trim().toLowerCase();
  let ds = layLichSuKho();
  if (boLocLichSuKho !== "all") {
    ds = ds.filter((x) => x.type === boLocLichSuKho);
  }
  if (boLocNCCLichSu !== "all") {
    ds = ds.filter((x) => _chuanHoaTenNCC(x.supplier) === boLocNCCLichSu);
  }
  if (q) {
    ds = ds.filter(
      (x) =>
        String(x.code || "")
          .toLowerCase()
          .includes(q) ||
        String(x.productName || "")
          .toLowerCase()
          .includes(q) ||
        String(x.supplier || "")
          .toLowerCase()
          .includes(q) ||
        String(x.staff || "")
          .toLowerCase()
          .includes(q) ||
        String(x.note || "")
          .toLowerCase()
          .includes(q),
    );
  }

  const dsNhap = ds.filter((x) => x.type === "import");
  const dsXuat = ds.filter((x) => x.type === "export");
  const tongSLNhap = dsNhap.reduce((t, x) => t + (Number(x.qty) || 0), 0);
  const tongNhap = dsNhap.reduce((t, x) => t + layThanhTienPhieu(x), 0);
  const tongSLXuat = dsXuat.reduce((t, x) => t + (Number(x.qty) || 0), 0);
  const tongXuat = dsXuat.reduce((t, x) => t + layThanhTienPhieu(x), 0);

  const tomTatEl = document.getElementById("tomTatLSKho");
  if (tomTatEl) {
    tomTatEl.innerHTML = `
      <div class="kho-hist-stat"><b>📥 Tổng nhập (${tongSLNhap.toLocaleString("vi-VN")} máy)</b><b style="color:#7c3aed;">${dinhDangTien(tongNhap)}</b></div>
      <div class="kho-hist-stat"><b>📤 Tổng xuất (${tongSLXuat.toLocaleString("vi-VN")} máy)</b><b style="color:#dc2626;">${dinhDangTien(tongXuat)}</b></div>
    `;
  }

  let start = 0;
  let hien = ds;
  let tongTrang = 1;
  if (kichThuocTrangLSKho > 0) {
    tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangLSKho));
    if (trangLSKho > tongTrang) trangLSKho = tongTrang;
    start = (trangLSKho - 1) * kichThuocTrangLSKho;
    hien = ds.slice(start, start + kichThuocTrangLSKho);
  }

  const tbody = document.getElementById("bangLSKho");
  if (tbody) {
    tbody.innerHTML = hien.length
      ? hien
          .map((x, idx) => {
            const laNhap = x.type === "import";
            const dg = layDonGiaPhieu(x);
            const tt = layThanhTienPhieu(x);
            const tenNCC = _chuanHoaTenNCC(x.supplier);
            const nutNCC =
              laNhap && tenNCC && tenNCC !== "—"
                ? `<button type="button" data-name="${escapeHtml(tenNCC)}" onclick="moModalLichSuNCC(this.dataset.name)" style="border:none;background:none;color:#2563eb;font-weight:600;cursor:pointer;padding:0;text-align:left;text-decoration:underline;">${escapeHtml(tenNCC)}</button>`
                : escapeHtml(x.supplier || "—");

            return `<tr>
        <td class="muted">${start + idx + 1}</td>
        <td><button type="button" data-code="${escapeHtml(x.code)}" onclick="xemChiTietPhieuKho(this.dataset.code)" style="border:none;background:none;color:#0f172a;font-weight:800;cursor:pointer;padding:0;text-decoration:underline;">${escapeHtml(x.code)}</button></td>
        <td>${escapeHtml(x.time)}</td>
        <td><span class="badge ${laNhap ? "badge-ok" : "badge-danger"}">${laNhap ? "Nhập" : "Xuất"}</span></td>
        <td><b>${escapeHtml(x.productName)}</b></td>
        <td>${nutNCC}</td>
        <td><b style="color:${laNhap ? "#16a34a" : "#dc2626"};">${laNhap ? "+" : "-"}${Number(x.qty).toLocaleString("vi-VN")}</b></td>
        <td>${dg > 0 ? dinhDangTien(dg) : "—"}</td>
        <td>${tt > 0 ? `<b style="color:${laNhap ? "#7c3aed" : "#dc2626"};">${dinhDangTien(tt)}</b>` : "—"}</td>
        <td>${escapeHtml(x.note)}</td>
      </tr>`;
          })
          .join("")
      : `<tr><td colspan="10" style="text-align:center;">Chưa có dữ liệu.</td></tr>`;
  }

  const pager = document.getElementById("pagerLSKho");
  if (pager) {
    pager.innerHTML = _phanTrangKhoHtml(
      trangLSKho,
      tongTrang,
      ds.length,
      start,
      kichThuocTrangLSKho,
      "chuyenTrangLSKho",
    );
  }
}

function xemChiTietPhieuKho(maPhieu) {
  const ds = layLichSuKho().filter((x) => String(x.code) === String(maPhieu));
  if (!ds.length) return hienThongBao("Không tìm thấy phiếu!");
  const dau = ds[0];
  const laNhap = dau.type === "import";
  const tongSL = ds.reduce((t, x) => t + (Number(x.qty) || 0), 0);
  const tongTien = ds.reduce((t, x) => t + layThanhTienPhieu(x), 0);

  moModal(
    `🧾 Chi tiết phiếu ${escapeHtml(maPhieu)}`,
    `<div style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font-size:0.86rem;display:flex;flex-direction:column;gap:4px;">
        <div>Loại phiếu: <span class="badge ${laNhap ? "badge-ok" : "badge-danger"}">${laNhap ? "Nhập kho" : "Xuất kho"}</span> • Thời gian: <b>${escapeHtml(dau.time)}</b></div>
        <div>Người lập: <b>${escapeHtml(dau.staff || "—")}</b> • Số dòng: <b>${ds.length}</b> • Tổng SL: <b>${tongSL.toLocaleString("vi-VN")} máy</b></div>
        <div>Tổng giá trị: <b style="color:${laNhap ? "#7c3aed" : "#dc2626"};">${dinhDangTien(tongTien)}</b></div>
      </div>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Sản phẩm</th><th>NCC</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th>Ghi chú</th></tr></thead>
          <tbody>
            ${ds
              .map(
                (x, i) => `
              <tr>
                <td class="muted">${i + 1}</td>
                <td><b>${escapeHtml(x.productName)}</b></td>
                <td>${escapeHtml(x.supplier)}</td>
                <td><b>${Number(x.qty).toLocaleString("vi-VN")}</b></td>
                <td>${layDonGiaPhieu(x) > 0 ? dinhDangTien(layDonGiaPhieu(x)) : "—"}</td>
                <td><b>${layThanhTienPhieu(x) > 0 ? dinhDangTien(layThanhTienPhieu(x)) : "—"}</b></td>
                <td>${escapeHtml(x.note)}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>`,
    `<button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>`,
    true,
  );
}

// ============================================================
// TAB CON 3: NHÀ CUNG CẤP & THỐNG KÊ / LỊCH SỬ CUNG CẤP
// ============================================================
function tongHopThongKeNCC(tenNCC, lichSu) {
  const target = _chuanHoaTenNCC(tenNCC);
  const dsNhap = lichSu.filter(
    (x) => x.type === "import" && _chuanHoaTenNCC(x.supplier) === target,
  );
  const maPhieu = new Set(dsNhap.map((x) => x.code));
  const theoSP = {};
  let tongMay = 0;
  let tongTien = 0;

  dsNhap.forEach((x) => {
    const key =
      x.productId != null
        ? `id_${x.productId}`
        : `name_${String(x.productName || "").toLowerCase()}`;
    if (!theoSP[key]) {
      theoSP[key] = {
        name: x.productName,
        qty: 0,
        times: 0,
        total: 0,
        lastPrice: 0,
        lastTime: x.time || "",
      };
    }
    const q = Number(x.qty) || 0;
    const tt = layThanhTienPhieu(x);
    theoSP[key].qty += q;
    theoSP[key].times += 1;
    theoSP[key].total += tt;
    // lịch sử được unshift nên bản ghi đầu tiên là gần nhất
    if (!theoSP[key].lastPrice) theoSP[key].lastPrice = layDonGiaPhieu(x);
    tongMay += q;
    tongTien += tt;
  });

  const dsSPDaCungCap = Object.values(theoSP).sort((a, b) => b.qty - a.qty);
  return {
    dsNhap,
    soPhieu: maPhieu.size,
    soDongSP: dsSPDaCungCap.length,
    tongMay,
    tongTien,
    dsSPDaCungCap,
  };
}

function veTabNhaCungCap() {
  const dsNCC = layDanhSachNCC();
  const lichSu = layLichSuKho();

  // Gom thêm các NCC cũ từng nhập hàng nhưng đã xóa khỏi danh mục
  const tenDangCo = new Set(dsNCC.map((n) => _chuanHoaTenNCC(n.name)));
  const nccLichSuCu = Array.from(
    new Set(
      lichSu
        .filter((x) => x.type === "import")
        .map((x) => _chuanHoaTenNCC(x.supplier))
        .filter((ten) => ten && ten !== "—" && !tenDangCo.has(ten)),
    ),
  );

  document.getElementById("noiDungTabConKho").innerHTML = `
    <div class="admin-card">
      <div class="admin-card-head">
        <h4>🏢 Nhà cung cấp &amp; Thống kê số lượng đã cung cấp</h4>
      </div>
      <form onsubmit="themNCC(event)" style="margin-bottom:14px;">
        <div class="form-grid">
          <div class="form-group"><label>Tên NCC *</label><input id="nccTen" required /></div>
          <div class="form-group"><label>Số điện thoại</label><input id="nccSdt" /></div>
          <div class="form-group"><label>Địa chỉ</label><input id="nccDiaChi" /></div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">➕ Thêm nhà cung cấp</button>
      </form>

      <div class="kho-ncc-grid">
        ${dsNCC
          .map((n) => {
            const st = tongHopThongKeNCC(n.name, lichSu);
            const soSPGanNhat = Kho.sanPham.filter(
              (sp) => _chuanHoaTenNCC(sp.supplier) === _chuanHoaTenNCC(n.name),
            ).length;
            const tomTatSP = st.dsSPDaCungCap
              .slice(0, 3)
              .map(
                (p) =>
                  `${escapeHtml(p.name)} (${p.qty.toLocaleString("vi-VN")})`,
              )
              .join(" • ");

            return `
              <div class="kho-ncc-card">
                <div>
                  <b>🏢 ${escapeHtml(n.name)}</b>
                  <div class="kho-ncc-meta">
                    <span>📞 ${escapeHtml(n.phone)} • 📍 ${escapeHtml(n.address)}</span>
                    <span>📦 Đã cung cấp: <b>${st.soDongSP} dòng SP</b> / <b style="color:#2563eb;">${st.tongMay.toLocaleString("vi-VN")} máy</b></span>
                    <span>🧾 Số phiếu: <b>${st.soPhieu}</b> • Tổng nhập: <b style="color:#7c3aed;">${dinhDangTien(st.tongTien)}</b></span>
                    <span>🏷️ Đang là NCC gần nhất của: <b>${soSPGanNhat} SP</b></span>
                    ${tomTatSP ? `<span style="font-size:0.76rem;color:#0f766e;">${tomTatSP}${st.soDongSP > 3 ? ` … (+${st.soDongSP - 3} SP)` : ""}</span>` : `<span class="muted" style="font-size:0.76rem;">Chưa có phiếu nhập nào.</span>`}
                  </div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;margin-top:6px;">
                  <button type="button" class="btn btn-primary btn-sm" data-name="${escapeHtml(n.name)}" onclick="moModalLichSuNCC(this.dataset.name)">📜 Lịch sử NCC</button>
                  <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(n.id)}" onclick="suaNCC(this.dataset.id)">Sửa</button>
                  <button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(n.id)}" onclick="xoaNCC(this.dataset.id)">Xóa</button>
                </div>
              </div>`;
          })
          .join("")}

        ${nccLichSuCu
          .map((ten) => {
            const st = tongHopThongKeNCC(ten, lichSu);
            return `
              <div class="kho-ncc-card" style="opacity:0.86;">
                <div>
                  <b>🏛️ ${escapeHtml(ten)}</b> <span class="badge" style="background:#f1f5f9;color:#475569;">Đã lưu trữ</span>
                  <div class="kho-ncc-meta">
                    <span>📦 Đã cung cấp: <b>${st.soDongSP} dòng SP</b> / <b style="color:#2563eb;">${st.tongMay.toLocaleString("vi-VN")} máy</b></span>
                    <span>🧾 Số phiếu: <b>${st.soPhieu}</b> • Tổng nhập: <b style="color:#7c3aed;">${dinhDangTien(st.tongTien)}</b></span>
                  </div>
                </div>
                <div style="text-align:right;margin-top:6px;">
                  <button type="button" class="btn btn-outline btn-sm" data-name="${escapeHtml(ten)}" onclick="moModalLichSuNCC(this.dataset.name)">📜 Xem lịch sử</button>
                </div>
              </div>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function moModalLichSuNCC(tenNCC) {
  nccDangXemLS = _chuanHoaTenNCC(tenNCC);
  tuKhoaLSNCCModal = "";
  trangLSNCCModal = 1;
  const st = tongHopThongKeNCC(nccDangXemLS, layLichSuKho());

  moModal(
    `🏢 Lịch sử cung cấp: ${escapeHtml(nccDangXemLS)}`,
    `<div style="display:flex;flex-direction:column;gap:14px;">
      <div class="kho-hist-summary" style="margin:0;">
        <div class="kho-hist-stat"><b>Số dòng SP đã cấp</b><b>${st.soDongSP} SP</b></div>
        <div class="kho-hist-stat"><b>Tổng số máy đã cấp</b><b style="color:#2563eb;">${st.tongMay.toLocaleString("vi-VN")} máy</b></div>
        <div class="kho-hist-stat"><b>Số phiếu / Giá trị nhập</b><b style="color:#7c3aed;">${st.soPhieu} phiếu • ${dinhDangTien(st.tongTien)}</b></div>
      </div>

      <div>
        <h4 style="margin:0 0 8px;">📊 Tổng hợp theo từng sản phẩm đã cung cấp</h4>
        <div class="table-wrap" style="max-height:210px;overflow-y:auto;">
          <table class="admin-table">
            <thead><tr><th>Sản phẩm</th><th>Số lần nhập</th><th>Tổng SL đã cấp</th><th>Giá nhập gần nhất</th><th>Ngày gần nhất</th><th>Tổng tiền</th></tr></thead>
            <tbody>
              ${
                st.dsSPDaCungCap.length
                  ? st.dsSPDaCungCap
                      .map(
                        (p) => `
                  <tr>
                    <td><b>${escapeHtml(p.name)}</b></td>
                    <td>${p.times} lần</td>
                    <td><b style="color:#2563eb;">${p.qty.toLocaleString("vi-VN")} máy</b></td>
                    <td>${p.lastPrice > 0 ? dinhDangTien(p.lastPrice) : "—"}</td>
                    <td class="muted" style="font-size:0.78rem;">${escapeHtml(p.lastTime || "—")}</td>
                    <td><b style="color:#7c3aed;">${dinhDangTien(p.total)}</b></td>
                  </tr>`,
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;">Nhà cung cấp này chưa cung cấp sản phẩm nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h4 style="margin:0;">📜 Chi tiết toàn bộ phiếu nhập (<span id="demDongLSNCCModal">${st.dsNhap.length}</span> dòng)</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <input type="text" class="search-input" placeholder="🔍 Lọc mã phiếu, tên SP, ghi chú..." value="" oninput="tuKhoaLSNCCModal=this.value;trangLSNCCModal=1;veBangLSNCCTrongModal();" />
            <select class="search-input" style="min-width:120px;" onchange="kichThuocTrangLSNCCModal=Number(this.value);trangLSNCCModal=1;veBangLSNCCTrongModal();">
              ${[
                [25, "25 dòng/trang"],
                [50, "50 dòng/trang"],
                [100, "100 dòng/trang"],
                [0, "Hiện tất cả"],
              ]
                .map(
                  ([v, l]) =>
                    `<option value="${v}" ${kichThuocTrangLSNCCModal === v ? "selected" : ""}>${l}</option>`,
                )
                .join("")}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead><tr><th>#</th><th>Mã phiếu</th><th>Thời gian</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th>Ghi chú</th></tr></thead>
            <tbody id="bangChiTietLSNCC"></tbody>
          </table>
        </div>
        <div id="pagerLSNCCModal"></div>
      </div>
    </div>`,
    `<button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>`,
    true,
  );

  veBangLSNCCTrongModal();
}

function chuyenTrangLSNCCModal(p) {
  trangLSNCCModal = p;
  veBangLSNCCTrongModal();
}

function veBangLSNCCTrongModal() {
  const tbody = document.getElementById("bangChiTietLSNCC");
  const pager = document.getElementById("pagerLSNCCModal");
  const demEl = document.getElementById("demDongLSNCCModal");
  if (!tbody) return;

  const st = tongHopThongKeNCC(nccDangXemLS, layLichSuKho());
  const q = tuKhoaLSNCCModal.trim().toLowerCase();
  const dsLoc = st.dsNhap.filter(
    (x) =>
      !q ||
      String(x.code || "")
        .toLowerCase()
        .includes(q) ||
      String(x.productName || "")
        .toLowerCase()
        .includes(q) ||
      String(x.note || "")
        .toLowerCase()
        .includes(q),
  );
  if (demEl) demEl.textContent = dsLoc.length.toLocaleString("vi-VN");

  let start = 0;
  let hien = dsLoc;
  let tongTrang = 1;
  if (kichThuocTrangLSNCCModal > 0) {
    tongTrang = Math.max(1, Math.ceil(dsLoc.length / kichThuocTrangLSNCCModal));
    if (trangLSNCCModal > tongTrang) trangLSNCCModal = tongTrang;
    start = (trangLSNCCModal - 1) * kichThuocTrangLSNCCModal;
    hien = dsLoc.slice(start, start + kichThuocTrangLSNCCModal);
  }

  tbody.innerHTML = hien.length
    ? hien
        .map(
          (x, i) => `
        <tr>
          <td class="muted">${start + i + 1}</td>
          <td><b>${escapeHtml(x.code)}</b></td>
          <td>${escapeHtml(x.time)}</td>
          <td><b>${escapeHtml(x.productName)}</b></td>
          <td><b style="color:#16a34a;">+${Number(x.qty).toLocaleString("vi-VN")}</b></td>
          <td>${layDonGiaPhieu(x) > 0 ? dinhDangTien(layDonGiaPhieu(x)) : "—"}</td>
          <td><b style="color:#7c3aed;">${layThanhTienPhieu(x) > 0 ? dinhDangTien(layThanhTienPhieu(x)) : "—"}</b></td>
          <td>${escapeHtml(x.note)}</td>
        </tr>`,
        )
        .join("")
    : `<tr><td colspan="8" style="text-align:center;">Không có dòng phù hợp.</td></tr>`;

  if (pager) {
    pager.innerHTML = _phanTrangKhoHtml(
      trangLSNCCModal,
      tongTrang,
      dsLoc.length,
      start,
      kichThuocTrangLSNCCModal,
      "chuyenTrangLSNCCModal",
    );
  }
}

function themNCC(e) {
  e.preventDefault();
  const name = document.getElementById("nccTen").value.trim();
  if (!name) return;
  const ds = layDanhSachNCC();
  if (
    ds.some((x) => _chuanHoaTenNCC(x.name).toLowerCase() === name.toLowerCase())
  ) {
    return hienThongBao("NCC đã tồn tại!");
  }
  ds.push({
    id: Date.now(),
    name,
    phone: document.getElementById("nccSdt").value.trim() || "—",
    address: document.getElementById("nccDiaChi").value.trim() || "—",
  });
  luuDuLieu("tp_suppliers", ds);
  hienThongBao(`Đã thêm NCC "${name}"!`);
  hienThiQuanLyKho();
}

function suaNCC(id) {
  const ds = layDanhSachNCC();
  const n = ds.find((x) => String(x.id) === String(id));
  if (!n) return;
  moModal(
    `✏️ Sửa nhà cung cấp`,
    `<form data-id="${escapeHtml(n.id)}" onsubmit="luuSuaNCC(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:10px;">
      <div class="form-group"><label>Tên NCC *</label><input id="suaNccTen" required value="${escapeHtml(n.name)}" /></div>
      <div class="form-group"><label>Số điện thoại</label><input id="suaNccSdt" value="${escapeHtml(n.phone)}" /></div>
      <div class="form-group"><label>Địa chỉ</label><input id="suaNccDiaChi" value="${escapeHtml(n.address)}" /></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Hủy</button>
        <button type="submit" class="btn btn-primary">Lưu thay đổi</button>
      </div>
    </form>`,
  );
}

function luuSuaNCC(e, id) {
  e.preventDefault();
  const ds = layDanhSachNCC();
  const n = ds.find((x) => String(x.id) === String(id));
  if (!n) return;
  const tenCu = _chuanHoaTenNCC(n.name);
  const tenMoi = document.getElementById("suaNccTen").value.trim();
  if (!tenMoi) return;
  if (
    ds.some(
      (x) =>
        String(x.id) !== String(id) &&
        _chuanHoaTenNCC(x.name).toLowerCase() === tenMoi.toLowerCase(),
    )
  ) {
    return hienThongBao("Tên NCC đã trùng!");
  }
  n.name = tenMoi;
  n.phone = document.getElementById("suaNccSdt").value.trim() || "—";
  n.address = document.getElementById("suaNccDiaChi").value.trim() || "—";
  luuDuLieu("tp_suppliers", ds);

  // Nếu đổi tên NCC thì đồng bộ sang lịch sử & sản phẩm luôn
  if (tenCu !== tenMoi) {
    const ls = layLichSuKho();
    ls.forEach((x) => {
      if (_chuanHoaTenNCC(x.supplier) === tenCu) x.supplier = tenMoi;
    });
    luuDuLieu("tp_stock_history", ls);

    Kho.sanPham = docStorage("tp_products", Kho.sanPham);
    Kho.sanPham.forEach((sp) => {
      if (_chuanHoaTenNCC(sp.supplier) === tenCu) sp.supplier = tenMoi;
    });
    luuDuLieu("tp_products", Kho.sanPham);

    if (boLocNCCLichSu === tenCu) boLocNCCLichSu = tenMoi;
  }

  dongModal();
  hienThongBao(`Đã cập nhật NCC "${tenMoi}"!`);
  hienThiQuanLyKho();
}

function xoaNCC(id) {
  const ds = layDanhSachNCC();
  const n = ds.find((x) => String(x.id) === String(id));
  if (
    !n ||
    !confirm(
      `Xóa NCC "${n.name}"? (Lịch sử nhập cũ của NCC vẫn được giữ ở mục Đã lưu trữ.)`,
    )
  ) {
    return;
  }
  luuDuLieu(
    "tp_suppliers",
    ds.filter((x) => String(x.id) !== String(id)),
  );
  hienThiQuanLyKho();
}
