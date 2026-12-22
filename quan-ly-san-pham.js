// ============================================================
// QUẢN LÝ SẢN PHẨM CHUYÊN NGHIỆP (KPI + LỌC + CHỌN ẢNH + ĐỒNG BỘ NCC)
// ============================================================

let idSanPhamDangSua = null;
let tuKhoaSPAdmin = "";
let locHangSPAdmin = "all";
let locTrangThaiKhoSP = "all";

function napCssSanPhamPro() {
  if (document.getElementById("cssSpPro")) return;
  const style = document.createElement("style");
  style.id = "cssSpPro";
  style.textContent = `
    .sp-pro-wrap { display: flex; flex-direction: column; gap: 18px; }
    .sp-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .sp-kpi-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px 18px;
      display: flex; align-items: center; gap: 14px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .sp-kpi-icon {
      width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center;
      justify-content: center; font-size: 1.35rem; flex-shrink: 0;
    }
    .sp-kpi-label { font-size: 0.82rem; color: #64748b; font-weight: 500; }
    .sp-kpi-val { font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-top: 2px; }

    .sp-layout-2col { display: grid; grid-template-columns: 370px 1fr; gap: 18px; align-items: start; }
    @media (max-width: 1024px) { .sp-layout-2col { grid-template-columns: 1fr; } }

    .sp-card {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;
      box-shadow: 0 2px 8px rgba(15,23,42,0.04);
    }
    .sp-card-header {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
      gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9;
    }
    .sp-card-title { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0; }

    .sp-upload-box {
      border: 2px dashed #cbd5e1; border-radius: 10px; padding: 14px; text-align: center;
      background: #f8fafc; cursor: pointer; transition: all 0.15s ease;
    }
    .sp-upload-box:hover { border-color: #2563eb; background: #eff6ff; }
    .sp-upload-preview {
      width: 96px; height: 96px; object-fit: cover; border-radius: 10px;
      border: 1px solid #e2e8f0; margin: 0 auto 8px; display: none;
    }

    .sp-toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .sp-input-sm {
      padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;
      font-size: 0.86rem; outline: none; background: #fff;
    }
    .sp-input-sm:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }

    .sp-badge {
      display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px;
      font-size: 0.76rem; font-weight: 600; white-space: nowrap;
    }
    .sp-badge-ok { background: #dcfce7; color: #166534; }
    .sp-badge-warn { background: #fef3c7; color: #92400e; }
    .sp-badge-danger { background: #fee2e2; color: #991b1b; }
    .sp-badge-ncc { background: #eff6ff; color: #1d4ed8; }
  `;
  document.head.appendChild(style);
}

