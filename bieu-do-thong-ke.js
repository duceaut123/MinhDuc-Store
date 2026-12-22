// ============================================================
// THỐNG KÊ TỔNG QUAN & BIỂU ĐỒ HỆ THỐNG (LỌC THEO NĂM / THÁNG)
// ============================================================

let bieuDoTrangThai = null;
let bieuDoDoanhThu = null;

// Trạng thái bộ lọc ('all' hoặc số năm/tháng)
let locNamThongKe = "all";
let locThangThongKe = "all";

function napCssThongKePro() {
  if (document.getElementById("cssTkPro")) return;
  const style = document.createElement("style");
  style.id = "cssTkPro";
  style.textContent = `
    .tk-pro-wrap { display: flex; flex-direction: column; gap: 18px; }
    .tk-filter-bar {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
      gap: 12px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .tk-filter-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .tk-select {
      padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.9rem;
      background: #fff; color: #0f172a; font-weight: 500; outline: none; cursor: pointer;
    }
    .tk-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }

    .tk-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
    .tk-kpi-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 18px;
      display: flex; align-items: center; gap: 14px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .tk-kpi-icon {
      width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center;
      justify-content: center; font-size: 1.4rem; flex-shrink: 0;
    }
    .tk-kpi-label { font-size: 0.82rem; color: #64748b; font-weight: 500; }
    .tk-kpi-val { font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-top: 2px; }
    .tk-kpi-sub { font-size: 0.76rem; color: #94a3b8; margin-top: 2px; }

    .tk-chart-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 18px; }
    @media (max-width: 900px) { .tk-chart-grid { grid-template-columns: 1fr; } }

    .tk-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;
      box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .tk-card-title {
      font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;
      padding-bottom: 10px; border-bottom: 1px solid #f1f5f9;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
    }
    .tk-canvas-box { position: relative; height: 290px; width: 100%; }
    .tk-badge {
      padding: 3px 9px; border-radius: 999px; font-size: 0.76rem; font-weight: 600; display: inline-block;
    }
  `;
  document.head.appendChild(style);
}

// Tách ngày/tháng/năm từ mọi định dạng ngày lưu trong đơn hàng (vi-VN, ISO, timestamp)
function tachThoiGianDonHang(don) {
  const raw = don.createdAt || don.date || don.time || don.ngayDat || "";

  if (typeof raw === "number") {
    const d = new Date(raw);
    if (!isNaN(d)) return { month: d.getMonth() + 1, year: d.getFullYear() };
  }

  const str = String(raw).trim();

  // Định dạng dd/mm/yyyy (VD: "19/12/2026" hoặc "14:05:00 19/12/2026")
  const matchVN = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (matchVN) {
    return { month: Number(matchVN[2]), year: Number(matchVN[3]) };
  }

  // Định dạng yyyy-mm-dd (ISO)
  const matchISO = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (matchISO) {
    return { month: Number(matchISO[2]), year: Number(matchISO[1]) };
  }

  const d = new Date(str);
  if (!isNaN(d)) {
    return { month: d.getMonth() + 1, year: d.getFullYear() };
  }

  return { month: null, year: null };
}

function layDanhSachNamCoDon(dsDonHang) {
  const namHienTai = new Date().getFullYear();
  const tapNam = new Set();

  // Luôn hiện sẵn từ 5 năm trước đến năm sau (VD: 2027 xuống 2021)
  for (let y = namHienTai + 1; y >= namHienTai - 5; y--) {
    tapNam.add(y);
  }

  // Cộng thêm các năm khác nếu có trong dữ liệu đơn hàng
  dsDonHang.forEach((don) => {
    const { year } = tachThoiGianDonHang(don);
    if (year) tapNam.add(year);
  });

  return Array.from(tapNam).sort((a, b) => b - a);
}

function doiBoLocThongKe(nam, thang) {
  if (nam !== null) locNamThongKe = nam;
  if (thang !== null) locThangThongKe = thang;
  hienThiThongKe();
}

