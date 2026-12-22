const DANH_SACH_SLIDE = [
  {
    badge: "🔥 SIÊU PHẨM 2026",
    title: "iPhone 16 Pro Max Titan",
    desc: "Thu cũ đổi mới trợ giá đến 3.000.000₫ • Trả góp 0% không cần trả trước.",
    btnText: "Xem ngay iPhone",
    brand: "Apple",
    bg: "linear-gradient(120deg, #0f172a 0%, #1e3a8a 60%, #2563eb 100%)",
    img: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500",
  },
  {
    badge: "⚡ QUYỀN NĂNG AI",
    title: "Samsung Galaxy S25 Ultra",
    desc: "Tặng kèm củ sạc 45W chính hãng + Giảm thêm 1.500.000₫ khi thanh toán online.",
    btnText: "Khám phá Samsung",
    brand: "Samsung",
    bg: "linear-gradient(120deg, #1e1b4b 0%, #4338ca 60%, #0ea5e9 100%)",
    img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500",
  },
  {
    badge: "📸 CAMERA LEICA ĐỈNH CAO",
    title: "Xiaomi 15 Pro 512GB",
    desc: "Sạc siêu nhanh 90W • Bảo hành rơi vỡ màn hình 12 tháng miễn phí.",
    btnText: "Săn deal Xiaomi",
    brand: "Xiaomi",
    bg: "linear-gradient(120deg, #7c2d12 0%, #ea580c 60%, #f59e0b 100%)",
    img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500",
  },
];

let viTriSlide = 0;
let boDemSlide = null;

function khoiTaoTrangChuPro() {
  taoSliderQuangCao();
  batDauTuDongChaySlide();
  hienThiFlashSale();
  hienThiKhoVoucherTrangChu();
  batDauDemNguocFlashSale();
}

// --- 1. SLIDER QUẢNG CÁO TRÁI / PHẢI ---
function taoSliderQuangCao() {
  const track = document.getElementById("sliderTrack");
  const dots = document.getElementById("sliderDots");
  if (!track || !dots) return;

  track.innerHTML = DANH_SACH_SLIDE.map(
    (s) => `
    <div class="slide-item" style="background:${s.bg}">
      <div class="slide-text">
        <span class="slide-badge">${s.badge}</span>
        <h2>${s.title}</h2>
        <p>${s.desc}</p>
        <button class="btn btn-light" onclick="locNhanhTheoHang('${s.brand}')">${s.btnText} →</button>
      </div>
      <div class="slide-visual">
        <img src="${s.img}" onerror="this.src='${ANH_MAC_DINH}'" alt="${s.title}" />
      </div>
    </div>
  `,
  ).join("");

  dots.innerHTML = DANH_SACH_SLIDE.map(
    (_, idx) =>
      `<span class="slider-dot ${idx === 0 ? "active" : ""}" onclick="nhayDenSlide(${idx})"></span>`,
  ).join("");
}

function chuyenSlide(buoc) {
  viTriSlide =
    (viTriSlide + buoc + DANH_SACH_SLIDE.length) % DANH_SACH_SLIDE.length;
  capNhatGiaoDienSlide();
  batDauTuDongChaySlide();
}

function nhayDenSlide(idx) {
  viTriSlide = idx;
  capNhatGiaoDienSlide();
  batDauTuDongChaySlide();
}

function capNhatGiaoDienSlide() {
  const track = document.getElementById("sliderTrack");
  if (!track) return;
  track.style.transform = `translateX(-${viTriSlide * 100}%)`;
  document.querySelectorAll(".slider-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === viTriSlide);
  });
}

function batDauTuDongChaySlide() {
  clearInterval(boDemSlide);
  boDemSlide = setInterval(() => {
    viTriSlide = (viTriSlide + 1) % DANH_SACH_SLIDE.length;
    capNhatGiaoDienSlide();
  }, 4500);
}

