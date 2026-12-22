// ============================================================
// QUẢN LÝ HỆ THỐNG PRO: MÃ GIẢM GIÁ (COUPON) & TÀI KHOẢN
// ============================================================

function napCssHeThongPro() {
  if (document.getElementById("cssHeThongPro")) return;
  const style = document.createElement("style");
  style.id = "cssHeThongPro";
  style.textContent = `
    .ht-pro-wrap { display: flex; flex-direction: column; gap: 18px; }
    .ht-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .ht-kpi-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px 18px;
      display: flex; align-items: center; gap: 14px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .ht-kpi-icon {
      width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center;
      justify-content: center; font-size: 1.35rem; flex-shrink: 0;
    }
    .ht-kpi-label { font-size: 0.82rem; color: #64748b; font-weight: 500; }
    .ht-kpi-val { font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-top: 2px; }

    .ht-layout-2col { display: grid; grid-template-columns: 350px 1fr; gap: 18px; align-items: start; }
    @media (max-width: 960px) { .ht-layout-2col { grid-template-columns: 1fr; } }

    .ht-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;
      box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .ht-card-header {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
      gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9;
    }
    .ht-card-title { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0; }

    /* THẺ VOUCHER DẠNG COUPON HIỆN ĐẠI */
    .voucher-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
    .voucher-ticket {
      display: flex; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;
      background: #fff; box-shadow: 0 3px 10px rgba(15,23,42,0.05); transition: transform 0.15s ease;
    }
    .voucher-ticket:hover { transform: translateY(-2px); }
    .voucher-left {
      width: 92px; padding: 14px 8px; display: flex; flex-direction: column;
      align-items: center; justify-content: center; color: #fff; text-align: center;
      border-right: 2px dashed rgba(255,255,255,0.55); flex-shrink: 0;
    }
    .voucher-left.is-percent { background: linear-gradient(135deg, #2563eb, #4f46e5); }
    .voucher-left.is-fixed { background: linear-gradient(135deg, #ea580c, #dc2626); }
    .voucher-val { font-size: 1.15rem; font-weight: 800; line-height: 1.1; }
    .voucher-sub { font-size: 0.7rem; opacity: 0.9; margin-top: 4px; text-transform: uppercase; }
    .voucher-right {
      flex: 1; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px;
    }
    .voucher-code {
      font-family: monospace; font-size: 1.05rem; font-weight: 800; color: #0f172a;
      background: #f1f5f9; padding: 3px 8px; border-radius: 6px; display: inline-block; letter-spacing: 0.5px;
    }
    .voucher-desc { font-size: 0.8rem; color: #64748b; margin-top: 4px; }
    .voucher-actions { display: flex; gap: 6px; justify-content: flex-end; }

    .role-badge {
      padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; display: inline-block;
    }
    .role-admin { background: #fef3c7; color: #92400e; }
    .role-staff { background: #dbeafe; color: #1e40af; }
    .role-customer { background: #f1f5f9; color: #475569; }
  `;
  document.head.appendChild(style);
}

