// All dates use the couple's timezone. Keep the event list in author order.
(function () {
'use strict';
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function node(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function mediaPath(value) {
  const src = window.WeddingKeepsakeModel.image(value);
  if (!src) return '';
  return /^\/(?:api|uploads)\//.test(src) ? window.EA_APP?.path(src) || src : src;
}

function displayTime(time) {
  if (!window.WeddingKeepsakeModel.validTime(time)) return '';
  const [hours, minutes] = time.split(':');
  return (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' AM' : ' PM');
}

const timestamp = date => date.toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z';
const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[,;]/g, '\\$&');

// RFC 5545 folds at 75 UTF-8 octets. Keep each Unicode code point intact.
function fold(line) {
  let bytes = 0, result = '';
  for (const character of line) {
    const code = character.codePointAt(0);
    const width = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
    if (bytes + width > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += character;
    bytes += width;
  }
  return result;
}

function calendarData(event, couple) {
  const start = window.WeddingKeepsakeModel.dateTime(event.date, event.time, couple.timezone);
  if (!start) return null;
  const requested = Number(event.durationMinutes);
  const minutes = Number.isInteger(requested) && requested > 0 && requested <= 1440 ? requested : 120;
  const end = new Date(start.getTime() + minutes * 60000);
  const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
  const title = [names, event.name].filter(Boolean).join(' - ');
  const address = [event.venue, event.address].filter(Boolean).join(', ');
  const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
  const uid = [window.EA_PUBLIC_PROJECT?.id || names, event.id, event.date].join('-');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Mogra//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:' + escapeText(uid) + '@everafter.makebiodata.shop',
    'DTSTAMP:' + timestamp(new Date()), 'DTSTART:' + timestamp(start), 'DTEND:' + timestamp(end),
    'SUMMARY:' + escapeText(title), 'LOCATION:' + escapeText(address), 'DESCRIPTION:' + escapeText(description),
    'END:VEVENT', 'END:VCALENDAR', ''
  ];
  const body = lines.map(fold).join('\r\n');
  // Encoding via URLSearchParams also handles an incomplete surrogate during a
  // live text edit. Unlike a Blob URL this link needs no revocation on re-render.
  const encoded = new URLSearchParams([['', body]]).toString().slice(1).replace(/\+/g, '%20');
  return {
    href: 'data:text/calendar;charset=utf-8,' + encoded,
    filename: (title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 64) || 'Wedding') + '.ics'
  };
}

function download(link, data) {
  link.hidden = !data;
  if (data) {
    link.href = data.href;
    link.download = data.filename;
  } else {
    link.removeAttribute('href');
    link.removeAttribute('download');
  }
}

function bindEvent(element, field, event, index, text) {
  if (text !== undefined) {
    element.textContent = text;
    element.hidden = !text;
  }
  element.dataset.eaEventIndex = String(index);
  element.dataset.eaEventField = field;
  element.dataset.eaEventKey = event.id;
  if (field === 'name') {
    element.dataset.eaEventId = event.id;
    element.dataset.eaEventName = String(index);
  }
  return element;
}


const artwork = ['mehndi','sangeet','haldi','wedding'];
function stamp({ date, time, timeWording }, bind) {
  const day = bind(node('span'), 'date', window.WeddingKeepsakeModel.formatDay(date, { day:'numeric', month:'long' }));
  const hour = bind(node('span'), 'time', timeWording || displayTime(time).replace(':00 ', ' ').toLowerCase());
  const result = node('time');
  result.append(day, day.hidden || hour.hidden ? '' : ' · ', hour);
  result.hidden = day.hidden && hour.hidden;
  return result;
}

window.mograProgramme = function(config, context) {
  const {couple, venue} = config;
  const location = context.enabled('venue') ? venue : {};
  const events = context.enabled('events') ? config.events : [];
  const {safeUrl} = window.WeddingKeepsakeModel;
  const dialog = $('#eventModal');
  const palette = [];
  const wedding = calendarData({
    id:'wedding-day', name:couple.ceremony || 'Wedding', date:couple.date, time:couple.time,
    venue:location.name, address:location.address || [location.city,location.state].filter(Boolean).join(', '),
    mapsLink:location.mapsLink
  },couple);
  download($('#keep'), wedding);
  $('#keep').hidden = true;
  const open = sheet => {
    for (const el of $$('.sheet',dialog)) el.hidden = sheet !== el;
    dialog.setAttribute('aria-labelledby', $('h2',sheet).id);
    if (!dialog.open) dialog.showModal();
    sheet.scrollTop = 0;
  };
  events.forEach((entry,index) => {
    if (!entry.name) return;
    const bind = (el, field, value) => bindEvent(el,field,entry,index,value);
    const panel = node('button');
    panel.type = 'button';
    panel.className = 'occasion';
    panel.setAttribute('aria-haspopup','dialog');
    const art = Math.max(0,artwork.indexOf(entry.artwork));
    panel.dataset.artwork = artwork[art];
    const loom = node('span'); loom.className = 'loom';
    loom.style.backgroundPosition = (art % 2 ? '100%' : '0') + ' ' + (art >= 2 ? '100%' : '0');
    const words = node('span'); words.className = 'silkWords';
    const title = bind(node('span'),'name',entry.name); title.className = 'function';
    if (entry.name.length > 10) title.dataset.long = '';
    const venueText = bind(node('span'),'venue',entry.venue); venueText.className = 'where';
    const more = bind(node('span'),'moreLabel','View details'); more.className = 'view';
    const when = stamp(entry, bind);
    words.append(title,when,venueText,more);
    const shine = node('span'); shine.className = 'lustre';
    const override = mediaPath(entry.image);
    if (override) {
      const photo = bind(node('img'),'photo');
      photo.className = 'mg-custom-art';
      photo.src = override; photo.alt = ''; photo.loading='lazy';
      loom.append(photo);
    }
    loom.append(words,shine);
    for (const bottom of [false,true]) {
      const rod = node('span'); rod.className = bottom ? 'rod bottom' : 'rod';
      rod.setAttribute('aria-hidden','true'); rod.append(node('i'));
      if (bottom) rod.append(node('b'));
      panel.append(rod);
    }
    panel.prepend(loom);
    panel.setAttribute('aria-label',['View '+entry.name+' details',when.textContent,entry.venue].filter(Boolean).join(', '));
    $('#occasions').append(panel);

    const sheet = $('#ceremony').content.firstElementChild.cloneNode(true);
    const photo = bind($('img',sheet),'photo');
    photo.src = override || 'art/event'+art+'.webp'; photo.alt=entry.name;
    const h = bind($('h2',sheet),'name',entry.name);
    h.id = 'detailTitle-'+index;
    $('.caps',sheet).replaceChildren(stamp(entry, bind));
    bind($('.location',sheet),'venue',entry.venue);
    bind($('.address-line',sheet),'address',entry.address || (!entry.mapsLink && location.name !== entry.venue ? location.name : ''));
    bind($('.description',sheet),'description',entry.desc);
    $('.detail-palette',sheet).textContent = entry.palette || '';
    bind($('.detail-look',sheet),'dress',entry.dress);
    const [map,save] = $$('.event-actions a',sheet);
    const query = [entry.venue,entry.address || location.name,location.city].filter(Boolean).join(', ');
    const url = safeUrl(entry.mapsLink) || (query && 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query));
    bind(map,'mapLabel');
    if (url) map.href = url; else map.hidden = true;
    bind($('span',save),'calendarLabel');
    save.dataset.saveEvent=entry.id;
    download(save,calendarData({...entry,address:entry.address || [location.name, location.city].filter(Boolean).join(', ')},couple));
    dialog.append(sheet);
    panel.onclick = () => open(sheet);
    if (context.enabled('details') && (entry.dress || entry.palette || entry.color1 || entry.color2 || entry.color3)) {
      const tab = bind(node('button'),'tabLabel',entry.short || entry.name);
      const order = palette.length;
      tab.onclick = () => outfit(order);
      $('.style-nav').append(tab);
      palette.push({entry,index,tab});
    }
  });
  $('#styles').hidden = !palette.length;
  $('.palette-cue').hidden = palette.length < 2;
  function outfit(i) {
    if (!palette[i]) return;
    const {entry,index} = palette[i];
    palette.forEach(({tab},j)=>tab.setAttribute('aria-pressed',String(i===j)));
    const dyes = [entry.color1,entry.color2,entry.color3].filter(v=>/^#[0-9a-f]{6}$/i.test(v));
    const holder = $('#fabric');
    holder.hidden = !dyes.length;
    while(holder.children.length>dyes.length) holder.lastChild.remove();
    dyes.forEach((d,j)=>{
      const sw = holder.children[j] || node('i');
      sw.style.setProperty('--dye',d);
      if (!sw.parentNode) holder.append(sw);
    });
    const hues = $('#hues');
    hues.textContent = entry.palette || '';
    hues.hidden=!entry.palette;
    bindEvent($('#wardrobe'),'dress',entry,index,entry.dress || '');
    if (!document.documentElement.classList.contains('gentle') && $('#styles').classList.contains('seen')) {
      for (const el of $$('#hues,#wardrobe')) {
        el.getAnimations().forEach(a=>a.cancel());
        el.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'});
      }
    }
  }
  outfit(0);
  const album = context.enabled('photos') ? config.photos.map((item,index)=>({...item,index,src:mediaPath(item.src)})).filter(item=>item.src) : [];
  return {outfit,open,album};
};
})();
