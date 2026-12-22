// ============================================================
// ĐĂNG NHẬP, ĐĂNG KÝ, ĐĂNG XUẤT & PHÂN LUỒNG TỰ ĐỘNG
// ============================================================

function laTrangHienTai(tenFile) {
  const path = window.location.pathname.toLowerCase();
  return (
    path.endsWith("/" + tenFile.toLowerCase()) || path === tenFile.toLowerCase()
  );
}

function capNhatHeaderTaiKhoan() {
  const khung = document.getElementById("khuVucTaiKhoan");
  const nutQL = document.getElementById("nutQuanLyHeader");
  const nutDB = document.getElementById("nutDashboardHeader");
  const user = Kho.nguoiDungHienTai;

  const coQuyen = Boolean(
    user && (user.role === "admin" || user.role === "staff"),
  );
  if (nutQL) nutQL.classList.toggle("hidden", !coQuyen);
  if (nutDB) nutDB.classList.toggle("hidden", !coQuyen);
  if (!khung) return;

  if (!user) {
    khung.innerHTML = `<button type="button" class="btn btn-outline btn-sm" onclick="moModalDangNhap()">Đăng nhập</button>`;
    return;
  }

  const nhan =
    user.role === "admin"
      ? "Quản lý"
      : user.role === "staff"
        ? "Nhân viên"
        : "Khách hàng";
  khung.innerHTML = `
    <span class="user-pill">${escapeHtml(user.fullname)} (${nhan})</span>
    <button type="button" class="btn btn-outline btn-sm" onclick="dangXuat()">Đăng xuất</button>
  `;
}

function moModalDangNhap() {
  moModal(
    "🔐 Đăng nhập TechPhone Store",
    `<form id="formLogin" onsubmit="xuLyDangNhap(event)" style="display:flex;flex-direction:column;gap:12px;">
      <div class="form-group">
        <label>Tên đăng nhập</label>
        <input id="loginUser" required placeholder="VD: admin, staff hoặc khach" />
      </div>
      <div class="form-group">
        <label>Mật khẩu</label>
        <input id="loginPass" type="password" required placeholder="Mật khẩu mẫu: 123456" />
      </div>
      <div class="muted" style="font-size:0.8rem;background:#f8fafc;padding:9px 11px;border-radius:8px;border:1px solid #e2e8f0;">
        
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Đăng nhập</button>
      <div style="text-align:center;font-size:0.85rem;">
        Chưa có tài khoản? <a href="#" style="color:#2563eb;font-weight:700;" onclick="event.preventDefault(); moModalDangKy()">Đăng ký ngay</a>
      </div>
    </form>`,
  );
  setTimeout(() => document.getElementById("loginUser")?.focus(), 40);
}

function xuLyDangNhap(e) {
  e.preventDefault();
  const username = document
    .getElementById("loginUser")
    .value.trim()
    .toLowerCase();
  const password = document.getElementById("loginPass").value;
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan);

  const user = Kho.taiKhoan.find(
    (u) =>
      String(u.username).toLowerCase() === username && u.password === password,
  );
  if (!user) return hienThongBao("Sai tên đăng nhập hoặc mật khẩu!");
  if (user.locked)
    return hienThongBao(
      "⛔ Tài khoản này đã bị khóa. Vui lòng liên hệ Quản lý!",
    );

  Kho.nguoiDungHienTai = { ...user };
  luuDuLieu("tp_current_user", Kho.nguoiDungHienTai);
  dongModal();

  // Quản lý hoặc Nhân viên -> chuyển thẳng sang Dashboard quản lý
  // (Đổi thành "quan-tri.html" nếu muốn vào thẳng các tab quản trị chi tiết)
  if (user.role === "admin" || user.role === "staff") {
    window.location.href = "dashboard.html";
    return;
  }

  // Khách hàng -> chỉ ở / vào thẳng trang chủ
  if (!laTrangHienTai("trang-chu.html")) {
    window.location.href = "trang-chu.html";
    return;
  }
  capNhatHeaderTaiKhoan();
  hienThongBao(`Xin chào ${user.fullname}!`);
}

function moModalDangKy() {
  moModal(
    "📝 Đăng ký tài khoản mới",
    `<form onsubmit="xuLyDangKy(event)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-group"><label>Họ và tên *</label><input id="regName" required /></div>
      <div class="form-group"><label>Tên đăng nhập *</label><input id="regUser" required placeholder="Không dấu, không khoảng trắng" /></div>
      <div class="form-grid">
        <div class="form-group"><label>Số điện thoại</label><input id="regPhone" /></div>
        <div class="form-group"><label>Email</label><input id="regEmail" type="email" /></div>
      </div>
      <div class="form-group"><label>Mật khẩu (≥ 6 ký tự) *</label><input id="regPass" type="password" minlength="6" required /></div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Tạo tài khoản</button>
    </form>`,
  );
}

function xuLyDangKy(e) {
  e.preventDefault();
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan);
  const fullname = document.getElementById("regName").value.trim();
  const username = document
    .getElementById("regUser")
    .value.trim()
    .toLowerCase();
  const phone = document.getElementById("regPhone").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPass").value;

  if (!/^[a-z0-9_.-]{3,24}$/.test(username))
    return hienThongBao("Tên đăng nhập 3–24 ký tự không dấu!");
  if (Kho.taiKhoan.some((u) => String(u.username).toLowerCase() === username))
    return hienThongBao("Tên đăng nhập đã tồn tại!");

  const userMoi = {
    id: Date.now(),
    username,
    password,
    fullname,
    email: email || "—",
    phone: phone || "—",
    role: "customer",
    locked: false,
    createdAt: layNgayHomNayISO(),
  };
  Kho.taiKhoan.push(userMoi);
  luuDuLieu("tp_users", Kho.taiKhoan);
  Kho.nguoiDungHienTai = { ...userMoi };
  luuDuLieu("tp_current_user", Kho.nguoiDungHienTai);
  dongModal();

  // Khách hàng đăng ký xong chỉ ở trang chủ
  if (!laTrangHienTai("trang-chu.html")) {
    window.location.href = "trang-chu.html";
    return;
  }
  capNhatHeaderTaiKhoan();
  hienThongBao("Đăng ký và đăng nhập thành công!");
}

function dangXuat() {
  Kho.nguoiDungHienTai = null;
  localStorage.removeItem("tp_current_user");
  if (!laTrangHienTai("trang-chu.html")) {
    window.location.href = "trang-chu.html";
    return;
  }
  capNhatHeaderTaiKhoan();
  hienThongBao("Đã đăng xuất!");
}

document.addEventListener("DOMContentLoaded", capNhatHeaderTaiKhoan);
