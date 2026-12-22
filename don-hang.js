// ============================================================
// QUẢN LÝ ĐƠN HÀNG (quan-tri.html — #tabDonHang)
// ============================================================

const DS_TRANG_THAI_DON_QT = [
  "Chờ xử lý",
  "Đã xác nhận",
  "Đang giao",
  "Hoàn thành",
  "Đã hủy",
];

let boLocTrangThaiDon = "all";
let boLocPTTTDon = "all";
let tuKhoaDonHang = "";
let trangDonHang = 1;
const kichThuocTrangDon = 20;

function _dhMangAnToan(key, fallback = []) {
  const data = docStorage(key, fallback);
  return Array.isArray(data) ? data : [];
}

function _dhMaGoc(don) {
  return String(don?.id ?? don?.code ?? "");
}

function _dhMaHienThi(don) {
  return don?.code || String(don?.id || "—");
}

function _dhThoiGian(don) {
  return don?.time || don?.createdAt || "—";
}

function _dhUsername(don) {
  return don?.customerUsername || don?.username || "guest";
}

function _dhLoaiPTTT(don) {
  const raw = String(
    don?.paymentMethod || don?.paymentMethodLabel || "cod",
  ).toLowerCase();
  if (
    raw.includes("bank") ||
    raw.includes("chuyển khoản") ||
    raw.includes("qr")
  ) {
    return "bank";
  }
  if (
    raw.includes("ewallet") ||
    raw.includes("ví") ||
    raw.includes("momo") ||
    raw.includes("zalopay")
  ) {
    return "ewallet";
  }
  return "cod";
}

function _dhNhanPTTT(don) {
  if (don?.paymentMethodLabel) return don.paymentMethodLabel;
  if (don?.paymentMethod === "bank") return "🏦 Chuyển khoản ngân hàng";
  if (don?.paymentMethod === "ewallet") return "📱 Ví điện tử";
  if (don?.paymentMethod === "cod" || !don?.paymentMethod) {
    return "💵 Thanh toán khi nhận hàng (COD)";
  }
  return String(don.paymentMethod);
}

function _dhKhopTrangThai(status, boLoc) {
  if (boLoc === "all") return true;
  if (boLoc === "Chờ xử lý") {
    return status === "Chờ xử lý" || status === "Chờ xác nhận";
  }
  if (boLoc === "Hoàn thành") {
    return status === "Hoàn thành" || status === "Đã giao";
  }
  return status === boLoc;
}

function _dhBadgeTrangThai(status) {
  const map = {
    "Chờ xử lý": "background:#fef3c7;color:#92400e;",
    "Chờ xác nhận": "background:#fef3c7;color:#92400e;",
    "Đã xác nhận": "background:#e0f2fe;color:#0369a1;",
    "Đang giao": "background:#ede9fe;color:#6d28d9;",
    "Hoàn thành": "background:#dcfce7;color:#15803d;",
    "Đã giao": "background:#dcfce7;color:#15803d;",
    "Đã hủy": "background:#fee2e2;color:#b91c1c;",
  };
  return `<span class="badge" style="${map[status] || "background:#f1f5f9;color:#334155;"}">${escapeHtml(status || "—")}</span>`;
}

function _dhBadgeThanhToan(payStatus) {
  if (!payStatus) return "";
  let style = "background:#f1f5f9;color:#475569;";
  if (payStatus === "Đã thanh toán") {
    style = "background:#dcfce7;color:#15803d;";
  } else if (
    payStatus === "Chờ xác nhận chuyển khoản" ||
    payStatus === "Chờ thanh toán ví" ||
    payStatus === "Cần hoàn tiền"
  ) {
    style = "background:#fef3c7;color:#92400e;";
  } else if (payStatus === "Đã hủy") {
    style = "background:#fee2e2;color:#b91c1c;";
  }
  return `<span class="badge" style="${style}font-size:0.71rem;">${escapeHtml(payStatus)}</span>`;
}

function _dhCapNhatBadgeTab() {
  if (typeof capNhatBadgeTabQuanTri === "function") {
    capNhatBadgeTabQuanTri();
  }
}

