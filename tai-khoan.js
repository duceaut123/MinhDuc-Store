// ============================================================
// QUẢN LÝ TÀI KHOẢN & KHÁCH HÀNG (ACCOUNTS & CUSTOMERS PRO)
// (Gộp trực tiếp vào file sẵn có — không tạo thêm file JS mới)
// ============================================================

let boLocRole = "all";
let tuKhoaTaiKhoan = "";
let trangTaiKhoan = 1;
const kichThuocTrangTK = 20;

// State cho tab Khách hàng (nếu có container #tabKhachHang)
let tuKhoaKH = "";
let locTrangThaiKH = "all";
let locHangKH = "all";
let trangKH = 1;
const kichThuocTrangKH = 20;

function layVietTatTen(fullname) {
  const tu = String(fullname || "U")
    .trim()
    .split(/\s+/);
  return (
    (
      (tu[0]?.[0] || "") + (tu.length > 1 ? tu[tu.length - 1][0] : "")
    ).toUpperCase() || "U"
  );
}

function _accNgayHomNayISO() {
  if (typeof layNgayHomNayISO === "function") return layNgayHomNayISO();
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function _accTinhThongKeKH(username, dsDon) {
  const userKey = String(username || "").toLowerCase();
  const don = (Array.isArray(dsDon) ? dsDon : []).filter(
    (d) => String(d?.customerUsername || "").toLowerCase() === userKey,
  );
  const hopLe = don.filter((d) => d.status !== "Đã hủy");
  const daHuy = don.filter((d) => d.status === "Đã hủy");
  const tongChi = hopLe.reduce((t, d) => t + (Number(d.total) || 0), 0);
  return {
    don,
    soDon: don.length,
    hopLe: hopLe.length,
    daHuy: daHuy.length,
    tongChi,
    ganNhat: don[0] || null,
  };
}

function _accLayHangKH(tongChi) {
  if (tongChi >= 30000000) {
    return { key: "vip", label: "💎 VIP", badge: "badge-purple" };
  }
  if (tongChi >= 10000000) {
    return { key: "loyal", label: "🥇 Thân thiết", badge: "badge-warn" };
  }
  if (tongChi > 0) {
    return { key: "member", label: "🟢 Thành viên", badge: "badge-ok" };
  }
  return { key: "new", label: "⚪ Mới", badge: "badge-muted" };
}

function _accBadgeTrangThaiDon(status) {
  const map = {
    "Chờ xử lý": "background:#fef3c7;color:#92400e;",
    "Đã xác nhận": "background:#e0f2fe;color:#0369a1;",
    "Đang giao": "background:#ede9fe;color:#6d28d9;",
    "Hoàn thành": "background:#dcfce7;color:#15803d;",
    "Đã hủy": "background:#fee2e2;color:#b91c1c;",
  };
  return `<span class="badge" style="${map[status] || "background:#f1f5f9;color:#334155;"}">${escapeHtml(status || "—")}</span>`;
}

function _accPhanTrangHtml(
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
      <span class="muted">Hiển thị ${start + 1}–${end} / ${tongDong} tài khoản</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" ${trang <= 1 ? "disabled" : ""} onclick="${hamChuyen}(${trang - 1})">‹ Trước</button>
        <b>Trang ${trang}/${tongTrang}</b>
        <button type="button" class="btn btn-outline btn-sm" ${trang >= tongTrang ? "disabled" : ""} onclick="${hamChuyen}(${trang + 1})">Sau ›</button>
      </div>
    </div>
  `;
}

function _accDongBoCurrentUser(userUpdated) {
  if (
    !userUpdated ||
    !Kho.nguoiDungHienTai ||
    String(userUpdated.username).toLowerCase() !==
      String(Kho.nguoiDungHienTai.username).toLowerCase()
  ) {
    return;
  }
  Kho.nguoiDungHienTai = { ...userUpdated };
  luuDuLieu("tp_current_user", Kho.nguoiDungHienTai);
}

// ============================================================
// 1. QUẢN LÝ TÀI KHOẢN (tabTaiKhoan) — TÍCH HỢP THỐNG KÊ KHÁCH
// ============================================================

function hienThiBangTaiKhoan() {
  const khung = document.getElementById("tabTaiKhoan");
  if (!khung) return;
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  Kho.donHang = docStorage("tp_orders", []);

  const dem = {
    all: Kho.taiKhoan.length,
    admin: 0,
    staff: 0,
    customer: 0,
    locked: 0,
  };
  Kho.taiKhoan.forEach((u) => {
    if (dem[u.role] != null) dem[u.role] += 1;
    if (u.locked) dem.locked += 1;
  });

  const dsKH = Kho.taiKhoan.filter((u) => u.role === "customer");
  const statsKH = dsKH.map((u) => _accTinhThongKeKH(u.username, Kho.donHang));
  const tongChiKH = statsKH.reduce((t, s) => t + s.tongChi, 0);
  const soVIP = statsKH.filter((s) =>
    ["vip", "loyal"].includes(_accLayHangKH(s.tongChi).key),
  ).length;
  const donVangLai = Kho.donHang.filter(
    (d) => !d.customerUsername || d.customerUsername === "guest",
  ).length;

  khung.innerHTML = `
    <div class="admin-section">
      ${
        boLocRole === "customer"
          ? `
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">🛍️</div><div><div class="kpi-label">Tổng khách hàng</div><div class="kpi-val">${dsKH.length}</div><div class="kpi-sub">${donVangLai} đơn khách vãng lai</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#dcfce7;color:#16a34a;">✅</div><div><div class="kpi-label">Đang hoạt động / Khóa</div><div class="kpi-val">${dsKH.filter((u) => !u.locked).length} <span class="muted" style="font-size:0.9rem;">/ ${dsKH.filter((u) => u.locked).length}</span></div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#f3e8ff;color:#7c3aed;">💎</div><div><div class="kpi-label">VIP &amp; Thân thiết</div><div class="kpi-val" style="color:#7c3aed;">${soVIP} khách</div><div class="kpi-sub">Chi tiêu ≥ 10 triệu</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">💰</div><div><div class="kpi-label">Tổng chi tiêu KH</div><div class="kpi-val" style="color:#059669;">${dinhDangTien(tongChiKH)}</div><div class="kpi-sub">Không tính đơn hủy</div></div></div>
        </div>`
          : `
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">👥</div><div><div class="kpi-label">Tổng tài khoản</div><div class="kpi-val">${dem.all}</div><div class="kpi-sub">${dem.locked} tài khoản bị khóa</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#f3e8ff;color:#7c3aed;">🛡️</div><div><div class="kpi-label">Quản lý / Nhân viên</div><div class="kpi-val">${dem.admin} <span class="muted" style="font-size:0.9rem;">/ ${dem.staff}</span></div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#e0f2fe;color:#0284c7;">🛍️</div><div><div class="kpi-label">Khách hàng</div><div class="kpi-val" style="color:#0284c7;">${dem.customer}</div><div class="kpi-sub">${soVIP} VIP/Thân thiết</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">💰</div><div><div class="kpi-label">Chi tiêu khách hàng</div><div class="kpi-val" style="color:#059669;">${dinhDangTien(tongChiKH)}</div><div class="kpi-sub">${donVangLai} đơn vãng lai</div></div></div>
        </div>`
      }

      <div class="admin-card">
        <div class="admin-card-head" style="gap:10px;flex-wrap:wrap;">
          <div class="toolbar" style="flex-wrap:wrap;">
            ${[
              ["all", "Tất cả"],
              ["admin", "Quản lý"],
              ["staff", "Nhân viên"],
              ["customer", "Khách hàng"],
            ]
              .map(
                ([r, l]) =>
                  `<button type="button" class="pill-btn ${boLocRole === r ? "active" : ""}" onclick="boLocRole='${r}';trangTaiKhoan=1;hienThiBangTaiKhoan();">${l} (${dem[r] || 0})</button>`,
              )
              .join("")}
          </div>
          <div class="toolbar" style="flex-wrap:wrap;">
            <input class="search-input" placeholder="🔍 Tìm tên, username, SĐT, email..." value="${escapeHtml(tuKhoaTaiKhoan)}" oninput="tuKhoaTaiKhoan=this.value;trangTaiKhoan=1;veBangTaiKhoanChiTiet();" />
            <button type="button" class="btn btn-primary btn-sm" onclick="moModalTaiKhoan('')">➕ Thêm tài khoản</button>
          </div>
        </div>

        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Liên hệ &amp; Địa chỉ</th>
                <th>Vai trò</th>
                <th>Đơn hàng / Chi tiêu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="tbodyTaiKhoan"></tbody>
          </table>
        </div>
        <div id="pagerTaiKhoan"></div>
      </div>
    </div>
  `;

  veBangTaiKhoanChiTiet();
}

function veBangTaiKhoanChiTiet() {
  const tbody = document.getElementById("tbodyTaiKhoan");
  const pager = document.getElementById("pagerTaiKhoan");
  if (!tbody) return;

  const q = tuKhoaTaiKhoan.trim().toLowerCase();
  const ds = Kho.taiKhoan.filter((u) => {
    const khopR = boLocRole === "all" || u.role === boLocRole;
    const khopQ =
      !q ||
      String(u.fullname || "")
        .toLowerCase()
        .includes(q) ||
      String(u.username || "")
        .toLowerCase()
        .includes(q) ||
      String(u.email || "")
        .toLowerCase()
        .includes(q) ||
      String(u.phone || "")
        .toLowerCase()
        .includes(q) ||
      String(u.address || "")
        .toLowerCase()
        .includes(q);
    return khopR && khopQ;
  });

  const tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangTK));
  if (trangTaiKhoan > tongTrang) trangTaiKhoan = tongTrang;
  const start = (trangTaiKhoan - 1) * kichThuocTrangTK;
  const hien = ds.slice(start, start + kichThuocTrangTK);

  const vaiTroLabel = {
    admin: ["Quản lý", "badge-purple"],
    staff: ["Nhân viên", "badge-ok"],
    customer: ["Khách hàng", "badge-info"],
  };

  tbody.innerHTML = hien.length
    ? hien
        .map((u) => {
          const [lbl, cls] = vaiTroLabel[u.role] || ["Khách", "badge-muted"];
          const laMinh =
            String(u.username).toLowerCase() ===
            String(Kho.nguoiDungHienTai?.username || "").toLowerCase();
          const st = _accTinhThongKeKH(u.username, Kho.donHang);
          const hang = _accLayHangKH(st.tongChi);
          const coDonHoacKH = u.role === "customer" || st.soDon > 0;

          return `<tr>
            <td>
              <div class="acc-cell">
                <span class="acc-avatar ${escapeHtml(u.role)}">${escapeHtml(layVietTatTen(u.fullname))}</span>
                <div>
                  <b>${escapeHtml(u.fullname)}</b>${laMinh ? ` <span class="badge badge-info">Bạn</span>` : ""}
                  <div class="muted" style="font-size:0.78rem;">@${escapeHtml(u.username)}${u.createdAt ? ` • ${escapeHtml(u.createdAt)}` : ""}</div>
                  ${u.note ? `<div style="font-size:0.74rem;color:#0f766e;">📝 ${escapeHtml(u.note)}</div>` : ""}
                </div>
              </div>
            </td>
            <td>
              <div>📞 ${escapeHtml(u.phone || "—")}</div>
              <div class="muted" style="font-size:0.77rem;">✉️ ${escapeHtml(u.email || "—")}</div>
              ${u.address ? `<div class="muted" style="font-size:0.74rem;">📍 ${escapeHtml(u.address)}</div>` : ""}
            </td>
            <td>
              <span class="badge ${cls}">${lbl}</span>
              ${u.role === "customer" ? `<div style="margin-top:4px;"><span class="badge ${hang.badge}">${hang.label}</span></div>` : ""}
            </td>
            <td>
              ${
                coDonHoacKH
                  ? `<b>${st.soDon} đơn</b> <span class="muted" style="font-size:0.75rem;">(${st.hopLe} hợp lệ${st.daHuy ? `, ${st.daHuy} hủy` : ""})</span>
                     <div style="color:#dc2626;font-weight:700;font-size:0.84rem;">${dinhDangTien(st.tongChi)}</div>`
                  : `<span class="muted" style="font-size:0.78rem;">—</span>`
              }
            </td>
            <td><span class="badge ${u.locked ? "badge-danger" : "badge-ok"}">${u.locked ? "🔒 Đã khóa" : "Hoạt động"}</span></td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${coDonHoacKH ? `<button type="button" class="btn btn-outline btn-sm" data-user="${escapeHtml(u.username)}" onclick="xemLichSuDonKhach(this.dataset.user)">📜 Đơn (${st.soDon})</button>` : ""}
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(u.id)}" onclick="moModalTaiKhoan(this.dataset.id)">Sửa</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(u.id)}" onclick="datLaiMatKhau(this.dataset.id)">Đổi MK</button>
                <button type="button" class="btn btn-outline btn-sm" ${laMinh ? "disabled" : ""} data-id="${escapeHtml(u.id)}" onclick="khoaMoTaiKhoan(this.dataset.id)">${u.locked ? "Mở khóa" : "Khóa"}</button>
                <button type="button" class="btn btn-danger btn-sm" ${laMinh ? "disabled" : ""} data-id="${escapeHtml(u.id)}" onclick="xoaTaiKhoan(this.dataset.id)">Xóa</button>
              </div>
            </td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="6" style="text-align:center;padding:22px;">Không có tài khoản phù hợp.</td></tr>`;

  if (pager) {
    pager.innerHTML = _accPhanTrangHtml(
      trangTaiKhoan,
      tongTrang,
      ds.length,
      start,
      kichThuocTrangTK,
      "chuyenTrangTaiKhoan",
    );
  }
}

function chuyenTrangTaiKhoan(p) {
  trangTaiKhoan = p;
  veBangTaiKhoanChiTiet();
}

function moModalTaiKhoan(id = "") {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const u = id ? Kho.taiKhoan.find((x) => String(x.id) === String(id)) : null;
  const laMinh =
    u &&
    String(u.username).toLowerCase() ===
      String(Kho.nguoiDungHienTai?.username || "").toLowerCase();

  moModal(
    u ? `✏️ Sửa tài khoản @${escapeHtml(u.username)}` : "➕ Thêm tài khoản mới",
    `
    <form data-id="${u ? escapeHtml(u.id) : ""}" onsubmit="luuTaiKhoan(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-grid">
        <div class="form-group"><label>Tên đăng nhập *</label><input id="tkUser" required ${u ? "disabled" : ""} placeholder="3–24 ký tự không dấu" value="${escapeHtml(u?.username || "")}" /></div>
        <div class="form-group">
          <label>Vai trò *</label>
          <select id="tkRole" ${laMinh ? "disabled" : ""}>
            <option value="customer" ${(u?.role || (boLocRole === "customer" ? "customer" : "customer")) === "customer" ? "selected" : ""}>Khách hàng</option>
            <option value="staff" ${u?.role === "staff" ? "selected" : ""}>Nhân viên</option>
            <option value="admin" ${u?.role === "admin" ? "selected" : ""}>Quản lý</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label>Họ và tên *</label><input id="tkName" required value="${escapeHtml(u?.fullname || "")}" /></div>
      <div class="form-grid">
        <div class="form-group"><label>Email</label><input id="tkEmail" type="email" value="${escapeHtml(u?.email && u.email !== "—" ? u.email : "")}" /></div>
        <div class="form-group"><label>Số điện thoại</label><input id="tkPhone" value="${escapeHtml(u?.phone && u.phone !== "—" ? u.phone : "")}" /></div>
      </div>
      <div class="form-group"><label>Địa chỉ mặc định</label><input id="tkAddress" placeholder="Số nhà, đường, quận/huyện, tỉnh/TP" value="${escapeHtml(u?.address || "")}" /></div>
      <div class="form-group"><label>Ghi chú (VD: khách quen, ghi chú nội bộ)</label><input id="tkNote" value="${escapeHtml(u?.note || "")}" /></div>
      ${u ? "" : `<div class="form-group"><label>Mật khẩu *</label><input id="tkPass" type="password" minlength="6" required placeholder="Tối thiểu 6 ký tự" /></div>`}
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Hủy</button>
        <button type="submit" class="btn btn-primary">💾 Lưu tài khoản</button>
      </div>
    </form>
  `,
  );
}

function luuTaiKhoan(e, id) {
  e.preventDefault();
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);

  const fullname = document.getElementById("tkName").value.trim();
  const roleInput = document.getElementById("tkRole").value;
  const email = document.getElementById("tkEmail").value.trim() || "—";
  const phone = document.getElementById("tkPhone").value.trim() || "—";
  const address = (document.getElementById("tkAddress")?.value || "").trim();
  const note = (document.getElementById("tkNote")?.value || "").trim();

  if (!fullname) return hienThongBao("Vui lòng nhập họ và tên!");

  if (id) {
    const u = Kho.taiKhoan.find((x) => String(x.id) === String(id));
    if (!u) return hienThongBao("Không tìm thấy tài khoản!");
    const laMinh =
      String(u.username).toLowerCase() ===
      String(Kho.nguoiDungHienTai?.username || "").toLowerCase();
    u.fullname = fullname;
    // Không cho tự hạ vai trò chính mình để tránh mất quyền quản trị
    if (!laMinh) u.role = roleInput;
    u.email = email;
    u.phone = phone;
    u.address = address;
    u.note = note;
    _accDongBoCurrentUser(u);
  } else {
    const username = document
      .getElementById("tkUser")
      .value.trim()
      .toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
      return hienThongBao(
        "Tên đăng nhập gồm 3–24 ký tự không dấu (chữ, số, _ . -)!",
      );
    }
    if (
      Kho.taiKhoan.some(
        (x) => String(x.username || "").toLowerCase() === username,
      )
    ) {
      return hienThongBao("Username đã tồn tại!");
    }
    const password = document.getElementById("tkPass").value;
    if (password.length < 6) {
      return hienThongBao("Mật khẩu phải từ 6 ký tự trở lên!");
    }
    Kho.taiKhoan.push({
      id: Date.now(),
      username,
      password,
      fullname,
      role: roleInput,
      email,
      phone,
      address,
      note,
      locked: false,
      createdAt: _accNgayHomNayISO(),
    });
  }

  luuDuLieu("tp_users", Kho.taiKhoan);
  dongModal();
  hienThongBao("Đã lưu tài khoản!");
  hienThiBangTaiKhoan();
  if (document.getElementById("tabKhachHang")) hienThiBangKhachHang();
}

function datLaiMatKhau(id) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const u = Kho.taiKhoan.find((x) => String(x.id) === String(id));
  if (!u) return;

  moModal(
    `🔑 Đổi mật khẩu @${escapeHtml(u.username)}`,
    `<form data-id="${escapeHtml(u.id)}" onsubmit="_luuDatLaiMatKhau(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-group">
        <label>Mật khẩu mới cho <b>${escapeHtml(u.fullname)}</b> *</label>
        <input id="tkNewPass" type="password" minlength="6" required placeholder="Tối thiểu 6 ký tự" />
      </div>
      <div class="form-group">
        <label>Nhập lại mật khẩu mới *</label>
        <input id="tkNewPass2" type="password" minlength="6" required placeholder="Nhập lại để xác nhận" />
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Hủy</button>
        <button type="submit" class="btn btn-primary">Cập nhật mật khẩu</button>
      </div>
    </form>`,
  );
  setTimeout(() => document.getElementById("tkNewPass")?.focus(), 40);
}

function _luuDatLaiMatKhau(e, id) {
  e.preventDefault();
  const mk1 = document.getElementById("tkNewPass")?.value || "";
  const mk2 = document.getElementById("tkNewPass2")?.value || "";
  if (mk1.length < 6) {
    return hienThongBao("Mật khẩu phải từ 6 ký tự trở lên!");
  }
  if (mk1 !== mk2) {
    return hienThongBao("Hai ô mật khẩu không khớp!");
  }
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const u = Kho.taiKhoan.find((x) => String(x.id) === String(id));
  if (!u) return hienThongBao("Không tìm thấy tài khoản!");
  u.password = mk1;
  _accDongBoCurrentUser(u);
  luuDuLieu("tp_users", Kho.taiKhoan);
  dongModal();
  hienThongBao(`Đã đặt lại mật khẩu cho @${u.username}!`);
}

function khoaMoTaiKhoan(id) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const u = Kho.taiKhoan.find((x) => String(x.id) === String(id));
  if (
    !u ||
    String(u.username).toLowerCase() ===
      String(Kho.nguoiDungHienTai?.username || "").toLowerCase()
  ) {
    return;
  }
  u.locked = !u.locked;
  luuDuLieu("tp_users", Kho.taiKhoan);
  hienThongBao(
    u.locked ? `Đã khóa @${u.username}` : `Đã mở khóa @${u.username}`,
  );
  hienThiBangTaiKhoan();
  if (document.getElementById("tabKhachHang")) hienThiBangKhachHang();
}

function xoaTaiKhoan(id) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const u = Kho.taiKhoan.find((x) => String(x.id) === String(id));
  if (
    !u ||
    String(u.username).toLowerCase() ===
      String(Kho.nguoiDungHienTai?.username || "").toLowerCase()
  ) {
    return;
  }
  const soDon = _accTinhThongKeKH(
    u.username,
    docStorage("tp_orders", []),
  ).soDon;
  const msg = soDon
    ? `Tài khoản @${u.username} đang có ${soDon} đơn hàng trong lịch sử. Vẫn xóa tài khoản này?`
    : `Xóa tài khoản @${u.username}?`;
  if (!confirm(msg)) return;
  Kho.taiKhoan = Kho.taiKhoan.filter((x) => String(x.id) !== String(id));
  luuDuLieu("tp_users", Kho.taiKhoan);
  hienThongBao(`Đã xóa @${u.username}!`);
  hienThiBangTaiKhoan();
  if (document.getElementById("tabKhachHang")) hienThiBangKhachHang();
}

// ============================================================
// 2. QUẢN LÝ KHÁCH HÀNG (tabKhachHang) — GỘP TRỰC TIẾP TẠI ĐÂY
// ============================================================

function hienThiBangKhachHang() {
  const khung = document.getElementById("tabKhachHang");
  if (!khung) return;
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  Kho.donHang = docStorage("tp_orders", []);

  const dsKH = Kho.taiKhoan.filter((u) => u.role === "customer");
  const biKhoa = dsKH.filter((u) => u.locked).length;
  const statsAll = dsKH.map((u) => ({
    u,
    st: _accTinhThongKeKH(u.username, Kho.donHang),
  }));
  const soVIP = statsAll.filter((x) =>
    ["vip", "loyal"].includes(_accLayHangKH(x.st.tongChi).key),
  ).length;
  const tongChiAll = statsAll.reduce((t, x) => t + x.st.tongChi, 0);
  const donVangLai = Kho.donHang.filter(
    (d) => !d.customerUsername || d.customerUsername === "guest",
  ).length;

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">🛍️</div><div><div class="kpi-label">Tổng khách hàng</div><div class="kpi-val">${dsKH.length} khách</div><div class="kpi-sub">${donVangLai} đơn khách vãng lai</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#dcfce7;color:#16a34a;">✅</div><div><div class="kpi-label">Đang hoạt động / Bị khóa</div><div class="kpi-val">${dsKH.length - biKhoa} <span class="muted" style="font-size:0.9rem;">/ ${biKhoa}</span></div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f3e8ff;color:#7c3aed;">💎</div><div><div class="kpi-label">Khách VIP &amp; Thân thiết</div><div class="kpi-val" style="color:#7c3aed;">${soVIP} khách</div><div class="kpi-sub">Chi tiêu ≥ 10 triệu</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">💰</div><div><div class="kpi-label">Tổng chi tiêu khách hàng</div><div class="kpi-val" style="color:#059669;">${dinhDangTien(tongChiAll)}</div><div class="kpi-sub">Không tính đơn hủy</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head" style="gap:10px;flex-wrap:wrap;">
          <h4 style="margin:0;">🛍️ Danh sách Khách hàng</h4>
          <div class="toolbar" style="flex-wrap:wrap;">
            <input type="text" class="search-input" placeholder="🔍 Tìm tên, SĐT, email, username..." value="${escapeHtml(tuKhoaKH)}" oninput="tuKhoaKH=this.value;trangKH=1;veBangKhachHangChiTiet();" />
            <select class="search-input" style="min-width:140px;" onchange="locTrangThaiKH=this.value;trangKH=1;veBangKhachHangChiTiet();">
              <option value="all" ${locTrangThaiKH === "all" ? "selected" : ""}>Tất cả trạng thái</option>
              <option value="active" ${locTrangThaiKH === "active" ? "selected" : ""}>Đang hoạt động</option>
              <option value="locked" ${locTrangThaiKH === "locked" ? "selected" : ""}>Đang bị khóa</option>
            </select>
            <select class="search-input" style="min-width:145px;" onchange="locHangKH=this.value;trangKH=1;veBangKhachHangChiTiet();">
              <option value="all" ${locHangKH === "all" ? "selected" : ""}>Tất cả hạng</option>
              <option value="vip" ${locHangKH === "vip" ? "selected" : ""}>💎 VIP (≥30tr)</option>
              <option value="loyal" ${locHangKH === "loyal" ? "selected" : ""}>🥇 Thân thiết (≥10tr)</option>
              <option value="member" ${locHangKH === "member" ? "selected" : ""}>🟢 Thành viên</option>
              <option value="new" ${locHangKH === "new" ? "selected" : ""}>⚪ Mới</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm" onclick="moModalKhachHang('')">➕ Thêm khách hàng</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Liên hệ &amp; Địa chỉ</th>
                <th>Hạng</th>
                <th>Đơn hàng</th>
                <th>Tổng chi tiêu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="tbodyKhachHang"></tbody>
          </table>
        </div>
        <div id="pagerKhachHang"></div>
      </div>
    </div>
  `;

  veBangKhachHangChiTiet();
}

