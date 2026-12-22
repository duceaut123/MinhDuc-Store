// ============================================================
// DỮ LIỆU MẪU, ĐỒNG BỘ KHO, ĐÁNH GIÁ & MODAL HỦY ĐƠN DÙNG CHUNG
// ============================================================

const ANH_MAC_DINH = taoAnhDienThoaiSvg(
  "TechPhone",
  "#1e293b",
  "#0f172a",
  "#38bdf8",
);

// Tồn kho mẫu khớp chính xác với tổng nhập trong LICH_SU_KHO_MAU bên dưới (tổng 104 máy)
const SAN_PHAM_MAC_DINH = [
  {
    id: 1,
    name: "iPhone 16 Pro Max 256GB Titan",
    brand: "Apple",
    price: 32990000,
    oldPrice: 38990000,
    discount: 15,
    stock: 18,
    lastImportPrice: 27500000,
    supplier: "FPT Synnex (Apple VN)",
    flashSale: true,
    sold: 8,
    quota: 10,
    desc: "Chip A18 Pro, camera tele 5x, khung Titan sa mạc siêu nhẹ.",
    image: taoAnhDienThoaiSvg("iPhone 16 PM", "#44403c", "#1c1917", "#f59e0b"),
  },
  {
    id: 2,
    name: "Samsung Galaxy S24 Ultra 5G",
    brand: "Samsung",
    price: 24590000,
    oldPrice: 29990000,
    discount: 18,
    stock: 14,
    lastImportPrice: 20200000,
    supplier: "Samsung Vina",
    flashSale: true,
    sold: 6,
    quota: 10,
    desc: "Galaxy AI dịch trực tiếp, bút S Pen tích hợp, camera 200MP.",
    image: taoAnhDienThoaiSvg("S24 Ultra", "#1e3a8a", "#0f172a", "#60a5fa"),
  },
  {
    id: 3,
    name: "Xiaomi 14 Ultra 5G Leica",
    brand: "Xiaomi",
    price: 22990000,
    oldPrice: 29490000,
    discount: 22,
    stock: 9,
    lastImportPrice: 18800000,
    supplier: "Digiworld (Xiaomi / OPPO)",
    flashSale: true,
    sold: 7,
    quota: 10,
    desc: "Ống kính Leica Summilux, cảm biến 1 inch, sạc nhanh 90W.",
    image: taoAnhDienThoaiSvg("Xiaomi 14U", "#7c2d12", "#1c1917", "#fb923c"),
  },
  {
    id: 4,
    name: "iPhone 15 128GB Chính Hãng VN/A",
    brand: "Apple",
    price: 18990000,
    oldPrice: 22090000,
    discount: 14,
    stock: 22,
    lastImportPrice: 15900000,
    supplier: "FPT Synnex (Apple VN)",
    flashSale: true,
    sold: 9,
    quota: 12,
    desc: "Dynamic Island, cổng USB-C, camera chính 48MP sắc nét.",
    image: taoAnhDienThoaiSvg("iPhone 15", "#0c4a6e", "#1e293b", "#7dd3fc"),
  },
  {
    id: 5,
    name: "Samsung Galaxy Z Flip6 256GB",
    brand: "Samsung",
    price: 23490000,
    oldPrice: 28990000,
    discount: 19,
    stock: 7,
    lastImportPrice: 19300000,
    supplier: "Samsung Vina",
    flashSale: false,
    sold: 2,
    quota: 10,
    desc: "Màn hình gập siêu gọn, Galaxy AI, bản lề bền bỉ.",
    image: taoAnhDienThoaiSvg("Z Flip6", "#065f46", "#0f172a", "#34d399"),
  },
  {
    id: 6,
    name: "OPPO Find X8 5G 256GB",
    brand: "OPPO",
    price: 21490000,
    oldPrice: 22990000,
    discount: 7,
    stock: 5,
    lastImportPrice: 17900000,
    supplier: "Digiworld (Xiaomi / OPPO)",
    flashSale: false,
    sold: 1,
    quota: 10,
    desc: "Camera Hasselblad, pin silicon-carbon 5630mAh, sạc 80W.",
    image: taoAnhDienThoaiSvg("Find X8", "#115e59", "#0f172a", "#2dd4bf"),
  },
  {
    id: 7,
    name: "Xiaomi Redmi Note 14 Pro 5G",
    brand: "Xiaomi",
    price: 8990000,
    oldPrice: 10490000,
    discount: 14,
    stock: 26,
    lastImportPrice: 7300000,
    supplier: "Digiworld (Xiaomi / OPPO)",
    flashSale: false,
    sold: 4,
    quota: 10,
    desc: "Màn AMOLED 120Hz, kháng nước bền bỉ, pin lớn 5500mAh.",
    image: taoAnhDienThoaiSvg("Note 14 Pro", "#312e81", "#0f172a", "#a78bfa"),
  },
  {
    id: 8,
    name: "OPPO Reno12 F 5G 256GB",
    brand: "OPPO",
    price: 8490000,
    oldPrice: 9490000,
    discount: 11,
    stock: 3,
    lastImportPrice: 6950000,
    supplier: "Digiworld (Xiaomi / OPPO)",
    flashSale: false,
    sold: 3,
    quota: 10,
    desc: "Thiết kế vòng sáng Halo, AI xóa vật thể cực mượt.",
    image: taoAnhDienThoaiSvg("Reno12 F", "#831843", "#1e1b4b", "#f472b6"),
  },
];