function _dhPhanTrangHtml(trang, tongTrang, tongDong, start) {
  if (tongDong <= kichThuocTrangDon) return "";
  const end = Math.min(start + kichThuocTrangDon, tongDong);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:0.84rem;">
      <span class="muted">Hiển thị ${start + 1}–${end} / ${tongDong} đơn hàng</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" ${trang <= 1 ? "disabled" : ""} onclick="chuyenTrangDonHang(${trang - 1})">‹ Trước</button>
        <b>Trang ${trang}/${tongTrang}</b>
        <button type="button" class="btn btn-outline btn-sm" ${trang >= tongTrang ? "disabled" : ""} onclick="chuyenTrangDonHang(${trang + 1})">Sau ›</button>
      </div>
    </div>
  `;
}

function hienThiBangDonHang() {
  const khung = document.getElementById("tabDonHang");
  if (!khung) return;

  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const ds = Kho.donHang;

  const dem = {
    all: ds.length,
    "Chờ xử lý": ds.filter((d) => _dhKhopTrangThai(d.status, "Chờ xử lý"))
      .length,
    "Đã xác nhận": ds.filter((d) => d.status === "Đã xác nhận").length,
    "Đang giao": ds.filter((d) => d.status === "Đang giao").length,
    "Hoàn thành": ds.filter((d) => _dhKhopTrangThai(d.status, "Hoàn thành"))
      .length,
    "Đã hủy": ds.filter((d) => d.status === "Đã hủy").length,
  };

  const doanhThuHopLe = ds
    .filter((d) => d.status !== "Đã hủy")
    .reduce((t, d) => t + (Number(d.total) || 0), 0);
  const choThuOnline = ds.filter(
    (d) =>
      d.status !== "Đã hủy" &&
      (d.paymentStatus === "Chờ xác nhận chuyển khoản" ||
        d.paymentStatus === "Chờ thanh toán ví"),
  ).length;

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">📦</div><div><div class="kpi-label">Tổng đơn hàng</div><div class="kpi-val">${dem.all}</div><div class="kpi-sub">${dem["Đã hủy"]} đơn đã hủy</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef3c7;color:#d97706;">⏳</div><div><div class="kpi-label">Chờ xử lý</div><div class="kpi-val" style="color:#d97706;">${dem["Chờ xử lý"]}</div><div class="kpi-sub">${choThuOnline} đơn chờ xác nhận TT</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ede9fe;color:#7c3aed;">🚚</div><div><div class="kpi-label">Đang giao</div><div class="kpi-val" style="color:#7c3aed;">${dem["Đang giao"]}</div><div class="kpi-sub">${dem["Hoàn thành"]} đơn hoàn thành</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">💰</div><div><div class="kpi-label">Giá trị đơn hợp lệ</div><div class="kpi-val" style="color:#059669;">${dinhDangTien(doanhThuHopLe)}</div><div class="kpi-sub">Không tính đơn hủy</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head" style="gap:10px;flex-wrap:wrap;">
          <div class="toolbar" style="flex-wrap:wrap;">
            ${[
              ["all", "Tất cả"],
              ["Chờ xử lý", "Chờ xử lý"],
              ["Đã xác nhận", "Đã xác nhận"],
              ["Đang giao", "Đang giao"],
              ["Hoàn thành", "Hoàn thành"],
              ["Đã hủy", "Đã hủy"],
            ]
              .map(
                ([key, label]) =>
                  `<button type="button" class="pill-btn ${boLocTrangThaiDon === key ? "active" : ""}" data-status="${key}" onclick="boLocTrangThaiDon=this.dataset.status;trangDonHang=1;hienThiBangDonHang();">${label} (${dem[key] || 0})</button>`,
              )
              .join("")}
          </div>
          <div class="toolbar" style="flex-wrap:wrap;">
            <input class="search-input" placeholder="🔍 Tìm mã đơn, tên, SĐT, SP..." value="${escapeHtml(tuKhoaDonHang)}" oninput="tuKhoaDonHang=this.value;trangDonHang=1;veBangDonHangChiTiet();" />
            <select class="search-input" style="min-width:160px;" onchange="boLocPTTTDon=this.value;trangDonHang=1;veBangDonHangChiTiet();">
              <option value="all" ${boLocPTTTDon === "all" ? "selected" : ""}>Tất cả thanh toán</option>
              <option value="cod" ${boLocPTTTDon === "cod" ? "selected" : ""}>💵 COD</option>
              <option value="bank" ${boLocPTTTDon === "bank" ? "selected" : ""}>🏦 Chuyển khoản</option>
              <option value="ewallet" ${boLocPTTTDon === "ewallet" ? "selected" : ""}>📱 Ví điện tử</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng &amp; Thanh toán</th>
                <th>Sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="tbodyDonHang"></tbody>
          </table>
        </div>
        <div id="pagerDonHang"></div>
      </div>
    </div>
  `;

  veBangDonHangChiTiet();
}

