const $ = (id) => document.getElementById(id);
const DANH_SACH = ['tuKhoa', 'loaiTru', 'benhVien', 'tuGoiLon'];

function bao(chu, loai = '') {
  $('bao').textContent = chu;
  $('bao').className = loai;
}

layCaiDat().then((c) => {
  $('diaChi').value = c.diaChi;
  $('khoa').value = c.khoa;
  for (const k of DANH_SACH) $(k).value = c[k].join('\n');
});

$('mau').addEventListener('submit', async (e) => {
  e.preventDefault();
  const c = { diaChi: $('diaChi').value.trim(), khoa: $('khoa').value.trim() };
  for (const k of DANH_SACH) c[k] = $(k).value.split('\n').map((s) => s.trim()).filter(Boolean);
  await chrome.storage.local.set(c);
  bao('Đã lưu. Đang kiểm tra kết nối…');
  try {
    await goiMayChu(c, { action: 'kiemTraKhoa' });
    bao('Đã lưu. Đã kết nối.', 'tot');
  } catch (loi) {
    bao(`Đã lưu, nhưng chưa kết nối: ${loi.message}`, 'loi');
  }
});
