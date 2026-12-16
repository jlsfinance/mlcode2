// The countdown follows the ceremony even when celebrations are hidden or reordered.
export function initCountdown({ couple }, { enabled }) {
  const counter = document.querySelector('.af-countdown');
  if (!counter || !enabled('date')) return;
  const target = window.WeddingKeepsakeModel.dateTime(couple.date, couple.time, couple.timezone);
  if (!target || target <= Date.now()) return;

  const cells = [...counter.querySelectorAll('[data-af-unit]')];
  const minute = 60_000;
  let onScreen = false;
  let timer = 0;

  function paint() {
    clearTimeout(timer);
    if (document.hidden || !onScreen) return;
    const remaining = target - Date.now();
    if (remaining <= 0) {
      counter.hidden = true;
      destroy();
      return;
    }

    const total = Math.ceil(remaining / minute);
    const values = {
      days: Math.floor(total / 1440),
      hours: Math.floor(total / 60) % 24,
      minutes: total % 60
    };
    for (const cell of cells) {
      cell.textContent = String(values[cell.dataset.afUnit]).padStart(2, '0');
    }
    timer = setTimeout(paint, remaining % minute || minute);
  }

  if (typeof IntersectionObserver !== 'function') return;
  const observer = new IntersectionObserver(entries => {
    onScreen = entries[entries.length - 1].isIntersecting;
    paint();
  });
  counter.hidden = false;
  observer.observe(counter);
  document.addEventListener('visibilitychange', paint);
  function destroy() {
    onScreen = false;
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', paint);
  }
  return destroy;
}