function veBangDonHangChiTiet() {
  const tbody = document.getElementById("tbodyDonHang");
  const pager = document.getElementById("pagerDonHang");
  if (!tbody) return;

  const laAdmin = Kho.nguoiDungHienTai?.role === "admin";
  const q = tuKhoaDonHang.trim().toLowerCase();

  const ds = Kho.donHang.filter((don) => {
    const khopTT = _dhKhopTrangThai(don.status, boLocTrangThaiDon);
    const khopPTTT =
      boLocPTTTDon === "all" || _dhLoaiPTTT(don) === boLocPTTTDon;
    const items = Array.isArray(don.items) ? don.items : [];
    const tenSP = items.map((i) => String(i.name || "")).join(" ");
    const khopQ =
      !q ||
      _dhMaHienThi(don).toLowerCase().includes(q) ||
      String(don.customerName || "")
        .toLowerCase()
        .includes(q) ||
      String(don.phone || "")
        .toLowerCase()
        .includes(q) ||
      String(don.address || "")
        .toLowerCase()
        .includes(q) ||
      _dhUsername(don).toLowerCase().includes(q) ||
      tenSP.toLowerCase().includes(q);
    return khopTT && khopPTTT && khopQ;
  });

  const tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangDon));
  if (trangDonHang > tongTrang) trangDonHang = tongTrang;
  const start = (trangDonHang - 1) * kichThuocTrangDon;
  const hien = ds.slice(start, start + kichThuocTrangDon);

  tbody.innerHTML = hien.length
    ? hien
        .map((don) => {
          const maGoc = _dhMaGoc(don);
          const items = Array.isArray(don.items) ? don.items : [];
          const user = _dhUsername(don);
          const daHuy = don.status === "Đã hủy";
          const dsOption = DS_TRANG_THAI_DON_QT.includes(don.status)
            ? DS_TRANG_THAI_DON_QT
            : [don.status, ...DS_TRANG_THAI_DON_QT];

          return `
            <tr>
              <td>
                <b>${escapeHtml(_dhMaHienThi(don))}</b>
                <div class="muted" style="font-size:0.76rem;">${escapeHtml(_dhThoiGian(don))}</div>
                <div class="muted" style="font-size:0.74rem;">${user === "guest" ? "Khách vãng lai" : `@${escapeHtml(user)}`}</div>
              </td>
              <td>
                <b>${escapeHtml(don.customerName || "—")}</b>
                <div class="muted" style="font-size:0.76rem;">📞 ${escapeHtml(don.phone || "—")}</div>
                <div class="muted" style="font-size:0.74rem;max-width:250px;">📍 ${escapeHtml(don.address || "—")}</div>
                <div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
                  <span class="badge badge-info" style="font-size:0.71rem;">${escapeHtml(_dhNhanPTTT(don))}</span>
                  ${_dhBadgeThanhToan(don.paymentStatus)}
                </div>
              </td>
              <td style="font-size:0.83rem;min-width:170px;">
                ${items.length ? items.map((i) => `${escapeHtml(i.name || "SP")} × <b>${Number(i.qty) || 0}</b>`).join("<br/>") : `<span class="muted">—</span>`}
                ${don.voucherCode ? `<div style="margin-top:3px;font-size:0.73rem;color:#059669;">🎟️ Mã ${escapeHtml(don.voucherCode)}</div>` : ""}
              </td>
              <td>
                <b style="color:#dc2626;">${dinhDangTien(don.total || 0)}</b>
                ${Number(don.discount) > 0 ? `<div class="muted" style="font-size:0.73rem;">Giảm −${dinhDangTien(don.discount)}</div>` : ""}
              </td>
              <td>
                ${_dhBadgeTrangThai(don.status)}
                ${
                  daHuy && don.cancelReason
                    ? `<div style="font-size:0.72rem;color:#991b1b;margin-top:4px;max-width:170px;">Lý do: ${escapeHtml(don.cancelReason)}</div>`
                    : ""
                }
              </td>
              <td>
                <div style="display:flex;flex-direction:column;gap:6px;min-width:145px;">
                  <select data-id="${escapeHtml(maGoc)}" ${daHuy ? "disabled title='Đơn đã hủy không thể đổi lại trạng thái'" : ""} onchange="xuLyChonTrangThaiDon(this, this.dataset.id)" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:0.8rem;">
                    ${dsOption.map((tt) => `<option value="${escapeHtml(tt)}" ${don.status === tt ? "selected" : ""}>${escapeHtml(tt)}</option>`).join("")}
                  </select>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(maGoc)}" onclick="xemChiTietDonHang(this.dataset.id)">Xem</button>
                    ${laAdmin ? `<button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(maGoc)}" onclick="xoaDonHang(this.dataset.id)">Xóa</button>` : ""}
                  </div>
                </div>
              </td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="6" style="text-align:center;padding:24px;">Không có đơn hàng phù hợp.</td></tr>`;

  if (pager) {
    pager.innerHTML = _dhPhanTrangHtml(
      trangDonHang,
      tongTrang,
      ds.length,
      start,
    );
  }
}

function chuyenTrangDonHang(p) {
  trangDonHang = p;
  veBangDonHangChiTiet();
}

function xemChiTietDonHang(maDon) {
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don) return hienThongBao("Không tìm thấy đơn hàng!");

  const items = Array.isArray(don.items) ? don.items : [];
  const tamTinh =
    Number(don.subtotal) ||
    items.reduce(
      (t, i) => t + (Number(i.price) || 0) * (Number(i.qty) || 0),
      0,
    );
  const giam = Number(don.discount) || 0;
  const choThuTien =
    don.status !== "Đã hủy" && don.paymentStatus !== "Đã thanh toán";

  moModal(
    `📦 Chi tiết đơn hàng ${_dhMaHienThi(don)}`,
    `<div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        <div>
          <div class="muted" style="font-size:0.78rem;">Thời gian đặt: ${escapeHtml(_dhThoiGian(don))}</div>
          <div style="font-size:0.86rem;margin-top:2px;"><b>${escapeHtml(_dhNhanPTTT(don))}</b></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          ${_dhBadgeThanhToan(don.paymentStatus)}
          ${_dhBadgeTrangThai(don.status)}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;font-size:0.86rem;">
        <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <div class="muted" style="font-size:0.76rem;margin-bottom:4px;">Người nhận</div>
          <b>${escapeHtml(don.customerName || "—")}</b>
          <div>📞 ${escapeHtml(don.phone || "—")}</div>
          <div class="muted" style="font-size:0.78rem;">Tài khoản: ${escapeHtml(_dhUsername(don))}</div>
        </div>
        <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <div class="muted" style="font-size:0.76rem;margin-bottom:4px;">Giao hàng</div>
          <div>📍 ${escapeHtml(don.address || "—")}</div>
          ${don.note ? `<div style="margin-top:4px;font-size:0.82rem;color:#0f766e;">📝 ${escapeHtml(don.note)}</div>` : ""}
        </div>
      </div>

      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>Sản phẩm</th><th>Đơn giá</th><th>SL</th><th>Thành tiền</th></tr></thead>
          <tbody>
            ${items
              .map(
                (i) => `
              <tr>
                <td><b>${escapeHtml(i.name || "Sản phẩm")}</b></td>
                <td>${dinhDangTien(i.price || 0)}</td>
                <td>${Number(i.qty) || 0}</td>
                <td><b>${dinhDangTien((Number(i.price) || 0) * (Number(i.qty) || 0))}</b></td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font-size:0.88rem;display:flex;flex-direction:column;gap:4px;">
        <div style="display:flex;justify-content:space-between;"><span>Tạm tính</span><b>${dinhDangTien(tamTinh)}</b></div>
        ${giam > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Giảm giá ${don.voucherCode ? `(${escapeHtml(don.voucherCode)})` : ""}</span><b style="color:#16a34a;">−${dinhDangTien(giam)}</b></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:1rem;border-top:1px dashed #cbd5e1;padding-top:6px;margin-top:2px;"><span>Tổng thanh toán</span><b style="color:#dc2626;">${dinhDangTien(don.total || 0)}</b></div>
        ${don.paidAt ? `<div class="muted" style="font-size:0.76rem;text-align:right;">Đã xác nhận thu lúc: ${escapeHtml(don.paidAt)}</div>` : ""}
      </div>

      ${
        don.status === "Đã hủy"
          ? `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:10px 12px;font-size:0.85rem;">
               <b>Lý do hủy:</b> ${escapeHtml(don.cancelReason || "Không ghi nhận")}<br/>
               <span style="font-size:0.78rem;">Bởi: ${escapeHtml(don.cancelledBy || "—")} • ${escapeHtml(don.cancelledAt || "")}</span>
             </div>`
          : ""
      }
    </div>`,
    `
      ${choThuTien ? `<button type="button" class="btn btn-primary" data-id="${escapeHtml(maDon)}" onclick="xacNhanDaThuTienDon(this.dataset.id)">✅ Xác nhận đã thu tiền</button>` : ""}
      ${don.status !== "Đã hủy" ? `<button type="button" class="btn btn-danger" data-id="${escapeHtml(maDon)}" onclick="_dhMoModalHuyDon(this.dataset.id)">✖ Hủy đơn</button>` : ""}
      <button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>
    `,
    true,
  );
}

function xacNhanDaThuTienDon(maDon) {
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don || don.status === "Đã hủy") return;
  don.paymentStatus = "Đã thanh toán";
  don.paidAt = new Date().toLocaleString("vi-VN");
  luuDuLieu("tp_orders", Kho.donHang);
  hienThongBao(`Đã xác nhận thanh toán đơn ${_dhMaHienThi(don)}!`);
  hienThiBangDonHang();
  xemChiTietDonHang(maDon);
}