// ============================================================
// 1. TAB MÃ GIẢM GIÁ (VOUCHER PRO)
// ============================================================
function hienThiBangMaGiamGia() {
  const khung = document.getElementById("tabMaGiamGia");
  if (!khung) return;
  napCssHeThongPro();

  const ds = Kho.maGiamGia || [];
  const soMaPhanTram = ds.filter((v) => v.type === "percent").length;
  const soMaTien = ds.filter((v) => v.type !== "percent").length;

  khung.innerHTML = `
    <div class="ht-pro-wrap">
      <!-- 3 THẺ KPI VOUCHER -->
      <div class="ht-kpi-grid">
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#eff6ff; color:#2563eb;">🎟️</div>
          <div>
            <div class="ht-kpi-label">Tổng mã đang hoạt động</div>
            <div class="ht-kpi-val">${ds.length} mã</div>
          </div>
        </div>
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#eef2ff; color:#4f46e5;">💯</div>
          <div>
            <div class="ht-kpi-label">Mã giảm theo phần trăm (%)</div>
            <div class="ht-kpi-val">${soMaPhanTram} mã</div>
          </div>
        </div>
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#fff7ed; color:#ea580c;">💸</div>
          <div>
            <div class="ht-kpi-label">Mã giảm tiền trực tiếp</div>
            <div class="ht-kpi-val">${soMaTien} mã</div>
          </div>
        </div>
      </div>

      <!-- LAYOUT 2 CỘT: TẠO MÃ + DANH SÁCH VOUCHER -->
      <div class="ht-layout-2col">
        <div class="ht-card">
          <div class="ht-card-header">
            <h4 class="ht-card-title">✨ Tạo mã giảm giá mới</h4>
          </div>
          <form id="formMaGiamGia" onsubmit="themMaGiamGia(event)" style="display:flex; flex-direction:column; gap:12px;">
            <div class="form-group">
              <label>Mã Voucher *</label>
              <div style="display:flex; gap:6px;">
                <input type="text" id="maVoucherMoi" placeholder="VD: SALE20, TET2026"
                       style="flex:1; text-transform:uppercase; font-weight:700;" required />
                <button type="button" class="btn btn-outline btn-sm" onclick="taoMaVoucherNgauNhien()" title="Tạo mã ngẫu nhiên">🎲</button>
              </div>
            </div>

            <div class="form-group">
              <label>Loại giảm giá *</label>
              <select id="loaiVoucherMoi" onchange="capNhatGoiYVoucher()">
                <option value="percent">Giảm theo phần trăm (%)</option>
                <option value="fixed">Giảm tiền trực tiếp (VNĐ)</option>
              </select>
            </div>

            <div class="form-group">
              <label id="nhanGiaTriVoucher">Mức giảm (%) *</label>
              <input type="number" id="giaTriVoucherMoi" min="1" max="100" placeholder="VD: 15" required />
            </div>

            <div class="form-group">
              <label>Mô tả ngắn (tùy chọn)</label>
              <input type="text" id="moTaVoucherMoi" placeholder="VD: Ưu đãi khách hàng mới, Flash Sale..." />
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%; padding:10px;">
              ➕ Phát hành mã giảm giá
            </button>
          </form>
        </div>

        <div class="ht-card">
          <div class="ht-card-header">
            <h4 class="ht-card-title">🎫 Kho Voucher đang phát hành</h4>
            <span class="muted" style="font-size:0.84rem;">Khách nhập mã này tại giỏ hàng</span>
          </div>

          <div class="voucher-grid">
            ${
              ds.length
                ? ds
                    .map((v) => {
                      const laPhanTram = v.type === "percent";
                      const hienThiMuc = laPhanTram
                        ? `${v.value}%`
                        : `${Math.round(v.value / 1000)}K`;
                      const moTa =
                        v.desc ||
                        (laPhanTram
                          ? `Giảm ${v.value}% tổng đơn hàng`
                          : `Giảm trực tiếp ${dinhDangTien(v.value)}`);
                      return `
                      <div class="voucher-ticket">
                        <div class="voucher-left ${laPhanTram ? "is-percent" : "is-fixed"}">
                          <div class="voucher-val">-${hienThiMuc}</div>
                          <div class="voucher-sub">${laPhanTram ? "Giảm %" : "Tiền mặt"}</div>
                        </div>
                        <div class="voucher-right">
                          <div>
                            <span class="voucher-code">${v.code}</span>
                            <div class="voucher-desc">${moTa}</div>
                          </div>
                          <div class="voucher-actions">
                            <button class="btn btn-sm btn-outline" onclick="saoChepMaVoucher('${v.code}')">📋 Chép</button>
                            <button class="btn btn-sm btn-danger" onclick="xoaMaGiamGia('${v.code}')">🗑️</button>
                          </div>
                        </div>
                      </div>
                    `;
                    })
                    .join("")
                : `<p class="muted">Chưa có mã giảm giá nào. Hãy tạo mã đầu tiên bên trái!</p>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

function capNhatGoiYVoucher() {
  const loai = document.getElementById("loaiVoucherMoi").value;
  const label = document.getElementById("nhanGiaTriVoucher");
  const input = document.getElementById("giaTriVoucherMoi");
  if (loai === "percent") {
    label.textContent = "Mức giảm (%) *";
    input.max = 100;
    input.placeholder = "VD: 15 (tối đa 100%)";
  } else {
    label.textContent = "Số tiền giảm (VNĐ) *";
    input.removeAttribute("max");
    input.placeholder = "VD: 500000";
  }
}

function taoMaVoucherNgauNhien() {
  const kyTu = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ma = "SALE";
  for (let i = 0; i < 4; i++)
    ma += kyTu[Math.floor(Math.random() * kyTu.length)];
  const oMa = document.getElementById("maVoucherMoi");
  if (oMa) oMa.value = ma;
}

function themMaGiamGia(e) {
  e.preventDefault();
  const code = document
    .getElementById("maVoucherMoi")
    .value.trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  const type = document.getElementById("loaiVoucherMoi").value;
  const value = Number(document.getElementById("giaTriVoucherMoi").value);
  const desc = document.getElementById("moTaVoucherMoi").value.trim();

  if (!code || value <= 0)
    return hienThongBao("Vui lòng nhập mã và mức giảm hợp lệ!");
  if (type === "percent" && value > 100)
    return hienThongBao("Giảm theo phần trăm không được vượt quá 100%!");
  if (Kho.maGiamGia.some((v) => v.code === code))
    return hienThongBao(`Mã "${code}" đã tồn tại!`);

  Kho.maGiamGia.unshift({ code, type, value, desc });
  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  hienThongBao(`Đã phát hành mã giảm giá "${code}"!`);
  hienThiBangMaGiamGia();
}

function xoaMaGiamGia(code) {
  if (!confirm(`Xóa mã giảm giá "${code}"?`)) return;
  Kho.maGiamGia = Kho.maGiamGia.filter((v) => v.code !== code);
  luuDuLieu("tp_vouchers", Kho.maGiamGia);
  hienThongBao(`Đã xóa mã "${code}"!`);
  hienThiBangMaGiamGia();
}

function saoChepMaVoucher(code) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code);
  }
  hienThongBao(`Đã sao chép mã "${code}"!`);
}

