// Chạy: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { MAC_DINH, coTu, phanLoai } = require('../tien-ich/loc.js');

// Dữ liệu bịa, không phải sản phẩm hay đơn vị thật đang theo dõi.
const CAI_DAT = {
  tuKhoa: ['găng tay phẫu thuật', 'ABC'],
  loaiTru: ['tủ'],
  benhVien: ['Bệnh viện Mẫu A'],
  tuGoiLon: ['vật tư', 'hóa chất'],
};
const loai = (ma, ten, chuDauTu = '', tim = '', hangHoa = null) =>
  phanLoai({ ma, ten, chuDauTu }, tim, CAI_DAT, hangHoa).phanLoai;

test('mã công khai không có sẵn từ khóa hay bệnh viện nào', () => {
  for (const ds of Object.values(MAC_DINH)) assert.deepEqual(ds, []);
});

test('khớp nguyên từ, không phân biệt hoa thường và cách gõ dấu', () => {
  assert.ok(coTu('Mua GĂNG TAY Phẫu Thuật năm 2026', 'găng tay phẫu thuật'));
  assert.ok(coTu('găng tay'.normalize('NFD'), 'găng tay'));
  assert.ok(!coTu('chỉnh hình', 'chỉ'));
  assert.ok(coTu('dung dịch ABC, 1000ml', 'abc'));
  assert.ok(!coTu('mã ABC01', 'abc'));
});

test('khớp theo tên và loại trừ', () => {
  assert.equal(loai('IB2600000001', 'Gói 01: Mua găng tay phẫu thuật'), 'Khớp');
  assert.equal(loai('RQ2600000002', 'Mua tủ đựng găng tay phẫu thuật'), '');
});

test('gói lớn chỉ cần xem khi là bệnh viện theo dõi', () => {
  const ten = 'Gói 6: Vật tư y tế tiêu hao';
  assert.equal(loai('IB2600000003', ten, 'BỆNH VIỆN MẪU A'), 'Cần xem danh mục');
  assert.equal(loai('IB2600000003', ten, 'Bệnh viện Mẫu B'), '');
  assert.equal(loai('IB2600000004', 'Cung cấp máy tính', 'Bệnh viện Mẫu A'), '');
});

test('kế hoạch tìm ra bằng từ khóa thì cần xem, thông báo mời thầu thì không', () => {
  const ten = 'Cung cấp hóa chất, vật tư tiêu hao';
  assert.equal(loai('PL2600000005', ten, 'Bệnh viện Mẫu B', 'găng tay phẫu thuật'), 'Cần xem danh mục');
  assert.equal(loai('PL2600000005', ten, 'Bệnh viện Mẫu B', 'máy tính'), '');
  assert.equal(loai('PL2600000006', 'Nạo vét kênh', '', 'găng tay phẫu thuật'), '');
  assert.equal(loai('IB2600000005', ten, 'Bệnh viện Mẫu B', 'găng tay phẫu thuật'), '');
});

test('tìm theo hàng hóa giữ lại gói có tên chung chung', () => {
  const ten = 'Gói 8: Mua sắm thiết bị phục vụ nhu cầu chuyên môn';
  const tu = 'găng tay phẫu thuật';
  const pl = (ma, hangHoa, t = ten) => loai(ma, t, 'Bệnh viện Mẫu B', '', hangHoa);
  assert.equal(pl('IB2600000007', { loai: 'IB', tu, chinhXac: true }), 'Khớp hàng hóa');
  assert.equal(pl('IB2600000007', { loai: 'IB', tu, chinhXac: false }), 'Cần xem danh mục');
  assert.equal(pl('RQ2600000008', { loai: 'RQ', tu, chinhXac: false }), 'Cần xem danh mục');
  assert.equal(pl('PL2600000009', { loai: 'PL', tu, chinhXac: true }), 'Cần xem danh mục');
  assert.equal(pl('IB2600000007', { loai: 'RQ', tu, chinhXac: true }), '');
  assert.equal(pl('IB2600000007', null), '');
  assert.equal(pl('IB2600000007', { loai: 'IB', tu, chinhXac: true }, 'Mua tủ sấy'), '');
});
