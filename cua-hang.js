// ============================================================
// GIAO DIỆN CỬA HÀNG (SLIDER, FLASH SALE, SP & ĐÁNH GIÁ KHÁCH)
// ============================================================

let slideHienTai = 0;
let boDemSlide = null;
let hangDangChon = "Tất cả";
let tuKhoaTimKiem = "";
let kieuSapXep = "default";
let giayConLaiFS = 2 * 3600 + 44 * 60 + 59;
let diemSaoDangChon = 5;

function khoiTaoTrangChu() {
  if (!document.getElementById("luoiSanPham")) return;
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  Kho.danhGia = docStorage("tp_reviews", Kho.danhGia);

  const artApple = document.getElementById("artBannerApple");
  const artSam = document.getElementById("artBannerSamsung");
  if (artApple)
    artApple.innerHTML = `<img alt="iPhone VN/A" src="${taoAnhDienThoaiSvg("iPhone VN/A", "#881337", "#1f2937", "#fda4af")}" />`;
  if (artSam)
    artSam.innerHTML = `<img alt="Galaxy AI" src="${taoAnhDienThoaiSvg("Galaxy AI", "#065f46", "#0f172a", "#6ee7b7")}" />`;

  veHeroSlider();
  batLaiSlider();
  veThanhLocHang();
  hienThiFlashSale();
  hienThiSanPham();
  batDemNguocFlashSale();
}

function veHeroSlider() {
  const wrap = document.getElementById("heroSlidesWrap");
  const dots = document.getElementById("heroDots");
  if (!wrap || !dots) return;
  const s = SLIDE_BANNER[slideHienTai];

  wrap.innerHTML = `
    <div class="hero-slide" style="background:${s.bg};">
      <div class="hero-copy">
        <span class="hero-badge">${escapeHtml(s.badge)}</span>
        <h1>${escapeHtml(s.title)}</h1>
        <p>${escapeHtml(s.desc)}</p>
        <button type="button" class="btn hero-cta-btn" onclick="locTheoHang('${escapeHtml(s.brand)}', true)">${escapeHtml(s.btn)}</button>
      </div>
      <div class="hero-visual">
        <div class="hero-showcase">
          <img src="${s.img}" alt="${escapeHtml(s.title)}" data-brand="${escapeHtml(s.brand)}" onerror="xuLyLoiAnh(this)" />
          <span class="hero-float-chip">${escapeHtml(s.tag)}</span>
        </div>
      </div>
    </div>
  `;

  dots.innerHTML = SLIDE_BANNER.map(
    (_, i) =>
      `<button type="button" class="slider-dot ${i === slideHienTai ? "active" : ""}" aria-label="Slide ${i + 1}" onclick="chonSlide(${i})"></button>`,
  ).join("");
}

function chuyenSlide(buoc) {
  slideHienTai =
    (slideHienTai + buoc + SLIDE_BANNER.length) % SLIDE_BANNER.length;
  veHeroSlider();
}
function chonSlide(idx) {
  slideHienTai = idx;
  veHeroSlider();
}
function batLaiSlider() {
  tamDungSlider();
  boDemSlide = setInterval(() => chuyenSlide(1), 5000);
}
function tamDungSlider() {
  if (boDemSlide) {
    clearInterval(boDemSlide);
    boDemSlide = null;
  }
}

function batDemNguocFlashSale() {
  const hEl = document.getElementById("fsGio"),
    mEl = document.getElementById("fsPhut"),
    sEl = document.getElementById("fsGiay");
  if (!hEl || !mEl || !sEl) return;
  setInterval(() => {
    giayConLaiFS = giayConLaiFS > 0 ? giayConLaiFS - 1 : 3 * 3600;
    hEl.textContent = String(Math.floor(giayConLaiFS / 3600)).padStart(2, "0");
    mEl.textContent = String(Math.floor((giayConLaiFS % 3600) / 60)).padStart(
      2,
      "0",
    );
    sEl.textContent = String(giayConLaiFS % 60).padStart(2, "0");
  }, 1000);
}