function veBangKhachHangChiTiet() {
  const tbody = document.getElementById("tbodyKhachHang");
  const pager = document.getElementById("pagerKhachHang");
  if (!tbody) return;

  const q = tuKhoaKH.trim().toLowerCase();
  const ds = Kho.taiKhoan
    .filter((u) => u.role === "customer")
    .map((u) => {
      const st = _accTinhThongKeKH(u.username, Kho.donHang);
      const hang = _accLayHangKH(st.tongChi);
      return { u, st, hang };
    })
    .filter(({ u, hang }) => {
      const khopTT =
        locTrangThaiKH === "all" ||
        (locTrangThaiKH === "locked" ? u.locked : !u.locked);
      const khopHang = locHangKH === "all" || hang.key === locHangKH;
      const khopQ =
        !q ||
        String(u.fullname || "")
          .toLowerCase()
          .includes(q) ||
        String(u.username || "")
          .toLowerCase()
          .includes(q) ||
        String(u.phone || "")
          .toLowerCase()
          .includes(q) ||
        String(u.email || "")
          .toLowerCase()
          .includes(q) ||
        String(u.address || "")
          .toLowerCase()
          .includes(q);
      return khopTT && khopHang && khopQ;
    });

  const tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangKH));
  if (trangKH > tongTrang) trangKH = tongTrang;
  const start = (trangKH - 1) * kichThuocTrangKH;
  const hien = ds.slice(start, start + kichThuocTrangKH);

  tbody.innerHTML = hien.length
    ? hien
        .map(
          ({ u, st, hang }) => `
          <tr>
            <td>
              <div class="acc-cell">
                <span class="acc-avatar customer">${escapeHtml(layVietTatTen(u.fullname))}</span>
                <div>
                  <b>${escapeHtml(u.fullname)}</b>
                  <div class="muted" style="font-size:0.75rem;">@${escapeHtml(u.username)}${u.createdAt ? ` • Tạo: ${escapeHtml(u.createdAt)}` : ""}</div>
                  ${u.note ? `<div style="font-size:0.74rem;color:#0f766e;">📝 ${escapeHtml(u.note)}</div>` : ""}
                </div>
              </div>
            </td>
            <td>
              <div>📞 ${escapeHtml(u.phone || "—")}</div>
              <div class="muted" style="font-size:0.76rem;">✉️ ${escapeHtml(u.email || "—")}</div>
              ${u.address ? `<div class="muted" style="font-size:0.74rem;">📍 ${escapeHtml(u.address)}</div>` : ""}
            </td>
            <td><span class="badge ${hang.badge}">${hang.label}</span></td>
            <td>
              <b>${st.soDon} đơn</b>
              <div class="muted" style="font-size:0.75rem;">${st.hopLe} hợp lệ • ${st.daHuy} hủy</div>
            </td>
            <td><b style="color:#dc2626;">${dinhDangTien(st.tongChi)}</b></td>
            <td><span class="badge ${u.locked ? "badge-danger" : "badge-ok"}">${u.locked ? "🔒 Đã khóa" : "🟢 Hoạt động"}</span></td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" data-user="${escapeHtml(u.username)}" onclick="xemLichSuDonKhach(this.dataset.user)">📜 Đơn (${st.soDon})</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(u.id)}" onclick="moModalKhachHang(this.dataset.id)">Sửa</button>
                <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(u.id)}" onclick="doiKhoaKhachHang(this.dataset.id)">${u.locked ? "Mở" : "Khóa"}</button>
                <button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(u.id)}" onclick="xoaKhachHangAdmin(this.dataset.id)">Xóa</button>
              </div>
            </td>
          </tr>
        `,
        )
        .join("")
    : `<tr><td colspan="7" style="text-align:center;padding:24px;">Không tìm thấy khách hàng phù hợp.</td></tr>`;

  if (pager) {
    pager.innerHTML = _accPhanTrangHtml(
      trangKH,
      tongTrang,
      ds.length,
      start,
      kichThuocTrangKH,
      "chuyenTrangKhachHang",
    );
  }
}

