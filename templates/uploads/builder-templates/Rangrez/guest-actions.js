// Bind the reply before the scene measures its headings and panels.
function eventChoice(event, sample) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = 'occasion';
  input.value = input.dataset.eventId = event.id;
  input.dataset.eventName = event.name;
  input.defaultChecked = sample && ['anand-karaj', 'reception'].includes(event.id);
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
  const section = document.getElementById('reply');
  if (!section) return;
  const get = selector => section.querySelector(selector);
  const { heading, subtext, deadline } = config.rsvp;
  // The native heading uses an italic second line.
  if (heading !== 'A place for you. A word from you.') get('#reply-heading').textContent = heading || '';
  get('#reply-heading').hidden = !heading;
  get('[data-reply-subtext]').textContent = subtext || '';
  get('[data-reply-subtext]').hidden = !subtext;
  const by = get('[data-reply-deadline]');
  const date = new Date(deadline + 'T00:00:00Z');
  by.hidden = !deadline || Number.isNaN(date.getTime());
  by.textContent = by.hidden ? '' : 'Please reply by ' + date.toLocaleDateString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
  }) + '.';

  const mode = replyMode(context);
  const choices = get('.reply-occasions');
  const events = context.enabled('events') ? config.events.filter(event => event.name?.trim()) : [];
  choices.replaceChildren(choices.querySelector('legend'), ...(globalThis.EA_RSVP_EVENTS?.choices(events) || events).map(event => eventChoice(event, mode === 'sample')));
  choices.hidden = choices.disabled = events.length === 0;
  if (mode !== 'sample') {
    get('.sample-note').textContent = mode === 'live' ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
    get('#reply-submit-label').textContent = mode === 'live' ? 'Send my reply' : 'Preview reply';
  }
}

export function createAudio(config, context) {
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
    config, templateId: 'rangrez', button, audio, volume: .18, onState: paint,
    silent: preview(context), signal: context.signal
  });
}