function xuLyChonTrangThaiDon(selectEl, maDon) {
  const trangThaiMoi = selectEl.value;
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don || trangThaiMoi === don.status) return;

  if (trangThaiMoi === "Đã hủy") {
    selectEl.value = don.status;
    _dhMoModalHuyDon(maDon);
    return;
  }
  capNhatTrangThaiDon(maDon, trangThaiMoi);
}

function capNhatTrangThaiDon(maDon, trangThaiMoi) {
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don) return;
  if (don.status === "Đã hủy") {
    return hienThongBao("Đơn đã hủy không thể chuyển lại trạng thái khác!");
  }
  if (trangThaiMoi === "Đã hủy") {
    _dhMoModalHuyDon(maDon);
    return;
  }

  don.status = trangThaiMoi;
  if (trangThaiMoi === "Hoàn thành" && don.paymentStatus !== "Đã thanh toán") {
    don.paymentStatus = "Đã thanh toán";
    don.paidAt = don.paidAt || new Date().toLocaleString("vi-VN");
  }

  luuDuLieu("tp_orders", Kho.donHang);
  _dhCapNhatBadgeTab();
  hienThiBangDonHang();
  hienThongBao(`Đơn ${_dhMaHienThi(don)} → ${trangThaiMoi}`);
}

function _dhMoModalHuyDon(maDon) {
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don) return hienThongBao("Không tìm thấy đơn hàng!");
  if (don.status === "Đã hủy") return hienThongBao("Đơn hàng này đã được hủy!");

  const lyDoMau = [
    "Khách yêu cầu hủy đơn",
    "Không liên hệ được khách hàng",
    "Hết hàng trong kho",
    "Chưa nhận được thanh toán chuyển khoản",
  ];

  moModal(
    `✖ Hủy đơn hàng ${_dhMaHienThi(don)}`,
    `<form data-id="${escapeHtml(maDon)}" onsubmit="_dhXacNhanHuyDon(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:10px 12px;font-size:0.85rem;">
        Khi hủy đơn <b>${escapeHtml(_dhMaHienThi(don))}</b> (${dinhDangTien(don.total || 0)}), hệ thống sẽ tự <b>hoàn tồn kho</b>${don.voucherCode ? ` và <b>hoàn lượt mã ${escapeHtml(don.voucherCode)}</b>` : ""}.
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${lyDoMau.map((ld) => `<button type="button" data-reason="${escapeHtml(ld)}" onclick="document.getElementById('oLyDoHuyDonQT').value=this.dataset.reason;" style="border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:0.78rem;font-weight:600;padding:5px 10px;border-radius:999px;cursor:pointer;">${escapeHtml(ld)}</button>`).join("")}
      </div>
      <div class="form-group">
        <label>Lý do hủy đơn (bắt buộc) *</label>
        <textarea id="oLyDoHuyDonQT" rows="3" required minlength="5" placeholder="Nhập lý do hủy (tối thiểu 5 ký tự)..." style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;font-family:inherit;"></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>
        <button type="submit" class="btn btn-danger">Xác nhận hủy đơn</button>
      </div>
    </form>`,
  );
  setTimeout(() => document.getElementById("oLyDoHuyDonQT")?.focus(), 40);
}

