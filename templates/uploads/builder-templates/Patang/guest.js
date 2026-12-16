import { initReply } from './reply.js?v=2';

export function initGuest(context) {
  const form = document.getElementById('reply-form');
  const dialog = document.getElementById('patang-lightbox');
  const releaseReply = initReply(context);
  if (form) form.hidden = false;
  if (!dialog || typeof dialog.showModal !== 'function') return releaseReply;

  const image = dialog.querySelector('figure img');
  const caption = dialog.querySelector('figcaption');
  const closeButton = dialog.querySelector('.pg-close');
  const events = new AbortController();
  const options = {signal: events.signal};
  let opener;

  for (const link of document.querySelectorAll('[data-keepsake]')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const thumb = link.querySelector('img');
      image.alt = thumb.alt;
      image.src = link.href;
      caption.textContent = link.closest('figure').querySelector('figcaption').textContent || thumb.alt;
      dialog.showModal();
      closeButton.focus({preventScroll:true});
    },options);
  }
  closeButton.addEventListener('click',() => dialog.close(),options);
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  },options);
  dialog.addEventListener('close',() => {
    opener?.focus({preventScroll:true});
    opener = null;
  },options);
  return () => {
    if (dialog.open) dialog.close();
    events.abort();
    releaseReply();
  };
}
