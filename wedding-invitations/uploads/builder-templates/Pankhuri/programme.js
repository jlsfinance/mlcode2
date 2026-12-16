(() => {
  'use strict';
function node(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Pankhuri//EN', 'CALSCALE:GREGORIAN',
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


window.pankhuriDownload=(link,event,couple)=>download(link,calendarData(event,couple));

  // The enamel work is printed on the silk between a pleat's two gold ribs.
  // Its small repeat follows the arc of the fan, including when almost closed.
  const paints = {
    mehendi:['#113737','#286d60','#50846a','#f79f83','#e1bc75','#fcc896'],
    sangeet:['#141732','#3d426f','#747b9b','#be7495','#c8d1cd','#ffe6bb'],
    haldi:['#942e1a','#cd6320','#eda53b','#941b2d','#ecaf57','#fff2ab'],
    pheras:['#56102b','#9a2340','#c4535c','#fdad90','#e3ae6d','#ffdbac']
  };
  const motifs = {
    mehendi:`
      <path d="M0 -101 Q-22 -119 0 -132 Q22 -119 0 -101Z" fill="#1f4947"/>
      <path d="M0 -107 Q-16 -119 0 -127 Q16 -119 0 -107Z" fill="var(--pk-pink)"/>
      <path d="M0 -112 Q-10 -119 0 -123 Q10 -119 0 -112Z" fill="#162f46"/>
      <circle cy="-118" r="1.5" fill="#ffebb9"/>`,
    sangeet:`
      <path d="M0 -134 L4 -125 L12 -122 L7 -116 L8 -106 L0 -110 L-8 -106 L-7 -116 L-12 -122 L-4 -125Z" fill="#252848"/>
      <path d="M2 -126 A7.8 7.8 0 1 0 7 -115 Q-5 -114 2 -126" fill="var(--pk-pearl)"/>
      <path d="M4 -124 L5 -121 L8 -120 L5 -119 L4 -116 L3 -119 L0 -120 L3 -121Z" fill="var(--pk-pearl)" stroke="none"/>`,
    haldi:`
      <g transform="translate(0,-118)">${Array.from({length:12},(_,n)=>`<ellipse rx="2.2" ry="5" cy="-7" fill="${n%2?'#f0801f':'#ffcd48'}" transform="rotate(${n*30})"/>`).join('')}
      <circle r="6" fill="#a7331e"/><circle r="3" fill="#ffb440"/></g>`,
    pheras:`
      <path d="M0 -104 Q-12 -116 0 -133 Q12 -116 0 -104Z" fill="#ffdaab"/>
      <path d="M0 -104 Q-13 -109 -12 -126 Q-1 -119 0 -104 M0 -104 Q13 -109 12 -126 Q1 -119 0 -104" fill="#fa8b70"/>
      <path d="M0 -104 Q-5 -112 0 -123 Q5 -112 0 -104" fill="#b83549"/>`
  };
  const crowns={
    mehendi:'Q-15 -148 -7 -149 Q-6 -153 0 -157 Q6 -153 7 -149 Q15 -148 17.8 -142',
    sangeet:'Q-10 -147 -9 -153 Q-3 -152 0 -158 Q3 -152 9 -153 Q10 -147 17.8 -142',
    haldi:'C-16 -161 16 -161 17.8 -142',
    pheras:'Q-8 -142 0 -158 Q8 -142 17.8 -142'
  };
  function makeFan(event, index) {
    const id = 'pk-' + index + '-' + event + '-';
    const [shadow,body,light,accent,leaf,pearl] = paints[event];
    const interior = `<path d="M-17.8 -142 ${crowns[event]} L6.1 -49 Q0 -44 -6.1 -49Z"/>`;
    const blade = `<g id="${id}leaf" stroke="url(#${id}foil)" stroke-width=".86" stroke-linejoin="round">
      <path d="M-1 6 L-5 -64 L5 -64 L1 6Z" fill="url(#${id}bone)" stroke-width=".55"/>
      <path d="M0 -14 L-2.5 -41 L0 -45 L2.5 -41Z" fill="#6e3423"/>
      <path d="M0 -22 V-39" stroke="#f6d58a"/>
      <g fill="url(#${id}wash)">${interior}</g>
      <path d="M-16 -140 Q0 -133 16 -140 L15 -135 Q0 -128  -15 -135Z M-7 -60 Q0 -64 7 -60 L6 -52 Q0 -49 -6 -52Z" fill="url(#${id}foil)"/>
      <path d="M-15.5 -137 Q0 -130 15.5 -137 M-6.3 -55 Q0 -52 6.3 -55" stroke="#7e3e2d"/>
      <path d="M-15 -142 Q-4 -142 0 -152 Q4 -142 15 -142 Q0 -138 -15 -142Z" fill="var(--pk-pink)"/>
      <circle cy="-144" r="1.5" fill="var(--pk-pearl)"/>
      ${motifs[event]}
      <path d="M0 -105 Q3 -94 0 -85 V-63 M0 -92 Q-9 -95 -10 -107 Q0 -105 0 -92 M0 -92 Q9 -95 10 -107 Q0 -105 0 -92" fill="var(--pk-leaf)"/>
      <path d="M0 -70 C-3 -80 -10 -80 -7.5 -92 Q0 -90 0 -79 Q0 -90 7.5 -92 C10 -80 3 -80 0 -70" fill="var(--pk-pink)"/>
      <path d="M0 -65 Q-4 -72 0 -84 Q4 -72 0 -65" fill="var(--pk-pearl)"/>
      <path d="M-14 -132 L-6 -62 M14 -132 L6 -62" stroke-dasharray="1.2 2.7"/>
      <g stroke="none" fill="url(#${id}silk)">${interior}</g>
    </g>`;
    // The pair of outer guard sticks leads. The turning order alternates so
    // each painted repeat emerges from the right side of the previous pleat.
    const leftHand = event === 'sangeet' || event === 'pheras';
    const pleats = Array.from({length:13},(_,index)=>{
      const rib = (index - 6) * (leftHand ? -1 : 1), angle = rib * 13.3;
      const lag=(6-Math.abs(rib))*.024 + (rib>0?.046:0);
      return `<g data-leaf style="--angle:${angle}deg;--lag:${lag};--delay:${(index*.103-2.68).toFixed(2)}s">
        <use href="#${id}leaf"/>
        <path class="pk-glint" opacity="0" d="M0 -153 Q0 -144 5 -144 Q0 -144 0 -135 Q0 -144 -5 -144 Q0 -144 0 -153Z" fill="#fff8dc"/>
      </g>`;
    }).join('');
    return `<svg viewBox="0 0 336 174" style="--pk-pink:${accent};--pk-leaf:${leaf};--pk-pearl:${pearl}" aria-hidden="true">
      <defs>
        <linearGradient id="${id}foil" x2="1" y2=".16">
          <stop stop-color="#dfaf58"/><stop offset=".31" stop-color="#ffdf95"/>
          <stop offset=".68" stop-color="#ffc679"/><stop offset="1" stop-color="#bd8035"/>
        </linearGradient>
        <linearGradient id="${id}bone">
          <stop stop-color="#77321b"/><stop offset=".34" stop-color="#f4bd6a"/>
          <stop offset=".63" stop-color="#d58547"/><stop offset="1" stop-color="#602416"/>
        </linearGradient>
        <linearGradient id="${id}wash" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="${light}"/><stop offset=".22" stop-color="${body}"/>
          <stop offset=".54" stop-color="${shadow}"/><stop offset="1" stop-color="${body}"/>
        </linearGradient>
        <linearGradient id="${id}silk">
          <stop stop-color="#240800" stop-opacity=".7"/><stop offset=".46" stop-color="#381520" stop-opacity=".11"/>
          <stop offset=".51" stop-color="#ffeac2" stop-opacity=".31"/><stop offset=".78" stop-color="#ffdec6" stop-opacity=".05"/>
          <stop offset="1" stop-color="#250c13" stop-opacity=".58"/>
        </linearGradient>
        <radialGradient id="${id}stud" cx=".32" cy=".21" r=".83">
          <stop stop-color="#fffdce"/><stop offset=".39" stop-color="#e5a550"/><stop offset=".8" stop-color="#893a12"/><stop offset="1" stop-color="#f4bb62"/>
        </radialGradient>
        ${blade}
      </defs>
      <g transform="translate(168,160)">
        ${pleats}
        <path d="M-15 -4 Q0 -23 15 -4 L6 6 H-6Z" fill="url(#${id}bone)" stroke="#d59e56"/>
        <circle cy="-2" r="11" fill="url(#${id}stud)"/>
        <circle cy="-2" r="8" stroke="#ffd986" stroke-dasharray="1 1" fill="${shadow}"/>
        <circle cy="-2" r="5.5" fill="url(#${id}stud)"/>
      </g>
    </svg>`;
  }

  const duration = {mehendi:2840,sangeet:2930,haldi:2680,pheras:3170};
  window.pankhuriProgramme = (events,couple,venue) => {
    const {safeUrl,formatDay} = window.WeddingKeepsakeModel;
    const programme = document.getElementById('celebrations');
    events.forEach((event,index)=>{
      if(!event.name)return;
      const bind=(tag,key,text)=>bindEvent(node(tag),key,event,index,text);
      const art=Object.hasOwn(paints,event.artwork)?event.artwork:Object.keys(paints)[index%4];
      const fan=node('article');
      fan.className='pk-fan';
      fan.dataset.event=art;
      fan.dataset.reveal=duration[art];
      const fabric=node('div');
      fabric.className='pk-pankha';
      fabric.setAttribute('aria-hidden','true');
      // Only a known illustration key and numeric position reach the SVG.
      fabric.innerHTML=makeFan(art,index);
      const body=node('div');
      body.className='pk-verse';
      body.dataset.anchor='';
      const name=bind('h3','name',event.name);
      name.id='pk-event-'+index;
      fan.setAttribute('aria-labelledby',name.id);
      const info=node('div');
      info.className='pk-unroll';
      const stamp=node('time');
      const date=bind('span','date',formatDay(event.date,{weekday:'short',day:'numeric',month:'long'}));
      const hour=bind('span','time',event.timeWording || displayTime(event.time).toLowerCase());
      if(event.date)stamp.dateTime=event.date+(event.time?'T'+event.time:'');
      stamp.hidden=date.hidden&&hour.hidden;
      stamp.append(date);
      if(!date.hidden&&!hour.hidden)stamp.append(node('i'));
      stamp.append(hour);
      const desc=bind('p','description',event.desc);
      desc.className='pk-dinner';
      const dress=bind('p','dress',event.dress);
      const address=bind('p','address',event.address);
      address.className='pk-address';
      const map=bind('a','mapLabel','Directions');
      const href=safeUrl(event.mapsLink);
      map.hidden=!href;
      if(href){map.href=href;map.target='_blank';map.rel='noopener noreferrer'}
      const save=bind('a','calendarLabel','Add to calendar');
      save.setAttribute('aria-label','Add '+event.name+' to calendar');
      download(save,calendarData({...event,venue:event.venue||venue.name,
        address:event.address||(!event.venue?venue.address:'')},couple));
      info.append(stamp,bind('p','venue',event.venue),address,desc,dress,map,save);
      body.append(name,info);
      fan.append(fabric,body);
      programme.append(fan);
    });
  };
})();
