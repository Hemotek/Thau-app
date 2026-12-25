const $ = (id) => document.getElementById(id);
let caiDat;
let dsTin = [];

const daChon = () => dsTin.filter((t) => t.chon);

function capNhatNut() {
  const n = daChon().length;
  $('ghi').disabled = !n;
  $('ghi').textContent = n ? `Ghi ${n} tin vào bảng` : 'Ghi vào bảng';
}

function bao(chu, loai = '') {
  $('bao').textContent = chu;
  $('bao').className = loai;
}

function veTin(t) {
  const dong = document.createElement('label');
  dong.className = 'tin';
  const o = document.createElement('input');
  o.type = 'checkbox';
  o.checked = t.chon;
  o.addEventListener('change', () => { t.chon = o.checked; capNhatNut(); });
  const chu = document.createElement('span');
  const ten = document.createElement('b');
  ten.textContent = t.ten;
  const phu = document.createElement('small');
  phu.textContent = [t.ma, t.chuDauTu, t.trangThai, t.han && `Hạn ${t.han}`]
    .filter(Boolean).join(' · ');
  const vi = document.createElement('small');
  vi.textContent = `Từ khóa: ${t.tuKhoa}`;
  chu.append(ten, phu, vi);
  dong.append(o, chu);
  return dong;
}

function veDanhSach(tong) {
  const nhomLa = (loai) => dsTin.filter((t) => t.phanLoai === loai);
  const khop = nhomLa('Khớp');
  const hang = nhomLa('Khớp hàng hóa');
  const xem = nhomLa('Cần xem danh mục');
  $('tom').textContent =
    `Trang này có ${tong} tin: ${khop.length} tin khớp tên, ${hang.length} tin khớp hàng hóa, ${xem.length} tin cần xem danh mục.`;
  $('ds').replaceChildren();
  for (const [tieuDe, nhom] of [['Khớp tên', khop], ['Khớp hàng hóa trong gói', hang], ['Cần xem danh mục hàng', xem]]) {
    if (!nhom.length) continue;
    const h = document.createElement('h2');
    h.textContent = tieuDe;
    $('ds').append(h, ...nhom.map(veTin));
  }
  if (!caiDat.tuKhoa.length) $('tom').textContent += ' Chưa có từ khóa sản phẩm, bấm Cài đặt để nhập.';
  capNhatNut();
}

async function docTrangDangMo() {
  const [the] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!the || !(the.url || '').startsWith('https://muasamcong.mof.gov.vn/')) {
    $('tom').textContent = 'Mở muasamcong.mof.gov.vn, bấm Tìm kiếm, rồi bấm lại biểu tượng này.';
    return;
  }
  const [kq] = await chrome.scripting.executeScript({ target: { tabId: the.id }, func: docTrang });
  const { tuKhoaTim, hangHoa, tin } = kq.result;
  if (!tin.length) {
    $('tom').textContent = 'Không thấy tin nào trên trang này. Bấm Tìm kiếm và chờ kết quả hiện ra.';
    return;
  }
  dsTin = tin.map((t) => ({ ...t, ...phanLoai(t, tuKhoaTim, caiDat, hangHoa) }))
    .filter((t) => t.phanLoai)
    .map((t) => ({ ...t, chon: t.phanLoai !== 'Cần xem danh mục' }));
  veDanhSach(tin.length);
}

const CHU_CON_HAN = {
  IB: 'Chỉ gói chưa đóng thầu',
  RQ: 'Chỉ tin còn hạn báo giá',
  PL: 'Chỉ kế hoạch còn gói chưa mời thầu',
};
const veConHan = () => { $('chuConHan').textContent = CHU_CON_HAN[$('loai').value]; };

async function moMauTim() {
  const { timGanNhat: t } = await chrome.storage.local.get({ timGanNhat: {} });
  $('loai').value = t.loai || 'IB';
  $('hang').value = t.tuKhoa || caiDat.tuKhoa[0] || '';
  $('conHan').checked = t.conHan !== false;
  $('dsHang').replaceChildren(...caiDat.tuKhoa.map((k) => new Option(k, k)));
  veConHan();
}

$('loai').addEventListener('change', veConHan);
$('tim').addEventListener('submit', async (e) => {
  e.preventDefault();
  const t = { loai: $('loai').value, tuKhoa: $('hang').value.trim(), conHan: $('conHan').checked };
  if (!t.tuKhoa) return;
  await chrome.storage.local.set({ timGanNhat: t });
  await chrome.runtime.sendMessage({ dienTim: t });
  window.close();
});

async function kiemTraKetNoi() {
  try {
    await goiMayChu(caiDat, { action: 'kiemTraKhoa' });
    $('ketnoi').textContent = 'Đã kết nối';
    $('ketnoi').className = 'ketnoi tot';
  } catch (loi) {
    $('ketnoi').textContent = 'Chưa kết nối';
    $('ketnoi').className = 'ketnoi loi';
    bao(loi.message, 'loi');
  }
}

$('caidat').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('ghi').addEventListener('click', async () => {
  $('ghi').disabled = true;
  bao('Đang ghi…');
  try {
    const tin = daChon().map(({ chon, ...t }) => t);
    const kq = await goiMayChu(caiDat, { action: 'ghiTin', tin });
    bao(`Đã ghi: ${kq.them} tin mới, ${kq.capNhat} tin cập nhật.`, 'tot');
  } catch (loi) {
    bao(loi.message, 'loi');
  }
  capNhatNut();
});

(async () => {
  caiDat = await layCaiDat();
  await moMauTim();
  kiemTraKetNoi();
  try {
    await docTrangDangMo();
  } catch (loi) {
    $('tom').textContent = 'Không đọc được trang. Tải lại trang muasamcong rồi thử lại.';
  }
})();