const TAI_KHOAN_MAC_DINH = [
  {
    id: 1,
    username: "admin",
    password: "123456",
    fullname: "Quản Trị Viên",
    email: "admin@techphone.vn",
    phone: "0900000001",
    role: "admin",
    locked: false,
    note: "",
    createdAt: "2026-01-01",
  },
  {
    id: 2,
    username: "staff",
    password: "123456",
    fullname: "Nhân Viên Bán Hàng",
    email: "staff@techphone.vn",
    phone: "0900000002",
    role: "staff",
    locked: false,
    note: "",
    createdAt: "2026-02-10",
  },
  {
    id: 3,
    username: "khach",
    password: "123456",
    fullname: "Nguyễn Văn A",
    email: "khach@gmail.com",
    phone: "0988123456",
    role: "customer",
    locked: false,
    address: "Hà Nội",
    note: "Khách quen hay săn Flash Sale",
    createdAt: "2026-06-15",
  },
];

const VOUCHER_MAC_DINH = [
  {
    id: 1,
    code: "SALE10",
    type: "percent",
    value: 10,
    maxDiscount: 1500000,
    minOrder: 5000000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    quantity: 100,
    used: 18,
    active: true,
    showInCart: true,
    desc: "Siêu sale cuối năm giảm 10% (tối đa 1,5tr)",
  },
  {
    id: 2,
    code: "TECH500",
    type: "fixed",
    value: 500000,
    maxDiscount: 500000,
    minOrder: 10000000,
    startDate: "2026-12-01",
    endDate: "2027-03-31",
    quantity: 50,
    used: 12,
    active: true,
    showInCart: true,
    desc: "Giảm thẳng 500.000đ cho đơn từ 10 triệu",
  },
  {
    id: 3,
    code: "MINI200",
    type: "fixed",
    value: 200000,
    maxDiscount: 200000,
    minOrder: 3000000,
    startDate: "2026-01-01",
    endDate: "2027-06-30",
    quantity: 200,
    used: 5,
    active: true,
    showInCart: true,
    desc: "Giảm 200.000đ cho đơn từ 3 triệu",
  },
  {
    id: 4,
    code: "TET2027",
    type: "percent",
    value: 15,
    maxDiscount: 2000000,
    minOrder: 8000000,
    startDate: "2027-01-15",
    endDate: "2027-02-28",
    quantity: 80,
    used: 0,
    active: true,
    showInCart: false,
    desc: "Ưu đãi Tết 2027 sắp mở bán",
  },
  {
    id: 5,
    code: "VIPFULL",
    type: "fixed",
    value: 1000000,
    maxDiscount: 1000000,
    minOrder: 15000000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    quantity: 10,
    used: 10,
    active: true,
    showInCart: false,
    desc: "Mã VIP đã hết lượt sử dụng",
  },
  {
    id: 6,
    code: "BLACKFRI",
    type: "percent",
    value: 20,
    maxDiscount: 3000000,
    minOrder: 5000000,
    startDate: "2026-11-20",
    endDate: "2026-11-30",
    quantity: 40,
    used: 40,
    active: true,
    showInCart: false,
    desc: "Sự kiện Black Friday đã kết thúc",
  },
];

