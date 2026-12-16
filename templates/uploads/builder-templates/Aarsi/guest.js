import { initReply } from './reply.js';

function replyText(reply, names, dateLine, events) {
  const attending = reply.attending === 'yes';
  const lines = ['For ' + names, dateLine, '', reply.name,
    attending ? 'Joyfully attending' : 'Sending love from afar'];
  if (attending) {
    lines.push(reply.party === 1 ? '1 guest' : reply.party + ' guests');
    const selected = reply.occasions.map(id => events.get(id)).filter(Boolean);
    if (selected.length) lines.push(selected.join(' · '));
  }
  if (reply.wish) lines.push('', reply.wish);
  return lines.join('\n');
}

export function initGuest(context) {
  const { config, enabled, signal } = context;
  const form = document.getElementById('reply-form');
  if (!form || !enabled('rsvp')) return;
  const share = form.querySelector('[data-ag-share]');
  const download = form.querySelector('[data-ag-download]');
  const status = document.getElementById('reply-status');
  const names = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  const dateLine = [
    enabled('date') && context.library.formatDay(config.couple.date, {day:'numeric', month:'long', year:'numeric'}),
    enabled('venue') && config.venue.city
  ].filter(Boolean).join(' · ');
  const events = new Map(config.events.map(event => [event.id, event.name]));
  // Share the confirmed values, even if a guest later edits the sample form.
  let saved = '';
  form.addEventListener('aarsi:reply', event => {
    saved = replyText(event.detail, names, dateLine, events);
  }, {signal});
  const destroy = initReply(context);
  form.hidden = false;
  share.hidden = typeof navigator.share !== 'function';
  download.addEventListener('click', () => {
    if (!saved) return;
    const url = URL.createObjectURL(new Blob([saved + '\n'], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    const filename = names.replace(' & ', '-and-').replace(/[^\p{L}\p{M}\p{N}-]+/gu, '-');
    link.download = (filename || 'Aarsi') + '-wedding-reply.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
  share.addEventListener('click', async () => {
    if (!saved) return;
    try {
      await navigator.share({title:'My reply to ' + names, text:saved});
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Sharing is unavailable here. Choose Download reply to keep a copy.';
    }
  });
  return destroy;
}
