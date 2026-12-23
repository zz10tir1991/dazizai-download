(() => {
  'use strict';

  if (!/MicroMessenger/i.test(navigator.userAgent)) return;

  const banner = document.querySelector('#wechat-banner');
  const dialog = document.querySelector('#wechat-dialog');
  const guide = document.querySelector('#wechat-instructions');
  const directDownload = document.querySelector('#wechat-direct');
  const copyInput = document.querySelector('#copy-address');
  const copyStatus = document.querySelector('#copy-status');
  document.documentElement.classList.add('wechat');
  banner.hidden = false;

  const downloadPage = new URL(location.href);
  downloadPage.search = '';
  downloadPage.hash = 'download';

  function showGuide(link) {
    directDownload.hidden = !link;
    if (link) directDownload.href = link.href;
    else directDownload.removeAttribute('href');
    copyStatus.textContent = '';
    copyInput.hidden = true;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      guide.open = true;
      location.hash = 'install';
    }
  }

  document.querySelector('#wechat-help').addEventListener('click', () => showGuide());
  document.querySelectorAll('.package-download').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showGuide(link);
    });
  });

  document.querySelector('#wechat-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(downloadPage.href);
      copyStatus.textContent = '已复制，到浏览器地址栏粘贴即可。';
    } catch {
      copyInput.hidden = false;
      copyInput.value = downloadPage.href;
      copyInput.focus();
      copyInput.select();
      copyStatus.textContent = '请长按选中的网址，再点「复制」。';
    }
  });
})();
