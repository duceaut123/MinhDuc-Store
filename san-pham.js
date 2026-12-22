// ============================================================
// SẢN PHẨM: TRANG CHỦ (trang-chu.html) & QUẢN TRỊ (#tabSanPham)
// ============================================================

let tuKhoaSPAdmin = "";
let locHangSPAdmin = "all";
let locTonKhoSPAdmin = "all";
let sapXepSPAdmin = "default";
let trangSPAdmin = 1;
const kichThuocTrangSPAdmin = 20;

function _spMangAnToan(key, fallback = []) {
  const data = docStorage(key, fallback);
  return Array.isArray(data) ? data : [];
}

function _spAnhMacDinh() {
  return typeof ANH_MAC_DINH !== "undefined" ? ANH_MAC_DINH : "";
}

function _spXuLyAnhLoi(imgEl) {
  if (!imgEl) return;
  if (typeof xuLyLoiAnh === "function") {
    xuLyLoiAnh(imgEl);
    return;
  }
  imgEl.onerror = null;
  const fallback = _spAnhMacDinh();
  if (fallback) imgEl.src = fallback;
}

// ============================================================
// 1. HIỂN THỊ TRANG CHỦ (trang-chu.html)
// ============================================================

function hienThiSanPham() {
  const luoi = document.getElementById("luoiSanPham");
  if (!luoi) return;

  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);
  const tuKhoa = (document.getElementById("oTimKiem")?.value || "")
    .trim()
    .toLowerCase();
  const hang = document.getElementById("locHang")?.value || "all";
  const mucGia = document.getElementById("locGia")?.value || "all";
  const sapXep = document.getElementById("sapXepGia")?.value || "default";

  let danhSach = Kho.sanPham.filter((sp) => {
    const gia = Number(sp.price) || 0;
    const khopTuKhoa =
      String(sp.name || "")
        .toLowerCase()
        .includes(tuKhoa) ||
      String(sp.brand || "")
        .toLowerCase()
        .includes(tuKhoa);
    const khopHang = hang === "all" || sp.brand === hang;
    const khopGia =
      mucGia === "all" ||
      (mucGia === "duoi15" && gia < 15000000) ||
      (mucGia === "15den25" && gia >= 15000000 && gia <= 25000000) ||
      (mucGia === "tren25" && gia > 25000000);
    return khopTuKhoa && khopHang && khopGia;
  });

  if (sapXep === "tang") {
    danhSach.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  }
  if (sapXep === "giam") {
    danhSach.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }

  if (!danhSach.length) {
    luoi.innerHTML = `<p class="muted">Không tìm thấy điện thoại phù hợp.</p>`;
    return;
  }

  luoi.innerHTML = danhSach
    .map((sp) => {
      const gia = Number(sp.price) || 0;
      const ton = Math.max(0, Number(sp.stock) || 0);
      const giaGoc = Math.round((gia * 1.12) / 10000) * 10000;
      return `
      <div class="product-card">
        <div class="product-badges">
          <span class="tag-tragop">Trả góp 0%</span>
          <span class="tag-giam">-12%</span>
        </div>
        <div class="product-img" data-id="${escapeHtml(sp.id)}" onclick="moChiTietSanPham(this.dataset.id)">
          <img src="${escapeHtml(sp.image || _spAnhMacDinh())}" data-brand="${escapeHtml(sp.brand || "")}" onerror="_spXuLyAnhLoi(this)" alt="${escapeHtml(sp.name || "")}" />
        </div>
        <div class="product-body">
          <span class="brand-tag">${escapeHtml(sp.brand || "Khác")} • Kho: ${ton}</span>
          <div class="product-title" data-id="${escapeHtml(sp.id)}" onclick="moChiTietSanPham(this.dataset.id)">${escapeHtml(sp.name || "")}</div>
          <div class="product-specs">${escapeHtml(sp.specs || "")}</div>
          <div class="product-rating">⭐⭐⭐⭐⭐ <span>(4.9)</span></div>
          <div class="price-box">
            <span class="product-price">${dinhDangTien(gia)}</span>
            <span class="price-old">${dinhDangTien(giaGoc)}</span>
          </div>
          <div class="product-card-btns">
            <button type="button" class="btn btn-primary full-width" data-id="${escapeHtml(sp.id)}" onclick="themVaoGio(this.dataset.id)" ${ton <= 0 ? "disabled" : ""}>
              ${ton > 0 ? "🛒 Mua ngay" : "Hết hàng"}
            </button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function moChiTietSanPham(id) {
  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);
  const sp = Kho.sanPham.find((x) => String(x.id) === String(id));
  const khung = document.getElementById("noiDungChiTiet");
  const modal = document.getElementById("modalChiTiet");
  if (!sp || !khung || !modal) return;

  const ton = Math.max(0, Number(sp.stock) || 0);
  khung.innerHTML = `
    <div class="detail-grid">
      <img src="${escapeHtml(sp.image || _spAnhMacDinh())}" data-brand="${escapeHtml(sp.brand || "")}" onerror="_spXuLyAnhLoi(this)" style="width:100%; border-radius:10px;" />
      <div>
        <span class="brand-tag">${escapeHtml(sp.brand || "Khác")}</span>
        <h2>${escapeHtml(sp.name || "")}</h2>
        <p class="product-price" style="margin:10px 0">${dinhDangTien(sp.price || 0)}</p>
        <p><b>Cấu hình:</b> ${escapeHtml(sp.specs || "Đang cập nhật")}</p>
        <p style="margin:8px 0"><b>Tồn kho:</b> ${ton > 0 ? `${ton} máy` : "Hết hàng"}</p>
        <p class="muted">✔ Bảo hành chính hãng 12 tháng • 1 đổi 1 trong 30 ngày</p>
        <button type="button" class="btn btn-primary full-width mt-20" data-id="${escapeHtml(sp.id)}" onclick="themVaoGio(this.dataset.id); if (typeof dongModal === 'function') dongModal('modalChiTiet'); document.getElementById('modalChiTiet')?.classList.add('hidden');" ${ton <= 0 ? "disabled" : ""}>
          🛒 Thêm vào giỏ hàng
        </button>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

// ============================================================
// 2. QUẢN TRỊ SẢN PHẨM & TRA CỨU KHO (quan-tri.html)
// ============================================================

function hienThiBangSanPham() {
  const khung = document.getElementById("tabSanPham");
  if (!khung) return;

  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);
  const dsAll = Kho.sanPham;
  const laAdmin = Kho.nguoiDungHienTai?.role === "admin";

  const dsHang = [
    ...new Set(
      dsAll.map((sp) => String(sp.brand || "").trim()).filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, "vi"));
  if (locHangSPAdmin !== "all" && !dsHang.includes(locHangSPAdmin)) {
    locHangSPAdmin = "all";
  }

  const tongTon = dsAll.reduce(
    (t, sp) => t + Math.max(0, Number(sp.stock) || 0),
    0,
  );
  const sapHet = dsAll.filter((sp) => {
    const ton = Math.max(0, Number(sp.stock) || 0);
    return ton > 0 && ton <= 5;
  }).length;
  const hetHang = dsAll.filter(
    (sp) => Math.max(0, Number(sp.stock) || 0) === 0,
  ).length;
  const giaTriTon = dsAll.reduce(
    (t, sp) => t + Math.max(0, Number(sp.stock) || 0) * (Number(sp.price) || 0),
    0,
  );

  khung.innerHTML = `
    <div class="admin-section">
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-icon" style="background:#eff6ff;color:#2563eb;">📱</div><div><div class="kpi-label">Tổng mẫu sản phẩm</div><div class="kpi-val">${dsAll.length}</div><div class="kpi-sub">${dsHang.length} thương hiệu</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#dcfce7;color:#16a34a;">📦</div><div><div class="kpi-label">Tổng máy tồn kho</div><div class="kpi-val" style="color:#16a34a;">${tongTon}</div><div class="kpi-sub">${laAdmin ? "Cập nhật trực tiếp từ kho" : "Số lượng hiện có"}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#fef3c7;color:#d97706;">⚠️</div><div><div class="kpi-label">Sắp hết / Hết hàng</div><div class="kpi-val" style="color:#d97706;">${sapHet} <span class="muted" style="font-size:0.9rem;">/ ${hetHang}</span></div><div class="kpi-sub">Ngưỡng sắp hết ≤ 5 máy</div></div></div>
        <div class="kpi-card"><div class="kpi-icon" style="background:#f3e8ff;color:#7c3aed;">💎</div><div><div class="kpi-label">Giá trị tồn (giá bán)</div><div class="kpi-val" style="color:#7c3aed;">${dinhDangTien(giaTriTon)}</div><div class="kpi-sub">${laAdmin ? "Quản lý toàn quyền" : "Chế độ tra cứu"}</div></div></div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head" style="gap:10px;flex-wrap:wrap;">
          <h4 style="margin:0;">${laAdmin ? "📱 Danh sách Sản phẩm" : "📱 Tra cứu Tồn kho Sản phẩm"}</h4>
          <div class="toolbar" style="flex-wrap:wrap;">
            <input class="search-input" placeholder="🔍 Tìm tên, hãng, cấu hình..." value="${escapeHtml(tuKhoaSPAdmin)}" oninput="tuKhoaSPAdmin=this.value;trangSPAdmin=1;veBangSanPhamChiTiet();" />
            <select class="search-input" style="min-width:130px;" onchange="locHangSPAdmin=this.value;trangSPAdmin=1;veBangSanPhamChiTiet();">
              <option value="all" ${locHangSPAdmin === "all" ? "selected" : ""}>Tất cả hãng</option>
              ${dsHang.map((h) => `<option value="${escapeHtml(h)}" ${locHangSPAdmin === h ? "selected" : ""}>${escapeHtml(h)}</option>`).join("")}
            </select>
            <select class="search-input" style="min-width:140px;" onchange="locTonKhoSPAdmin=this.value;trangSPAdmin=1;veBangSanPhamChiTiet();">
              <option value="all" ${locTonKhoSPAdmin === "all" ? "selected" : ""}>Mọi tồn kho</option>
              <option value="instock" ${locTonKhoSPAdmin === "instock" ? "selected" : ""}>Còn hàng (&gt;5)</option>
              <option value="low" ${locTonKhoSPAdmin === "low" ? "selected" : ""}>Sắp hết (1–5)</option>
              <option value="out" ${locTonKhoSPAdmin === "out" ? "selected" : ""}>Hết hàng (0)</option>
            </select>
            <select class="search-input" style="min-width:145px;" onchange="sapXepSPAdmin=this.value;trangSPAdmin=1;veBangSanPhamChiTiet();">
              <option value="default" ${sapXepSPAdmin === "default" ? "selected" : ""}>Sắp xếp mặc định</option>
              <option value="stock_asc" ${sapXepSPAdmin === "stock_asc" ? "selected" : ""}>Tồn kho ít → nhiều</option>
              <option value="price_asc" ${sapXepSPAdmin === "price_asc" ? "selected" : ""}>Giá thấp → cao</option>
              <option value="price_desc" ${sapXepSPAdmin === "price_desc" ? "selected" : ""}>Giá cao → thấp</option>
              <option value="sold_desc" ${sapXepSPAdmin === "sold_desc" ? "selected" : ""}>Bán chạy nhất</option>
            </select>
            ${laAdmin ? `<button type="button" class="btn btn-primary btn-sm" onclick="moModalSanPham('')">➕ Thêm sản phẩm</button>` : ""}
          </div>
        </div>

        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Hãng</th>
                <th>Giá bán</th>
                <th>Tồn kho / Đã bán</th>
                <th>${laAdmin ? "Thao tác" : "Tình trạng"}</th>
              </tr>
            </thead>
            <tbody id="tbodySanPhamAdmin"></tbody>
          </table>
        </div>
        <div id="pagerSanPhamAdmin"></div>
      </div>
    </div>
  `;

  veBangSanPhamChiTiet();
}

function veBangSanPhamChiTiet() {
  const tbody = document.getElementById("tbodySanPhamAdmin");
  const pager = document.getElementById("pagerSanPhamAdmin");
  if (!tbody) return;

  const laAdmin = Kho.nguoiDungHienTai?.role === "admin";
  const q = tuKhoaSPAdmin.trim().toLowerCase();

  let ds = Kho.sanPham.filter((sp) => {
    const ton = Math.max(0, Number(sp.stock) || 0);
    const khopHang = locHangSPAdmin === "all" || sp.brand === locHangSPAdmin;
    const khopTon =
      locTonKhoSPAdmin === "all" ||
      (locTonKhoSPAdmin === "instock" && ton > 5) ||
      (locTonKhoSPAdmin === "low" && ton > 0 && ton <= 5) ||
      (locTonKhoSPAdmin === "out" && ton === 0);
    const khopQ =
      !q ||
      String(sp.name || "")
        .toLowerCase()
        .includes(q) ||
      String(sp.brand || "")
        .toLowerCase()
        .includes(q) ||
      String(sp.specs || "")
        .toLowerCase()
        .includes(q) ||
      String(sp.id || "")
        .toLowerCase()
        .includes(q);
    return khopHang && khopTon && khopQ;
  });

  if (sapXepSPAdmin === "stock_asc") {
    ds.sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
  } else if (sapXepSPAdmin === "price_asc") {
    ds.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sapXepSPAdmin === "price_desc") {
    ds.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sapXepSPAdmin === "sold_desc") {
    ds.sort((a, b) => (Number(b.sold) || 0) - (Number(a.sold) || 0));
  }

  const tongTrang = Math.max(1, Math.ceil(ds.length / kichThuocTrangSPAdmin));
  if (trangSPAdmin > tongTrang) trangSPAdmin = tongTrang;
  const start = (trangSPAdmin - 1) * kichThuocTrangSPAdmin;
  const hien = ds.slice(start, start + kichThuocTrangSPAdmin);

  tbody.innerHTML = hien.length
    ? hien
        .map((sp) => {
          const ton = Math.max(0, Number(sp.stock) || 0);
          const daBan = Math.max(0, Number(sp.sold) || 0);
          const badgeTon =
            ton === 0
              ? `<span class="badge badge-danger">Hết hàng (0)</span>`
              : ton <= 5
                ? `<span class="badge badge-warn">Sắp hết (${ton})</span>`
                : `<span class="badge badge-ok">Còn ${ton} máy</span>`;

          return `
            <tr>
              <td>
                <div style="display:flex;align-items:center;gap:10px;">
                  <img src="${escapeHtml(sp.image || _spAnhMacDinh())}" data-brand="${escapeHtml(sp.brand || "")}" onerror="_spXuLyAnhLoi(this)" style="width:46px;height:46px;object-fit:cover;border-radius:8px;border:1px solid #e2e8f0;flex-shrink:0;" />
                  <div>
                    <b>${escapeHtml(sp.name || "")}</b>
                    <div class="muted" style="font-size:0.75rem;">${escapeHtml(sp.specs || "Chưa có cấu hình")}</div>
                    <div class="muted" style="font-size:0.71rem;">Mã: #${escapeHtml(sp.id)}</div>
                  </div>
                </div>
              </td>
              <td><span class="badge badge-info">${escapeHtml(sp.brand || "Khác")}</span></td>
              <td><b style="color:#dc2626;">${dinhDangTien(sp.price || 0)}</b></td>
              <td>
                ${badgeTon}
                <div class="muted" style="font-size:0.75rem;margin-top:3px;">Đã bán: <b>${daBan}</b></div>
              </td>
              <td>
                ${
                  laAdmin
                    ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">
                         <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(sp.id)}" onclick="nhapKhoNhanhTuSP(this.dataset.id)">📥 Nhập kho</button>
                         <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(sp.id)}" onclick="moModalSanPham(this.dataset.id)">Sửa</button>
                         <button type="button" class="btn btn-danger btn-sm" data-id="${escapeHtml(sp.id)}" onclick="xoaSanPham(this.dataset.id)">Xóa</button>
                       </div>`
                    : `<span class="muted" style="font-size:0.8rem;">${ton > 0 ? "Sẵn sàng bán" : "Cần nhập thêm"}</span>`
                }
              </td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="5" style="text-align:center;padding:24px;">Không tìm thấy sản phẩm phù hợp.</td></tr>`;

  if (pager) {
    if (ds.length > kichThuocTrangSPAdmin) {
      const end = Math.min(start + kichThuocTrangSPAdmin, ds.length);
      pager.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:0.84rem;">
          <span class="muted">Hiển thị ${start + 1}–${end} / ${ds.length} sản phẩm</span>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" ${trangSPAdmin <= 1 ? "disabled" : ""} onclick="chuyenTrangSPAdmin(${trangSPAdmin - 1})">‹ Trước</button>
            <b>Trang ${trangSPAdmin}/${tongTrang}</b>
            <button type="button" class="btn btn-outline btn-sm" ${trangSPAdmin >= tongTrang ? "disabled" : ""} onclick="chuyenTrangSPAdmin(${trangSPAdmin + 1})">Sau ›</button>
          </div>
        </div>
      `;
    } else {
      pager.innerHTML = "";
    }
  }
}