function hienThiBangSanPham() {
  const khung = document.getElementById("tabSanPham");
  if (!khung) return;
  napCssSanPhamPro();

  const laAdmin = Kho.nguoiDungHienTai && Kho.nguoiDungHienTai.role === "admin";
  const dsNCC = typeof layDanhSachNCC === "function" ? layDanhSachNCC() : [];
  const cacHang = [
    ...new Set(Kho.sanPham.map((sp) => sp.brand).filter(Boolean)),
  ];

  const tuyChonNCC = dsNCC.length
    ? dsNCC
        .map((ncc) => `<option value="${ncc.name}">${ncc.name}</option>`)
        .join("")
    : `<option value="Chưa có NCC">Chưa có NCC (thêm ở Quản lý Kho)</option>`;

  // KPI sản phẩm
  const tongSP = Kho.sanPham.length;
  const tongTon = Kho.sanPham.reduce((t, sp) => t + (Number(sp.stock) || 0), 0);
  const sapHet = Kho.sanPham.filter(
    (sp) => sp.stock > 0 && sp.stock <= 5,
  ).length;
  const hetHang = Kho.sanPham.filter((sp) => sp.stock <= 0).length;

  const phanFormAdmin = laAdmin
    ? `
    <div class="sp-card">
      <div class="sp-card-header">
        <h4 class="sp-card-title" id="tieuDeFormSP">➕ Thêm sản phẩm mới</h4>
      </div>

      <form id="formSanPham" onsubmit="luuSanPham(event)" style="display:flex; flex-direction:column; gap:11px;">
        <div class="form-group">
          <label>Ảnh sản phẩm (chọn từ máy tính)</label>
          <div class="sp-upload-box" onclick="document.getElementById('spFileAnh').click()">
            <img id="xemTruocAnhSP" class="sp-upload-preview" src="" alt="Xem trước" />
            <div style="font-size:0.88rem; font-weight:600; color:#2563eb;">📷 Nhấn để chọn ảnh từ máy</div>
            <div id="trangThaiAnhSP" class="muted" style="font-size:0.78rem; margin-top:3px;">
              Hỗ trợ JPG, PNG, WEBP (tự động tối ưu dung lượng)
            </div>
          </div>
          <input type="file" id="spFileAnh" accept="image/*" style="display:none;" onchange="xuLyChonAnhSP(event)" />
          <input type="hidden" id="spAnh" />
        </div>

        <div class="form-group">
          <label>Tên điện thoại *</label>
          <input type="text" id="spTen" placeholder="VD: iPhone 15 Pro Max 256GB" required />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="form-group">
            <label>Hãng sản xuất *</label>
            <select id="spHang" required>
              <option value="Apple">Apple</option>
              <option value="Samsung">Samsung</option>
              <option value="Xiaomi">Xiaomi</option>
              <option value="OPPO">OPPO</option>
              <option value="Vivo">Vivo</option>
              <option value="Realme">Realme</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div class="form-group">
            <label>Tồn kho *</label>
            <input type="number" id="spTonKho" min="0" placeholder="VD: 20" required />
          </div>
        </div>

        <div class="form-group">
          <label>Nhà cung cấp (đồng bộ từ Kho) *</label>
          <select id="spNhaCungCap" required>
            ${tuyChonNCC}
          </select>
        </div>

        <div class="form-group">
          <label>Giá bán (VNĐ) *</label>
          <input type="number" id="spGia" min="0" step="10000" placeholder="VD: 29990000" required />
        </div>

        <div class="form-group">
          <label>Cấu hình nổi bật</label>
          <input type="text" id="spCauHinh" placeholder="VD: 256GB • Chip A17 Pro • Titan Tự Nhiên" />
        </div>

        <div style="display:flex; gap:8px; margin-top:4px;">
          <button type="submit" class="btn btn-primary" id="btnLuuSP" style="flex:1;">➕ Thêm sản phẩm</button>
          <button type="button" class="btn btn-outline" onclick="lamMoiFormSP()">🔄 Mới</button>
        </div>
      </form>
    </div>
  `
    : "";

  khung.innerHTML = `
    <div class="sp-pro-wrap">
      <!-- 4 THẺ KPI -->
      <div class="sp-kpi-grid">
        <div class="sp-kpi-card">
          <div class="sp-kpi-icon" style="background:#eff6ff; color:#2563eb;">📱</div>
          <div>
            <div class="sp-kpi-label">Tổng mẫu điện thoại</div>
            <div class="sp-kpi-val">${tongSP} sản phẩm</div>
          </div>
        </div>
        <div class="sp-kpi-card">
          <div class="sp-kpi-icon" style="background:#ecfdf5; color:#059669;">📦</div>
          <div>
            <div class="sp-kpi-label">Tổng máy trong kho</div>
            <div class="sp-kpi-val">${tongTon} máy</div>
          </div>
        </div>
        <div class="sp-kpi-card">
          <div class="sp-kpi-icon" style="background:#fef3c7; color:#d97706;">⚠️</div>
          <div>
            <div class="sp-kpi-label">Sắp hết hàng (≤ 5)</div>
            <div class="sp-kpi-val" style="color:#d97706;">${sapHet} mẫu</div>
          </div>
        </div>
        <div class="sp-kpi-card">
          <div class="sp-kpi-icon" style="background:#fef2f2; color:#dc2626;">🚫</div>
          <div>
            <div class="sp-kpi-label">Đang hết hàng</div>
            <div class="sp-kpi-val" style="color:#dc2626;">${hetHang} mẫu</div>
          </div>
        </div>
      </div>

      <!-- NỘI DUNG CHÍNH -->
      <div class="${laAdmin ? "sp-layout-2col" : ""}">
        ${phanFormAdmin}

        <div class="sp-card">
          <div class="sp-card-header">
            <h4 class="sp-card-title">${laAdmin ? "📋 Danh sách Sản phẩm" : "📱 Tra cứu Tồn kho"}</h4>
            <div class="sp-toolbar">
              <input type="text" class="sp-input-sm" placeholder="🔍 Tìm tên, cấu hình, NCC..."
                     value="${tuKhoaSPAdmin}" oninput="locBangSanPhamAdmin(this.value, null, null)" />
              <select class="sp-input-sm" onchange="locBangSanPhamAdmin(null, this.value, null)">
                <option value="all" ${locHangSPAdmin === "all" ? "selected" : ""}>Tất cả hãng</option>
                ${cacHang.map((h) => `<option value="${h}" ${locHangSPAdmin === h ? "selected" : ""}>${h}</option>`).join("")}
              </select>
              <select class="sp-input-sm" onchange="locBangSanPhamAdmin(null, null, this.value)">
                <option value="all" ${locTrangThaiKhoSP === "all" ? "selected" : ""}>Mọi trạng thái</option>
                <option value="ok" ${locTrangThaiKhoSP === "ok" ? "selected" : ""}>Còn hàng (&gt;5)</option>
                <option value="low" ${locTrangThaiKhoSP === "low" ? "selected" : ""}>Sắp hết (1-5)</option>
                <option value="out" ${locTrangThaiKhoSP === "out" ? "selected" : ""}>Hết hàng (0)</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Nhà cung cấp</th>
                  <th>Giá bán</th>
                  <th>Tồn kho</th>
                  ${laAdmin ? "<th>Thao tác</th>" : ""}
                </tr>
              </thead>
              <tbody id="bangSanPhamAdmin"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  veBangSanPhamAdmin();
}

function locBangSanPhamAdmin(tuKhoa, hang, trangThai) {
  if (tuKhoa !== null) tuKhoaSPAdmin = tuKhoa;
  if (hang !== null) locHangSPAdmin = hang;
  if (trangThai !== null) locTrangThaiKhoSP = trangThai;
  veBangSanPhamAdmin();
}

function veBangSanPhamAdmin() {
  const tbody = document.getElementById("bangSanPhamAdmin");
  if (!tbody) return;

  const laAdmin = Kho.nguoiDungHienTai && Kho.nguoiDungHienTai.role === "admin";
  const q = tuKhoaSPAdmin.trim().toLowerCase();

  const dsLoc = Kho.sanPham.filter((sp) => {
    const khopTuKhoa =
      sp.name.toLowerCase().includes(q) ||
      (sp.specs || "").toLowerCase().includes(q) ||
      (sp.supplier || "").toLowerCase().includes(q);
    const khopHang = locHangSPAdmin === "all" || sp.brand === locHangSPAdmin;
    const khopKho =
      locTrangThaiKhoSP === "all" ||
      (locTrangThaiKhoSP === "ok" && sp.stock > 5) ||
      (locTrangThaiKhoSP === "low" && sp.stock > 0 && sp.stock <= 5) ||
      (locTrangThaiKhoSP === "out" && sp.stock <= 0);
    return khopTuKhoa && khopHang && khopKho;
  });

  if (!dsLoc.length) {
    tbody.innerHTML = `<tr><td colspan="${laAdmin ? 5 : 4}" style="text-align:center; padding:24px;">Không tìm thấy sản phẩm nào phù hợp.</td></tr>`;
    return;
  }

  tbody.innerHTML = dsLoc
    .map((sp) => {
      let badgeKho = `<span class="sp-badge sp-badge-ok">${sp.stock} máy</span>`;
      if (sp.stock <= 0)
        badgeKho = `<span class="sp-badge sp-badge-danger">Hết hàng</span>`;
      else if (sp.stock <= 5)
        badgeKho = `<span class="sp-badge sp-badge-warn">Còn ${sp.stock}</span>`;

      return `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap:10px;">
            <img src="${sp.image || ANH_MAC_DINH}" onerror="this.src='${ANH_MAC_DINH}'"
                 alt="${sp.name}" style="width:50px; height:50px; object-fit:cover; border-radius:8px; border:1px solid #e2e8f0; flex-shrink:0;" />
            <div>
              <b>${sp.name}</b>
              <div class="muted" style="font-size:0.78rem;">${sp.brand} ${sp.specs ? "• " + sp.specs : ""}</div>
            </div>
          </div>
        </td>
        <td>
          ${sp.supplier ? `<span class="sp-badge sp-badge-ncc">🏢 ${sp.supplier}</span>` : '<span class="muted">Chưa gán</span>'}
        </td>
        <td><b style="color:var(--danger);">${dinhDangTien(sp.price)}</b></td>
        <td>${badgeKho}</td>
        ${
          laAdmin
            ? `
          <td>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm btn-outline" onclick="suaSanPham(${sp.id})">✏️ Sửa</button>
              <button class="btn btn-sm btn-danger" onclick="xoaSanPham(${sp.id})">🗑️</button>
            </div>
          </td>
        `
            : ""
        }
      </tr>
    `;
    })
    .join("");
}

function xuLyChonAnhSP(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const canvas = document.createElement("canvas");
      const maxKichThuoc = 500;
      let width = img.width;
      let height = img.height;

      if (width > height && width > maxKichThuoc) {
        height = Math.round((height * maxKichThuoc) / width);
        width = maxKichThuoc;
      } else if (height > maxKichThuoc) {
        width = Math.round((width * maxKichThuoc) / height);
        height = maxKichThuoc;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const base64 = canvas.toDataURL("image/jpeg", 0.8);
      document.getElementById("spAnh").value = base64;

      const preview = document.getElementById("xemTruocAnhSP");
      preview.src = base64;
      preview.style.display = "block";

      const status = document.getElementById("trangThaiAnhSP");
      if (status) status.textContent = `✓ Đã chọn: ${file.name}`;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function luuSanPham(e) {
  e.preventDefault();

  const name = document.getElementById("spTen").value.trim();
  const brand = document.getElementById("spHang").value;
  const supplier = document.getElementById("spNhaCungCap").value;
  const price = Number(document.getElementById("spGia").value);
  const stock = Number(document.getElementById("spTonKho").value);
  const specs = document.getElementById("spCauHinh").value.trim();
  const image = document.getElementById("spAnh").value || ANH_MAC_DINH;

  if (!name || price < 0 || stock < 0) {
    return hienThongBao("Vui lòng nhập đầy đủ thông tin hợp lệ!");
  }

  if (idSanPhamDangSua !== null) {
    const sp = Kho.sanPham.find((x) => x.id === idSanPhamDangSua);
    if (sp) {
      sp.name = name;
      sp.brand = brand;
      sp.supplier = supplier;
      sp.price = price;
      sp.stock = stock;
      sp.specs = specs;
      sp.image = image;
    }
    hienThongBao(`Đã cập nhật sản phẩm "${name}"!`);
  } else {
    const idMoi = Kho.sanPham.length
      ? Math.max(...Kho.sanPham.map((x) => x.id)) + 1
      : 1;
    Kho.sanPham.unshift({
      id: idMoi,
      name,
      brand,
      supplier,
      price,
      stock,
      specs,
      image,
    });
    hienThongBao(`Đã thêm sản phẩm "${name}"!`);
  }

  luuDuLieu("tp_products", Kho.sanPham);
  idSanPhamDangSua = null;
  hienThiBangSanPham();
  if (typeof hienThiSanPham === "function") hienThiSanPham();
}

function suaSanPham(id) {
  const sp = Kho.sanPham.find((x) => x.id === id);
  if (!sp) return;

  idSanPhamDangSua = id;
  document.getElementById("spTen").value = sp.name;
  document.getElementById("spHang").value = sp.brand;

  const selectNCC = document.getElementById("spNhaCungCap");
  if (selectNCC && sp.supplier) selectNCC.value = sp.supplier;

  document.getElementById("spGia").value = sp.price;
  document.getElementById("spTonKho").value = sp.stock;
  document.getElementById("spCauHinh").value = sp.specs || "";
  document.getElementById("spAnh").value = sp.image || "";
  document.getElementById("spFileAnh").value = "";

  const preview = document.getElementById("xemTruocAnhSP");
  preview.src = sp.image || ANH_MAC_DINH;
  preview.style.display = "block";

  const status = document.getElementById("trangThaiAnhSP");
  if (status)
    status.textContent = "Đang dùng ảnh hiện tại (nhấn khung để đổi ảnh)";

  const tieuDe = document.getElementById("tieuDeFormSP");
  if (tieuDe) tieuDe.textContent = `✏️ Đang sửa: ${sp.name}`;

  const btn = document.getElementById("btnLuuSP");
  if (btn) btn.textContent = "💾 Lưu thay đổi";

  document
    .getElementById("formSanPham")
    ?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function xoaSanPham(id) {
  const sp = Kho.sanPham.find((x) => x.id === id);
  if (!sp) return;
  if (!confirm(`Bạn có chắc muốn xóa "${sp.name}"?`)) return;

  Kho.sanPham = Kho.sanPham.filter((x) => x.id !== id);
  luuDuLieu("tp_products", Kho.sanPham);
  hienThiBangSanPham();
  if (typeof hienThiSanPham === "function") hienThiSanPham();
  hienThongBao(`Đã xóa sản phẩm "${sp.name}"!`);
}

function lamMoiFormSP() {
  idSanPhamDangSua = null;
  document.getElementById("formSanPham")?.reset();
  const spAnh = document.getElementById("spAnh");
  if (spAnh) spAnh.value = "";
  const preview = document.getElementById("xemTruocAnhSP");
  if (preview) {
    preview.src = "";
    preview.style.display = "none";
  }
  const status = document.getElementById("trangThaiAnhSP");
  if (status)
    status.textContent = "Hỗ trợ JPG, PNG, WEBP (tự động tối ưu dung lượng)";
  const tieuDe = document.getElementById("tieuDeFormSP");
  if (tieuDe) tieuDe.textContent = "➕ Thêm sản phẩm mới";
  const btn = document.getElementById("btnLuuSP");
  if (btn) btn.textContent = "➕ Thêm sản phẩm";
}
