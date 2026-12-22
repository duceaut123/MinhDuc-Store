// ============================================================
// DASHBOARD TỔNG QUAN CHO QUẢN LÝ & NHÂN VIÊN (dashboard.html)
// Đồng bộ trực tiếp với localStorage của trang-chu & quan-tri
// ============================================================

const DON_GIA_GIO_DB = 35000;
let boDemDongHoDB = null;

function dungDongHoDashboard() {
  if (boDemDongHoDB) {
    clearInterval(boDemDongHoDB);
    boDemDongHoDB = null;
  }
}

function dinhDangGioThucDB(d = new Date()) {
  const thu = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()];
  const ngay = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  return `${thu}, ${ngay} • ${d.toLocaleTimeString("vi-VN", { hour12: false })}`;
}

function khoiTaoDashboard(hienToast = false) {
  const khung = document.getElementById("noiDungDashboard");
  if (!khung) return;

  dungDongHoDashboard();

  // Đọc lại tài khoản hiện tại mới nhất
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan);
  const rawUser = docStorage("tp_current_user", null);
  const found = rawUser
    ? Kho.taiKhoan.find((u) => u.username === rawUser.username)
    : null;
  Kho.nguoiDungHienTai = found && !found.locked ? { ...found } : null;

  const user = Kho.nguoiDungHienTai;
  const userChip = document.getElementById("hopThongTinUserDB");
  const nutDX = document.getElementById("nutDangXuatDB");
  const linkQT = document.getElementById("linkQuanTriNav");

  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    userChip?.classList.add("hidden");
    nutDX?.classList.add("hidden");
    linkQT?.classList.add("hidden");
    khung.innerHTML = `
      <div class="qt-guard-box">
        <div style="font-size:2.4rem;">🔒</div>
        <h2>Vui lòng đăng nhập Quản lý hoặc Nhân viên</h2>
        <p class="muted">Dashboard chỉ dành cho tài khoản nội bộ. Bạn vẫn có thể quay về trang chủ để xem sản phẩm hoặc đăng nhập.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
          <a href="trang-chu.html" class="btn btn-primary">🏠 Về trang chủ đăng nhập</a>
        </div>
      </div>
    `;
    return;
  }

  userChip?.classList.remove("hidden");
  nutDX?.classList.remove("hidden");
  linkQT?.classList.remove("hidden");

  const laAdmin = user.role === "admin";
  document.getElementById("tenNguoiDungDB").textContent = user.fullname;
  const roleEl = document.getElementById("vaiTroDB");
  roleEl.textContent = laAdmin ? "Quản lý" : "Nhân viên";
  roleEl.classList.toggle("staff", !laAdmin);

  // Nạp dữ liệu mới nhất từ localStorage
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  Kho.donHang = docStorage("tp_orders", []);
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia);
  const lsKho = docStorage("tp_stock_history", []);
  const lsCC = docStorage("tp_attendance", []);

  if (laAdmin) veDashboardAdmin(khung, user, lsKho, lsCC);
  else veDashboardNhanVien(khung, user, lsCC);

  boDemDongHoDB = setInterval(() => {
    const el = document.getElementById("dongHoDB");
    if (el) el.textContent = dinhDangGioThucDB(new Date());
  }, 1000);

  if (hienToast) hienThongBao("Đã cập nhật số liệu Dashboard mới nhất!");
}

