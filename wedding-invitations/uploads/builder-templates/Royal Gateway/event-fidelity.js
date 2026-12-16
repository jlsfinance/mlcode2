/* Complete the icon and ribbon detail of the scrolls without duplicating dates. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
  const clock = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>';
  const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>';
  document.querySelectorAll('.event-copy').forEach(copy => {
    const eyebrow = copy.querySelector('.eyebrow');
    const symbol = copy.querySelector('.event-symbol');
    if (eyebrow && symbol) eyebrow.after(symbol);
    const date = copy.querySelector('[data-event-date]');
    const venue = copy.querySelector('[data-event-venue]');
    if (date) { date.classList.add('event-line', 'event-date-line'); date.insertAdjacentHTML('afterbegin', clock); }
    if (venue) { venue.classList.add('event-line', 'event-venue-line'); venue.insertAdjacentHTML('afterbegin', pin); }
    const small = copy.querySelector('small');
    if (small) {
      small.classList.add('event-dress-label');
      small.nextElementSibling?.classList.add('event-dress-pill');
    }
  });
})();