const NCC_MAC_DINH = [
  {
    id: 1,
    name: "FPT Synnex (Apple VN)",
    phone: "02873006666",
    address: "TP. Hồ Chí Minh",
  },
  { id: 2, name: "Samsung Vina", phone: "1800588889", address: "Hà Nội" },
  {
    id: 3,
    name: "Digiworld (Xiaomi / OPPO)",
    phone: "02839290059",
    address: "TP. Hồ Chí Minh",
  },
];

const LICH_SU_KHO_MAU = [
  {
    id: 101,
    code: "PN100001",
    time: "10/12/2026, 09:15:00",
    type: "import",
    productId: 1,
    productName: "iPhone 16 Pro Max 256GB Titan",
    supplier: "FPT Synnex (Apple VN)",
    qty: 18,
    unitPrice: 27500000,
    total: 495000000,
    staff: "Quản Trị Viên",
    note: "Nhập lô đầu kỳ",
  },
  {
    id: 102,
    code: "PN100001",
    time: "10/12/2026, 09:15:00",
    type: "import",
    productId: 4,
    productName: "iPhone 15 128GB Chính Hãng VN/A",
    supplier: "FPT Synnex (Apple VN)",
    qty: 22,
    unitPrice: 15900000,
    total: 349800000,
    staff: "Quản Trị Viên",
    note: "Nhập lô đầu kỳ",
  },
  {
    id: 103,
    code: "PN100002",
    time: "14/12/2026, 14:30:00",
    type: "import",
    productId: 2,
    productName: "Samsung Galaxy S24 Ultra 5G",
    supplier: "Samsung Vina",
    qty: 14,
    unitPrice: 20200000,
    total: 282800000,
    staff: "Quản Trị Viên",
    note: "Nhập lô Flash Sale",
  },
  {
    id: 104,
    code: "PN100002",
    time: "14/12/2026, 14:30:00",
    type: "import",
    productId: 5,
    productName: "Samsung Galaxy Z Flip6 256GB",
    supplier: "Samsung Vina",
    qty: 7,
    unitPrice: 19300000,
    total: 135100000,
    staff: "Quản Trị Viên",
    note: "Nhập lô Flash Sale",
  },
  {
    id: 105,
    code: "PN100003",
    time: "16/12/2026, 10:05:00",
    type: "import",
    productId: 3,
    productName: "Xiaomi 14 Ultra 5G Leica",
    supplier: "Digiworld (Xiaomi / OPPO)",
    qty: 9,
    unitPrice: 18800000,
    total: 169200000,
    staff: "Quản Trị Viên",
    note: "Nhập lô cuối năm",
  },
  {
    id: 106,
    code: "PN100003",
    time: "16/12/2026, 10:05:00",
    type: "import",
    productId: 6,
    productName: "OPPO Find X8 5G 256GB",
    supplier: "Digiworld (Xiaomi / OPPO)",
    qty: 5,
    unitPrice: 17900000,
    total: 89500000,
    staff: "Quản Trị Viên",
    note: "Nhập lô cuối năm",
  },
  {
    id: 107,
    code: "PN100003",
    time: "16/12/2026, 10:05:00",
    type: "import",
    productId: 7,
    productName: "Xiaomi Redmi Note 14 Pro 5G",
    supplier: "Digiworld (Xiaomi / OPPO)",
    qty: 26,
    unitPrice: 7300000,
    total: 189800000,
    staff: "Quản Trị Viên",
    note: "Nhập lô cuối năm",
  },
  {
    id: 108,
    code: "PN100003",
    time: "16/12/2026, 10:05:00",
    type: "import",
    productId: 8,
    productName: "OPPO Reno12 F 5G 256GB",
    supplier: "Digiworld (Xiaomi / OPPO)",
    qty: 3,
    unitPrice: 6950000,
    total: 20850000,
    staff: "Quản Trị Viên",
    note: "Nhập lô cuối năm",
  },
];