function chuyenTrangKhachHang(p) {
  trangKH = p;
  veBangKhachHangChiTiet();
}

function moModalKhachHang(userId = "") {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const kh = userId
    ? Kho.taiKhoan.find(
        (u) => String(u.id) === String(userId) && u.role === "customer",
      )
    : null;
  const laSua = Boolean(kh);

  moModal(
    laSua
      ? `✏️ Sửa khách hàng: ${escapeHtml(kh.fullname)}`
      : "➕ Thêm khách hàng mới",
    `<form data-id="${laSua ? escapeHtml(kh.id) : ""}" onsubmit="luuKhachHangAdmin(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-grid">
        <div class="form-group"><label>Họ và tên *</label><input id="khTen" required value="${escapeHtml(kh?.fullname || "")}" /></div>
        <div class="form-group"><label>Tên đăng nhập *</label><input id="khUser" ${laSua ? "disabled" : "required"} value="${escapeHtml(kh?.username || "")}" placeholder="3–24 ký tự không dấu" /></div>
      </div>
      <div class="form-grid">
        <div class="form-group"><label>Số điện thoại *</label><input id="khSdt" required value="${escapeHtml(kh?.phone && kh.phone !== "—" ? kh.phone : "")}" /></div>
        <div class="form-group"><label>Email</label><input id="khEmail" type="email" value="${escapeHtml(kh?.email && kh.email !== "—" ? kh.email : "")}" /></div>
      </div>
      <div class="form-group"><label>Địa chỉ mặc định</label><input id="khDiaChi" value="${escapeHtml(kh?.address || "")}" placeholder="Số nhà, đường, quận/huyện, tỉnh/TP" /></div>
      <div class="form-group"><label>${laSua ? "Mật khẩu mới (bỏ trống nếu giữ nguyên)" : "Mật khẩu (≥ 6 ký tự) *"}</label><input id="khPass" type="password" ${laSua ? "" : 'required minlength="6"'} placeholder="${laSua ? "Để trống để không đổi" : "Tối thiểu 6 ký tự"}" /></div>
      <div class="form-group"><label>Ghi chú chăm sóc khách hàng</label><input id="khNote" value="${escapeHtml(kh?.note || "")}" placeholder="VD: Khách quen, hay mua trả góp..." /></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Hủy</button>
        <button type="submit" class="btn btn-primary">💾 ${laSua ? "Lưu cập nhật" : "Thêm khách hàng"}</button>
      </div>
    </form>`,
  );
}