function veThanhLocHang() {
  const khung = document.getElementById("thanhLocHang");
  if (!khung) return;
  const cacHang = ["Tất cả", "Apple", "Samsung", "Xiaomi", "OPPO"];
  const icon = {
    "Tất cả": "🔥 Tất cả hãng",
    Apple: "🍎 Apple",
    Samsung: "📱 Samsung",
    Xiaomi: "⚡ Xiaomi",
    OPPO: "✨ OPPO",
  };
  khung.innerHTML = cacHang
    .map(
      (h) =>
        `<button type="button" class="brand-pill ${hangDangChon === h ? "active" : ""}" onclick="locTheoHang('${h}', false)">${icon[h]}</button>`,
    )
    .join("");
}

function locTheoHang(hang, cuonXuong) {
  hangDangChon = hang;
  veThanhLocHang();
  hienThiSanPham();
  if (cuonXuong)
    document
      .getElementById("khuVucSanPham")
      ?.scrollIntoView({ behavior: "smooth" });
}

function capNhatTimKiem(val) {
  tuKhoaTimKiem = val;
  hienThiSanPham();
}
function timKiemHeader(e) {
  e.preventDefault();
  hienThiSanPham();
  document
    .getElementById("khuVucSanPham")
    ?.scrollIntoView({ behavior: "smooth" });
}
function capNhatSapXep(val) {
  kieuSapXep = val;
  hienThiSanPham();
}

function taoTheSanPhamHtml(sp, laFlash = false) {
  const ton = Math.max(0, Number(sp.stock) || 0);
  const giaBan = Number(sp.price) || 0;
  const giaCu = Number(sp.oldPrice) || 0;
  const giam =
    Number(sp.discount) ||
    (giaCu > giaBan ? Math.round(((giaCu - giaBan) / giaCu) * 100) : 0);
  const anh = escapeHtml(sp.image || ANH_MAC_DINH);
  const idSafe = escapeHtml(sp.id);
  const rv = tinhThongKeDanhGiaSP(sp.id);

  const chipTon =
    ton <= 0
      ? `<span class="stock-chip out">Hết hàng</span>`
      : ton <= 5
        ? `<span class="stock-chip low">Còn ${ton} máy</span>`
        : `<span class="stock-chip">Còn ${ton}</span>`;

  const sold = Math.max(0, Number(sp.sold) || 0);
  const quota = Math.max(sold + 1, Number(sp.quota) || 10);
  const pct = Math.min(100, Math.round((sold / quota) * 100));

  return `
    <article class="product-card">
      ${giam > 0 ? `<span class="discount-badge">-${giam}%</span>` : ""}
      ${chipTon}
      <div class="product-img-wrap" data-id="${idSafe}" onclick="xemChiTietSP(this.dataset.id)">
        <img src="${anh}" alt="${escapeHtml(sp.name)}" data-brand="${escapeHtml(sp.brand)}" onerror="xuLyLoiAnh(this)" />
      </div>
      <div class="product-brand">${escapeHtml(sp.brand || "Chính hãng")}</div>
      <h3 class="product-name" data-id="${idSafe}" onclick="xemChiTietSP(this.dataset.id)">${escapeHtml(sp.name)}</h3>
      <div class="product-rating">
        ${rv.count ? `<span>${taoChuoiSao(rv.avg)}</span> <span class="muted-cnt">${rv.avg} (${rv.count})</span>` : `<span class="muted-cnt">Chưa có đánh giá</span>`}
      </div>
      <div class="product-price-row">
        <span class="price-now">${dinhDangTien(giaBan)}</span>
        ${giaCu > giaBan ? `<span class="price-old">${dinhDangTien(giaCu)}</span>` : ""}
      </div>
      ${laFlash ? `<div class="flash-progress"><div class="flash-progress-fill" style="width:${pct}%;"></div><span>🔥 Đã bán ${sold}/${quota}</span></div>` : ""}
      <div class="product-actions">
        <button type="button" class="btn btn-outline btn-sm" ${ton <= 0 ? "disabled" : ""} data-id="${idSafe}" onclick="themVaoGio(this.dataset.id)">🛒 Thêm giỏ</button>
        <button type="button" class="btn btn-primary btn-sm" ${ton <= 0 ? "disabled" : ""} data-id="${idSafe}" onclick="muaNgay(this.dataset.id)">Mua ngay</button>
      </div>
    </article>
  `;
}

