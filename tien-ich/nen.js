/** Mở trang tìm kiếm nâng cao rồi điền sẵn. Chỉ chạy khi người dùng bấm "Điền sẵn". */
importScripts('dien-tim.js');

const TRANG = 'https://muasamcong.mof.gov.vn/';
const TIM_NANG_CAO = `${TRANG}web/guest/contractor-selection?p_p_id=egpportalcontractorselectionv2_WAR_egpportalcontractorselectionv2`
  + '&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&_egpportalcontractorselectionv2_WAR_egpportalcontractorselectionv2_render=search';

async function moVaDien(tim) {
  const [dangMo] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const the = dangMo && (dangMo.url || '').startsWith(TRANG) ? dangMo : await chrome.tabs.create({ url: 'about:blank' });
  chrome.tabs.onUpdated.addListener(function xong(id, doi) {
    if (id !== the.id || doi.status !== 'complete') return;
    chrome.tabs.get(id).then((t) => {
      if (!(t.url || '').startsWith(TRANG) || !t.url.includes('render=search')) return;
      chrome.tabs.onUpdated.removeListener(xong);
      chrome.scripting.executeScript({ target: { tabId: id }, func: dienTim, args: [tim] });
    });
  });
  await chrome.tabs.update(the.id, { url: TIM_NANG_CAO });
}

chrome.runtime.onMessage.addListener((tin, nguon, traLoi) => {
  if (!tin.dienTim) return false;
  moVaDien(tin.dienTim).then(() => traLoi({ ok: true }), (loi) => traLoi({ ok: false, loi: loi.message }));
  return true;
});
