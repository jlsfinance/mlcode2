// Guest-specific bindings run on a fresh invitation before its motion controllers.
function day(value, short = false) {
  if (!value) return '';
  const date = new Date(value + 'T00:00:00Z');
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: short ? 'short' : 'long', year: short ? undefined : 'numeric'
  });
}

function eventChoice(event, demo) {
  const label = document.createElement('label');
  const choice = document.createElement('input');
  choice.type = 'checkbox';
  choice.name = 'occasion';
  choice.value = event.id;
  choice.dataset.eventId = event.id;
  choice.dataset.eventName = event.name;
  choice.checked = demo && ['anand-karaj', 'reception'].includes(event.id);
  const title = document.createElement('span');
  title.textContent = event.name;
  const hour = event.time ? Number(event.time.slice(0, 2)) : NaN;
  const part = !Number.isFinite(hour) ? '' : hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
  const when = [day(event.date, true), part].filter(Boolean).join(' · ');
  if (when) {
    const detail = document.createElement('small');
    detail.textContent = when.toUpperCase();
    title.append(detail);
  }
  label.append(choice, title);
  return label;
}

export function renderReply(config, context) {
  const section = document.getElementById('reply');
  if (!section) return;
  const { bride, groom } = config.couple;
  const { heading, subtext, deadline } = config.rsvp;
  const get = selector => section.querySelector(selector);
  const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  for (const [role, name] of Object.entries({ bride, groom })) {
    const initial = segmenter ? segmenter.segment(name).containing(0)?.segment : Array.from(name)[0];
    for (const el of section.querySelectorAll('[data-' + role + '-initial]')) el.textContent = (initial || '').toUpperCase();
    get('[data-' + role + ']').textContent = name;
  }
  for (const joiner of section.querySelectorAll('[data-letter-separator], .reply-wax i, .reply-monogram i')) {
    joiner.hidden = !bride || !groom;
  }
  get('.reply-letterhead > p').hidden = !bride && !groom;
  // Retain the original line breaks and lettering for the default wording.
  if (heading !== 'Your place is with us.') get('#reply-heading').textContent = heading || '';
  get('#reply-heading').hidden = !heading;
  if (subtext !== 'One little reply. A whole lot of happiness.') get('[data-rsvp-subtext]').textContent = subtext || '';
  get('[data-rsvp-subtext]').hidden = !subtext;
  const by = day(deadline);
  get('[data-reply-deadline]').textContent = by ? 'Please reply by ' + by + '.' : '';
  get('[data-reply-deadline]').hidden = !by;

  const choices = get('.reply-occasions');
  const events = context.enabled('events') ? config.events.filter(event => event.name?.trim()) : [];
  choices.replaceChildren(choices.querySelector('legend'), ...(globalThis.EA_RSVP_EVENTS?.choices(events) || events).map(event => eventChoice(event, context.demo)));
  choices.hidden = !events.length;
  choices.disabled = !events.length;
  if (context.published) {
    get('.preview-note').textContent = 'Your reply goes privately to the couple.';
  } else if (!context.demo || context.builder) {
    get('.preview-note').textContent = 'Preview only. Your reply will not be sent.';
  }
}

export function createAudio(config, { signal, params, builder }) {
  const button = document.getElementById('sound');
  const audio = document.getElementById('ambience');
  if (!window.EAMusic || !window.EverafterDemoMusic?.bindInvitation) {
    button.hidden = true;
    return { sync() {}, destroy() {} };
  }
  function paint(playing) {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Mute instrumental ambience' : 'Turn on instrumental ambience');
    button.querySelector('span').textContent = playing ? 'Sound on' : 'Sound';
  }
  return window.EverafterDemoMusic.bindInvitation({
    config, templateId: 'rang-mahal', button, audio, volume: .22, onState: paint,
    silent: builder || ['silentPreview', 'cardPreview', 'staticPreview', 'preview'].some(key => params.has(key)), signal
  });
}
