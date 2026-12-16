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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Kaleera//EN', 'CALSCALE:GREGORIAN',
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


window.kaleeraDownload=(link,event,couple)=>download(link,calendarData(event,couple));

  const emblems = ['mehendi','sangeet','haldi','pheras'];
  const duration={mehendi:4230,sangeet:4450,haldi:4110,pheras:4500};

  // Three pearl strings carry a different enamel ornament for each ceremony.
  // Each string hangs at its own depth. The middle row carries the heavy pendant.
  function necklace(){
    const chain=node('div');
    chain.className='necklace';
    chain.setAttribute('aria-hidden','true');
    chain.innerHTML='<svg viewBox="0 0 400 108" fill="none" stroke-linecap="round">'+
      [152,177,199].map((depth,i)=>{
        const path='M-7 -8 Q200 '+depth+' 407 -8';
        const size=i===1?6:3;
        return '<g class="strand"><path d="'+path+'" stroke="#c6944a" stroke-width="1.5"/>'+
          '<path d="'+path+'" stroke="#d4a773" stroke-width="'+(size+1)+'" stroke-dasharray=".1 '+(size+2)+'"/>'+
          '<path d="'+path+'" stroke="#fff1cf" stroke-width="'+size+'" stroke-dasharray=".1 '+(size+2)+'" transform="translate(0 -1)"/></g>';
      }).join('')+'</svg><div class="jewel"><i></i></div>';
    return chain;
  }
  window.kaleeraProgramme=(events,couple,venue)=>{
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
      body.append(name,info);
      const veil=node('div');
      veil.className='fringe';
      veil.setAttribute('aria-hidden','true');
      for(let i=0;i<2;i++){
        const bundle=node('div');
        for(let j=0;j<6;j++){
          const thread=node('i');
          thread.style.setProperty('--n',j);
          bundle.append(thread);
        }
        veil.append(bundle);
      }
      sheet.append(necklace(),body,veil);
      programme.append(sheet);
    });
  };
})();
