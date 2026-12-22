// ============================================================
// QUẢN LÝ NHÂN VIÊN: DUYỆT ĐĂNG KÝ, HOẠT ĐỘNG, CHẤM CÔNG & LƯƠNG
// ============================================================

let boLocNhanVienChamCong = "all";

function _nvEsc(value) {
  if (typeof escapeHtml === "function") return escapeHtml(String(value ?? ""));
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function _nvThongBao(msg) {
  if (typeof hienThongBao === "function") return hienThongBao(msg);
  alert(msg);
}

function _nvDocTatCaUsers() {
  try {
    const raw = localStorage.getItem("tp_users");
    if (raw !== null) {
      const ds = JSON.parse(raw);
      if (Array.isArray(ds)) return ds.filter(Boolean);
    }
  } catch {
    // fallback bên dưới
  }
  const nguon =
    (typeof Kho !== "undefined" &&
      (Kho.taiKhoan || Kho.nguoiDung || Kho.users)) ||
    [];
  return Array.isArray(nguon) ? nguon.filter(Boolean) : [];
}

function _nvLuuTatCaUsers(ds) {
  const clean = Array.isArray(ds) ? ds.filter(Boolean) : [];
  if (typeof Kho !== "undefined") {
    Kho.taiKhoan = clean;
    if ("nguoiDung" in Kho) Kho.nguoiDung = clean;
    if ("users" in Kho) Kho.users = clean;
  }
  if (typeof luuDuLieu === "function") {
    luuDuLieu("tp_users", clean);
  } else {
    localStorage.setItem("tp_users", JSON.stringify(clean));
  }
}

function _nvLayUserHienTai() {
  try {
    const raw = JSON.parse(localStorage.getItem("tp_current_user") || "null");
    if (raw && raw.username) {
      const found = _nvDocTatCaUsers().find((u) => u.username === raw.username);
      if (found) return found;
    }
    if (raw) return raw;
  } catch {
    // ignore
  }
  return typeof Kho !== "undefined" ? Kho.nguoiDungHienTai || null : null;
}

function _nvLaAdmin() {
  const cur = _nvLayUserHienTai();
  return Boolean(cur && cur.role === "admin" && !cur.locked);
}

function _nvLaNhanVienChoDuyet(u) {
  if (!u) return false;
  return (
    u.role === "staff_pending" ||
    (u.requestedRole === "staff" && u.approvalStatus === "pending") ||
    (u.role === "staff" &&
      (u.approvalStatus === "pending" || u.approved === false))
  );
}

function _nvLaNhanVienChinhThuc(u) {
  return Boolean(u && u.role === "staff" && !_nvLaNhanVienChoDuyet(u));
}

function layDanhSachTaiKhoanNhanVien() {
  return _nvDocTatCaUsers().filter(_nvLaNhanVienChinhThuc);
}

function layDanhSachNhanVienChoDuyet() {
  return _nvDocTatCaUsers().filter(_nvLaNhanVienChoDuyet);
}

function capNhatBadgeTabNhanVien() {
  const btn = document.querySelector('.tab-btn[data-tab="tabNhanVien"]');
  if (!btn) return;
  const cho = _nvLaAdmin() ? layDanhSachNhanVienChoDuyet().length : 0;
  btn.textContent = cho
    ? `🧑‍💼 Nhân viên & Lương (${cho})`
    : "🧑‍💼 Nhân viên & Lương";
}

function _nvDongBoSauCapNhat() {
  hienThiQuanLyNhanVien();
  const tabKH = document.getElementById("tabKhachHang");
  if (
    tabKH &&
    !tabKH.classList.contains("hidden") &&
    typeof hienThiBangKhachHang === "function"
  ) {
    hienThiBangKhachHang();
  }
  const tabTK = document.getElementById("tabTaiKhoan");
  if (
    tabTK &&
    !tabTK.classList.contains("hidden") &&
    typeof hienThiBangTaiKhoan === "function"
  ) {
    hienThiBangTaiKhoan();
  }
}

function duyetTaiKhoanNhanVien(username) {
  if (!_nvLaAdmin()) {
    return _nvThongBao(
      "⛔ Chỉ Quản lý mới có quyền duyệt tài khoản nhân viên!",
    );
  }
  const ds = _nvDocTatCaUsers();
  const u = ds.find((x) => x.username === username);
  if (!u || !_nvLaNhanVienChoDuyet(u)) {
    return _nvThongBao("Không tìm thấy yêu cầu nhân viên chờ duyệt này!");
  }

  const admin = _nvLayUserHienTai();
  u.role = "staff";
  u.requestedRole = "staff";
  u.approvalStatus = "approved";
  u.approved = true;
  u.locked = false;
  u.approvedAt = new Date().toLocaleString("vi-VN");
  u.approvedBy = admin?.fullname || admin?.username || "Quản lý";

  _nvLuuTatCaUsers(ds);
  _nvThongBao(
    `Đã duyệt "${u.fullname || u.username}" thành Nhân viên chính thức!`,
  );
  _nvDongBoSauCapNhat();
}

function tuChoiTaiKhoanNhanVien(username) {
  if (!_nvLaAdmin()) {
    return _nvThongBao("⛔ Chỉ Quản lý mới có quyền từ chối yêu cầu!");
  }
  const ds = _nvDocTatCaUsers();
  const u = ds.find((x) => x.username === username);
  if (!u || !_nvLaNhanVienChoDuyet(u)) {
    return _nvThongBao("Không tìm thấy yêu cầu nhân viên chờ duyệt này!");
  }
  if (
    !confirm(
      `Từ chối quyền Nhân viên của "${u.fullname || u.username}" (@${u.username}) và chuyển về tài khoản Khách hàng?`,
    )
  ) {
    return;
  }

  const admin = _nvLayUserHienTai();
  u.role = "customer";
  u.requestedRole = "staff";
  u.approvalStatus = "rejected";
  u.approved = false;
  u.rejectedAt = new Date().toLocaleString("vi-VN");
  u.rejectedBy = admin?.fullname || admin?.username || "Quản lý";

  _nvLuuTatCaUsers(ds);
  _nvThongBao(
    `Đã chuyển "${u.fullname || u.username}" về tài khoản Khách hàng.`,
  );
  _nvDongBoSauCapNhat();
}

function xoaTaiKhoanChoDuyet(username) {
  if (!_nvLaAdmin()) {
    return _nvThongBao("⛔ Chỉ Quản lý mới có quyền xóa tài khoản chờ duyệt!");
  }
  const ds = _nvDocTatCaUsers();
  const u = ds.find((x) => x.username === username);
  if (!u || !_nvLaNhanVienChoDuyet(u)) {
    return _nvThongBao("Không tìm thấy yêu cầu nhân viên chờ duyệt này!");
  }
  if (
    !confirm(
      `Xóa vĩnh viễn tài khoản đăng ký "${u.fullname || u.username}" (@${u.username})?`,
    )
  ) {
    return;
  }

  const moi = ds.filter(
    (x) => !(x.username === username && _nvLaNhanVienChoDuyet(x)),
  );
  _nvLuuTatCaUsers(moi);
  _nvThongBao(`Đã xóa tài khoản chờ duyệt @${username}.`);
  _nvDongBoSauCapNhat();
}

function hienThiQuanLyNhanVien() {
  const khung = document.getElementById("tabNhanVien");
  if (!khung) return;

  const laAdmin = _nvLaAdmin();
  const dsTatCaUsers = _nvDocTatCaUsers();
  const mapUsers = new Map(dsTatCaUsers.map((u) => [u.username, u]));
  const dsChoDuyet = dsTatCaUsers.filter(_nvLaNhanVienChoDuyet);

  let lichSuRaw = [];
  if (typeof layLichSuChamCong === "function") {
    lichSuRaw = layLichSuChamCong();
  } else {
    try {
      lichSuRaw = JSON.parse(localStorage.getItem("tp_attendance") || "[]");
    } catch {
      lichSuRaw = [];
    }
  }
  const lichSu = Array.isArray(lichSuRaw) ? lichSuRaw.filter(Boolean) : [];

  const donGiaGio =
    typeof LUONG_THEO_GIO_MAC_DINH !== "undefined"
      ? LUONG_THEO_GIO_MAC_DINH
      : 35000;

  const thangHienTai = new Date().getMonth() + 1;
  const namHienTai = new Date().getFullYear();

  // Gom danh sách nhân viên chính thức + từ lịch sử chấm công (bỏ qua tài khoản chưa duyệt)
  const mapNV = new Map();
  dsTatCaUsers.filter(_nvLaNhanVienChinhThuc).forEach((nv) => {
    mapNV.set(nv.username, {
      username: nv.username,
      fullname: nv.fullname || nv.username,
      locked: Boolean(nv.locked),
    });
  });
  lichSu.forEach((item) => {
    const u = mapUsers.get(item.username);
    if (u && _nvLaNhanVienChoDuyet(u)) return;
    if (!mapNV.has(item.username)) {
      mapNV.set(item.username, {
        username: item.username,
        fullname: item.fullname || item.username,
        locked: Boolean(u && u.locked),
      });
    }
  });

  const dsNhanVien = Array.from(mapNV.values());

  const thongKeNV = dsNhanVien.map((nv) => {
    const logCuaNV = lichSu.filter((x) => x.username === nv.username);
    const caDangLam = logCuaNV.find((x) => !x.checkOutTime);

    const logThang = logCuaNV.filter(
      (x) => x.month === thangHienTai && x.year === namHienTai,
    );
    const logHoanThanh = logThang.filter((x) => x.checkOutTime);

    const soNgayLam = new Set(logThang.map((x) => x.dateStr)).size;
    const soCa = logHoanThanh.length;
    const tongGio = logHoanThanh.reduce(
      (tong, x) => tong + (Number(x.hours) || 0),
      0,
    );
    const tongLuong = logHoanThanh.reduce(
      (tong, x) => tong + (Number(x.salary) || 0),
      0,
    );

    return {
      ...nv,
      dangHoatDong: Boolean(caDangLam),
      caDangLam,
      ganNhat: logCuaNV[0] || null,
      soNgayLam,
      soCa,
      tongGio,
      tongLuong,
    };
  });

  const soDangHoatDong = thongKeNV.filter((x) => x.dangHoatDong).length;
  const tongGioToanCuaHang = thongKeNV.reduce(
    (t, x) => t + (Number(x.tongGio) || 0),
    0,
  );
  const tongQuyLuong = thongKeNV.reduce(
    (t, x) => t + (Number(x.tongLuong) || 0),
    0,
  );

  const lichSuHienThi =
    boLocNhanVienChamCong === "all"
      ? lichSu
      : lichSu.filter((x) => x.username === boLocNhanVienChamCong);

  const htmlChoDuyet = laAdmin
    ? `
      <div class="admin-form" style="margin-bottom: 20px; border: 1px solid ${dsChoDuyet.length ? "#fcd34d" : "#e2e8f0"}; background: ${dsChoDuyet.length ? "#fffbeb" : "#fff"};">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <h4 style="margin:0;">⏳ Tài khoản đăng ký quyền Nhân viên chờ duyệt (${dsChoDuyet.length})</h4>
          <span class="muted" style="font-size:0.82rem;">Chỉ khi Quản lý duyệt, tài khoản mới được tính là Nhân viên và vào trang Quản trị.</span>
        </div>
        ${
          dsChoDuyet.length
            ? `
              <div class="table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Họ tên &amp; Tài khoản</th>
                      <th>Liên hệ</th>
                      <th>Ngày đăng ký</th>
                      <th>Trạng thái</th>
                      <th>Thao tác duyệt</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${dsChoDuyet
                      .map(
                        (u) => `
                          <tr>
                            <td>
                              <b>${_nvEsc(u.fullname || u.username)}</b>
                              <div class="muted" style="font-size:0.8rem;">@${_nvEsc(u.username)}</div>
                            </td>
                            <td>
                              <div>${_nvEsc(u.phone || "—")}</div>
                              <div class="muted" style="font-size:0.78rem;">${_nvEsc(u.email || "")}</div>
                            </td>
                            <td>${_nvEsc(u.registeredAt || u.createdAt || "—")}</td>
                            <td>
                              <span style="padding:4px 10px;border-radius:999px;font-weight:600;font-size:0.8rem;background:#fef3c7;color:#92400e;">
                                ⏳ Chờ duyệt
                              </span>
                            </td>
                            <td>
                              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                <button type="button" class="btn btn-primary btn-sm" data-username="${_nvEsc(u.username)}" onclick="duyetTaiKhoanNhanVien(this.dataset.username)">✅ Duyệt làm Nhân viên</button>
                                <button type="button" class="btn btn-outline btn-sm" data-username="${_nvEsc(u.username)}" onclick="tuChoiTaiKhoanNhanVien(this.dataset.username)">↩ Chuyển về Khách</button>
                                <button type="button" class="btn btn-danger btn-sm" data-username="${_nvEsc(u.username)}" onclick="xoaTaiKhoanChoDuyet(this.dataset.username)">Xóa</button>
                              </div>
                            </td>
                          </tr>
                        `,
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
            : `<p class="muted" style="margin:0;">Hiện không có tài khoản đăng ký nhân viên nào đang chờ duyệt.</p>`
        }
      </div>
    `
    : "";

  khung.innerHTML = `
    <div class="admin-section">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
        <h3>🧑‍💼 Quản lý Nhân viên & Hoạt động Chấm công (Tháng ${thangHienTai}/${namHienTai})</h3>
        <button type="button" class="btn btn-outline btn-sm" onclick="hienThiQuanLyNhanVien()">🔄 Làm mới trạng thái</button>
      </div>

      <!-- THẺ TỔNG QUAN -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 20px;">
        <div class="admin-form" style="text-align: center; padding: 14px;">
          <div class="muted" style="font-size: 0.85rem;">Nhân viên chính thức</div>
          <div style="font-size: 1.3rem; font-weight: 700; margin-top: 4px;">${thongKeNV.length} người</div>
        </div>
        ${
          laAdmin
            ? `
              <div class="admin-form" style="text-align: center; padding: 14px;">
                <div class="muted" style="font-size: 0.85rem;">Chờ duyệt quyền NV</div>
                <div style="font-size: 1.3rem; font-weight: 700; color: #d97706; margin-top: 4px;">⏳ ${dsChoDuyet.length} người</div>
              </div>
            `
            : ""
        }
        <div class="admin-form" style="text-align: center; padding: 14px;">
          <div class="muted" style="font-size: 0.85rem;">Đang hoạt động (trong ca)</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: var(--success); margin-top: 4px;">🟢 ${soDangHoatDong} người</div>
        </div>
        <div class="admin-form" style="text-align: center; padding: 14px;">
          <div class="muted" style="font-size: 0.85rem;">Tổng giờ làm tháng ${thangHienTai}</div>
          <div style="font-size: 1.3rem; font-weight: 700; margin-top: 4px;">${tongGioToanCuaHang.toFixed(2)} giờ</div>
        </div>
        <div class="admin-form" style="text-align: center; padding: 14px;">
          <div class="muted" style="font-size: 0.85rem;">Tổng quỹ lương tháng ${thangHienTai}</div>
          <div style="font-size: 1.3rem; font-weight: 700; color: var(--danger); margin-top: 4px;">${dinhDangTien(tongQuyLuong)}</div>
        </div>
      </div>

      ${htmlChoDuyet}

      <!-- BẢNG TRẠNG THÁI & LƯƠNG TỪNG NHÂN VIÊN -->
      <div class="admin-form" style="margin-bottom: 20px;">
        <h4 style="margin-bottom: 12px;">📋 Trạng thái hoạt động & Bảng lương nhân viên chính thức</h4>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Trạng thái hoạt động</th>
                <th>Số ngày làm</th>
                <th>Số ca</th>
                <th>Tổng giờ làm</th>
                <th>Đơn giá</th>
                <th>Lương tháng ${thangHienTai}</th>
              </tr>
            </thead>
            <tbody>
              ${
                thongKeNV.length
                  ? thongKeNV
                      .map(
                        (nv) => `
                    <tr>
                      <td>
                        <b>${_nvEsc(nv.fullname)}</b>
                        <div class="muted" style="font-size: 0.8rem;">@${_nvEsc(nv.username)}${nv.locked ? ' • <span style="color:#dc2626;">Đã khóa</span>' : ""}</div>
                      </td>
                      <td>
                        ${
                          nv.dangHoatDong
                            ? `
                              <span style="padding: 4px 10px; border-radius: 999px; font-weight: 600; font-size: 0.8rem; background: #dcfce7; color: #166534;">
                                🟢 Đang hoạt động
                              </span>
                              <div class="muted" style="font-size: 0.78rem; margin-top: 4px;">
                                Vào ca lúc ${_nvEsc(nv.caDangLam.checkInStr)} (${_nvEsc(nv.caDangLam.dateStr)})
                              </div>
                            `
                            : `
                              <span style="padding: 4px 10px; border-radius: 999px; font-weight: 600; font-size: 0.8rem; background: #f1f5f9; color: #475569;">
                                ⚪ Đã tan ca / Ngoại tuyến
                              </span>
                              <div class="muted" style="font-size: 0.78rem; margin-top: 4px;">
                                ${nv.ganNhat ? `Ra ca gần nhất: ${_nvEsc(nv.ganNhat.checkOutStr || "—")} (${_nvEsc(nv.ganNhat.dateStr)})` : "Chưa chấm công lần nào"}
                              </div>
                            `
                        }
                      </td>
                      <td><b>${nv.soNgayLam} ngày</b></td>
                      <td>${nv.soCa} ca</td>
                      <td><b>${nv.tongGio.toFixed(2)} giờ</b></td>
                      <td>${dinhDangTien(donGiaGio)}/h</td>
                      <td><b style="color: var(--danger);">${dinhDangTien(nv.tongLuong)}</b></td>
                    </tr>
                  `,
                      )
                      .join("")
                  : `<tr><td colspan="7" style="text-align:center">Chưa có nhân viên chính thức nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- LỊCH SỬ CHẤM CÔNG CHI TIẾT -->
      <div class="admin-form">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
          <h4>📜 Nhật ký chấm công chi tiết</h4>
          <select id="locNVChamCong" onchange="locNhatKyNhanVien(this.value)" style="padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1;">
            <option value="all" ${boLocNhanVienChamCong === "all" ? "selected" : ""}>Tất cả nhân viên</option>
            ${dsNhanVien
              .map(
                (nv) => `
              <option value="${_nvEsc(nv.username)}" ${boLocNhanVienChamCong === nv.username ? "selected" : ""}>
                ${_nvEsc(nv.fullname)} (@${_nvEsc(nv.username)})
              </option>
            `,
              )
              .join("")}
          </select>
        </div>

        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Ngày</th>
                <th>Giờ vào ca</th>
                <th>Giờ ra ca</th>
                <th>Số giờ làm</th>
                <th>Tiền công ca</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              ${
                lichSuHienThi.length
                  ? lichSuHienThi
                      .map(
                        (item) => `
                    <tr>
                      <td>
                        <b>${_nvEsc(item.fullname || item.username)}</b>
                        <div class="muted" style="font-size: 0.78rem;">@${_nvEsc(item.username)}</div>
                      </td>
                      <td><b>${_nvEsc(item.dateStr)}</b></td>
                      <td>${_nvEsc(item.checkInStr)}</td>
                      <td>${_nvEsc(item.checkOutStr || "—")}</td>
                      <td>${item.checkOutTime ? (Number(item.hours) || 0).toFixed(2) + " giờ" : "Đang làm..."}</td>
                      <td><b style="color: var(--danger);">${item.checkOutTime ? dinhDangTien(Number(item.salary) || 0) : "—"}</b></td>
                      <td>
                        <span style="padding: 3px 8px; border-radius: 6px; font-weight: 600; font-size: 0.8rem;
                          background: ${item.checkOutTime ? "#dcfce7" : "#fef9c3"};
                          color: ${item.checkOutTime ? "#166534" : "#854d0e"};">
                          ${item.checkOutTime ? "✅ Đã kết thúc ca" : "🟢 Đang hoạt động"}
                        </span>
                      </td>
                    </tr>
                  `,
                      )
                      .join("")
                  : `<tr><td colspan="7" style="text-align:center">Chưa có lịch sử chấm công nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  capNhatBadgeTabNhanVien();
}

function locNhatKyNhanVien(username) {
  boLocNhanVienChamCong = username;
  hienThiQuanLyNhanVien();
}