function chuyenTrangSPAdmin(p) {
  trangSPAdmin = p;
  veBangSanPhamChiTiet();
}

function nhapKhoNhanhTuSP(spId) {
  if (Kho.nguoiDungHienTai?.role !== "admin") {
    return hienThongBao("Chức năng này chỉ dành cho Quản lý!");
  }
  if (typeof moKhoNhapSanPham === "function") {
    return moKhoNhapSanPham(spId);
  }
  window._spChonSanKho = spId;
  if (typeof chuyenTab === "function") chuyenTab("tabKho");
}

function moModalSanPham(id = "") {
  if (Kho.nguoiDungHienTai?.role !== "admin") {
    return hienThongBao("Chỉ Quản lý mới có quyền thêm/sửa sản phẩm!");
  }
  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);
  const sp = id ? Kho.sanPham.find((x) => String(x.id) === String(id)) : null;

  moModal(
    sp ? `✏️ Sửa sản phẩm: ${escapeHtml(sp.name)}` : "➕ Thêm sản phẩm mới",
    `<form data-id="${sp ? escapeHtml(sp.id) : ""}" onsubmit="luuSanPham(event, this.dataset.id)" style="display:flex;flex-direction:column;gap:11px;">
      <div class="form-group">
        <label>Tên sản phẩm *</label>
        <input id="spTen" required value="${escapeHtml(sp?.name || "")}" placeholder="VD: iPhone 16 Pro Max 256GB" />
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Thương hiệu *</label>
          <input id="spHang" required value="${escapeHtml(sp?.brand || "")}" placeholder="VD: Apple, Samsung, Xiaomi..." />
        </div>
        <div class="form-group">
          <label>Giá bán (VNĐ) *</label>
          <input id="spGia" type="number" min="0" step="1000" required value="${escapeHtml(sp ? sp.price : "")}" />
        </div>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Tồn kho (máy)</label>
          <input id="spTon" type="number" min="0" value="${escapeHtml(sp ? Math.max(0, Number(sp.stock) || 0) : 0)}" />
        </div>
        <div class="form-group">
          <label>Đường dẫn / URL ảnh</label>
          <input id="spAnh" value="${escapeHtml(sp?.image || "")}" placeholder="https://... hoặc img/..." />
        </div>
      </div>
      <div class="form-group">
        <label>Cấu hình tóm tắt *</label>
        <input id="spCauHinh" required value="${escapeHtml(sp?.specs || "")}" placeholder="VD: 6.9&quot; OLED • A18 Pro • RAM 8GB • 256GB" />
      </div>
      <div class="muted" style="font-size:0.78rem;">💡 Mẹo: Khi nhập hàng từ nhà cung cấp, dùng mục <b>Quản lý Kho</b> để lưu phiếu nhập &amp; giá vốn.</div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Hủy</button>
        <button type="submit" class="btn btn-primary">💾 Lưu sản phẩm</button>
      </div>
    </form>`,
  );
}