function luuKhachHangAdmin(e, userId) {
  e.preventDefault();
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const fullname = document.getElementById("khTen").value.trim();
  const phone = document.getElementById("khSdt").value.trim() || "—";
  const email = document.getElementById("khEmail").value.trim() || "—";
  const address = document.getElementById("khDiaChi").value.trim();
  const note = document.getElementById("khNote").value.trim();
  const pass = document.getElementById("khPass").value;

  if (!fullname) return hienThongBao("Vui lòng nhập họ và tên!");

  if (userId) {
    const kh = Kho.taiKhoan.find(
      (u) => String(u.id) === String(userId) && u.role === "customer",
    );
    if (!kh) return hienThongBao("Không tìm thấy khách hàng!");
    if (pass && pass.length < 6) {
      return hienThongBao("Mật khẩu mới tối thiểu 6 ký tự!");
    }
    kh.fullname = fullname;
    kh.phone = phone;
    kh.email = email;
    kh.address = address;
    kh.note = note;
    if (pass) kh.password = pass;
    hienThongBao(`Đã cập nhật thông tin "${fullname}"!`);
  } else {
    const username = document
      .getElementById("khUser")
      .value.trim()
      .toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
      return hienThongBao("Tên đăng nhập 3–24 ký tự không dấu!");
    }
    if (
      Kho.taiKhoan.some(
        (u) => String(u.username || "").toLowerCase() === username,
      )
    ) {
      return hienThongBao("Tên đăng nhập đã tồn tại!");
    }
    if (pass.length < 6) return hienThongBao("Mật khẩu tối thiểu 6 ký tự!");
    Kho.taiKhoan.push({
      id: Date.now(),
      username,
      password: pass,
      fullname,
      phone,
      email,
      address,
      note,
      role: "customer",
      locked: false,
      createdAt: _accNgayHomNayISO(),
    });
    hienThongBao(`Đã thêm khách hàng "${fullname}"!`);
  }

  luuDuLieu("tp_users", Kho.taiKhoan);
  dongModal();
  hienThiBangKhachHang();
  if (document.getElementById("tabTaiKhoan")) hienThiBangTaiKhoan();
}