function _dhXacNhanHuyDon(e, maDon) {
  e.preventDefault();
  const reason = (document.getElementById("oLyDoHuyDonQT")?.value || "").trim();
  if (reason.length < 5) {
    return hienThongBao("Vui lòng nhập lý do hủy tối thiểu 5 ký tự!");
  }

  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don || don.status === "Đã hủy") {
    dongModal();
    return;
  }

  Kho.sanPham = _dhMangAnToan("tp_products", Kho.sanPham);
  (Array.isArray(don.items) ? don.items : []).forEach((i) => {
    const sp =
      Kho.sanPham.find((p) => String(p.id) === String(i.productId)) ||
      (i.name ? Kho.sanPham.find((p) => p.name === i.name) : null);
    if (sp) {
      const q = Math.max(0, Number(i.qty) || 0);
      sp.stock = Math.max(0, Number(sp.stock) || 0) + q;
      sp.sold = Math.max(0, (Number(sp.sold) || 0) - q);
    }
  });
  luuDuLieu("tp_products", Kho.sanPham);

  if (don.voucherCode) {
    Kho.maGiamGia = _dhMangAnToan("tp_vouchers", Kho.maGiamGia);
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

  const nguoi = Kho.nguoiDungHienTai;
  don.status = "Đã hủy";
  don.paymentStatus =
    don.paymentStatus === "Đã thanh toán" ? "Cần hoàn tiền" : "Đã hủy";
  don.cancelReason = reason;
  don.cancelledBy = nguoi
    ? `${nguoi.fullname} (${nguoi.role === "admin" ? "Quản lý" : "Nhân viên"})`
    : "Quản trị";
  don.cancelledAt = new Date().toLocaleString("vi-VN");
  luuDuLieu("tp_orders", Kho.donHang);

  dongModal();
  _dhCapNhatBadgeTab();
  hienThiBangDonHang();
  hienThongBao(`Đã hủy đơn ${_dhMaHienThi(don)} và hoàn tồn kho!`);
}

function xoaDonHang(maDon) {
  if (Kho.nguoiDungHienTai?.role !== "admin") {
    return hienThongBao("Chỉ Quản lý mới có quyền xóa đơn hàng!");
  }
  Kho.donHang = _dhMangAnToan("tp_orders", Kho.donHang);
  const don = Kho.donHang.find((x) => _dhMaGoc(x) === String(maDon));
  if (!don) return;
  const canhBao =
    don.status === "Đã hủy"
      ? `Xóa vĩnh viễn đơn hàng ${_dhMaHienThi(don)}?`
      : `Xóa vĩnh viễn đơn hàng ${_dhMaHienThi(don)}?\n(Lưu ý: Muốn hoàn tồn kho và lượt voucher, hãy chọn Hủy đơn trước khi xóa.)`;
  if (!confirm(canhBao)) return;

  Kho.donHang = Kho.donHang.filter((x) => _dhMaGoc(x) !== String(maDon));
  luuDuLieu("tp_orders", Kho.donHang);
  _dhCapNhatBadgeTab();
  hienThiBangDonHang();
  hienThongBao("Đã xóa đơn hàng!");
}
