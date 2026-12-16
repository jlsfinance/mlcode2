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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Mayur//EN', 'CALSCALE:GREGORIAN',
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


window.mayurDownload=(link,event,couple)=>download(link,calendarData(event,couple));

  // Only these four pen drawings enter the markup. Wedding wording is inserted as text.
  const emblems = {
    mehendi:'<path d="M28 68v-6L15 43Q13 38 18 39l10 8-5-24q0-6 5-3l6 18-3-26q2-6 6-2l3 26 1-29q3-5 6 0l-1 30 5-22q4-5 6 1l-4 27q-1 12-7 18v7Z"/><circle cx="40" cy="48" r="6"/><circle cx="40" cy="48" r="9" stroke-dasharray="1 3"/><path d="M29 61h17M28 65h18M34 28l5 2m2-8h5m5 5 4 1M26 32l4-1"/>',
    sangeet:'<g transform="rotate(21 36 42)"><path d="M13 26Q38 15 64 26v29Q38 65 13 55Z"/><ellipse cx="14" cy="40" rx="5" ry="15"/><ellipse cx="64" cy="40" rx="5" ry="15"/><path d="m16 27 8 31 7-36 7 37 8-37 8 35 7-30M25 23l6 35 7-36 7 37 7-35"/></g><path d="M49 19V7l13-3v10M49 18q-9-3-8 2t8-2m13-4q-8-3-8 2t8-2"/>',
    haldi:'<path d="M11 40h55Q61 58 48 60H30Q16 57 11 40Zm21 20-5 5h24l-4-5M17 39Q37 10 61 39M15 46h48M21 51h35"/><path d="M38 27q-5-16 4-22 6 14-4 22Zm-2-1Q23 25 22 13q12-1 14 13ZM43 26q4-12 17-12-2 12-17 12Z"/>',
    pheras:'<path d="M7 46h62v6H7ZM14 52h48v6H14ZM20 58h36v6H20ZM26 46Q14 39 24 21q1 9 6 9Q27 14 41 5q-1 13 8 18 5 5 4 11 5-3 6-10 7 15-7 22M34 46q-7-6 5-17-1 5 5 9 4 4-1 8M10 20l2-5 2 5-2 5Zm46-10 2-5 2 5-2 5Z"/>'
  };
  const duration={mehendi:3620,sangeet:3810,haldi:3540,pheras:3950};
  window.mayurProgramme=(events,couple,venue)=>{
    const {safeUrl,formatDay}=window.WeddingKeepsakeModel;
    const programme=document.getElementById('celebrations');
    events.forEach((event,index)=>{
      if(!event.name)return;
      const bind=(tag,key,text)=>bindEvent(node(tag),key,event,index,text);
      const art=Object.hasOwn(emblems,event.artwork)?event.artwork:Object.keys(emblems)[index%4];
      const arch=node('article');
      arch.className='occasion';
      arch.dataset.event=art;
      arch.dataset.reveal=duration[art];
      const frame=node('div');
      frame.className='arch-frame';
      frame.setAttribute('aria-hidden','true');
      frame.innerHTML='<div class="jaali"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="marble"></div>';
      const body=node('div');
      body.className='occasion-copy';
      const sign=node('div');
      sign.className='emblem';
      sign.setAttribute('aria-hidden','true');
      sign.innerHTML='<svg viewBox="0 0 76 76" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+emblems[art]+'</svg>';
      const name=bind('h3','name',event.name);
      name.id='occasion-'+index;
      arch.setAttribute('aria-labelledby',name.id);
      const info=node('div');
      info.className='occasion-where';
      info.dataset.anchor='';
      const stamp=node('time');
      const date=bind('span','date',formatDay(event.date,{weekday:'short',day:'numeric',month:'long'}));
      const hour=bind('span','time',event.timeWording || displayTime(event.time).toLowerCase());
      if(event.date)stamp.dateTime=event.date+(event.time?'T'+event.time:'');
      stamp.hidden=date.hidden&&hour.hidden;
      stamp.append(date);
      if(!date.hidden&&!hour.hidden)stamp.append(node('i'));
      stamp.append(hour);
      const desc=bind('p','description',event.desc);
      desc.className='celebration-dinner';
      const dress=bind('p','dress',event.dress);
      const address=bind('p','address',event.address);
      address.className='celebration-address';
      const map=bind('a','mapLabel','Directions');
      const href=safeUrl(event.mapsLink);
      map.hidden=!href;
      if(href){map.href=href;map.target='_blank';map.rel='noopener noreferrer'}
      const save=bind('a','calendarLabel','Add to calendar');
      save.setAttribute('aria-label','Add '+event.name+' to calendar');
      download(save,calendarData({...event,venue:event.venue||venue.name,
        address:event.address||(!event.venue?venue.address:'')},couple));
      info.append(stamp,bind('p','venue',event.venue),address,desc,dress,map,save);
      body.append(sign,name,info);
      arch.append(frame,body);
      programme.append(arch);
    });
  };
})();
