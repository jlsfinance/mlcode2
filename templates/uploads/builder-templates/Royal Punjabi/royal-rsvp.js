export function wireRoyalRsvp({ content, published }) {
  const form = document.getElementById('rsvp-form');
  const name = form.elements.namedItem('name');
  const attendance = form.elements.namedItem('attendance');
  const blessing = form.elements.namedItem('blessing');
  const group = document.getElementById('guest-count-group');
  const count = document.getElementById('guest-count');
  const fewer = document.getElementById('fewer-guests');
  const more = document.getElementById('more-guests');
  const submit = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rsvp-status');
  const confirmation = document.getElementById('rsvp-confirmation');
  let guests = 1;
  let request = null;
  let sending = false;
  let sent = false;

  function updateCount() {
    group.hidden = attendance.value === 'decline';
    count.value = String(guests);
    fewer.disabled = sending || guests <= 1;
    more.disabled = sending || guests >= 12;
  }

  fewer.addEventListener('click', () => { guests = Math.max(1, guests - 1); updateCount(); });
  more.addEventListener('click', () => { guests = Math.min(12, guests + 1); updateCount(); });
  form.addEventListener('change', updateCount);
  name.addEventListener('input', () => name.setCustomValidity(''));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || sent || !content.enabled('rsvp')) return;
    const guest = name.value.trim();
    if (!guest) {
      name.setCustomValidity('Please enter your name.');
      name.reportValidity();
      return;
    }
    if (!published || !content.projectId) {
      status.textContent = 'This is a preview. No reply has been sent to the couple.';
      return;
    }

    const accepted = attendance.value === 'accept';
    const body = JSON.stringify({
      guest_name: guest,
      response: accepted ? 'yes' : 'no',
      headcount: accepted ? guests : 0,
      message: blessing.value.trim()
    });
    if (request?.body !== body) request = { body, key: crypto.randomUUID() };
    sending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    updateCount();
    status.textContent = 'Sending your reply\u2026';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const base = window.API_BASE || '/wedding-invitations';
      const response = await fetch(base + '/api/rsvp/' + encodeURIComponent(content.projectId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': request.key },
        body,
        signal: controller.signal
      });
      if (!response.ok) throw new Error('RSVP request failed');
      sent = true;
      form.querySelectorAll('.form-group').forEach(node => { node.hidden = true; });
      const note = document.getElementById('rsvp-preview-note');
      if (note) note.hidden = true;
      status.textContent = '';
      confirmation.querySelector('.rsvp-receipt').textContent = 'Your reply has been sent to the couple.';
      const { groom, bride } = content.config.couple;
      confirmation.querySelector('.rsvp-personal').textContent = [groom, bride].filter(Boolean).join(' & ');
      confirmation.hidden = false;
      confirmation.focus({ preventScroll: true });
    } catch {
      status.textContent = 'We could not confirm your reply. Check your connection and try again.';
    } finally {
      clearTimeout(timeout);
      sending = false;
      submit.disabled = sent;
      form.removeAttribute('aria-busy');
      if (!sent) updateCount();
    }
  });
  updateCount();
}
