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
  // The native heading uses a line break and italic ending.
  if (heading !== 'A note from you') get('#ag-reply-heading').textContent = heading || '';
  get('#ag-reply-heading').hidden = !heading;
  const sampleNote = 'Will you be there? Save your reply on this device, then share it with the family.';
  const copy = !context.demo && subtext === sampleNote ? 'Will you be there?' : subtext;
  get('[data-reply-subtext]').textContent = copy || '';
  get('[data-reply-subtext]').hidden = !subtext;
  const by = get('[data-reply-deadline]');
  const date = new Date(deadline + 'T00:00:00Z');
  by.hidden = !deadline || Number.isNaN(date.getTime());
  by.textContent = by.hidden ? '' : 'Please reply by ' + date.toLocaleDateString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
  }) + '.';

  const mode = replyMode(context);
  const choices = get('[data-joining] .ag-options');
  const events = context.enabled('events') ? config.events.filter(event => event.name?.trim()) : [];
  choices.replaceChildren(...(globalThis.EA_RSVP_EVENTS?.choices(events) || events).map(eventChoice));
  const fieldset = choices.closest('fieldset');
  fieldset.hidden = fieldset.disabled = events.length === 0;
  if (mode !== 'sample') {
    get('.ag-mode-note').hidden = false;
    get('.ag-mode-note').textContent = mode === 'live' ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
    get('#reply-submit-label').textContent = mode === 'live' ? 'Send my reply' : 'Preview reply';
  }
}

export function createAudio(config, context) {
  const button = document.getElementById('ac-sound');
  const audio = document.getElementById('ac-instrumental');
  if (!window.EAMusic || !window.EverafterDemoMusic?.bindInvitation) {
    button.hidden = true;
    return { sync() {}, destroy() {} };
  }
  function paint(playing) {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Mute instrumental ambience' : 'Turn on instrumental ambience');
  }
  return window.EverafterDemoMusic.bindInvitation({
    config, templateId: 'aarsi', button, audio, volume: .3, onState: paint,
    silent: preview(context), signal: context.signal
  });
}