const DANH_GIA_MAC_DINH = [
  {
    id: 201,
    productId: 1,
    productName: "iPhone 16 Pro Max 256GB Titan",
    orderCode: "DHMAU01",
    username: "khach",
    customerName: "Nguyễn Văn A",
    rating: 5,
    comment:
      "Máy nguyên seal VN/A, giao nhanh trong 2 tiếng, camera zoom 5x cực nét!",
    time: "18/12/2026, 15:20:00",
    status: "approved",
    adminReply: "Cảm ơn anh đã tin tưởng TechPhone Store!",
    replyTime: "18/12/2026, 16:00:00",
  },
  {
    id: 202,
    productId: 2,
    productName: "Samsung Galaxy S24 Ultra 5G",
    orderCode: "DHMAU02",
    username: "khach",
    customerName: "Nguyễn Văn A",
    rating: 4,
    comment: "Màn hình đẹp, bút S Pen rất tiện, pin dùng trọn 1 ngày.",
    time: "19/12/2026, 09:40:00",
    status: "approved",
    adminReply: "",
    replyTime: "",
  },
  {
    id: 203,
    productId: 3,
    productName: "Xiaomi 14 Ultra 5G Leica",
    orderCode: "",
    username: "khach",
    customerName: "Nguyễn Văn A",
    rating: 5,
    comment: "Chụp ảnh màu Leica rất thích, sạc 90W siêu nhanh.",
    time: "21/12/2026, 20:10:00",
    status: "pending",
    adminReply: "",
    replyTime: "",
  },
];

const SLIDE_BANNER = [
  {
    badge: "🔥 SIÊU PHẨM 2026",
    title: "iPhone 16 Pro Max Titan",
    desc: "Thu cũ đổi mới trợ giá đến 3.000.000đ • Trả góp 0% không cần trả trước.",
    btn: "Xem ngay iPhone →",
    brand: "Apple",
    bg: "linear-gradient(135deg, #0b192c 0%, #1d4ed8 62%, #2563eb 100%)",
    tag: "Giảm tới 6.000.000đ",
    img: taoAnhDienThoaiSvg("iPhone 16 PM", "#44403c", "#1c1917", "#f59e0b"),
  },
  {
    badge: "✨ GALAXY AI MỚI",
    title: "Samsung Galaxy S24 Ultra",
    desc: "Camera 200MP siêu nét • Tặng củ sạc 45W chính hãng và gói bảo hành rơi vỡ.",
    btn: "Khám phá Samsung →",
    brand: "Samsung",
    bg: "linear-gradient(135deg, #0f172a 0%, #0369a1 60%, #0ea5e9 100%)",
    tag: "Trả góp 0% lãi suất",
    img: taoAnhDienThoaiSvg("S24 Ultra", "#1e3a8a", "#0f172a", "#38bdf8"),
  },
  {
    badge: "📸 ĐỈNH CAO LEICA",
    title: "Xiaomi 14 Ultra 5G",
    desc: "Giảm sốc 22% dịp cuối năm • Tặng ngay bộ phụ kiện sạc nhanh 90W chính hãng.",
    btn: "Săn deal Xiaomi →",
    brand: "Xiaomi",
    bg: "linear-gradient(135deg, #27130d 0%, #c2410c 60%, #f97316 100%)",
    tag: "Flash Sale -22%",
    img: taoAnhDienThoaiSvg("Xiaomi 14U", "#7c2d12", "#1c1917", "#fb923c"),
  },
];

function khoiTaoDuLieuNeuTrong(key, macDinh) {
  if (localStorage.getItem(key) === null) {
    luuDuLieu(key, macDinh);
    return JSON.parse(JSON.stringify(macDinh));
  }
  return docStorage(key, macDinh);
}

const Kho = {
  sanPham: khoiTaoDuLieuNeuTrong("tp_products", SAN_PHAM_MAC_DINH),
  taiKhoan: khoiTaoDuLieuNeuTrong("tp_users", TAI_KHOAN_MAC_DINH),
  maGiamGia: khoiTaoDuLieuNeuTrong("tp_vouchers", VOUCHER_MAC_DINH),
  nhaCungCap: khoiTaoDuLieuNeuTrong("tp_suppliers", NCC_MAC_DINH),
  lichSuKho: khoiTaoDuLieuNeuTrong("tp_stock_history", LICH_SU_KHO_MAU),
  danhGia: khoiTaoDuLieuNeuTrong("tp_reviews", DANH_GIA_MAC_DINH),
  donHang: docStorage("tp_orders", []),
  gioHang: docStorage("tp_cart", []),
  nguoiDungHienTai: docStorage("tp_current_user", null),
};

