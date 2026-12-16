// Bind the reply before the scene measures its headings and panels.
function eventChoice(event) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = 'occasion';
  input.value = input.dataset.eventId = event.id;
  input.dataset.eventName = event.name;
  const title = document.createElement('span');
  title.textContent = event.name;
  label.append(input, title);
  return label;
}

function preview({ builder, card, params }) {
  return builder || card || ['builder', 'silentPreview', 'cardPreview', 'staticPreview', 'preview'].some(key => params.has(key));
}

export function replyMode(context) {
  if (preview(context)) return 'preview';
  if (context.published && context.projectId && !context.demo) return 'live';
  if (context.demo && !context.published) return 'sample';
  return 'preview';
}

export function renderReply(config, context) {
  const section = document.getElementById('rsvp');
  if (!section) return;
  const get = selector => section.querySelector(selector);
  const { heading, subtext, deadline } = config.rsvp;
  // Preserve the original italic word when using the default heading.
  if (heading !== 'Your reply') get('#pkguest-rsvp-title').textContent = heading || '';
  get('#pkguest-rsvp-title').hidden = !heading;
  get('.pkguest-salutation [data-bride]').textContent = config.couple.bride;
  get('.pkguest-salutation [data-groom]').textContent = config.couple.groom;
  get('[data-reply-subtext]').textContent = subtext || '';
  get('[data-reply-subtext]').hidden = !subtext;
  const by = get('[data-reply-deadline]');
  const date = new Date(deadline + 'T00:00:00Z');
  by.hidden = !deadline || Number.isNaN(date.getTime());
  by.textContent = by.hidden ? '' : 'Please reply by ' + date.toLocaleDateString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
  }) + '.';

  const mode = replyMode(context);
  const choices = get('.pkguest-events');
  const events = context.enabled('events') ? config.events.filter(event => event.name?.trim()) : [];
  choices.replaceChildren(...(globalThis.EA_RSVP_EVENTS?.choices(events) || events).map(eventChoice));
  const fieldset = choices.closest('fieldset');
  fieldset.hidden = fieldset.disabled = events.length === 0;
  if (mode !== 'sample') {
    get('#pkguest-local-note').hidden = false;
    get('#pkguest-local-note').textContent = mode === 'live' ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
    get('#reply-submit-label').textContent = mode === 'live' ? 'Send my reply' : 'Preview reply';
  }
}

export function createAudio(config, context) {
  const button = document.getElementById('pf-sound');
  const audio = document.getElementById('pf-audio');
  if (!window.EAMusic || !window.EverafterDemoMusic?.bindInvitation) {
    button.hidden = true;
    return { sync() {}, destroy() {} };
  }
  function paint(playing) {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Mute instrumental ambience' : 'Turn on instrumental ambience');
  }
  return window.EverafterDemoMusic.bindInvitation({
    config, templateId: 'pankhi', button, audio, volume: .32, onState: paint,
    silent: preview(context), signal: context.signal
  });
}
