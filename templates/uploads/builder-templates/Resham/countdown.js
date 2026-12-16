// Keep the thread counter on the ceremony's local clock, independent of event order.
export function initCountdown(calendar, { date, time, timezone }) {
  const counter = calendar.querySelector('.rsd-count');
  const target = window.WeddingKeepsakeModel.dateTime(date, time, timezone);
  const minute = 60000;
  let timer;

  function pause() {
    clearTimeout(timer);
  }

  function setUnit(unit, value) {
    const number = counter.querySelector('[data-count="' + unit + '"]');
    number.textContent = value;
    const label = number.nextElementSibling;
    // Keep abbreviations, translations and rich-text labels exactly as edited.
    if (label.children.length || label.hasAttribute('data-ea-custom-text')) return;
    const plural = unit === 'minutes' ? 'mins' : unit;
    const text = value === 1 ? plural.slice(0, -1) : plural;
    if (label.textContent !== text) label.textContent = text;
  }

  function update(running) {
    pause();
    const remaining = target ? target - Date.now() : 0;
    counter.hidden = remaining <= 0;
    if (counter.hidden) return;
    const total = Math.ceil(remaining / minute);
    setUnit('days', Math.floor(total / 1440));
    setUnit('hours', Math.floor(total / 60) % 24);
    setUnit('minutes', total % 60);
    if (running) timer = setTimeout(() => update(true), (remaining % minute || minute) + 25);
  }

  update(false);
  return { update, pause };
}