(function dongBoUserHienTai() {
  if (!Kho.nguoiDungHienTai) return;
  const found = Kho.taiKhoan.find(
    (u) => u.username === Kho.nguoiDungHienTai.username,
  );
  if (!found || found.locked) {
    Kho.nguoiDungHienTai = null;
    localStorage.removeItem("tp_current_user");
  } else {
    Kho.nguoiDungHienTai = { ...found };
    luuDuLieu("tp_current_user", Kho.nguoiDungHienTai);
  }
})();

// --- VOUCHER ---
function layTrangThaiVoucher(v) {
  if (!v || !v.active)
    return { key: "paused", label: "⏸ Tạm dừng", badge: "badge-muted" };
  const homNay = layNgayHomNayISO();
  if (v.startDate && homNay < v.startDate)
    return { key: "upcoming", label: "🕒 Sắp diễn ra", badge: "badge-warn" };
  if (v.endDate && homNay > v.endDate)
    return { key: "expired", label: "⌛ Hết hạn", badge: "badge-danger" };
  const qty = Number(v.quantity) || 0;
  const used = Number(v.used) || 0;
  if (qty > 0 && used >= qty)
    return { key: "out", label: "🚫 Hết lượt", badge: "badge-danger" };
  return { key: "active", label: "🟢 Đang hoạt động", badge: "badge-ok" };
}

// --- TRẠNG THÁI ĐƠN HÀNG & HỦY ĐƠN DÙNG CHUNG ---
const CAC_TRANG_THAI_DON = [
  "Chờ xử lý",
  "Đã xác nhận",
  "Đang giao",
  "Hoàn thành",
  "Đã hủy",
];

function coTheHuyDon(don) {
  // Chỉ được phép hủy khi đơn chưa được xác nhận (Chờ xử lý)
  return Boolean(don && don.status === "Chờ xử lý");
}

const LY_DO_HUY_KHACH = [
  "Đặt nhầm sản phẩm hoặc số lượng",
  "Muốn đổi địa chỉ / SĐT nhận hàng",
  "Chưa áp được mã giảm giá",
  "Tìm được nơi có giá tốt hơn",
  "Đổi ý, chưa có nhu cầu mua",
];

const LY_DO_HUY_ADMIN = [
  "Khách hàng yêu cầu hủy qua điện thoại",
  "Không liên hệ được khách để xác nhận",
  "Thông tin địa chỉ giao hàng không hợp lệ",
  "Phát hiện đơn trùng lặp / nghi ngờ đơn ảo",
  "Tạm hết hàng thực tế tại cửa hàng",
];

let _cbSauHuyDon = null;

