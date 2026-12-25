/**
 * Đọc các tin đang hiện trên trang kết quả tìm kiếm của muasamcong.
 * Hàm được chèn vào trang nên phải tự chứa, không dùng biến bên ngoài.
 * Chỉ đọc: không bấm nút, không tự tìm, không chuyển trang.
 */
function docTrang() {
  const gon = (s) => (s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const chu = (e) => gon(e && e.textContent);
  const hien = (e) => e.getClientRects().length > 0;
  // "27/10/2022 - 14:03" hoặc ["15:00", "06/11/2022"] -> "2022-10-27 14:03"
  const ngay = (s) => {
    const n = /(\d{2})\/(\d{2})\/(\d{4})/.exec(s || '');
    if (!n) return '';
    const g = /\b(\d{2}:\d{2})\b/.exec(s);
    return `${n[3]}-${n[2]}-${n[1]}` + (g ? ` ${g[1]}` : '');
  };
  const tien = (s) => {
    const m = /\d[\d.]*/.exec(s || '');
    return m ? Number(m[0].replace(/\./g, '')) : null;
  };

  const tin = [];
  for (const muc of document.querySelectorAll('.content__body__left__item')) {
    if (!hien(muc)) continue;
    const ma = /\b((?:IB|PL|RQ)\d{10})(?:-(\d{2}))?/.exec(
      chu(muc.querySelector('.content__body__left__item__infor__code')));
    if (!ma) continue;

    const nhan = {};
    for (const h of muc.querySelectorAll('h6')) {
      const giaTri = chu(h.querySelector('span'));
      const ten = chu(h).split(':')[0].trim();
      if (ten && giaTri) nhan[ten] = giaTri;
    }
    // Cột phải: mỗi <p> là nhãn, các phần tử sau nó cho tới <p> kế tiếp là giá trị.
    for (const p of muc.querySelectorAll('.content__body__right__item__infor__contract p')) {
      const giaTri = [];
      for (let e = p.nextElementSibling; e && e.tagName !== 'P'; e = e.nextElementSibling) {
        giaTri.push(chu(e));
      }
      if (giaTri.length) nhan[chu(p)] = gon(giaTri.join(' '));
    }

    const lienKet = muc.querySelector('.content__body__left__item__infor__contract a[href]');
    tin.push({
      ma: ma[1],
      phienBan: ma[2] || '',
      ten: chu(muc.querySelector('h5')),
      chuDauTu: nhan['Chủ đầu tư'] || '',
      ngayDang: ngay(nhan['Ngày đăng tải thông báo'] || nhan['Ngày đăng tải']),
      han: ngay(nhan['Thời điểm đóng thầu'] || nhan['Thời điểm kết thúc chào giá trực tuyến']),
      trangThai: chu(muc.querySelector('[class*="infor__notice"]')),
      duToan: tien(nhan['Dự toán mua sắm']),
      giaTrung: tien(nhan['Giá trúng thầu (VND)']),
      nhaThauTrung: nhan['Nhà thầu trúng thầu'] || '',
      duongDan: lienKet && lienKet.href.startsWith('https://muasamcong.mof.gov.vn/')
        ? lienKet.href : '',
    });
  }
  // Ô tìm kiếm phía trên cũng có nhãn "Từ khóa :", nên lấy nhãn cuối cùng trước "Tìm theo :".
  const tim = [...document.body.innerText.normalize('NFC')
    .matchAll(/Từ khóa\s*:\s*\n((?:(?!Từ khóa\s*:)[\s\S])*?)\n\s*Tìm theo\s*:/g)].pop();
  return { tuKhoaTim: tim ? gon(tim[1]) : '', hangHoa: timHangHoa(), tin };

  // Trang lưu tiêu chí của lần tìm kiếm nâng cao vừa dùng. YCBG không hiện từ khóa hàng hóa trên trang.
  function timHangHoa() {
    try {
      if (JSON.parse(localStorage.getItem('quickSearchPayload') || 'null')) return null;
      const p = JSON.parse(localStorage.getItem('searchAdvancePayload') || 'null');
      if (!p) return null;
      const chinhXac = p.matchType === 'exact';
      if (p.notiType === 'tbmt' && p.keywordGood) return { loai: 'IB', tu: gon(p.keywordGood), chinhXac };
      if (p.notiType === 'es-ycbg' && p.keywordGoodsBG) return { loai: 'RQ', tu: gon(p.keywordGoodsBG), chinhXac };
      if (p.notiType === 'khlcnt' && p.keyword && chinhXac) return { loai: 'PL', tu: gon(p.keyword), chinhXac };
    } catch (loi) { /* trang đổi cách lưu: coi như không tìm theo hàng hóa */ }
    return null;
  }
}

if (typeof module !== 'undefined') module.exports = { docTrang };