function hienThiFlashSale() {
  const luoi = document.getElementById("luoiFlashSale");
  if (!luoi) return;
  const ds = Kho.sanPham.filter((sp) => sp.flashSale).slice(0, 4);
  const hien = ds.length ? ds : Kho.sanPham.slice(0, 4);
  luoi.innerHTML = hien.map((sp) => taoTheSanPhamHtml(sp, true)).join("");
}

function hienThiSanPham() {
  const luoi = document.getElementById("luoiSanPham");
  const demEl = document.getElementById("demSanPham");
  if (!luoi) return;

  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  Kho.danhGia = docStorage("tp_reviews", Kho.danhGia);
  const q = tuKhoaTimKiem.trim().toLowerCase();
  let ds = Kho.sanPham.filter((sp) => {
    const khopHang =
      hangDangChon === "Tất cả" ||
      String(sp.brand).toLowerCase() === hangDangChon.toLowerCase();
    const khopTen =
      !q ||
      String(sp.name).toLowerCase().includes(q) ||
      String(sp.brand).toLowerCase().includes(q);
    return khopHang && khopTen;
  });

  if (kieuSapXep === "price-asc")
    ds.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  else if (kieuSapXep === "price-desc")
    ds.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  else if (kieuSapXep === "discount")
    ds.sort((a, b) => (Number(b.discount) || 0) - (Number(a.discount) || 0));

  if (demEl) demEl.textContent = `${ds.length} sản phẩm`;
  luoi.innerHTML = ds.length
    ? ds.map((sp) => taoTheSanPhamHtml(sp, false)).join("")
    : `<div class="muted" style="grid-column:1/-1;text-align:center;padding:34px;background:#fff;border-radius:12px;">Không tìm thấy sản phẩm phù hợp.</div>`;
}

function xemChiTietSP(spId) {
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  const sp = Kho.sanPham.find((x) => String(x.id) === String(spId));
  if (!sp) return;
  const ton = Math.max(0, Number(sp.stock) || 0);
  const rv = tinhThongKeDanhGiaSP(sp.id);

  moModal(
    escapeHtml(sp.name),
    `<div style="display:grid;grid-template-columns:170px 1fr;gap:16px;align-items:center;">
      <div style="background:#f8fafc;border-radius:12px;padding:12px;text-align:center;border:1px solid #e2e8f0;">
        <img src="${escapeHtml(sp.image || ANH_MAC_DINH)}" data-brand="${escapeHtml(sp.brand)}" onerror="xuLyLoiAnh(this)" style="max-width:100%;max-height:180px;object-fit:contain;" />
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div class="muted">Hãng: <b>${escapeHtml(sp.brand || "Chính hãng")}</b> • Tồn kho: <b>${ton} máy</b></div>
        <div class="product-rating">${rv.count ? `<span>${taoChuoiSao(rv.avg)}</span> <span class="muted-cnt">${rv.avg}/5 (${rv.count} đánh giá đã duyệt)</span>` : `<span class="muted-cnt">Chưa có đánh giá nào được duyệt</span>`}</div>
        <div style="font-size:1.35rem;font-weight:800;color:#dc2626;">${dinhDangTien(sp.price)}</div>
        ${sp.oldPrice > sp.price ? `<div class="muted" style="text-decoration:line-through;">${dinhDangTien(sp.oldPrice)}</div>` : ""}
        <p style="margin:2px 0 0;font-size:0.88rem;color:#334155;">${escapeHtml(sp.desc || "Sản phẩm chính hãng VN/A, bảo hành 12 tháng.")}</p>
      </div>
    </div>

    <div style="border-top:1px solid #e2e8f0;padding-top:12px;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <b style="font-size:0.95rem;">⭐ Đánh giá từ khách hàng (${rv.count})</b>
        <button type="button" class="btn btn-outline btn-sm" data-id="${escapeHtml(sp.id)}" onclick="moModalDanhGiaSP(this.dataset.id, '')">✍️ Viết đánh giá</button>
      </div>
      <div class="review-list-store">
        ${
          rv.list.length
            ? rv.list
                .map(
                  (r) => `
          <div class="review-item-store">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <b>${escapeHtml(r.customerName)}</b>
              <span style="color:#f59e0b;font-weight:800;">${taoChuoiSao(r.rating)}</span>
            </div>
            <div style="margin-top:4px;color:#334155;">${escapeHtml(r.comment)}</div>
            <div class="muted" style="font-size:0.74rem;margin-top:3px;">${escapeHtml(r.time)}${r.orderCode ? ` • Đơn ${escapeHtml(r.orderCode)}` : ""}</div>
            ${r.adminReply ? `<div class="review-reply-store"><b>TechPhone phản hồi:</b> ${escapeHtml(r.adminReply)}</div>` : ""}
          </div>
        `,
                )
                .join("")
            : `<div class="muted" style="font-size:0.84rem;">Hãy là người đầu tiên đánh giá sản phẩm này!</div>`
        }
      </div>
    </div>`,
    `<button type="button" class="btn btn-outline" onclick="dongModal()">Đóng</button>
     <button type="button" class="btn btn-primary" ${ton <= 0 ? "disabled" : ""} data-id="${escapeHtml(sp.id)}" onclick="themVaoGio(this.dataset.id); dongModal();">🛒 Thêm vào giỏ</button>`,
    true,
  );
}

