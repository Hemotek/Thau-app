/**
 * Điền biểu mẫu "Tìm kiếm nâng cao" của muasamcong theo tên hàng hóa.
 * Hàm được chèn vào trang nên phải tự chứa, không dùng biến bên ngoài.
 * Không bấm Tìm kiếm: người dùng tự xem lại và bấm.
 */
async function dienTim({ loai, tuKhoa, conHan }) {
  const LOAI = {
    IB: { ten: 'Thông báo mời thầu', o: 'Nhập loại hàng hoá', khop: 'exact', con: 'is_not_publish_tbmt', hangHoa: true },
    // YCBG: ô hàng hóa không ra kết quả nào khi chọn "Khớp chính xác cụm từ".
    RQ: { ten: 'Yêu cầu báo giá', o: 'Nhập tên hàng hóa', khop: 'all-1', con: 'isExpired-0' },
    // KHLCNT không có ô hàng hóa; ô này tìm trong tên gói và tóm tắt công việc.
    PL: { ten: 'Kế hoạch lựa chọn nhà thầu', o: 'Nhập Mã KHLCNT', khop: 'exact', con: 'is_not_publish', hangHoa: true },
  }[loai];
  const gon = (s) => (s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const hien = (e) => e.getClientRects().length > 0;
  const tim = (chon, dung = () => true) => [...document.querySelectorAll(chon)].find((e) => hien(e) && dung(e));
  const cho = async (lay, viec) => {
    for (let i = 0; i < 60; i++) {
      const kq = lay();
      if (kq) return kq;
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error(`Không thấy ${viec} trên trang tìm kiếm nâng cao.`);
  };
  const nut = (chu) => tim('button', (e) => gon(e.textContent) === chu && !e.closest('header'));
  const chonO = (o) => { if (!o.checked) o.click(); };

  try {
    const hopLoai = await cho(() => tim('.ant-select-selection'), 'ô "Tìm theo"');
    // Trang giữ tiêu chí của lần tìm trước, nên phải làm mới.
    (await cho(() => nut('Làm mới'), 'nút "Làm mới"')).click();
    await new Promise((r) => setTimeout(r, 800));
    hopLoai.click();
    (await cho(() => tim('[role=option]', (e) => gon(e.textContent) === LOAI.ten), `loại "${LOAI.ten}"`)).click();
    await new Promise((r) => setTimeout(r, 800)); // chờ trang vẽ lại các ô theo loại tin
    const o = await cho(() => tim('input[type=text]', (e) => gon(e.placeholder).startsWith(LOAI.o)), 'ô tên hàng hóa');
    chonO(await cho(() => tim(`input[type=radio][value="${LOAI.khop}"]`), 'cách khớp từ khóa'));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(o, tuKhoa);
    o.dispatchEvent(new Event('input', { bubbles: true }));
    o.dispatchEvent(new Event('change', { bubbles: true }));
    if (LOAI.hangHoa) chonO(await cho(() => document.getElementById('HH'), 'lĩnh vực "Hàng hóa"'));
    if (conHan) chonO(await cho(() => document.getElementById(LOAI.con), 'ô chỉ tìm tin còn hạn'));
    const bam = await cho(() => tim('button.content__footer__btn', (e) => gon(e.textContent) === 'Tìm kiếm'), 'nút "Tìm kiếm"');
    await new Promise((r) => setTimeout(r, 300));
    if (!o.isConnected || o.value !== tuKhoa) throw new Error('Trang chưa nhận tên hàng hóa.');
    bam.scrollIntoView({ block: 'center' });
    bam.style.outline = '4px solid #e08a00';
    return { ok: true };
  } catch (loi) {
    alert(`Lọc tin thầu: ${loi.message} Bạn điền tay giúp nhé.`);
    return { ok: false, loi: loi.message };
  }
}

if (typeof module !== 'undefined') module.exports = { dienTim };
