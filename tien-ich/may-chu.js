const MAU_DIA_CHI = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;

async function layCaiDat() {
  return chrome.storage.local.get({ ...MAC_DINH, diaChi: '', khoa: '' });
}

/** Gửi lệnh tới máy chủ Apps Script. Khóa nằm trong thân yêu cầu, không nằm trên URL. */
async function goiMayChu(caiDat, lenh) {
  if (!MAU_DIA_CHI.test(caiDat.diaChi) || !caiDat.khoa) {
    throw new Error('Chưa có địa chỉ máy chủ hoặc khóa. Bấm Cài đặt để nhập.');
  }
  let phanHoi;
  try {
    phanHoi = await fetch(caiDat.diaChi, {
      method: 'POST',
      body: JSON.stringify({ ...lenh, khoa: caiDat.khoa }),
      credentials: 'omit',
      signal: AbortSignal.timeout(60000),
    });
  } catch (loi) {
    throw new Error('Không gọi được máy chủ. Kiểm tra mạng rồi thử lại.');
  }
  let kq;
  try {
    kq = JSON.parse(await phanHoi.text());
  } catch (loi) {
    throw new Error('Máy chủ chưa nhận được lệnh này. Có thể bản mới chưa được triển khai.');
  }
  if (!kq.ok) throw new Error(kq.error || 'Máy chủ báo lỗi.');
  return kq;
}
