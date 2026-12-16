/* All customer wording is text. The platform applies the separate Layers styles. */
window.renderPankhuri = function(config, context) {
  'use strict';
  const { couple, invite, details, closing } = config;
  const { enabled, card, model } = context;
  const { formatDay, image, safeUrl, validDay } = window.WeddingKeepsakeModel;
  const venue = enabled('venue') ? config.venue : {};
  const date = enabled('date') && validDay(couple.date) ? couple.date : '';
  const $ = (s,r=document) => r.querySelector(s);
  const all = (s,r=document) => [...r.querySelectorAll(s)];
  function write(node,value='') {
    node.textContent = value;
    node.hidden = !value;
    node.classList.toggle('multi-line',value.includes('\n'));
  }
  const names = [couple.bride,couple.groom].filter(Boolean);
  const title = names.join(' & ') || 'Pankhuri';
  document.title = title + ' · EverAfter';
  $('meta[name="description"]').content = 'Wedding invitation · ' + title;
  $('#stage').setAttribute('aria-label',title);
  all('#pankhuri [data-bride]').forEach(el=>write(el,couple.bride));
  all('#pankhuri [data-groom]').forEach(el=>write(el,couple.groom));
  all('#pankhuri [data-join]').forEach(el=>write(el,names.length===2?'&':''));
  write($('.prelude'),invite.coverLabel);
  write($('.prayer p'),invite.invocation);
  for(const stamp of all('.when')) {
    const day = $('[data-date]',stamp);
    write(day,formatDay(date,{day:'numeric',month:'long',year:'numeric'}));
    if(date)day.dateTime=date;
    write($('[data-city]',stamp),venue.city);
    $('i',stamp).hidden=!date||!venue.city;
    stamp.hidden=!date&&!venue.city;
  }
  write($('.dear'),invite.greeting);
  write($('.personal'),invite.text);
  write($('.with-love'),invite.signoff);
  write($('.signature'),invite.note);
  all('.two-families > div').forEach((block,i)=>{
    const person=i?'groom':'bride';
    write($('h3 span',block),invite[person+'Surname']);
    const parents=invite[person+'Family'];
    write($(':scope > span',block),parents?invite[person+'Kinship']:'');
    write($('p',block),parents);
  });
  $('.two-families i').hidden=names.length!==2;
  for(const [i,period] of ['day','evening'].entries()){
    const column=$('.wardrobe').children[i];
    write($('h3',column),details[period+'Label']);
    write($('p',column),details[period+'Note']);
    column.hidden=!details[period+'Note'];
  }
  all('.samples b').forEach((fabric,i)=>{
    const color=details['color'+(i+1)];
    if(/^#[0-9a-f]{6}$/i.test(color))fabric.style.setProperty('--swatch',color);
  });
  write($('#venue [data-lead]'),venue.heading);
  write($('#venue h2 em'),venue.city);
  write($('.arrive h3'),venue.name);
  write($('.arrive address'),venue.address);
  write($('.arrive p'),venue.note);
  const directions=safeUrl(venue.mapsLink);
  $('.map-link').hidden=!directions;
  if(directions)$('.map-link').href=directions;
  write($('.sign-off p'),closing.line);

  const album=$('#keepsakes');
  let count=0;
  if(!card&&enabled('photos'))config.photos.forEach((photo,i)=>{
    const src=image(photo.src);
    if(!src)return;
    const figure=document.createElement('figure');
    const vows=count++%2===1;
    figure.className='print '+(vows?'vows':'palm');
    figure.dataset.reveal=vows?'3100':'2900';
    figure.dataset.photoIndex=i;
    const mount=document.createElement('div');
    mount.className='mount';
    mount.dataset.anchor='';
    const print=document.createElement('img');
    print.loading='lazy';
    print.alt=photo.label||photo.caption||'Wedding photograph '+count;
    print.src=/^\/(api|uploads)\//.test(src)?window.EA_APP?.path(src)||src:src;
    mount.append(print);
    for(const material of vows?['silk-screen']:['tissue','tissue']){
      const paper=document.createElement('i');
      paper.className=material;
      paper.setAttribute('aria-hidden','true');
      mount.append(paper);
    }
    const caption=document.createElement('figcaption');
    write(caption,photo.caption);
    figure.append(mount,caption);
    album.append(figure);
  });

  const events=enabled('events')&&!card?config.events:[];
  window.pankhuriProgramme(events,couple,venue);
  window.startPankhuriReply(config,context);
  const blank={
    date:!date, events:!events.some(event=>event.name), photos:!count,
    details:!details.dayNote&&!details.eveningNote,
    venue:!venue.name&&!venue.address&&!venue.note&&!directions,
    invite:!names.length&&!invite.text&&!invite.note
  };
  for(const {id,target} of model.sections){
    if(id==='opening'||id==='couple')continue;
    const chapter=document.getElementById(target);
    chapter.hidden=card||!enabled(id)||!!blank[id];
    chapter.toggleAttribute('data-ea-section-hidden',chapter.hidden);
  }
  for(const arc of all('.arc')){
    const chapter=arc.classList.contains('return-arc')?arc.previousElementSibling:arc.nextElementSibling;
    arc.hidden=chapter.hidden;
  }
  for(const link of all('#guide nav a')){
    link.hidden=$(link.hash).hidden;
  }
  const next=$('#chapters .chapter:not([hidden])');
  $('#continue').hidden=!next;
  if(next)$('#continue').href='#'+next.id;
  $('#guide-button').hidden=!next;
  $('#restart').hidden=card||!enabled('opening');
  $('#pankhuri').toggleAttribute('data-short',!next);
  const chars=text=>[...text.replace(/\p{M}/gu,'')].length;
  const length=Math.max(1,chars(names.join('')));
  const stage=$('#stage');
  stage.style.setProperty('--names-fit',Math.min(1,11/length).toFixed(3));
  stage.classList.toggle('long-names',length>19);
  stage.classList.toggle('dense',chars(invite.coverLabel+invite.invocation+(venue.city||''))>76);
  stage.classList.toggle('devanagari',/[\u0900-\u097f]/.test(names.join('')));
  if(length>17)$('.two-families').classList.add('long');
  window.pankhuriCalendar(date,couple,venue,context);
};
