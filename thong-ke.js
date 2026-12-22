// ============================================================
// THỐNG KÊ TỔNG QUAN DOANH THU, KHO & ĐƠN HÀNG (tabThongKe)
// ============================================================

function hienThiThongKe() {
  const khung = document.getElementById("tabThongKe");
  if (!khung) return;

  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  Kho.donHang = docStorage("tp_orders", []);
  Kho.lichSuKho = docStorage("tp_stock_history", []);
  Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia);
  Kho.taiKhoan = docStorage("tp_users", Kho.taiKhoan);
  Kho.danhGia = docStorage("tp_reviews", Kho.danhGia);

  const layItems = (d) => (Array.isArray(d?.items) ? d.items : []);
  const donHopLe = Kho.donHang.filter((d) => d.status !== "Đã hủy");
  const donHuy = Kho.donHang.filter((d) => d.status === "Đã hủy");

  const doanhThu = donHopLe.reduce((t, d) => t + (Number(d.total) || 0), 0);
  const tongGiamVC = donHopLe.reduce(
    (t, d) => t + (Number(d.discount) || 0),
    0,
  );
  const tongNhap = Kho.lichSuKho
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
        const sp = Kho.sanPham.find(
          (p) => String(p.id) === String(i.productId),
        );
        const cost =
          Number(sp?.lastImportPrice) > 0
            ? Number(sp.lastImportPrice)
            : Math.round((Number(i.price) || 0) * 0.82);
        return s + cost * (Number(i.qty) || 0);
      }, 0),
    0,
  );
  const laiGop = doanhThu - giaVonBan;

  const tongMayTon = Kho.sanPham.reduce(
    (t, sp) => t + Math.max(0, Number(sp.stock) || 0),
    0,
  );
  const tongMayBan = donHopLe.reduce(
    (t, d) => t + layItems(d).reduce((s, i) => s + (Number(i.qty) || 0), 0),
    0,
  );
  const soKhach = Kho.taiKhoan.filter((u) => u.role === "customer").length;
  const danhGiaCho = Kho.danhGia.filter((r) => r.status === "pending").length;

  // Doanh thu theo hãng
  const brandById = {};
  Kho.sanPham.forEach((sp) => {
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

  // Phân bố trạng thái (đủ 5 trạng thái gồm "Đã xác nhận")
  const mauTT = {
    "Chờ xử lý": "#d97706",
    "Đã xác nhận": "#0284c7",
    "Đang giao": "#7c3aed",
    "Hoàn thành": "#16a34a",
    "Đã hủy": "#dc2626",
  };
  const tongDon = Math.max(1, Kho.donHang.length);

  // Top sản phẩm bán chạy theo đơn hợp lệ
  const banTheoSP = {};
  donHopLe.forEach((d) => {
    layItems(d).forEach((i) => {
      const key = String(i.productId);
      if (!banTheoSP[key]) banTheoSP[key] = { name: i.name, qty: 0, rev: 0 };
      banTheoSP[key].qty += Number(i.qty) || 0;
      banTheoSP[key].rev += (Number(i.price) || 0) * (Number(i.qty) || 0);
    });
  });
  const topSP = Object.values(banTheoSP)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">💵</div>
          <div>
            <div class="kpi-label">Doanh thu hợp lệ</div>
            <div class="kpi-val" style="color:#2563eb;">${dinhDangTien(doanhThu)}</div>
            <div class="kpi-sub">${donHopLe.length} đơn • Giảm VC: ${dinhDangTien(tongGiamVC)}</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#ecfdf5;color:#059669;">📈</div>
          <div>
            <div class="kpi-label">Lãi gộp ước tính</div>
            <div class="kpi-val" style="color:${laiGop >= 0 ? "#059669" : "#dc2626"};">${dinhDangTien(laiGop)}</div>
            <div class="kpi-sub">Theo giá nhập gần nhất</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#f5f3ff;color:#7c3aed;">🧾</div>
          <div>
            <div class="kpi-label">Tổng vốn nhập kho</div>
            <div class="kpi-val" style="color:#7c3aed;">${dinhDangTien(tongNhap)}</div>
            <div class="kpi-sub">Đã bán ${tongMayBan} • Tồn ${tongMayTon} máy</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#fffbeb;color:#d97706;">👥</div>
          <div>
            <div class="kpi-label">Khách hàng &amp; Đánh giá</div>
            <div class="kpi-val">${soKhach} khách</div>
            <div class="kpi-sub">${danhGiaCho} đánh giá chờ duyệt • ${donHuy.length} đơn hủy</div>
          </div>
        </div>
      </div>

      <div class="stat-2col">
        <div class="admin-card">
          <div class="admin-card-head">
            <h4>📊 Doanh thu theo hãng</h4>
            <span class="muted" style="font-size:0.8rem;">Đơn hợp lệ (trừ đơn hủy)</span>
          </div>
          <div class="stat-bars">
            ${Object.entries(dtHang)
              .map(
                ([hang, tien]) => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.86rem;">
                  <b>${escapeHtml(hang)}</b>
                  <b>${dinhDangTien(tien)}</b>
                </div>
                <div class="stat-bar-track">
                  <div class="stat-bar-fill" style="width:${donHopLe.length ? (tien / maxHang) * 100 : 0}%;background:#2563eb;"></div>
                </div>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head">
            <h4>🧾 Phân bố trạng thái đơn hàng</h4>
            <span class="muted" style="font-size:0.8rem;">Tổng ${Kho.donHang.length} đơn</span>
          </div>
          <div class="stat-bars">
            ${CAC_TRANG_THAI_DON.map((st) => {
              const sl = Kho.donHang.filter((d) => d.status === st).length;
              const pct = Kho.donHang.length
                ? Math.round((sl / tongDon) * 100)
                : 0;
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.86rem;">
                    <b>${escapeHtml(st)}</b>
                    <span><b>${sl}</b> đơn (${pct}%)</span>
                  </div>
                  <div class="stat-bar-track">
                    <div class="stat-bar-fill" style="width:${Kho.donHang.length ? (sl / tongDon) * 100 : 0}\%;background:${mauTT[st] || "#475569"};"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="stat-2col">
        <div class="admin-card">
          <div class="admin-card-head"><h4>🏆 Top sản phẩm bán chạy</h4></div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead><tr><th>#</th><th>Sản phẩm</th><th>SL đã bán</th><th>Doanh thu</th></tr></thead>
              <tbody>
                ${
                  topSP.length
                    ? topSP
                        .map(
                          (x, idx) => `
                    <tr>
                      <td><b>${idx + 1}</b></td>
                      <td><b>${escapeHtml(x.name)}</b></td>
                      <td>${x.qty} máy</td>
                      <td><b style="color:#2563eb;">${dinhDangTien(x.rev)}</b></td>
                    </tr>`,
                        )
                        .join("")
                    : `<tr><td colspan="4" style="text-align:center;">Chưa có đơn hàng hợp lệ nào.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="admin-card">
          <div class="admin-card-head"><h4>✖ Đơn hủy gần đây &amp; Lý do</h4></div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead><tr><th>Mã đơn</th><th>Khách</th><th>Lý do hủy</th></tr></thead>
              <tbody>
                ${
                  donHuy.length
                    ? donHuy
                        .slice(0, 6)
                        .map(
                          (d) => `
                    <tr>
                      <td><b>${escapeHtml(d.code)}</b><div class="muted" style="font-size:0.74rem;">${dinhDangTien(d.total)}</div></td>
                      <td>${escapeHtml(d.customerName)}<div class="muted" style="font-size:0.74rem;">${escapeHtml(d.cancelledAt || d.time)}</div></td>
                      <td>
                        <div class="cancel-info-box" style="margin:0;">
                          ${escapeHtml(d.cancelReason || "Không ghi nhận lý do")}
                        </div>
                      </td>
                    </tr>`,
                        )
                        .join("")
                    : `<tr><td colspan="3" style="text-align:center;">Chưa có đơn hàng nào bị hủy.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}