// --- 2. FLASH SALE & ĐỒNG HỒ ĐẾM NGƯỢC ---
function batDauDemNguocFlashSale() {
  let giayConLai = 2 * 3600 + 45 * 60 + 30; // 02:45:30
  const capNhat = () => {
    const h = String(Math.floor(giayConLai / 3600)).padStart(2, "0");
    const m = String(Math.floor((giayConLai % 3600) / 60)).padStart(2, "0");
    const s = String(giayConLai % 60).padStart(2, "0");
    const elH = document.getElementById("fsGio");
    const elM = document.getElementById("fsPhut");
    const elS = document.getElementById("fsGiay");
    if (elH) elH.textContent = h;
    if (elM) elM.textContent = m;
    if (elS) elS.textContent = s;
    giayConLai = giayConLai > 0 ? giayConLai - 1 : 3600 * 3;
  };
  capNhat();
  setInterval(capNhat, 1000);
}

function hienThiFlashSale() {
  const container = document.getElementById("luoiFlashSale");
  if (!container) return;

  const dsDeal = Kho.sanPham.slice(0, 4);
  container.innerHTML = dsDeal
    .map((sp, i) => {
      const phanTramGiam = [15, 18, 22, 14][i % 4];
      const giaGoc =
        Math.round(sp.price / (1 - phanTramGiam / 100) / 10000) * 10000;
      const daBan = [18, 14, 23, 9][i % 4];
      const tongSuat = 25;
      const tiLe = Math.min(95, Math.round((daBan / tongSuat) * 100));

      return `
      <div class="flash-card">
        <span class="discount-ribbon">-${phanTramGiam}%</span>
        <div class="flash-img" onclick="moChiTietSanPham(${sp.id})">
          <img src="${sp.image || ANH_MAC_DINH}" onerror="this.src='${ANH_MAC_DINH}'" alt="${sp.name}" />
        </div>
        <div class="flash-name" onclick="moChiTietSanPham(${sp.id})">${sp.name}</div>
        <div class="flash-price-row">
          <span class="price-now">${dinhDangTien(sp.price)}</span>
          <span class="price-old">${dinhDangTien(giaGoc)}</span>
        </div>
        <div class="sold-bar">
          <div class="sold-fill" style="width:${tiLe}%"></div>
          <span>🔥 Đã bán ${daBan}/${tongSuat} suất</span>
        </div>
        <button class="btn btn-danger full-width btn-sm mt-10" onclick="themVaoGio(${sp.id})" ${sp.stock <= 0 ? "disabled" : ""}>
          ${sp.stock > 0 ? "⚡ Mua giá sốc" : "Hết suất"}
        </button>
      </div>
    `;
    })
    .join("");
}

// --- 3. KHO VOUCHER LƯU NHANH ---
function hienThiKhoVoucherTrangChu() {
  const el = document.getElementById("danhSachVoucherHot");
  if (!el) return;

  el.innerHTML = Kho.maGiamGia
    .map(
      (v) => `
    <div class="voucher-ticket">
      <div class="voucher-left">
        <span class="voucher-tag">DEAL HỜI</span>
        <h4>${v.code}</h4>
        <p>Giảm ${v.type === "percent" ? v.value + "% toàn bộ đơn" : dinhDangTien(v.value) + " trực tiếp"}</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="luuVaApDungMa('${v.code}')">Dùng ngay</button>
    </div>
  `,
    )
    .join("");
}

function luuVaApDungMa(code) {
  const found = Kho.maGiamGia.find((v) => v.code === code);
  if (!found) return;
  Kho.maDangApDung = found;
  const input = document.getElementById("nhapMaGiamGia");
  if (input) input.value = code;
  hienThongBao(`Đã lưu mã ${code}! Tự động giảm khi mở giỏ hàng.`);
}

// --- 4. LỌC NHANH THEO HÃNG TỪ BANNER / THANH THƯƠNG HIỆU ---
function locNhanhTheoHang(hang) {
  const select = document.getElementById("locHang");
  if (select) select.value = hang;
  hienThiSanPham();

  document.querySelectorAll(".brand-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.brand === hang);
  });

  const khuVucSP = document.getElementById("khuVucDanhSachSP");
  if (khuVucSP) khuVucSP.scrollIntoView({ behavior: "smooth", block: "start" });
}