function moModalHuyDonChung(orderId, nguon = "customer", callback = null) {
  Kho.donHang = docStorage("tp_orders", []);
  const don = Kho.donHang.find((x) => String(x.id) === String(orderId));
  if (!don) return hienThongBao("Không tìm thấy đơn hàng!");
  if (!coTheHuyDon(don)) {
    return hienThongBao(
      "⛔ Đơn hàng đã được xác nhận hoặc đang xử lý, không thể hủy!",
    );
  }
  _cbSauHuyDon = callback;
  const dsGoiY = nguon === "admin" ? LY_DO_HUY_ADMIN : LY_DO_HUY_KHACH;

  moModal(
    `✖ Hủy đơn hàng ${escapeHtml(don.code)}`,
    `<form onsubmit="xacNhanHuyDonChung(event, '${escapeHtml(don.id)}', '${escapeHtml(nguon)}')" style="display:flex;flex-direction:column;gap:12px;">
      <div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:10px 12px;font-size:0.86rem;">
        Đơn <b>${escapeHtml(don.code)}</b> (${dinhDangTien(don.total)}) đang ở trạng thái <b>Chờ xử lý</b> nên có thể hủy. Số lượng máy sẽ được hoàn tự động về kho.
      </div>
      <div>
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:7px;">Chọn nhanh lý do hủy:</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${dsGoiY.map((lyDo) => `<button type="button" class="reason-chip" data-reason="${escapeHtml(lyDo)}" onclick="chonNhanhLyDoHuy(this)">${escapeHtml(lyDo)}</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label>Lý do hủy đơn (bắt buộc) *</label>
        <textarea id="oLyDoHuyDon" rows="3" required minlength="5" placeholder="Nhập rõ lý do hủy đơn (tối thiểu 5 ký tự)..." style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;font-family:inherit;font-size:0.9rem;resize:vertical;"></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="btn btn-outline" onclick="dongModal()">Đóng lại</button>
        <button type="submit" class="btn btn-danger">Xác nhận hủy đơn</button>
      </div>
    </form>`,
  );
  setTimeout(() => document.getElementById("oLyDoHuyDon")?.focus(), 40);
}

function chonNhanhLyDoHuy(btn) {
  document
    .querySelectorAll(".reason-chip")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  const ta = document.getElementById("oLyDoHuyDon");
  if (ta) ta.value = btn.dataset.reason || "";
}

function xacNhanHuyDonChung(e, orderId, nguon) {
  e.preventDefault();
  const reason = (document.getElementById("oLyDoHuyDon")?.value || "").trim();
  if (reason.length < 5)
    return hienThongBao("Vui lòng nhập lý do hủy tối thiểu 5 ký tự!");

  Kho.donHang = docStorage("tp_orders", []);
  const don = Kho.donHang.find((x) => String(x.id) === String(orderId));
  if (!don || !coTheHuyDon(don)) {
    dongModal();
    return hienThongBao("⛔ Đơn hàng không còn ở trạng thái cho phép hủy!");
  }

  // Hoàn lại tồn kho
  Kho.sanPham = docStorage("tp_products", Kho.sanPham);
  (Array.isArray(don.items) ? don.items : []).forEach((i) => {
    const sp = Kho.sanPham.find((p) => String(p.id) === String(i.productId));
    if (sp) {
      sp.stock = Math.max(0, Number(sp.stock) || 0) + (Number(i.qty) || 0);
      sp.sold = Math.max(0, (Number(sp.sold) || 0) - (Number(i.qty) || 0));
    }
  });
  luuDuLieu("tp_products", Kho.sanPham);

  // Hoàn lượt voucher nếu có
  if (don.voucherCode) {
    Kho.maGiamGia = docStorage("tp_vouchers", Kho.maGiamGia);
    const vc = Kho.maGiamGia.find(
      (v) =>
        String(v.code).toUpperCase() === String(don.voucherCode).toUpperCase(),
    );
    if (vc) {
      vc.used = Math.max(0, (Number(vc.used) || 0) - 1);
      luuDuLieu("tp_vouchers", Kho.maGiamGia);
    }
  }

  const user = Kho.nguoiDungHienTai;
  don.status = "Đã hủy";
  don.cancelReason = reason;
  don.cancelledBy = user
    ? `${user.fullname} (${nguon === "admin" ? "Cửa hàng" : "Khách hàng"})`
    : "Khách hàng";
  don.cancelledAt = new Date().toLocaleString("vi-VN");
  luuDuLieu("tp_orders", Kho.donHang);

  dongModal();
  hienThongBao(`Đã hủy đơn ${don.code} và hoàn tồn kho!`);
  if (typeof _cbSauHuyDon === "function") {
    const cb = _cbSauHuyDon;
    _cbSauHuyDon = null;
    cb();
  }
}

// --- ĐÁNH GIÁ DÙNG CHUNG ---
function tinhThongKeDanhGiaSP(spId) {
  Kho.danhGia = docStorage("tp_reviews", Kho.danhGia);
  const daDuyet = Kho.danhGia.filter(
    (r) => String(r.productId) === String(spId) && r.status === "approved",
  );
  if (!daDuyet.length) return { count: 0, avg: 0, list: [] };
  const tong = daDuyet.reduce((t, r) => t + (Number(r.rating) || 0), 0);
  return {
    count: daDuyet.length,
    avg: Number((tong / daDuyet.length).toFixed(1)),
    list: daDuyet,
  };
}

function taoChuoiSao(diem) {
  const n = Math.max(0, Math.min(5, Math.round(Number(diem) || 0)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}