// ---------- DASHBOARD QUẢN LÝ ----------
function veDashboardAdmin(khung, user, lsKho, lsCC) {
  const sanPham = Kho.sanPham;
  const donHang = Kho.donHang;
  const vouchers = Kho.maGiamGia;
  const now = new Date(),
    thang = now.getMonth() + 1,
    nam = now.getFullYear();

  const layItems = (d) => (Array.isArray(d?.items) ? d.items : []);
  const donHopLe = donHang.filter((d) => d.status !== "Đã hủy");
  const doanhThu = donHopLe.reduce((t, d) => t + (Number(d.total) || 0), 0);
  const chiNhap = lsKho
    .filter((x) => x.type === "import")
    .reduce(
      (t, x) =>
        t +
        (Number(x.total) || (Number(x.qty) || 0) * (Number(x.unitPrice) || 0)),
      0,
    );

  const giaVonBan = donHopLe.reduce(
    (t, d) =>
      t +
      layItems(d).reduce((s, i) => {
        const sp = sanPham.find((p) => String(p.id) === String(i.productId));
        const cost =
          Number(sp?.lastImportPrice) ||
          Math.round((Number(i.price) || 0) * 0.82);
        return s + cost * (Number(i.qty) || 0);
      }, 0),
    0,
  );
  const laiGop = doanhThu - giaVonBan;

  const donCho = donHang.filter((d) => d.status === "Chờ xử lý");
  const sapHet = sanPham.filter((sp) => (Number(sp.stock) || 0) <= 5);
  const tongMay = sanPham.reduce(
    (t, sp) => t + Math.max(0, Number(sp.stock) || 0),
    0,
  );

  // Phân bố trạng thái đơn hàng
  const cacTT = [
    ["Chờ xử lý", "#d97706"],
    ["Đang giao", "#2563eb"],
    ["Hoàn thành", "#16a34a"],
    ["Đã hủy", "#dc2626"],
  ];
  const tongDon = Math.max(1, donHang.length);

  // Doanh thu theo hãng
  const brandById = {};
  sanPham.forEach((sp) => {
    brandById[String(sp.id)] = sp.brand || "Khác";
  });
  const dtHang = { Apple: 0, Samsung: 0, Xiaomi: 0, OPPO: 0 };
  donHopLe.forEach((d) => {
    layItems(d).forEach((i) => {
      const h = brandById[String(i.productId)] || "Khác";
      dtHang[h] =
        (dtHang[h] || 0) + (Number(i.price) || 0) * (Number(i.qty) || 0);
    });
  });
  const maxHang = Math.max(1, ...Object.values(dtHang));

  // Nhân sự & voucher
  const dsNV = Kho.taiKhoan.filter((u) => u.role === "staff");
  const dangLam = lsCC.filter((x) => !x.checkOutTime);
  const caThang = lsCC.filter(
    (x) => x.month === thang && x.year === nam && x.checkOutTime,
  );
  const quyLuong = caThang.reduce((t, x) => t + (Number(x.salary) || 0), 0);
  const vcActive = vouchers.filter(
    (v) => layTrangThaiVoucher(v).key === "active",
  );

  const mauTT = {
    "Chờ xử lý": "badge-warn",
    "Đang giao": "badge-info",
    "Hoàn thành": "badge-ok",
    "Đã hủy": "badge-danger",
  };

  khung.innerHTML = `
    <div class="admin-section">
      <section class="db-hero">
        <div>
          <h1>Xin chào, ${escapeHtml(user.fullname)} 👋</h1>
          <p>Tổng quan hoạt động kinh doanh, kho hàng, nhân sự và ưu đãi tại TechPhone Store.</p>
        </div>
        <div class="db-hero-right">
          <div class="db-clock-chip" id="dongHoDB">${dinhDangGioThucDB(now)}</div>
          <div class="db-hero-btns">
            <a href="trang-chu.html" class="db-btn-ghost">🏠 Xem trang chủ</a>
            <a href="quan-tri.html#tabThongKe" class="db-btn-white">⚙ Mở trang Quản trị →</a>
          </div>
        </div>
      </section>

      <div class="db-quick-grid">
        <a href="quan-tri.html#tabDonHang" class="db-quick-card"><span class="db-quick-ico">📦</span>Đơn hàng (${donHang.length})</a>
        <a href="quan-tri.html#tabSanPham" class="db-quick-card"><span class="db-quick-ico">📱</span>Sản phẩm (${sanPham.length})</a>
        <a href="quan-tri.html#tabKho" class="db-quick-card"><span class="db-quick-ico">🏭</span>Quản lý Kho (${tongMay})</a>
        <a href="quan-tri.html#tabNhanVien" class="db-quick-card"><span class="db-quick-ico">🧑‍💼</span>Nhân viên (${dsNV.length})</a>
        <a href="quan-tri.html#tabTaiKhoan" class="db-quick-card"><span class="db-quick-ico">👥</span>Tài khoản (${Kho.taiKhoan.length})</a>
        <a href="quan-tri.html#tabMaGiamGia" class="db-quick-card"><span class="db-quick-ico">🎟️</span>Voucher (${vcActive.length} chạy)</a>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">💵</div><div><div class="kpi-label">Doanh thu hợp lệ</div><div class="kpi-val" style="color:#2563eb;">${dinhDangTien(doanhThu)}</div><div class="kpi-sub">${donHopLe.length} đơn (trừ đơn hủy)</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#ecfdf5;color:#059669;">📈</div><div><div class="kpi-label">Lãi gộp ước tính</div><div class="kpi-val" style="color:${laiGop >= 0 ? "#059669" : "#dc2626"};">${dinhDangTien(laiGop)}</div><div class="kpi-sub">Vốn nhập kho: ${dinhDangTien(chiNhap)}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fffbeb;color:#d97706;">⏳</div><div><div class="kpi-label">Đơn chờ xử lý</div><div class="kpi-val" style="color:#d97706;">${donCho.length} đơn</div><div class="kpi-sub">Cần xác nhận &amp; giao</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:${sapHet.length ? "#fef2f2" : "#f0fdf4"};color:${sapHet.length ? "#dc2626" : "#16a34a"};">⚠️</div><div><div class="kpi-label">Máy sắp hết (≤ 5)</div><div class="kpi-val" style="color:${sapHet.length ? "#dc2626" : "#16a34a"};">${sapHet.length} SP</div><div class="kpi-sub">Tổng tồn: ${tongMay} máy</div></div></div>
      </div>

      <div class="db-grid-2">
        <div class="admin-card">
          <div class="admin-card-head">
            <h4>📊 Tỷ trọng doanh thu theo hãng</h4>
            <span class="muted" style="font-size:0.8rem;">Tính theo giá bán trên đơn hợp lệ</span>
          </div>
          <div class="stat-bars">
            ${Object.entries(dtHang)
              .map(
                ([hang, tien]) => `
              <div class="db-bar-row">
                <div class="db-bar-meta"><b>${escapeHtml(hang)}</b><b>${dinhDangTien(tien)}</b></div>
                <div class="db-bar-track"><div class="db-bar-fill" style="width:${donHopLe.length ? (tien / maxHang) * 100 : 0}%;background:#2563eb;"></div></div>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head">
            <h4>🧾 Trạng thái đơn hàng</h4>
            <a href="quan-tri.html#tabDonHang" class="db-link-more">Quản lý →</a>
          </div>
          <div class="stat-bars">
            ${cacTT
              .map(([st, mau]) => {
                const sl = donHang.filter((d) => d.status === st).length;
                return `
                <div class="db-bar-row">
                  <div class="db-bar-meta"><span><b>${st}</b></span><span><b>${sl}</b> đơn (${donHang.length ? Math.round((sl / tongDon) * 100) : 0}%)</span></div>
                  <div class="db-bar-track"><div class="db-bar-fill" style="width:${donHang.length ? (sl / tongDon) * 100 : 0}%;background:${mau};"></div></div>
                </div>
              `;
              })
              .join("")}
          </div>
        </div>
      </div>

      <div class="db-grid-2">
        <div class="admin-card">
          <div class="admin-card-head">
            <h4>🕒 5 đơn hàng gần nhất</h4>
            <a href="quan-tri.html#tabDonHang" class="db-link-more">Xem tất cả →</a>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead><tr><th>Mã</th><th>Khách</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead>
              <tbody>
                ${
                  donHang.length
                    ? donHang
                        .slice(0, 5)
                        .map(
                          (d) => `
                  <tr>
                    <td><b>${escapeHtml(d.code)}</b></td>
                    <td>${escapeHtml(d.customerName)}<div class="muted" style="font-size:0.75rem;">${escapeHtml(d.time)}</div></td>
                    <td><b style="color:#dc2626;">${dinhDangTien(d.total)}</b></td>
                    <td><span class="badge ${mauTT[d.status] || "badge-muted"}">${escapeHtml(d.status)}</span></td>
                  </tr>
                `,
                        )
                        .join("")
                    : `<tr><td colspan="4" style="text-align:center;">Chưa có đơn hàng nào.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head">
            <h4>⚠️ Cảnh báo tồn kho thấp</h4>
            <a href="quan-tri.html#tabKho" class="db-link-more">Nhập kho →</a>
          </div>
          <div class="db-mini-list">
            ${
              sapHet.length
                ? sapHet
                    .map(
                      (sp) => `
              <div class="db-mini-item">
                <div><b>${escapeHtml(sp.name)}</b><small>${escapeHtml(sp.brand)} • ${escapeHtml(sp.supplier || "Chưa gán NCC")}</small></div>
                <span class="badge ${Number(sp.stock) <= 0 ? "badge-danger" : "badge-warn"}">Còn ${sp.stock} máy</span>
              </div>
            `,
                    )
                    .join("")
                : `<p class="muted" style="margin:0;">Tất cả sản phẩm đều đủ hàng trong kho.</p>`
            }
          </div>
        </div>
      </div>

      <div class="db-grid-2">
        <div class="admin-card">
          <div class="admin-card-head">
            <h4>🧑‍💼 Nhân sự &amp; Quỹ lương tháng ${thang}/${nam}</h4>
            <a href="quan-tri.html#tabNhanVien" class="db-link-more">Chi tiết →</a>
          </div>
          <div class="db-mini-list">
            <div class="db-mini-item"><div><b>Đang trong ca làm</b><small>${dangLam.length ? dangLam.map((x) => escapeHtml(x.fullname)).join(", ") : "Hiện chưa có ai bấm chấm công vào"}</small></div><span class="badge ${dangLam.length ? "badge-ok" : "badge-muted"}">${dangLam.length} người</span></div>
            <div class="db-mini-item"><div><b>Tổng số ca đã chốt tháng ${thang}</b><small>Đơn giá ${dinhDangTien(DON_GIA_GIO_DB)}/giờ</small></div><span class="badge badge-info">${caThang.length} ca</span></div>
            <div class="db-mini-item"><div><b>Tổng lương tạm tính tháng ${thang}</b><small>Tự động cộng từ nhật ký chấm công</small></div><b style="color:#dc2626;">${dinhDangTien(quyLuong)}</b></div>
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head">
            <h4>🎟️ Mã giảm giá đang chạy</h4>
            <a href="quan-tri.html#tabMaGiamGia" class="db-link-more">Quản lý →</a>
          </div>
          <div class="db-mini-list">
            ${
              vcActive.length
                ? vcActive
                    .slice(0, 4)
                    .map(
                      (v) => `
              <div class="db-mini-item">
                <div><b>${escapeHtml(v.code)}</b><small>${escapeHtml(v.desc || "")}</small></div>
                <span class="badge badge-ok">${v.used}/${v.quantity} lượt</span>
              </div>
            `,
                    )
                    .join("")
                : `<p class="muted" style="margin:0;">Chưa có mã giảm giá nào đang hoạt động.</p>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------- DASHBOARD NHÂN VIÊN ----------
function veDashboardNhanVien(khung, user, lsCC) {
  const sanPham = Kho.sanPham;
  const donHang = Kho.donHang;
  const now = new Date(),
    thang = now.getMonth() + 1,
    nam = now.getFullYear();

  const cuaToi = lsCC.filter((x) => x.username === user.username);
  const caDangLam = cuaToi.find((x) => !x.checkOutTime);
  const trongThang = cuaToi.filter(
    (x) => x.month === thang && x.year === nam && x.checkOutTime,
  );
  const tongGio = trongThang.reduce((t, x) => t + (Number(x.hours) || 0), 0);
  const tongLuong = trongThang.reduce((t, x) => t + (Number(x.salary) || 0), 0);

  const donCho = donHang.filter((d) => d.status === "Chờ xử lý");
  const sapHet = sanPham.filter((sp) => (Number(sp.stock) || 0) <= 5);

  khung.innerHTML = `
    <div class="admin-section">
      <section class="db-hero staff">
        <div>
          <h1>Chào ca mới, ${escapeHtml(user.fullname)} 👋</h1>
          <p>Theo dõi chấm công, đơn cần xử lý và tồn kho nhanh ngay tại bàn làm việc.</p>
        </div>
        <div class="db-hero-right">
          <div class="db-clock-chip" id="dongHoDB">${dinhDangGioThucDB(now)}</div>
          <div class="db-hero-btns">
            <a href="trang-chu.html" class="db-btn-ghost">🏠 Xem trang chủ</a>
            <a href="quan-tri.html#tabDonHang" class="db-btn-white">📦 Xử lý đơn hàng →</a>
          </div>
        </div>
      </section>

      <div class="admin-card">
        <div class="db-shift-box ${caDangLam ? "working" : ""}">
          <div>
            <b style="font-size:1rem;">${caDangLam ? "🟢 Bạn đang trong ca làm việc" : "⚪ Bạn chưa chấm công vào ca"}</b>
            <div class="muted" style="font-size:0.84rem;margin-top:3px;">
              ${caDangLam ? `Giờ vào ca: ${escapeHtml(caDangLam.checkInStr)} ngày ${escapeHtml(caDangLam.dateStr)}` : `Đơn giá lương hiện tại: ${dinhDangTien(DON_GIA_GIO_DB)}/giờ`}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              caDangLam
                ? `<button type="button" class="btn btn-danger" onclick="chamCongRaDB()">🔴 Chấm công RA</button>`
                : `<button type="button" class="btn btn-primary" onclick="chamCongVaoDB()">🟢 Chấm công VÀO</button>`
            }
            <a href="quan-tri.html#tabChamCong" class="btn btn-outline">📜 Lịch sử chấm công</a>
          </div>
        </div>
      </div>

      <div class="db-quick-grid">
        <a href="quan-tri.html#tabChamCong" class="db-quick-card"><span class="db-quick-ico">⏱️</span>Chấm công &amp; Lương</a>
        <a href="quan-tri.html#tabDonHang" class="db-quick-card"><span class="db-quick-ico">📦</span>Xử lý đơn (${donCho.length})</a>
        <a href="quan-tri.html#tabSanPham" class="db-quick-card"><span class="db-quick-ico">📱</span>Tra cứu tồn kho</a>
        <a href="trang-chu.html" class="db-quick-card"><span class="db-quick-ico">🏠</span>Xem trang bán hàng</a>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:${caDangLam ? "#ecfdf5" : "#f1f5f9"};color:${caDangLam ? "#059669" : "#475569"};">⏱️</div><div><div class="kpi-label">Trạng thái ca</div><div class="kpi-val" style="color:${caDangLam ? "#059669" : "#475569"};">${caDangLam ? "Đang làm" : "Nghỉ ca"}</div><div class="kpi-sub">${trongThang.length} ca xong tháng ${thang}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f5f3ff;color:#7c3aed;">⏰</div><div><div class="kpi-label">Giờ làm tháng ${thang}/${nam}</div><div class="kpi-val">${tongGio.toFixed(2)} giờ</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef2f2;color:#dc2626;">💰</div><div><div class="kpi-label">Lương tạm tính</div><div class="kpi-val" style="color:#dc2626;">${dinhDangTien(tongLuong)}</div><div class="kpi-sub">${dinhDangTien(DON_GIA_GIO_DB)}/giờ</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fffbeb;color:#d97706;">📦</div><div><div class="kpi-label">Đơn chờ xử lý</div><div class="kpi-val" style="color:#d97706;">${donCho.length} đơn</div></div></div>
      </div>

      <div class="db-grid-2">
        <div class="admin-card">
          <div class="admin-card-head">
            <h4>📦 Đơn hàng chờ xử lý</h4>
            <a href="quan-tri.html#tabDonHang" class="db-link-more">Mở xử lý →</a>
          </div>
          <div class="db-mini-list">
            ${
              donCho.length
                ? donCho
                    .slice(0, 5)
                    .map(
                      (d) => `
              <div class="db-mini-item">
                <div><b>${escapeHtml(d.code)} — ${escapeHtml(d.customerName)}</b><small>${escapeHtml(d.phone)} • ${escapeHtml(d.time)}</small></div>
                <b style="color:#dc2626;">${dinhDangTien(d.total)}</b>
              </div>
            `,
                    )
                    .join("")
                : `<p class="muted" style="margin:0;">Hiện không có đơn hàng nào đang chờ xử lý.</p>`
            }
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head">
            <h4>⚠️ Máy sắp hết hàng (≤ 5)</h4>
            <a href="quan-tri.html#tabSanPham" class="db-link-more">Tra cứu kho →</a>
          </div>
          <div class="db-mini-list">
            ${
              sapHet.length
                ? sapHet
                    .map(
                      (sp) => `
              <div class="db-mini-item">
                <div><b>${escapeHtml(sp.name)}</b><small>${escapeHtml(sp.brand)}</small></div>
                <span class="badge ${Number(sp.stock) <= 0 ? "badge-danger" : "badge-warn"}">Còn ${sp.stock} máy</span>
              </div>
            `,
                    )
                    .join("")
                : `<p class="muted" style="margin:0;">Kho hiện tại đều đủ hàng.</p>`
            }
          </div>
        </div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head">
          <h4>📜 5 ca làm gần nhất của tôi</h4>
          <a href="quan-tri.html#tabChamCong" class="db-link-more">Xem đầy đủ →</a>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead><tr><th>Ngày</th><th>Vào ca</th><th>Ra ca</th><th>Số giờ</th><th>Tiền công</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${
                cuaToi.length
                  ? cuaToi
                      .slice(0, 5)
                      .map(
                        (i) => `
                <tr>
                  <td><b>${escapeHtml(i.dateStr)}</b></td>
                  <td>${escapeHtml(i.checkInStr)}</td>
                  <td>${escapeHtml(i.checkOutStr || "—")}</td>
                  <td>${i.checkOutTime ? Number(i.hours).toFixed(2) + " giờ" : "Đang tính..."}</td>
                  <td><b style="color:#dc2626;">${i.checkOutTime ? dinhDangTien(i.salary) : "—"}</b></td>
                  <td><span class="badge ${i.checkOutTime ? "badge-ok" : "badge-warn"}">${i.checkOutTime ? "Hoàn thành" : "Đang làm"}</span></td>
                </tr>
              `,
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;">Bạn chưa có lượt chấm công nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function chamCongVaoDB() {
  const user = Kho.nguoiDungHienTai;
  if (!user) return;
  const ds = docStorage("tp_attendance", []);
  if (ds.some((x) => x.username === user.username && !x.checkOutTime))
    return hienThongBao("Bạn đang trong ca làm rồi!");
  const now = new Date();
  ds.unshift({
    id: Date.now(),
    username: user.username,
    fullname: user.fullname,
    dateStr: now.toLocaleDateString("vi-VN"),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    checkInTime: now.getTime(),
    checkInStr: now.toLocaleTimeString("vi-VN", { hour12: false }),
    checkOutTime: null,
    checkOutStr: "",
    hours: 0,
    salary: 0,
  });
  luuDuLieu("tp_attendance", ds);
  hienThongBao("Chấm công VÀO thành công!");
  khoiTaoDashboard();
}

function chamCongRaDB() {
  const user = Kho.nguoiDungHienTai;
  if (!user) return;
  const ds = docStorage("tp_attendance", []);
  const ca = ds.find((x) => x.username === user.username && !x.checkOutTime);
  if (!ca) return hienThongBao("Bạn chưa chấm công vào ca!");
  const now = new Date();
  const gio = Math.max(0.01, (now.getTime() - ca.checkInTime) / 3600000);
  ca.checkOutTime = now.getTime();
  ca.checkOutStr = now.toLocaleTimeString("vi-VN", { hour12: false });
  ca.hours = Number(gio.toFixed(2));
  ca.salary = Math.round(gio * DON_GIA_GIO_DB);
  luuDuLieu("tp_attendance", ds);
  hienThongBao(`Chấm công RA thành công — Công ca: ${dinhDangTien(ca.salary)}`);
  khoiTaoDashboard();
}

function dangXuatDashboard() {
  dungDongHoDashboard();
  dangXuat();
  window.location.href = "trang-chu.html";
}

// Tự đồng bộ nếu đặt hàng / chấm công ở tab khác
window.addEventListener("storage", (e) => {
  if (
    [
      "tp_orders",
      "tp_products",
      "tp_stock_history",
      "tp_attendance",
      "tp_vouchers",
      "tp_users",
      "tp_current_user",
    ].includes(e.key)
  ) {
    khoiTaoDashboard();
  }
});

window.addEventListener("beforeunload", dungDongHoDashboard);
document.addEventListener("DOMContentLoaded", () => khoiTaoDashboard());
