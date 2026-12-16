import { initReply } from './reply.js';

function replyText(reply, names, dateLine, events) {
  const attending = reply.attending === 'yes';
  const lines = ['For ' + names, dateLine, '', reply.name,
    attending ? 'Joyfully, yes.' : 'Sending love from afar.'];
  if (attending) {
    lines.push(reply.party === 1 ? '1 guest' : reply.party + ' guests');
    const selected = reply.occasions.map(id => events.get(id)).filter(Boolean);
    if (selected.length) lines.push(selected.join(' · '));
  }
  if (reply.wish) lines.push('', reply.wish);
  return lines.join('\n');
}

export function initGuestReply(context) {
  const { config, enabled, signal } = context;
  const form = document.getElementById('reply-form');
  if (!form || !enabled('rsvp')) return;
  const download = form.querySelector('[data-sg-download]');
  const fallback = document.querySelector('[data-sg-fallback]');
  if (fallback) fallback.hidden = true;
  const actions = form.querySelector('[data-sg-exports]');
  const share = actions.querySelector('[data-sg-share]');
  const copy = actions.querySelector('[data-sg-copy]');
  const status = form.querySelector('[data-sg-export-status]');
  const names = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  const dateLine = [
    enabled('date') && context.library.formatDay(config.couple.date, {day:'numeric', month:'long', year:'numeric'}),
    enabled('venue') && config.venue.city
  ].filter(Boolean).join(' · ');
  const events = new Map(config.events.map(event => [event.id, event.name]));
  const fields = form.querySelector('[data-sg-editor]');
  const summary = form.querySelector('[data-sg-receipt]');
  const edit = form.querySelector('[data-reply-edit]');
  let saved = '';
  function prepare(reply) {
    saved = replyText(reply, names, dateLine, events);
    actions.hidden = false;
    download.hidden = false;
    share.hidden = !navigator.share;
    copy.hidden = !navigator.clipboard?.writeText || !share.hidden;
  }
  form.addEventListener('sarson:download-only', event => prepare(event.detail), {signal});
  form.addEventListener('sarson:reply', event => {
    const reply = event.detail;
    prepare(reply);
    summary.textContent = reply.attending === 'yes'
      ? [reply.party === 1 ? '1 guest' : reply.party + ' guests', ...reply.occasions.map(id => events.get(id)).filter(Boolean)].join(' · ')
      : 'Sending love from afar';
    const interacting = fields.contains(document.activeElement);
    fields.hidden = true;
    if (interacting) requestAnimationFrame(() => {
      if (!signal.aborted) (edit.hidden ? download : edit).focus({preventScroll:true});
    });
  }, {signal});
  edit.addEventListener('click', () => {
    fields.hidden = false;
    actions.hidden = true;
    status.textContent = '';
    form.querySelector('#guest-name').focus();
  }, {signal});
  const destroy = initReply(context);
  form.hidden = false;
  download.addEventListener('click', () => {
    if (!saved) return;
    const url = URL.createObjectURL(new Blob([saved + '\n'], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    const filename = names.replace(' & ', '-and-').replace(/[^\p{L}\p{M}\p{N}-]+/gu, '-');
    link.download = (filename || 'Sarson') + '-wedding-reply.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
  function invalidate() {
    actions.hidden = true;
    status.textContent = saved = '';
  }
  form.addEventListener('input', invalidate, {signal});
  form.addEventListener('change', invalidate, {signal});
  copy.addEventListener('click', async () => {
    if (!saved) return;
    try {
      await navigator.clipboard.writeText(saved);
      status.textContent = 'Reply copied. You can paste it in a message to the families.';
    } catch {
      status.textContent = 'Please download your reply to share it.';
    }
  }, {signal});
  share.addEventListener('click', async () => {
    if (!saved) return;
    try {
      await navigator.share({title: 'My reply for ' + names, text: saved});
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Please download your reply to share it.';
    }
  }, {signal});
  return destroy;
}