function locThongKeThangNay() {
  const now = new Date();
  locNamThongKe = String(now.getFullYear());
  locThangThongKe = String(now.getMonth() + 1);
  hienThiThongKe();
}

function datLaiBoLocThongKe() {
  locNamThongKe = "all";
  locThangThongKe = "all";
  hienThiThongKe();
}

// Hàm chính được gọi khi mở tab "📊 Thống kê"
function hienThiThongKe() {
  const khung = document.getElementById("tabThongKe");
  if (!khung) return;
  napCssThongKePro();

  const tatCaDon = Array.isArray(Kho.donHang) ? Kho.donHang : [];
  const dsSanPham = Array.isArray(Kho.sanPham) ? Kho.sanPham : [];
  const dsTaiKhoan =
    Kho.taiKhoan ||
    Kho.nguoiDung ||
    Kho.users ||
    JSON.parse(localStorage.getItem("tp_users") || "[]");

  const dsNam = layDanhSachNamCoDon(tatCaDon);

  // Lọc đơn hàng theo Năm & Tháng đang chọn
  const dsDonLoc = tatCaDon.filter((don) => {
    const { month, year } = tachThoiGianDonHang(don);
    const khopNam =
      locNamThongKe === "all" || String(year) === String(locNamThongKe);
    const khopThang =
      locThangThongKe === "all" || String(month) === String(locThangThongKe);
    return khopNam && khopThang;
  });

  // Nhãn mô tả kỳ đang xem
  let nhanKyLoc = "Toàn thời gian";
  if (locNamThongKe !== "all" && locThangThongKe !== "all") {
    nhanKyLoc = `Tháng ${locThangThongKe}/${locNamThongKe}`;
  } else if (locNamThongKe !== "all") {
    nhanKyLoc = `Năm ${locNamThongKe}`;
  } else if (locThangThongKe !== "all") {
    nhanKyLoc = `Tháng ${locThangThongKe} (mọi năm)`;
  }

  // Tính toán các chỉ số KPI theo đơn đã lọc
  const donHopLe = dsDonLoc.filter((d) => d.status !== "Đã hủy");
  const tongDoanhThu = donHopLe.reduce((t, d) => t + (Number(d.total) || 0), 0);
  const donDaGiao = dsDonLoc.filter((d) => d.status === "Đã giao").length;
  const donChoXuLy = dsDonLoc.filter((d) => d.status === "Chờ xác nhận").length;
  const tongTonKho = dsSanPham.reduce(
    (t, sp) => t + (Number(sp.stock) || 0),
    0,
  );
  const soKhachHang = Array.isArray(dsTaiKhoan)
    ? dsTaiKhoan.filter((u) => u.role === "customer").length
    : 0;

  khung.innerHTML = `
    <div class="tk-pro-wrap">
      <!-- THANH LỌC NĂM / THÁNG -->
      <div class="tk-filter-bar">
        <div>
          <b style="font-size: 1rem; color: #0f172a;">📅 Kỳ thống kê: <span style="color:#2563eb;">${nhanKyLoc}</span></b>
          <div class="muted" style="font-size: 0.82rem; margin-top: 2px;">
            Hiển thị ${dsDonLoc.length} / ${tatCaDon.length} đơn hàng
          </div>
        </div>

        <div class="tk-filter-controls">
          <select class="tk-select" onchange="doiBoLocThongKe(this.value, null)" title="Lọc theo năm">
            <option value="all" ${locNamThongKe === "all" ? "selected" : ""}>Tất cả các năm</option>
            ${dsNam
              .map(
                (nam) =>
                  `<option value="${nam}" ${String(locNamThongKe) === String(nam) ? "selected" : ""}>Năm ${nam}</option>`,
              )
              .join("")}
          </select>

          <select class="tk-select" onchange="doiBoLocThongKe(null, this.value)" title="Lọc theo tháng">
            <option value="all" ${locThangThongKe === "all" ? "selected" : ""}>Tất cả các tháng</option>
            ${Array.from({ length: 12 }, (_, i) => i + 1)
              .map(
                (th) =>
                  `<option value="${th}" ${String(locThangThongKe) === String(th) ? "selected" : ""}>Tháng ${th}</option>`,
              )
              .join("")}
          </select>

          <button class="btn btn-sm btn-primary" onclick="locThongKeThangNay()">📆 Tháng này</button>
          <button class="btn btn-sm btn-outline" onclick="datLaiBoLocThongKe()">🔄 Tất cả</button>
        </div>
      </div>

      <!-- 4 THẺ KPI -->
      <div class="tk-kpi-grid">
        <div class="tk-kpi-card">
          <div class="tk-kpi-icon" style="background:#ecfdf5; color:#059669;">💰</div>
          <div>
            <div class="tk-kpi-label">Doanh thu (${nhanKyLoc})</div>
            <div class="tk-kpi-val" style="color:#059669;">${dinhDangTien(tongDoanhThu)}</div>
            <div class="tk-kpi-sub">Từ ${donHopLe.length} đơn hợp lệ</div>
          </div>
        </div>

        <div class="tk-kpi-card">
          <div class="tk-kpi-icon" style="background:#eff6ff; color:#2563eb;">📦</div>
          <div>
            <div class="tk-kpi-label">Đơn hàng (${nhanKyLoc})</div>
            <div class="tk-kpi-val">${dsDonLoc.length} đơn</div>
            <div class="tk-kpi-sub">${donDaGiao} đã giao • ${donChoXuLy} chờ xác nhận</div>
          </div>
        </div>

        <div class="tk-kpi-card">
          <div class="tk-kpi-icon" style="background:#fef3c7; color:#d97706;">📱</div>
          <div>
            <div class="tk-kpi-label">Sản phẩm & Tồn kho</div>
            <div class="tk-kpi-val">${dsSanPham.length} mẫu</div>
            <div class="tk-kpi-sub">Tổng tồn: ${tongTonKho} máy</div>
          </div>
        </div>

        <div class="tk-kpi-card">
          <div class="tk-kpi-icon" style="background:#f5f3ff; color:#7c3aed;">👥</div>
          <div>
            <div class="tk-kpi-label">Khách hàng</div>
            <div class="tk-kpi-val">${soKhachHang} tài khoản</div>
            <div class="tk-kpi-sub">Tổng ${dsTaiKhoan.length} người dùng</div>
          </div>
        </div>
      </div>

      <!-- 2 BIỂU ĐỒ -->
      <div class="tk-chart-grid">
        <div class="tk-card">
          <h4 class="tk-card-title">📊 Doanh thu theo hãng (${nhanKyLoc})</h4>
          <div class="tk-canvas-box">
            <canvas id="canvasDoanhThuHang"></canvas>
          </div>
        </div>

        <div class="tk-card">
          <h4 class="tk-card-title">🍩 Tỷ lệ trạng thái đơn (${nhanKyLoc})</h4>
          <div class="tk-canvas-box">
            <canvas id="canvasTrangThaiDon"></canvas>
          </div>
        </div>
      </div>

      <!-- BẢNG ĐƠN HÀNG TRONG KỲ LỌC -->
      <div class="tk-card">
        <h4 class="tk-card-title">
          <span>📋 Danh sách đơn hàng — ${nhanKyLoc}</span>
          <span class="muted" style="font-size: 0.84rem; font-weight: 500;">${dsDonLoc.length} đơn</span>
        </h4>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Ngày đặt</th>
                <th>Khách hàng</th>
                <th>Số SP</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              ${
                dsDonLoc.length
                  ? dsDonLoc
                      .map((don) => {
                        const mauTT =
                          don.status === "Đã giao"
                            ? "background:#dcfce7; color:#166534;"
                            : don.status === "Đã hủy"
                              ? "background:#fee2e2; color:#991b1b;"
                              : don.status === "Đang giao"
                                ? "background:#dbeafe; color:#1e40af;"
                                : "background:#fef3c7; color:#92400e;";
                        const tongSP = (don.items || []).reduce(
                          (s, i) => s + Number(i.qty || i.quantity || 1),
                          0,
                        );
                        return `
                          <tr>
                            <td><b>#${don.id || "—"}</b></td>
                            <td>${don.date || don.time || don.createdAt || "—"}</td>
                            <td>
                              <b>${don.customerName || don.fullname || don.username || "Khách lẻ"}</b>
                              ${don.phone ? `<div class="muted" style="font-size:0.78rem;">${don.phone}</div>` : ""}
                            </td>
                            <td>${tongSP} máy</td>
                            <td><b style="color:var(--danger);">${dinhDangTien(don.total || 0)}</b></td>
                            <td><span class="tk-badge" style="${mauTT}">${don.status || "Chờ xác nhận"}</span></td>
                          </tr>
                        `;
                      })
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center; padding:22px;">Không có đơn hàng nào trong kỳ <b>${nhanKyLoc}</b>.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  veHaiBieuDoThongKe(dsDonLoc);
}

function veHaiBieuDoThongKe(dsDonLoc = Kho.donHang || []) {
  veBieuDoTronTrangThai(dsDonLoc);
  veBieuDoCotDoanhThu(dsDonLoc);
}

// BIỂU ĐỒ 1: Biểu đồ tròn (Doughnut) - Tỷ lệ trạng thái đơn hàng theo kỳ lọc
function veBieuDoTronTrangThai(dsDonLoc = Kho.donHang || []) {
  const canvas = document.getElementById("canvasTrangThaiDon");
  if (!canvas || typeof Chart === "undefined") return;

  const demTrangThai = {
    "Chờ xác nhận": 0,
    "Đang giao": 0,
    "Đã giao": 0,
    "Đã hủy": 0,
  };

  dsDonLoc.forEach((don) => {
    if (demTrangThai[don.status] !== undefined) demTrangThai[don.status] += 1;
  });

  if (bieuDoTrangThai) bieuDoTrangThai.destroy();

  bieuDoTrangThai = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: Object.keys(demTrangThai),
      datasets: [
        {
          data: Object.values(demTrangThai),
          backgroundColor: ["#f59e0b", "#3b82f6", "#16a34a", "#ef4444"],
          borderWidth: 2,
          borderColor: "#ffffff",
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "58%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { padding: 16, usePointStyle: true },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.raw} đơn`,
          },
        },
      },
    },
  });
}

