// ============================================================
// QUẢN LÝ MÃ GIẢM GIÁ (VOUCHERS PRO)
// (Gắn bật/tắt hiển thị mã chọn nhanh trong Giỏ hàng: showInCart)
// ============================================================

let boLocVoucher = "all";
let tuKhoaVoucher = "";

function _ngayHomNayVC() {
  if (typeof layNgayHomNayISO === "function") return layNgayHomNayISO();
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function _congNgayISOVC(soNgay) {
  const d = new Date();
  d.setDate(d.getDate() + soNgay);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function _layTrangThaiVC(v) {
  if (typeof layTrangThaiVoucher === "function") return layTrangThaiVoucher(v);
  if (v.active === false) {
    return { key: "paused", label: "Tạm dừng", badge: "badge-muted" };
  }
  const today = _ngayHomNayVC();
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

function _hienTrongGioVC(v) {
  return v?.showInCart !== false;
}

function _demVoucher() {
  const dem = {
    all: Kho.maGiamGia.length,
    active: 0,
    upcoming: 0,
    out: 0,
    expired: 0,
    paused: 0,
    inCart: 0,
    hiddenCart: 0,
    inCartActive: 0,
  };
  Kho.maGiamGia.forEach((v) => {
    const tt = _layTrangThaiVC(v);
    dem[tt.key] = (dem[tt.key] || 0) + 1;
    if (_hienTrongGioVC(v)) {
      dem.inCart += 1;
      if (tt.key === "active") dem.inCartActive += 1;
    } else {
      dem.hiddenCart += 1;
    }
  });
  return dem;
}

function hienThiBangMaGiamGia() {
  const khung = document.getElementById("tabMaGiamGia");
  if (!khung) return;
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);

  const dem = _demVoucher();
  const filters = [
    ["all", "Tất cả"],
    ["active", "Đang chạy"],
    ["upcoming", "Sắp diễn ra"],
    ["out", "Hết lượt"],
    ["expired", "Hết hạn"],
    ["paused", "Tạm dừng"],
    ["inCart", "Hiện ở giỏ"],
    ["hiddenCart", "Ẩn khỏi giỏ"],
  ];

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">🎟️</div><div><div class="kpi-label">Tổng số mã</div><div class="kpi-val">${dem.all}</div><div class="kpi-sub">${dem.inCart} mã bật hiển thị giỏ</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#16a34a;">🟢</div><div><div class="kpi-label">Đang hoạt động</div><div class="kpi-val" style="color:#16a34a;">${dem.active}</div><div class="kpi-sub">🛒 ${dem.inCartActive} mã hiện ở Giỏ hàng</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fffbeb;color:#d97706;">🕒</div><div><div class="kpi-label">Sắp diễn ra</div><div class="kpi-val" style="color:#d97706;">${dem.upcoming}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef2f2;color:#dc2626;">⛔</div><div><div class="kpi-label">Hết lượt / Hết hạn / Dừng</div><div class="kpi-val" style="color:#dc2626;">${dem.out + dem.expired + dem.paused}</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head" style="gap:10px;flex-wrap:wrap;">
          <div class="toolbar" style="flex-wrap:wrap;">
            ${filters
              .map(
                ([k, lbl]) =>
                  `<button type="button" class="pill-btn ${boLocVoucher === k ? "active" : ""}" onclick="boLocVoucher='${k}';hienThiBangMaGiamGia();">${lbl} (${dem[k] || 0})</button>`,
              )
              .join("")}
          </div>
          <div class="toolbar" style="flex-wrap:wrap;">
            <input class="search-input" placeholder="🔍 Tìm mã, mô tả..." value="${escapeHtml(tuKhoaVoucher)}" oninput="tuKhoaVoucher=this.value;veDanhSachVoucher();" />
            <button type="button" class="btn btn-primary btn-sm" onclick="moModalVoucher('')">➕ Tạo mã mới</button>
          </div>
        </div>

        <div id="luoiVoucherAdmin" class="vc-grid"></div>
      </div>
    </div>
  `;

  veDanhSachVoucher();
}

function veDanhSachVoucher() {
  const luoi = document.getElementById("luoiVoucherAdmin");
  if (!luoi) return;

  const q = tuKhoaVoucher.trim().toLowerCase();
  const ds = Kho.maGiamGia.filter((v) => {
    const tt = _layTrangThaiVC(v);
    let khopTT = true;
    if (boLocVoucher === "inCart") khopTT = _hienTrongGioVC(v);
    else if (boLocVoucher === "hiddenCart") khopTT = !_hienTrongGioVC(v);
    else if (boLocVoucher !== "all") khopTT = tt.key === boLocVoucher;

    const khopQ =
      !q ||
      String(v.code || "")
        .toLowerCase()
        .includes(q) ||
      String(v.desc || "")
        .toLowerCase()
        .includes(q);
    return khopTT && khopQ;
  });

  luoi.innerHTML = ds.length
    ? ds
        .map((v) => {
          const tt = _layTrangThaiVC(v);
          const qty = Math.max(1, Number(v.quantity) || 0);
          const used = Math.max(0, Number(v.used) || 0);
          const pct = Math.min(100, Math.round((used / qty) * 100));
          const hienGio = _hienTrongGioVC(v);
          const moTaGiam =
            v.type === "percent"
              ? Number(v.maxDiscount) > 0
                ? `Giảm ${v.value}% (tối đa ${dinhDangTien(v.maxDiscount)})`
                : `Giảm ${v.value}%`
              : `Giảm ${dinhDangTien(v.value)}`;

          const nhanGio = hienGio
            ? tt.key === "active"
              ? `<span style="display:inline-flex;align-items:center;gap:4px;font-size:0.74rem;font-weight:700;color:#0369a1;background:#e0f2fe;padding:2px 8px;border-radius:999px;">🛒 Hiện chọn nhanh ở Giỏ</span>`
              : `<span style="display:inline-flex;align-items:center;gap:4px;font-size:0.74rem;font-weight:600;color:#64748b;background:#f1f5f9;padding:2px 8px;border-radius:999px;">🛒 Đang bật (chờ hiệu lực)</span>`
            : `<span style="display:inline-flex;align-items:center;gap:4px;font-size:0.74rem;font-weight:700;color:#92400e;background:#fef3c7;padding:2px 8px;border-radius:999px;">🙈 Ẩn ở Giỏ (chỉ nhập tay)</span>`;

          return `
            <div class="vc-card ${tt.key}">
              <div class="vc-head">
                <span class="vc-code">${escapeHtml(v.code)}</span>
                <span class="badge ${tt.badge}">${escapeHtml(tt.label)}</span>
              </div>
              <div class="vc-val">${moTaGiam}</div>
              <div style="margin:4px 0 6px;">${nhanGio}</div>
              <div class="vc-meta">
                ${v.desc ? `<span>${escapeHtml(v.desc)}</span>` : ""}
                <span>Đơn tối thiểu: <b>${dinhDangTien(v.minOrder || 0)}</b></span>
                <span>Hiệu lực: ${escapeHtml(v.startDate || "—")} → ${escapeHtml(v.endDate || "—")}</span>
                <span>Đã dùng: <b>${used}/${v.quantity}</b> (${pct}%)</span>
              </div>
              <div class="vc-bar"><div class="vc-bar-fill" style="width:${pct}%;"></div></div>
              <div class="vc-actions" style="flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" data-code="${escapeHtml(v.code)}" onclick="copyMaVoucher(this.dataset.code)">Copy</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(v.id)}" onclick="daoHienTrongGioVoucher(this.dataset.id)">${hienGio ? "🙈 Ẩn giỏ" : "🛒 Hiện giỏ"}</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(v.id)}" onclick="moModalVoucher(this.dataset.id)">Sửa</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(v.id)}" onclick="daoTrangThaiVoucher(this.dataset.id)">${v.active !== false ? "Tạm dừng" : "Bật lại"}</button>
                <button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(v.id)}" onclick="xoaVoucher(this.dataset.id)">Xóa</button>
              </div>
            </div>`;
        })
        .join("")
    : `<p class="muted">Không có mã giảm giá phù hợp.</p>`;
}

function copyMaVoucher(code) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(code)
      .then(() => hienThongBao(`Đã copy ${code}!`))
      .catch(() => _copyFallbackVC(code));
    return;
  }
  _copyFallbackVC(code);
}

function _copyFallbackVC(code) {
  const ta = document.createElement("textarea");
  ta.value = code;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    hienThongBao(`Đã copy ${code}!`);
  } catch {
    hienThongBao(`Mã của bạn: ${code}`);
  }
  document.body.removeChild(ta);
}

function moModalVoucher(id = "") {
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);
  const v = id ? Kho.maGiamGia.find((x) => String(x.id) === String(id)) : null;
  const laPercent = !v || v.type === "percent";

  moModal(
    v ? `✏️ Sửa mã ${escapeHtml(v.code)}` : "➕ Tạo mã giảm giá mới",
    `
    <form data-id="${v ? escapeHtml(v.id) : ""}" onsubmit="luuVoucher(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-grid">
        <div class="form-group"><label>Mã code *</label><input id="vcCode" required style="text-transform:uppercase;" placeholder="VD: TECH10" value="${escapeHtml(v?.code || "")}" /></div>
        <div class="form-group">
          <label>Loại giảm *</label>
          <select id="vcType" onchange="capNhatLoaiGiamVoucher()">
            <option value="percent" ${laPercent ? "selected" : ""}>Phần trăm (%)</option>
            <option value="fixed" ${!laPercent ? "selected" : ""}>Số tiền cố định (đ)</option>
          </select>
        </div>
      </div>
      <div class="form-grid">
        <div class="form-group"><label id="nhanVcVal">${laPercent ? "Giá trị giảm (%) *" : "Số tiền giảm (VNĐ) *"}</label><input id="vcVal" type="number" min="1" ${laPercent ? 'max="100"' : ""} required value="${v?.value ?? 10}" /></div>
        <div class="form-group" id="nhomVcMax" style="opacity:${laPercent ? "1" : "0.55"};"><label>Giảm tối đa (VNĐ, 0 = không giới hạn)</label><input id="vcMax" type="number" min="0" ${laPercent ? "" : "disabled"} value="${v?.maxDiscount ?? (laPercent ? 1000000 : 0)}" /></div>
        <div class="form-group"><label>Đơn tối thiểu (VNĐ)</label><input id="vcMin" type="number" min="0" value="${v?.minOrder ?? 0}" /></div>
      </div>
      <div class="form-grid">
        <div class="form-group"><label>Ngày bắt đầu</label><input id="vcStart" type="date" value="${escapeHtml(v?.startDate || _ngayHomNayVC())}" /></div>
        <div class="form-group"><label>Ngày kết thúc</label><input id="vcEnd" type="date" value="${escapeHtml(v?.endDate || _congNgayISOVC(30))}" /></div>
        <div class="form-group"><label>Tổng lượt *${v ? ` (đã dùng ${Number(v.used) || 0})` : ""}</label><input id="vcQty" type="number" min="${Math.max(1, Number(v?.used) || 0)}" step="1" required value="${v?.quantity ?? 50}" /></div>
      </div>
      <div class="form-group"><label>Mô tả ngắn</label><input id="vcDesc" placeholder="VD: Giảm 10% cho đơn từ 5 triệu" value="${escapeHtml(v?.desc || "")}" /></div>
      <div style="display:flex;flex-direction:column;gap:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;">
        <label style="display:flex;align-items:center;gap:7px;font-weight:600;font-size:0.86rem;cursor:pointer;">
          <input id="vcActive" type="checkbox" ${v?.active !== false ? "checked" : ""} /> Kích hoạt mã ngay
        </label>
        <label style="display:flex;align-items:center;gap:7px;font-weight:600;font-size:0.86rem;cursor:pointer;">
          <input id="vcShowInCart" type="checkbox" ${v?.showInCart !== false ? "checked" : ""} /> Hiển thị trong danh sách mã chọn nhanh tại Giỏ hàng
        </label>
        <span class="muted" style="font-size:0.75rem;padding-left:22px;">Nếu bỏ chọn, khách vẫn có thể tự nhập tay mã này nếu còn hiệu lực.</span>
      </div>
      <button type="submit" class="btn btn-primary">💾 Lưu mã giảm giá</button>
    </form>
  `,
    "",
    true,
  );
}

function capNhatLoaiGiamVoucher() {
  const type = document.getElementById("vcType")?.value || "percent";
  const grpMax = document.getElementById("nhomVcMax");
  const inpVal = document.getElementById("vcVal");
  const inpMax = document.getElementById("vcMax");
  const lblVal = document.getElementById("nhanVcVal");

  if (lblVal) {
    lblVal.textContent =
      type === "percent" ? "Giá trị giảm (%) *" : "Số tiền giảm (VNĐ) *";
  }
  if (inpVal) {
    if (type === "percent") {
      inpVal.max = "100";
      if (Number(inpVal.value) > 100) inpVal.value = "10";
    } else {
      inpVal.removeAttribute("max");
    }
  }
  if (grpMax) grpMax.style.opacity = type === "percent" ? "1" : "0.55";
  if (inpMax) inpMax.disabled = type !== "percent";
}

function luuVoucher(e, id) {
  e.preventDefault();
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);

  const code = document.getElementById("vcCode").value.trim().toUpperCase();
  if (!code || /\s/.test(code)) {
    return hienThongBao(
      "Mã giảm giá không được để trống hoặc chứa khoảng trắng!",
    );
  }
  if (
    Kho.maGiamGia.some(
      (x) =>
        String(x.code || "").toUpperCase() === code &&
        String(x.id) !== String(id),
    )
  ) {
    return hienThongBao("Mã này đã tồn tại!");
  }

  const type = document.getElementById("vcType").value;
  const value = Number(document.getElementById("vcVal").value) || 0;
  if (value <= 0) {
    return hienThongBao("Giá trị giảm phải lớn hơn 0!");
  }
  if (type === "percent" && value > 100) {
    return hienThongBao("Giảm theo phần trăm không được vượt quá 100%!");
  }

  const startDate = document.getElementById("vcStart").value;
  const endDate = document.getElementById("vcEnd").value;
  if (startDate && endDate && endDate < startDate) {
    return hienThongBao("Ngày kết thúc không được nhỏ hơn ngày bắt đầu!");
  }

  const quantity = Number(document.getElementById("vcQty").value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    return hienThongBao("Tổng lượt phải là số nguyên lớn hơn 0!");
  }

  const idx = id
    ? Kho.maGiamGia.findIndex((x) => String(x.id) === String(id))
    : -1;
  if (idx !== -1 && quantity < (Number(Kho.maGiamGia[idx].used) || 0)) {
    return hienThongBao(
      `Tổng lượt (${quantity}) không được nhỏ hơn số lượt đã dùng (${Kho.maGiamGia[idx].used})!`,
    );
  }

  const obj = {
    code,
    type,
    value,
    maxDiscount:
      type === "percent"
        ? Math.max(0, Number(document.getElementById("vcMax").value) || 0)
        : 0,
    minOrder: Math.max(0, Number(document.getElementById("vcMin").value) || 0),
    startDate,
    endDate,
    quantity,
    desc: document.getElementById("vcDesc").value.trim(),
    active: document.getElementById("vcActive").checked,
    showInCart: document.getElementById("vcShowInCart").checked,
  };

  if (idx !== -1) {
    Kho.maGiamGia[idx] = { ...Kho.maGiamGia[idx], ...obj };
  } else {
    Kho.maGiamGia.unshift({ id: Date.now(), ...obj, used: 0 });
  }

  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  dongModal();
  hienThongBao(`Đã lưu mã ${code}!`);
  hienThiBangMaGiamGia();
}

function daoHienTrongGioVoucher(id) {
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);
  const v = Kho.maGiamGia.find((x) => String(x.id) === String(id));
  if (!v) return;
  v.showInCart = !_hienTrongGioVC(v);
  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  hienThongBao(
    v.showInCart
      ? `Đã bật hiển thị mã ${v.code} trong danh sách chọn nhanh ở Giỏ hàng!`
      : `Đã ẩn mã ${v.code} khỏi Giỏ hàng (vẫn nhập tay được nếu còn hiệu lực).`,
  );
  hienThiBangMaGiamGia();
}

function daoTrangThaiVoucher(id) {
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);
  const v = Kho.maGiamGia.find((x) => String(x.id) === String(id));
  if (!v) return;
  v.active = v.active === false;
  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  hienThongBao(
    v.active ? `Đã bật lại mã ${v.code}!` : `Đã tạm dừng mã ${v.code}!`,
  );
  hienThiBangMaGiamGia();
}

function xoaVoucher(id) {
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia || []);
  const v = Kho.maGiamGia.find((x) => String(x.id) === String(id));
  if (!v || !confirm(`Xóa mã "${v.code}"?`)) return;
  Kho.maGiamGia = Kho.maGiamGia.filter((x) => String(x.id) !== String(id));
  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  hienThongBao(`Đã xóa mã ${v.code}!`);
  hienThiBangMaGiamGia();
}