function luuSanPham(e, id) {
  e.preventDefault();
  if (Kho.nguoiDungHienTai?.role !== "admin") {
    return hienThongBao("Chỉ Quản lý mới có quyền lưu sản phẩm!");
  }
  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);

  const name = document.getElementById("spTen").value.trim();
  const brand = document.getElementById("spHang").value.trim();
  const price = Math.max(
    0,
    Number(document.getElementById("spGia").value) || 0,
  );
  const stock = Math.max(
    0,
    Math.floor(Number(document.getElementById("spTon").value) || 0),
  );
  const image = document.getElementById("spAnh").value.trim();
  const specs = document.getElementById("spCauHinh").value.trim();

  if (!name || !brand || !specs) {
    return hienThongBao("Vui lòng nhập đầy đủ tên, hãng và cấu hình!");
  }

  if (id) {
    const sp = Kho.sanPham.find((x) => String(x.id) === String(id));
    if (!sp) return hienThongBao("Không tìm thấy sản phẩm!");
    sp.name = name;
    sp.brand = brand;
    sp.price = price;
    sp.stock = stock;
    sp.image = image;
    sp.specs = specs;
    hienThongBao(`Đã cập nhật "${name}"!`);
  } else {
    Kho.sanPham.unshift({
      id: Date.now(),
      name,
      brand,
      price,
      stock,
      sold: 0,
      image,
      specs,
    });
    hienThongBao(`Đã thêm "${name}"!`);
  }

  luuDuLieu("tp_products", Kho.sanPham);
  dongModal();
  hienThiBangSanPham();
  if (document.getElementById("luoiSanPham")) hienThiSanPham();
}

function xoaSanPham(id) {
  if (Kho.nguoiDungHienTai?.role !== "admin") {
    return hienThongBao("Chỉ Quản lý mới có quyền xóa sản phẩm!");
  }
  Kho.sanPham = _spMangAnToan("tp_products", Kho.sanPham);
  const sp = Kho.sanPham.find((x) => String(x.id) === String(id));
  if (!sp) return;
  if (!confirm(`Xóa sản phẩm "${sp.name}" khỏi cửa hàng?`)) return;

  Kho.sanPham = Kho.sanPham.filter((x) => String(x.id) !== String(id));
  luuDuLieu("tp_products", Kho.sanPham);
  hienThongBao(`Đã xóa "${sp.name}"!`);
  hienThiBangSanPham();
  if (document.getElementById("luoiSanPham")) hienThiSanPham();
}