// BIỂU ĐỒ 2: Biểu đồ cột (Bar) - Doanh thu theo hãng điện thoại theo kỳ lọc
function veBieuDoCotDoanhThu(dsDonLoc = Kho.donHang || []) {
  const canvas = document.getElementById("canvasDoanhThuHang");
  if (!canvas || typeof Chart === "undefined") return;

  const doanhThuHang = { Apple: 0, Samsung: 0, Xiaomi: 0, OPPO: 0 };

  dsDonLoc
    .filter((don) => don.status !== "Đã hủy")
    .forEach((don) => {
      (don.items || []).forEach((sp) => {
        const spGoc = (Kho.sanPham || []).find(
          (p) => p.id === sp.id || p.name === sp.name,
        );
        const hang = sp.brand || (spGoc && spGoc.brand) || "Khác";
        const sl = Number(sp.qty || sp.quantity || 1);
        doanhThuHang[hang] =
          (doanhThuHang[hang] || 0) + (Number(sp.price) || 0) * sl;
      });
    });

  if (bieuDoDoanhThu) bieuDoDoanhThu.destroy();

  bieuDoDoanhThu = new Chart(canvas, {
    type: "bar",
    data: {
      labels: Object.keys(doanhThuHang),
      datasets: [
        {
          label: "Doanh thu (VNĐ)",
          data: Object.values(doanhThuHang),
          backgroundColor: [
            "#2563eb",
            "#0ea5e9",
            "#f97316",
            "#10b981",
            "#8b5cf6",
            "#ec4899",
          ],
          borderRadius: 8,
          maxBarThickness: 56,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` Doanh thu: ${dinhDangTien(ctx.raw)}`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (val) => (val / 1000000).toFixed(0) + " tr",
          },
          grid: { color: "#e2e8f0" },
        },
        x: {
          grid: { display: false },
        },
      },
    },
  });
}
