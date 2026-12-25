/** Để trống có chủ ý: kho mã này công khai. Người dùng tự nhập trong trang Cài đặt. */
const MAC_DINH = { tuKhoa: [], loaiTru: [], benhVien: [], tuGoiLon: [] };

const chuanHoa = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();

/** Tìm nguyên từ, để "chỉ" không khớp trong "chỉnh". Có phân biệt dấu. */
function coTu(vanBan, tu) {
  const v = chuanHoa(vanBan);
  const t = chuanHoa(tu);
  if (!t) return false;
  const laChu = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
  for (let i = v.indexOf(t); i !== -1; i = v.indexOf(t, i + 1)) {
    if (!laChu(v[i - 1]) && !laChu(v[i + t.length])) return true;
  }
  return false;
}

/**
 * Khớp: tên tin có từ khóa.
 * Khớp hàng hóa: muasamcong tìm thấy đúng cụm từ trong danh mục hàng của gói.
 * Cần xem danh mục: tên không có từ khóa nhưng hàng có thể nằm bên trong, gồm
 *   - tin tìm ra theo hàng hóa nhưng chỉ khớp từng từ rời (YCBG), hoặc khớp trong kế hoạch;
 *   - kế hoạch mà muasamcong tìm ra bằng chính từ khóa đó (khớp ở gói thầu bên trong);
 *   - gói vật tư, hóa chất... của bệnh viện đang theo dõi.
 */
function phanLoai(tin, tuKhoaTim, caiDat, hangHoa = null) {
  if (caiDat.loaiTru.some((t) => coTu(tin.ten, t))) return { phanLoai: '', tuKhoa: '' };
  const khop = caiDat.tuKhoa.filter((t) => coTu(tin.ten, t));
  if (khop.length) return { phanLoai: 'Khớp', tuKhoa: khop.join(', ') };

  if (hangHoa && tin.ma.startsWith(hangHoa.loai)) {
    const chac = hangHoa.chinhXac && hangHoa.loai === 'IB';
    return { phanLoai: chac ? 'Khớp hàng hóa' : 'Cần xem danh mục', tuKhoa: hangHoa.tu };
  }

  // muasamcong tìm từng từ rời nên kết quả có nhiều tin không liên quan, vẫn cần tên giống gói lớn.
  const goiLon = caiDat.tuGoiLon.filter((t) => coTu(tin.ten, t));
  if (!goiLon.length) return { phanLoai: '', tuKhoa: '' };
  if (tin.ma.startsWith('PL')) {
    const tim = caiDat.tuKhoa.filter((t) => coTu(tuKhoaTim, t));
    if (tim.length) return { phanLoai: 'Cần xem danh mục', tuKhoa: tim.join(', ') };
  }
  if (caiDat.benhVien.some((b) => coTu(tin.chuDauTu, b))) {
    return { phanLoai: 'Cần xem danh mục', tuKhoa: goiLon.join(', ') };
  }
  return { phanLoai: '', tuKhoa: '' };
}

if (typeof module !== 'undefined') module.exports = { MAC_DINH, coTu, phanLoai };
