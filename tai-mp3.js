'use strict';
// Trên claude.ai, trang không tự tải tệp được: nút "Tải MP3" đi qua hộp xác nhận tải của Claude.
if (window.claude && window.claude.use) {
  document.addEventListener('click', async e => {
    const a = e.target.closest && e.target.closest('a[download]');
    if (!a) return;
    e.preventDefault();
    const d = await window.claude.use('downloads');
    if (!d) { a.textContent = 'Không tải được ở đây'; return; }
    try {
      const data = await (await fetch(a.getAttribute('href'))).blob();
      await d.save({ filename: a.getAttribute('href').split('/').pop(), data });
    } catch (err) {
      if (err.code !== 'declined') a.textContent = 'Chưa tải được, bấm lại';
    }
  });
}