// ============================================================
// 2. TAB TÀI KHOẢN (ĐỒNG BỘ GIAO DIỆN CHUYÊN NGHIỆP)
// ============================================================
function layMangTaiKhoan() {
  if (Array.isArray(Kho.taiKhoan)) return Kho.taiKhoan;
  if (Array.isArray(Kho.nguoiDung)) return Kho.nguoiDung;
  if (Array.isArray(Kho.users)) return Kho.users;
  return JSON.parse(localStorage.getItem("tp_users") || "[]");
}

function luuMangTaiKhoan(ds) {
  if (Array.isArray(Kho.taiKhoan)) Kho.taiKhoan = ds;
  else if (Array.isArray(Kho.nguoiDung)) Kho.nguoiDung = ds;
  else Kho.users = ds;
  luuDuLieu("tp_users", ds);
}

function hienThiBangTaiKhoan() {
  const khung = document.getElementById("tabTaiKhoan");
  if (!khung) return;
  napCssHeThongPro();

  const ds = layMangTaiKhoan();
  const soAdmin = ds.filter((u) => u.role === "admin").length;
  const soStaff = ds.filter((u) => u.role === "staff").length;
  const soKhach = ds.filter((u) => u.role === "customer").length;

  khung.innerHTML = `
    <div class="ht-pro-wrap">
      <div class="ht-kpi-grid">
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#eff6ff; color:#2563eb;">👥</div>
          <div>
            <div class="ht-kpi-label">Tổng tài khoản</div>
            <div class="ht-kpi-val">${ds.length} tài khoản</div>
          </div>
        </div>
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#fef3c7; color:#d97706;">👑</div>
          <div>
            <div class="ht-kpi-label">Quản lý (Admin)</div>
            <div class="ht-kpi-val">${soAdmin}</div>
          </div>
        </div>
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#dbeafe; color:#1d4ed8;">🧑‍💼</div>
          <div>
            <div class="ht-kpi-label">Nhân viên (Staff)</div>
            <div class="ht-kpi-val">${soStaff}</div>
          </div>
        </div>
        <div class="ht-kpi-card">
          <div class="ht-kpi-icon" style="background:#f1f5f9; color:#475569;">🛍️</div>
          <div>
            <div class="ht-kpi-label">Khách hàng</div>
            <div class="ht-kpi-val">${soKhach}</div>
          </div>
        </div>
      </div>

      <div class="ht-card">
        <div class="ht-card-header">
          <h4 class="ht-card-title">👥 Danh sách Tài khoản & Phân quyền</h4>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Tên đăng nhập</th>
                <th>Vai trò</th>
                <th>Phân quyền nhanh</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${ds
                .map((u) => {
                  const laChinhMinh =
                    Kho.nguoiDungHienTai &&
                    u.username === Kho.nguoiDungHienTai.username;
                  const roleClass =
                    u.role === "admin"
                      ? "role-admin"
                      : u.role === "staff"
                        ? "role-staff"
                        : "role-customer";
                  const roleTen =
                    u.role === "admin"
                      ? "👑 Quản lý"
                      : u.role === "staff"
                        ? "🧑‍💼 Nhân viên"
                        : "🛍️ Khách hàng";
                  return `
                    <tr>
                      <td><b>${u.fullname || u.username}</b> ${laChinhMinh ? '<span class="muted">(Bạn)</span>' : ""}</td>
                      <td><code>${u.username}</code></td>
                      <td><span class="role-badge ${roleClass}">${roleTen}</span></td>
                      <td>
                        <select class="sp-input-sm" ${laChinhMinh ? "disabled" : ""} onchange="doiQuyenTaiKhoan('${u.username}', this.value)">
                          <option value="customer" ${u.role === "customer" ? "selected" : ""}>Khách hàng</option>
                          <option value="staff" ${u.role === "staff" ? "selected" : ""}>Nhân viên</option>
                          <option value="admin" ${u.role === "admin" ? "selected" : ""}>Quản lý</option>
                        </select>
                      </td>
                      <td>
                        ${
                          laChinhMinh
                            ? '<span class="muted">—</span>'
                            : `<button class="btn btn-sm btn-danger" onclick="xoaTaiKhoan('${u.username}')">🗑️ Xóa</button>`
                        }
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function doiQuyenTaiKhoan(username, quyenMoi) {
  const ds = layMangTaiKhoan();
  const user = ds.find((u) => u.username === username);
  if (!user) return;
  user.role = quyenMoi;
  luuMangTaiKhoan(ds);
  hienThongBao(`Đã đổi quyền "${username}" thành ${quyenMoi}!`);
  hienThiBangTaiKhoan();
}

function xoaTaiKhoan(username) {
  if (!confirm(`Xóa tài khoản "${username}"?`)) return;
  const ds = layMangTaiKhoan().filter((u) => u.username !== username);
  luuMangTaiKhoan(ds);
  hienThongBao(`Đã xóa tài khoản "${username}"!`);
  hienThiBangTaiKhoan();
}