function doiKhoaKhachHang(userId) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const kh = Kho.taiKhoan.find(
    (u) => String(u.id) === String(userId) && u.role === "customer",
  );
  if (!kh) return;
  kh.locked = !kh.locked;
  luuDuLieu("tp_users", Kho.taiKhoan);
  hienThongBao(
    `${kh.locked ? "Đã khóa" : "Đã mở khóa"} tài khoản "${kh.fullname}"!`,
  );
  hienThiBangKhachHang();
  if (document.getElementById("tabTaiKhoan")) hienThiBangTaiKhoan();
}

function xoaKhachHangAdmin(userId) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  const kh = Kho.taiKhoan.find(
    (u) => String(u.id) === String(userId) && u.role === "customer",
  );
  if (!kh) return;
  const soDon = _accTinhThongKeKH(
    kh.username,
    docStorage("tp_orders", []),
  ).soDon;
  const msg = soDon
    ? `Khách "${kh.fullname}" đang có ${soDon} đơn hàng trong lịch sử. Vẫn xóa tài khoản này?`
    : `Xóa tài khoản khách hàng "${kh.fullname}"?`;
  if (!confirm(msg)) return;
  Kho.taiKhoan = Kho.taiKhoan.filter((u) => String(u.id) !== String(userId));
  luuDuLieu("tp_users", Kho.taiKhoan);
  hienThongBao(`Đã xóa khách hàng "${kh.fullname}"!`);
  hienThiBangKhachHang();
  if (document.getElementById("tabTaiKhoan")) hienThiBangTaiKhoan();
}

