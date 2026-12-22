// ============================================================
// QUẢN LÝ ĐÁNH GIÁ (tabDanhGia)
// ============================================================

let tuKhoaDGTK = "";
let locTrangThaiDGTK = "all";
let locSaoDGTK = "all";
let trangDGTK = 1;
const kichThuocTrangDGTK = 15;

function _dgLayDanhSach() {
  const ds =
    typeof docStorage === "function"
      ? docStorage("tp_reviews", [])
      : JSON.parse(localStorage.getItem("tp_reviews") || "[]");
  return Array.isArray(ds) ? ds.filter(Boolean) : [];
}

function _dgChuoiSao(diem) {
  if (typeof taoChuoiSao === "function") return taoChuoiSao(diem);
  const n = Math.max(0, Math.min(5, Math.round(Number(diem) || 0)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function _dgPhanTrangHtml(
  trang,
  tongTrang,
  tongDong,
  start,
  kichThuoc,
  hamChuyen,
) {
  if (tongDong <= kichThuoc) return "";
  const end = Math.min(start + kichThuoc, tongDong);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:0.84rem;">
      <span class="muted">Hiển thị ${start + 1}–${end} / ${tongDong} dòng</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" ${trang <= 1 ? "disabled" : ""} onclick="${hamChuyen}(${trang - 1})">‹ Trước</button>
        <b>Trang ${trang}/${tongTrang}</b>
        <button type="button" class="btn btn-outline btn-sm" ${trang >= tongTrang ? "disabled" : ""} onclick="${hamChuyen}(${trang + 1})">Sau ›</button>
      </div>
    </div>
  `;
}

function capNhatBadgeTabDanhGia() {
  const btn = document.querySelector('.tab-btn[data-tab="tabDanhGia"]');
  if (!btn) return;
  const cho = _dgLayDanhSach().filter((r) => r.status === "pending").length;
  btn.textContent = cho ? `⭐ Đánh giá (${cho})` : "⭐ Đánh giá";
}

function hienThiBangDanhGia() {
  const khung = document.getElementById("tabDanhGia");
  if (!khung) return;
  Kho.danhGia = _dgLayDanhSach();

  const tong = Kho.danhGia.length;
  const choDuyet = Kho.danhGia.filter((r) => r.status === "pending").length;
  const daDuyet = Kho.danhGia.filter((r) => r.status === "approved");
  const daAn = Kho.danhGia.filter((r) => r.status === "hidden").length;
  const diemTB = daDuyet.length
    ? (
        daDuyet.reduce((t, r) => t + (Number(r.rating) || 0), 0) /
        daDuyet.length
      ).toFixed(1)
    : "0.0";

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">💬</div><div><div class="kpi-label">Tổng đánh giá</div><div class="kpi-val">${tong}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fffbeb;color:#d97706;">⏳</div><div><div class="kpi-label">Chờ kiểm duyệt</div><div class="kpi-val" style="color:#d97706;">${choDuyet}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#dcfce7;color:#16a34a;">✅</div><div><div class="kpi-label">Hiển thị công khai</div><div class="kpi-val" style="color:#16a34a;">${daDuyet.length}</div><div class="kpi-sub">${daAn} đánh giá đã ẩn</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef3c7;color:#f59e0b;">⭐</div><div><div class="kpi-label">Điểm trung bình</div><div class="kpi-val">${diemTB} / 5</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head">
          <h4>⭐ Kiểm duyệt &amp; Phản hồi Đánh giá</h4>
          <div class="toolbar">
            <input type="text" class="search-input" placeholder="🔍 Tìm tên khách, SP, nội dung..." value="${escapeHtml(tuKhoaDGTK)}" oninput="tuKhoaDGTK=this.value;trangDGTK=1;veBangDanhGiaChiTietTK();" />
            <select class="search-input" style="min-width:120px;" onchange="locSaoDGTK=this.value;trangDGTK=1;veBangDanhGiaChiTietTK();">
              <option value="all" ${locSaoDGTK === "all" ? "selected" : ""}>Mọi số sao</option>
              ${[5, 4, 3, 2, 1].map((s) => `<option value="${s}" ${String(locSaoDGTK) === String(s) ? "selected" : ""}>${s} sao</option>`).join("")}
            </select>
            ${choDuyet > 0 ? `<button type="button" class="btn btn-primary btn-sm" onclick="duyetTatCaDanhGiaChoTK()">✅ Duyệt tất cả (${choDuyet})</button>` : ""}
          </div>
        </div>

        <div class="toolbar" style="flex-wrap:wrap;margin-bottom:12px;">
          <button type="button" class="pill-btn ${locTrangThaiDGTK === "all" ? "active" : ""}" onclick="locTrangThaiDGTK='all';trangDGTK=1;hienThiBangDanhGia();">Tất cả (${tong})</button>
          <button type="button" class="pill-btn ${locTrangThaiDGTK === "pending" ? "active" : ""}" onclick="locTrangThaiDGTK='pending';trangDGTK=1;hienThiBangDanhGia();">⏳ Chờ duyệt (${choDuyet})</button>
          <button type="button" class="pill-btn ${locTrangThaiDGTK === "approved" ? "active" : ""}" onclick="locTrangThaiDGTK='approved';trangDGTK=1;hienThiBangDanhGia();">✅ Đã duyệt (${daDuyet.length})</button>
          <button type="button" class="pill-btn ${locTrangThaiDGTK === "hidden" ? "active" : ""}" onclick="locTrangThaiDGTK='hidden';trangDGTK=1;hienThiBangDanhGia();">🙈 Đã ẩn (${daAn})</button>
        </div>

        <div class="table-wrap"><table class="admin-table">
          <thead><tr><th>Sản phẩm</th><th>Khách hàng</th><th>Số sao</th><th>Nội dung &amp; Phản hồi</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody id="tbodyDanhGiaTK"></tbody>
        </table></div>
        <div id="pagerDanhGiaTK"></div>
      </div>
    </div>
  `;
  capNhatBadgeTabDanhGia();
  veBangDanhGiaChiTietTK();
}

function veBangDanhGiaChiTietTK() {
  const tbody = document.getElementById("tbodyDanhGiaTK");
  const pager = document.getElementById("pagerDanhGiaTK");
  if (!tbody) return;

  const q = tuKhoaDGTK.trim().toLowerCase();
  const ds = (Array.isArray(Kho.danhGia) ? Kho.danhGia : []).filter((r) => {
    const khopTT = locTrangThaiDGTK === "all" || r.status === locTrangThaiDGTK;
    const khopSao =
      locSaoDGTK === "all" || Number(r.rating) === Number(locSaoDGTK);
    const khopQ =
      !q ||
      String(r.productName || "")
        .toLowerCase()
        .includes(q) ||
      String(r.customerName || "")
        .toLowerCase()
        .includes(q) ||
      String(r.comment || "")
        .toLowerCase()
        .includes(q);
    return khopTT && khopSao && khopQ;
  });

  const tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangDGTK));
  if (trangDGTK > tongTrang) trangDGTK = tongTrang;
  const start = (trangDGTK - 1) * kichThuocTrangDGTK;
  const hien = ds.slice(start, start + kichThuocTrangDGTK);

  const badgeMap = {
    pending: `<span class="badge badge-warn">⏳ Chờ duyệt</span>`,
    approved: `<span class="badge badge-ok">✅ Đã duyệt</span>`,
    hidden: `<span class="badge badge-muted">🙈 Đã ẩn</span>`,
  };

  tbody.innerHTML = hien.length
    ? hien
        .map(
          (r) => `
      <tr>
        <td style="max-width:190px;">
          <b>${escapeHtml(r.productName || "")}</b>
          ${r.orderCode ? `<div class="muted" style="font-size:0.74rem;">Đơn: ${escapeHtml(r.orderCode)}</div>` : ""}
        </td>
        <td>
          <b>${escapeHtml(r.customerName || "")}</b>
          <div class="muted" style="font-size:0.74rem;">@${escapeHtml(r.username || "khach")}</div>
          <div class="muted" style="font-size:0.73rem;">${escapeHtml(r.time || "")}</div>
        </td>
        <td><span style="color:#f59e0b;font-weight:800;white-space:nowrap;">${_dgChuoiSao(r.rating)}</span><div class="muted" style="font-size:0.73rem;">${Number(r.rating) || 0}/5</div></td>
        <td style="max-width:300px;">
          <div style="font-size:0.85rem;">${escapeHtml(r.comment || "")}</div>
          ${r.adminReply ? `<div style="margin-top:6px;padding:6px 9px;background:#eff6ff;border-left:3px solid #2563eb;border-radius:6px;font-size:0.78rem;color:#1e3a8a;"><b>Phản hồi cửa hàng:</b> ${escapeHtml(r.adminReply)}<div class="muted" style="font-size:0.7rem;">${escapeHtml(r.replyTime || "")}</div></div>` : ""}
        </td>
        <td>${badgeMap[r.status] || badgeMap.pending}</td>
        <td>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${r.status !== "approved" ? `<button type="button" class="btn btn-primary btn-sm" data-id="${escapeHtml(r.id)}" onclick="doiTrangThaiDanhGiaTK(this.dataset.id, 'approved')">✅ Duyệt</button>` : ""}
            ${r.status !== "hidden" ? `<button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(r.id)}" onclick="doiTrangThaiDanhGiaTK(this.dataset.id, 'hidden')">🙈 Ẩn</button>` : ""}
            <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(r.id)}" onclick="moModalPhanHoiDanhGiaTK(this.dataset.id)">💬 Phản hồi</button>
            <button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(r.id)}" onclick="xoaDanhGiaTK(this.dataset.id)">Xóa</button>
          </div>
        </td>
      </tr>
    `,
        )
        .join("")
    : `<tr><td colspan="6" style="text-align:center;padding:22px;">Không có đánh giá nào phù hợp.</td></tr>`;

  if (pager) {
    pager.innerHTML = _dgPhanTrangHtml(
      trangDGTK,
      tongTrang,
      ds.length,
      start,
      kichThuocTrangDGTK,
      "chuyenTrangDGTK",
    );
  }
}

function chuyenTrangDGTK(p) {
  trangDGTK = p;
  veBangDanhGiaChiTietTK();
}

function doiTrangThaiDanhGiaTK(id, statusMoi) {
  Kho.danhGia = _dgLayDanhSach();
  const rv = Kho.danhGia.find((x) => String(x.id) === String(id));
  if (!rv) return;
  rv.status = statusMoi;
  luuDuLieu("tp_reviews", Kho.danhGia);
  hienThongBao(
    statusMoi === "approved"
      ? "Đã duyệt — đánh giá hiện công khai trên trang chủ!"
      : "Đã ẩn đánh giá!",
  );
  hienThiBangDanhGia();
}

function duyetTatCaDanhGiaChoTK() {
  Kho.danhGia = _dgLayDanhSach();
  let dem = 0;
  Kho.danhGia.forEach((r) => {
    if (r.status === "pending") {
      r.status = "approved";
      dem += 1;
    }
  });
  luuDuLieu("tp_reviews", Kho.danhGia);
  hienThongBao(`Đã duyệt ${dem} đánh giá chờ!`);
  hienThiBangDanhGia();
}

function moModalPhanHoiDanhGiaTK(id) {
  Kho.danhGia = _dgLayDanhSach();
  const rv = Kho.danhGia.find((x) => String(x.id) === String(id));
  if (!rv) return;

  moModal(
    `💬 Phản hồi đánh giá của ${escapeHtml(rv.customerName || "")}`,
    `<form data-id="${escapeHtml(rv.id)}" onsubmit="luuPhanHoiDanhGiaTK(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font-size:0.86rem;">
        <b>${escapeHtml(rv.productName || "")}</b> • <span style="color:#f59e0b;font-weight:800;">${_dgChuoiSao(rv.rating)}</span>
        <div style="margin-top:4px;">${escapeHtml(rv.comment || "")}</div>
      </div>
      <div class="form-group">
        <label>Nội dung phản hồi của TechPhone Store *</label>
        <textarea id="oPhanHoiDGTK" rows="3" required style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;font-family:inherit;">${escapeHtml(rv.adminReply || "")}</textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>
        <button type="submit" class="btn btn-primary">Gửi phản hồi</button>
      </div>
    </form>`,
  );
  setTimeout(() => document.getElementById("oPhanHoiDGTK")?.focus(), 40);
}

function luuPhanHoiDanhGiaTK(e, id) {
  e.preventDefault();
  Kho.danhGia = _dgLayDanhSach();
  const rv = Kho.danhGia.find((x) => String(x.id) === String(id));
  if (!rv) return;
  const noiDung = (document.getElementById("oPhanHoiDGTK")?.value || "").trim();
  if (!noiDung) return hienThongBao("Vui lòng nhập nội dung phản hồi!");
  rv.adminReply = noiDung;
  rv.replyTime = new Date().toLocaleString("vi-VN");
  if (rv.status === "pending") rv.status = "approved";
  luuDuLieu("tp_reviews", Kho.danhGia);
  dongModal();
  hienThongBao("Đã lưu phản hồi đánh giá!");
  hienThiBangDanhGia();
}

function xoaDanhGiaTK(id) {
  Kho.danhGia = _dgLayDanhSach();
  const rv = Kho.danhGia.find((x) => String(x.id) === String(id));
  if (!rv || !confirm(`Xóa vĩnh viễn đánh giá của "${rv.customerName}"?`))
    return;
  Kho.danhGia = Kho.danhGia.filter((x) => String(x.id) !== String(id));
  luuDuLieu("tp_reviews", Kho.danhGia);
  hienThongBao("Đã xóa đánh giá!");
  hienThiBangDanhGia();
}
