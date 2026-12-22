// ============================================================
// CHẤM CÔNG & TÍNH LƯƠNG TỰ ĐỘNG CHO NHÂN VIÊN
// ============================================================

let boDemDongHoChamCong = null;
const LUONG_THEO_GIO_MAC_DINH = 35000;

function layLichSuChamCong() {
  return docStorage("tp_attendance", []);
}
function luuLichSuChamCong(ds) {
  luuDuLieu("tp_attendance", ds);
}

function dinhDangNgayGioDayDu(d) {
  const thu = [
    "Chủ Nhật",
    "Thứ 2",
    "Thứ 3",
    "Thứ 4",
    "Thứ 5",
    "Thứ 6",
    "Thứ 7",
  ][d.getDay()];
  return `${thu}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} — ${d.toLocaleTimeString("vi-VN", { hour12: false })}`;
}

function dungDongHoChamCong() {
  if (boDemDongHoChamCong) {
    clearInterval(boDemDongHoChamCong);
    boDemDongHoChamCong = null;
  }
}

function hienThiChamCongNhanVien() {
  const khung = document.getElementById("tabChamCong");
  const user = Kho.nguoiDungHienTai;
  if (!khung || !user) return;

  const cuaToi = layLichSuChamCong().filter(
    (x) => x.username === user.username,
  );
  const caDangLam = cuaToi.find((x) => !x.checkOutTime);
  const now = new Date(),
    thang = now.getMonth() + 1,
    nam = now.getFullYear();
  const trongThang = cuaToi.filter(
    (x) => x.month === thang && x.year === nam && x.checkOutTime,
  );
  const tongGio = trongThang.reduce((t, x) => t + (Number(x.hours) || 0), 0);
  const tongLuong = trongThang.reduce((t, x) => t + (Number(x.salary) || 0), 0);

  khung.innerHTML = `
    <div class="admin-section">
      <div class="admin-card cc-panel">
        <div class="muted">Nhân viên: <b>${escapeHtml(user.fullname)}</b> (${escapeHtml(user.username)})</div>
        <div id="dongHoThuc" class="cc-clock">${dinhDangNgayGioDayDu(now)}</div>
        ${
          caDangLam
            ? `<div class="cc-status working">🟢 Đang trong ca (Vào lúc: ${escapeHtml(caDangLam.checkInStr)} ngày ${escapeHtml(caDangLam.dateStr)})</div>
               <button type="button" class="btn btn-danger" onclick="chamCongRa()">🔴 Chấm công RA (Kết thúc ca)</button>`
            : `<div class="cc-status muted">⚪ Hiện chưa vào ca làm việc</div>
               <button type="button" class="btn btn-primary" onclick="chamCongVao()">🟢 Chấm công VÀO (Bắt đầu ca)</button>`
        }
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">💵</div><div><div class="kpi-label">Đơn giá lương</div><div class="kpi-val">${dinhDangTien(LUONG_THEO_GIO_MAC_DINH)}/giờ</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f0fdf4;color:#16a34a;">📅</div><div><div class="kpi-label">Số ca tháng ${thang}/${nam}</div><div class="kpi-val">${trongThang.length} ca</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f5f3ff;color:#7c3aed;">⏰</div><div><div class="kpi-label">Tổng giờ làm</div><div class="kpi-val">${tongGio.toFixed(2)} giờ</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef2f2;color:#dc2626;">💰</div><div><div class="kpi-label">Lương tạm tính</div><div class="kpi-val" style="color:#dc2626;">${dinhDangTien(tongLuong)}</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head"><h4>📜 Lịch sử chấm công của tôi</h4></div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead><tr><th>Ngày</th><th>Vào ca</th><th>Ra ca</th><th>Số giờ</th><th>Tiền công</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${
                cuaToi.length
                  ? cuaToi
                      .map(
                        (i) => `
                    <tr>
                      <td><b>${escapeHtml(i.dateStr)}</b></td>
                      <td>${escapeHtml(i.checkInStr)}</td>
                      <td>${escapeHtml(i.checkOutStr || "—")}</td>
                      <td>${i.checkOutTime ? Number(i.hours).toFixed(2) + " giờ" : "Đang tính..."}</td>
                      <td><b style="color:#dc2626;">${i.checkOutTime ? dinhDangTien(i.salary) : "—"}</b></td>
                      <td><span class="badge ${i.checkOutTime ? "badge-ok" : "badge-warn"}">${i.checkOutTime ? "Hoàn thành" : "Đang làm"}</span></td>
                    </tr>`,
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu chấm công.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  boDemDongHoChamCong = setInterval(() => {
    const el = document.getElementById("dongHoThuc");
    if (el) el.textContent = dinhDangNgayGioDayDu(new Date());
  }, 1000);
}

function chamCongVao() {
  const user = Kho.nguoiDungHienTai;
  if (!user) return;
  const ds = layLichSuChamCong();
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
  luuLichSuChamCong(ds);
  hienThongBao("Chấm công VÀO thành công!");
  hienThiChamCongNhanVien();
}

function chamCongRa() {
  const user = Kho.nguoiDungHienTai;
  if (!user) return;
  const ds = layLichSuChamCong();
  const ca = ds.find((x) => x.username === user.username && !x.checkOutTime);
  if (!ca) return hienThongBao("Bạn chưa chấm công vào ca!");
  const now = new Date();
  const gio = Math.max(0.01, (now.getTime() - ca.checkInTime) / 3600000);
  ca.checkOutTime = now.getTime();
  ca.checkOutStr = now.toLocaleTimeString("vi-VN", { hour12: false });
  ca.hours = Number(gio.toFixed(2));
  ca.salary = Math.round(gio * LUONG_THEO_GIO_MAC_DINH);
  luuLichSuChamCong(ds);
  hienThongBao(`Chấm công RA thành công — Công ca: ${dinhDangTien(ca.salary)}`);
  hienThiChamCongNhanVien();
}
