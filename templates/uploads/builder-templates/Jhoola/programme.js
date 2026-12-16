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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Jhoola//EN', 'CALSCALE:GREGORIAN',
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


window.jhoolaDownload=(link,event,couple)=>download(link,calendarData(event,couple));

  const emblems = ['mehendi','sangeet','haldi','pheras'];
  const duration={mehendi:4230,sangeet:4450,haldi:4110,pheras:4500};
  const engravings={
    mehendi:'M0 19C-18 18-20 1-10-7Q3-18 16-15Q7-11 7-5C7 0 16 4 12 12Q8 19 0 19ZM1 12C-11 12-10-4-1-1C6 1 4 9 0 7Q-3 6-1 3M-14-9L-17-14M-8-14L-9-19M-2-17V-21M15-5Q21-3 18 2Q13 0 15-5Z',
    sangeet:'M-20 8Q-15 7-17-4Q-17-13-10-13Q-3-13-3-4Q-5 7 0 8ZM0 8Q5 7 3-4Q3-13 10-13Q17-13 17-4Q15 7 20 8ZM-13 9Q-10 17-7 9M7 9Q10 17 13 9M-16 4H-4M4 4H16M-10-13Q-10-20 0-20Q10-20 10-13M0-18V-11M-3 15L0 20L3 15',
    haldi:'M0-7C-13-23 13-23 0-7C3-27 22-11 5-5C23-13 23 13 7 0C27 3 11 22 5 5C13 23-13 23 0 7C-3 27-22 11-5 5C-23 13-23-13-7 0C-27-3-11-22-5-5ZM-4 0A4 4 0 1 1 4 0A4 4 0 1 1-4 0Z',
    pheras:'M-6 5C-17-3-4-9-7-21C6-17 8-7 5-4Q11-6 11-12Q18 1 7 5ZM-1 5Q-5 2 0-5Q6 3 2 5M-17 6H17V10H-17ZM-13 11L-8 19H8L13 11M-13 19H13M-13-14L-17-17M8-18L12-22'
  };
  // Each lake pavilion is a distinct, photo-free ceremony.
  function pavilion(art) {
    const roof=node('div');
    roof.className='canopy';
    roof.setAttribute('aria-hidden','true');
    roof.innerHTML='<div class="pendant"></div><div class="pendant"></div>';
    const insignia=node('div');
    insignia.className='insignia';
    insignia.setAttribute('aria-hidden','true');
    insignia.innerHTML='<svg class="emblem" viewBox="-26 -26 52 52" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+engravings[art]+'"/></svg>';
    const screen = node('div');
    screen.className='blind';
    screen.setAttribute('aria-hidden','true');
    screen.innerHTML='<i></i>';
    const ripples=node('div');
    ripples.className='reflection';
    ripples.setAttribute('aria-hidden','true');
    for(let i=0;i<7;i++)ripples.append(node('i'));
    return {roof,insignia,screen,ripples};
  }
  window.jhoolaProgramme=(events,couple,venue)=>{
    const {safeUrl,formatDay}=window.WeddingKeepsakeModel;
    const programme=document.getElementById('celebrations');
    events.forEach((event,index)=>{
      if(!event.name)return;
      const bind=(tag,key,text)=>bindEvent(node(tag),key,event,index,text);
      const art=emblems.includes(event.artwork)?event.artwork:emblems[index%4];
      const sheet=node('article');
      sheet.className='occasion';
      sheet.dataset.event=art;
      sheet.dataset.reveal=duration[art];
      const body=node('div');
      body.className='occasion-copy';
      const name=bind('h3','name',event.name);
      name.id='occasion-'+index;
      sheet.setAttribute('aria-labelledby',name.id);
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
      const {roof,insignia,screen,ripples}=pavilion(art);
      body.append(insignia,name,info,screen);
      sheet.append(roof,body,ripples);
      programme.append(sheet);
    });
  };
})();