function xemLichSuDonKhach(username) {
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan || []);
  Kho.donHang = docStorage("tp_orders", []);
  const userKey = String(username || "").toLowerCase();
  const kh = Kho.taiKhoan.find(
    (u) => String(u.username || "").toLowerCase() === userKey,
  );
  const st = _accTinhThongKeKH(username, Kho.donHang);
  const hang = _accLayHangKH(st.tongChi);

  moModal(
    `📜 Lịch sử mua hàng: ${escapeHtml(kh?.fullname || username)}`,
    `<div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <div class="muted" style="font-size:0.78rem;">Hạng khách hàng</div>
          <div style="margin-top:4px;"><span class="badge ${hang.badge}">${hang.label}</span></div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <div class="muted" style="font-size:0.78rem;">Tổng số đơn</div>
          <b style="font-size:1.05rem;">${st.soDon} (${st.hopLe} hợp lệ • ${st.daHuy} hủy)</b>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <div class="muted" style="font-size:0.78rem;">Tổng chi tiêu hợp lệ</div>
          <b style="font-size:1.05rem;color:#dc2626;">${dinhDangTien(st.tongChi)}</b>
        </div>
      </div>

      ${
        st.don.length
          ? `<div style="display:flex;flex-direction:column;gap:10px;max-height:380px;overflow-y:auto;">
              ${st.don
                .map((d) => {
                  const items = Array.isArray(d.items) ? d.items : [];
                  return `
                  <div style="border:1px solid #e2e8f0;border-radius:10px;padding:11px 13px;background:#fff;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
                      <b>${escapeHtml(d.code)} • <span class="muted" style="font-weight:500;">${escapeHtml(d.time)}</span></b>
                      ${_accBadgeTrangThaiDon(d.status)}
                    </div>
                    <div style="font-size:0.84rem;color:#334155;">
                      ${items.map((x) => `${escapeHtml(x.name)} × <b>${x.qty}</b>`).join(", ")}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;font-size:0.83rem;">
                      <span class="muted">📍 ${escapeHtml(d.address || "—")}${d.voucherCode ? ` • Mã ${escapeHtml(d.voucherCode)}` : ""}</span>
                      <b style="color:#dc2626;">${dinhDangTien(d.total)}</b>
                    </div>
                    ${
                      d.status === "Đã hủy"
                        ? `<div style="margin-top:7px;padding:6px 9px;border-radius:7px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:0.78rem;">
                             <b>Lý do hủy:</b> ${escapeHtml(d.cancelReason || "Không ghi nhận")}
                             ${d.cancelledBy || d.cancelledAt ? `<div style="opacity:0.85;">${escapeHtml(d.cancelledBy || "—")} • ${escapeHtml(d.cancelledAt || "")}</div>` : ""}
                           </div>`
                        : ""
                    }
                  </div>`;
                })
                .join("")}
             </div>`
          : `<p class="muted" style="text-align:center;padding:18px 0;margin:0;">Khách hàng này chưa có đơn hàng nào.</p>`
      }
    </div>`,
    `<button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>`,
    true,
  );
}