function moModalDanhGiaSP(spId, orderCode = "") {
  if (!Kho.nguoiDungHienTai) {
    hienThongBao("Vui lòng đăng nhập để gửi đánh giá sản phẩm!");
    return typeof moModalDangNhap === "function" ? moModalDangNhap() : null;
  }
  const sp = Kho.sanPham.find((x) => String(x.id) === String(spId));
  if (!sp) return hienThongBao("Không tìm thấy sản phẩm!");
  diemSaoDangChon = 5;

  moModal(
    `⭐ Đánh giá: ${escapeHtml(sp.name)}`,
    `<form onsubmit="guiDanhGiaSP(event, '${escapeHtml(sp.id)}', '${escapeHtml(orderCode)}')" style="display:flex;flex-direction:column;gap:12px;">
      <div>
        <div style="font-size:0.86rem;font-weight:700;margin-bottom:5px;">Chọn số sao:</div>
        <div class="star-picker" id="boChonSao">
          ${[1, 2, 3, 4, 5].map((s) => `<button type="button" class="star-pick-btn active" data-star="${s}" onclick="chonSaoDanhGia(${s})">★</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label>Nhận xét của bạn *</label>
        <textarea id="oNoiDungDanhGia" rows="3" required minlength="5" placeholder="Chia sẻ trải nghiệm thực tế về sản phẩm (tối thiểu 5 ký tự)..." style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;font-family:inherit;font-size:0.9rem;"></textarea>
      </div>
      <div class="muted" style="font-size:0.79rem;">Đánh giá sẽ được cửa hàng duyệt trước khi hiển thị công khai.</div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" data-id="${escapeHtml(sp.id)}" onclick="xemChiTietSP(this.dataset.id)">Quay lại</button>
        <button type="submit" class="btn btn-primary">Gửi đánh giá</button>
      </div>
    </form>`,
  );
}

function chonSaoDanhGia(soSao) {
  diemSaoDangChon = Number(soSao) || 5;
  document.querySelectorAll("#boChonSao .star-pick-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.star) <= diemSaoDangChon);
  });
}

function guiDanhGiaSP(e, spId, orderCode) {
  e.preventDefault();
  const user = Kho.nguoiDungHienTai;
  const sp = Kho.sanPham.find((x) => String(x.id) === String(spId));
  const comment = (
    document.getElementById("oNoiDungDanhGia")?.value || ""
  ).trim();
  if (!user || !sp || comment.length < 5)
    return hienThongBao("Vui lòng nhập nhận xét tối thiểu 5 ký tự!");

  Kho.danhGia = docStorage("tp_reviews", []);
  Kho.danhGia.unshift({
    id: Date.now(),
    productId: sp.id,
    productName: sp.name,
    orderCode: orderCode || "",
    username: user.username,
    customerName: user.fullname,
    rating: diemSaoDangChon,
    comment,
    time: new Date().toLocaleString("vi-VN"),
    status: "pending",
    adminReply: "",
    replyTime: "",
  });
  luuDuLieu("tp_reviews", Kho.danhGia);
  hienThongBao("Đã gửi đánh giá! Cảm ơn bạn — cửa hàng sẽ sớm kiểm duyệt.");
  xemChiTietSP(sp.id);
}

document.addEventListener("DOMContentLoaded", khoiTaoTrangChu);
