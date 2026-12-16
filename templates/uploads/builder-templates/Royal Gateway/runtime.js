/* Data enters once before motion initializes. Published pages never read drafts. */
(() => {
  'use strict';
  const id='royal-gateway',params=new URLSearchParams(window.EA_RENDER_QUERY||location.search);
  const publicRequest=Object.prototype.hasOwnProperty.call(window,'EA_PUBLIC_PROJECT')||params.has('public');
  const preview=!publicRequest&&['builder','preview','draftKey'].some(k=>params.has(k));
  const staticMode=!publicRequest&&(params.has('cardPreview')||params.has('staticPreview'));
  const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
  const D=window.RoyalGatewayModel,M=D?.model;
  const fail=()=>{
    if(publicRequest)window.EA_PUBLIC_RENDER_FAILED?.();
    document.documentElement.dataset.invitationReady='error';document.documentElement.classList.remove('royal-pending');document.body.className='';document.body.replaceChildren();const main=document.createElement('main');main.className='royal-error';const h=document.createElement('h1');h.textContent='This invitation could not open';const p=document.createElement('p');p.textContent='Please refresh, or check the published link with the couple.';main.append(h,p);document.body.append(main);clearTimeout(window.__royalLoadTimeout);
  };
  const notify=type=>{if(parent!==window&&location.origin!=='null')parent.postMessage({type:'everafter:royal-'+type,templateId:id},location.origin);};
  let config,project=null;
  try {
    if(!M)throw Error('Missing model');
    if(publicRequest){project=window.EA_PUBLIC_PROJECT;if(!project?.id||project.template_id!==id||project.status!=='published')throw Error('Missing public project');config=typeof project.config==='string'?JSON.parse(project.config):project.config;}
    else if(preview){config=M.createAuthorDraft();const key=params.get('draftKey');if(key?.startsWith(M.key+':draft:')&&key.length<500)for(const storage of ['sessionStorage','localStorage']){try{const saved=JSON.parse(window[storage].getItem(key)||'null');if(saved&&typeof saved==='object'&&!Array.isArray(saved)){config=saved;break;}}catch(_){}}}
    else config=M.defaults;
    if(M.validate(config,{required:publicRequest}).length)throw Error('Invalid config');config=window.EverafterTemplateOptions.orderCouple(M.create(config));
  }catch(_){fail();return;}
  const text=(selector,value,root=document)=>$$(selector,root).forEach(e=>{e.textContent=value||'';});
  const media=src=>window.EA_APP?.mediaUrl?.(src)||src;
  const image=(node,photo,container=node)=>{if(!node)return;container.hidden=!photo?.src;if(photo?.src){node.src=media(photo.src);node.alt=photo.caption||'';node.style.objectPosition=photo.src==='assets/reference/gallery/couple.jpg'?(photo.role==='groom'?'22% center':photo.role==='bride'?'78% center':'center'):'center';node.addEventListener('error',()=>{container.hidden=true;},{once:true});}else node.removeAttribute('src');};
  const formatDay=(day,opts={day:'numeric',month:'long',year:'numeric'})=>D.formatDay(day,opts);
  const photo=role=>config.photos.find(p=>p.role===role&&p.src);
  const show=(selector,yes)=>$$(selector).forEach(e=>{e.hidden=!yes;});
  const enabled=s=>M.isSectionEnabled(config,s);
  const c=config.couple;
  const longNames=c.groom.length+c.bride.length>28;
  document.documentElement.classList.toggle('royal-long-names',longNames);
  let fitFrame=0;
  function fitNames(){
    fitFrame=0;$$('.event-copy').forEach(copy=>{copy.tabIndex=copy.scrollHeight>copy.clientHeight+2?0:-1;});if(!longNames)return;
    for(const [selector,limit] of [['.gate-copy h1',innerHeight*.20],['.hero-copy h2',innerHeight*.43]]){
      const node=$(selector);if(!node)continue;node.style.fontSize='';
      let size=parseFloat(getComputedStyle(node).fontSize);
      if(selector.includes('hero')){
        const style=getComputedStyle(node),ctx=document.createElement('canvas').getContext('2d');
        if(ctx){ctx.font=style.fontWeight+' '+size+'px '+style.fontFamily;const wordWidth=Math.max(...[c.groom,c.bride].join(' ').split(/\s+/).map(word=>ctx.measureText(style.textTransform==='uppercase'?word.toUpperCase():word).width));if(wordWidth>node.clientWidth-8){size=Math.max(12,size*(node.clientWidth-8)/wordWidth);node.style.fontSize=size+'px';}}
      }
      for(let attempt=0;attempt<20&&node.getBoundingClientRect().height>limit&&size>12;attempt++){size=Math.max(12,size*.9);node.style.fontSize=size+'px';}
    }
  }
  const scheduleFit=()=>{if(!fitFrame)fitFrame=requestAnimationFrame(fitNames);};
  addEventListener('resize',scheduleFit,{passive:true});document.fonts?.ready.then(scheduleFit);document.addEventListener('DOMContentLoaded',scheduleFit);
  text('[data-groom]',c.groom);text('[data-bride]',c.bride);text('[data-groom-full]',c.groomFull||c.groom);text('[data-bride-full]',c.brideFull||c.bride);
  text('.plaque-venue',c.venueSummary||config.venues.find(v=>v.date===c.date)?.name||config.venues[0]?.name||'');
  text('#groom-lineage',c.groomFamily);text('#bride-lineage',c.brideFamily);
  text('[data-date-long]',formatDay(c.date));text('[data-weekday]',formatDay(c.date,{weekday:'long'}));
  const weddingTime=c.timeWording || (c.time ? D.formatInstant(D.dateTime(c.date,c.time,c.timezone),c.timezone,{hour:'numeric',minute:'2-digit'}) : '');
  text('[data-wedding-time]',weddingTime);
  text('[data-wedding-time-suffix]',weddingTime && !c.timeWording ? ' onwards' : '');
  show('[data-wedding-time-row]',Boolean(weddingTime));
  text('[data-hashtag]',c.hashtag);text('.invitation-message',config.invite.text);text('#invitation .section-heading>.script',config.invite.blessing);text('.footer-copy>.script',config.closing.line);text('.rsvp-card>h3',config.rsvp.heading);
  const rsvpNote=document.createElement('p');rsvpNote.className='royal-rsvp-note';rsvpNote.textContent=[config.rsvp.subtext,config.rsvp.deadline?'Kindly reply by '+formatDay(config.rsvp.deadline):''].filter(Boolean).join(' ');$('.rsvp-names').after(rsvpNote);
  for(const [key,selector] of Object.entries({heroBlessing:'.hero-copy>.script',groomLabel:'.person:first-child .person-role',brideLabel:'.person:last-child .person-role',countdown:'.countdown>.eyebrow',scratchTitle:'.scratch-card>h3',scratchInstruction:'.scratch-instruction',scratchHeadline:'.revealed-date>.script',scratchNote:'.revealed-date>.ea-scratch-note',wishesTitle:'.wishes-panel>h2',openingLabel:'.gate-copy>p'}))text(selector,config.copy[key]);
  for(const [key,section] of Object.entries({couple:'couple',story:'story',family:'families',events:'celebrations',gallery:'gallery',venue:'venue',rsvp:'rsvp',contact:'contacts'})){text('#'+section+' .section-heading>.script',config.copy[key+'Eyebrow']);text('#'+section+' .section-heading>h2',config.copy[key+'Title']);}
  $$('.person').forEach((node,i)=>{
    const role=Boolean(i)!==Boolean(config.presentation?.nameOrder?.reversed)?'bride':'groom';
    const original=photo(role), replacement=config.presentation?.[role+'-portrait']?.image;
    image($('.portrait-photo',node),replacement?{ ...original,src:replacement,role }:original,$('.painted-frame',node));
  });
  const storySeed=$('.story-row').cloneNode(true),storyList=$('.story-timeline');storyList.replaceChildren();
  config.story.forEach((item,i)=>{const node=storySeed.cloneNode(true);node.classList.toggle('story-row-reverse',i%2===1);text('.story-window>span',item.year,node);text('.story-date',item.date,node);text('h3',item.title,node);text('.story-copy>p',item.text,node);$('.story-art>img',node).src=`assets/royal-story-${i%3+1}.svg`;storyList.append(node);});
  const familySeed=$('.family-card').cloneNode(true);$$('.family-group').forEach(e=>e.remove());
  const familyGroups = new Map();
  config.families.forEach((member, index) => {
    let group = familyGroups.get(member.group);
    if (!group) {
      group = document.createElement('div');
      group.className = 'family-group';
      const title = document.createElement('h3');
      title.className = 'script family-group-title reveal';
      title.textContent = member.group;
      const grid = document.createElement('div');
      grid.className = 'family-grid';
      group.append(title, grid);
      $('#families').append(group);
      familyGroups.set(member.group, group);
    }
    const node = familySeed.cloneNode(true);
    node.dataset.eaFamilyIndex = String(index + 1);
    text('.family-name', member.name, node);
    text('.family-ribbon span', member.relation, node);
    $('.jharokha', node).src = `assets/royal-family-${index % 3 + 1}.svg`;
    image($('.family-portrait', node), photo('family:' + member.id), $('.painted-frame', node));
    $('.family-grid', group).append(node);
  });
  const eventSeed=$('.event').cloneNode(true);$$('.event').forEach(e=>e.remove());
  config.events.forEach((item,i)=>{
    const node=eventSeed.cloneNode(true);
    const mark=(element,field)=>{
      if(!element)return;
      element.dataset.eaEventField=field;
      element.dataset.eaEventIndex=String(i);
      if(item.id)element.dataset.eaEventKey=item.id;
    };
    node.classList.toggle('reverse',i%2===1);
    const title=$('h3',node);
    title.dataset.eaEventName=String(i);
    if(item.id)title.dataset.eaEventId=item.id;
    title.textContent=item.name;
    for(const [selector,field,value] of [
      ['.eyebrow','eventLabel','EVENT '+(i+1)],
      ['.event-symbol','symbol',item.symbol],
      ['.event-copy>.script','description',item.desc],
      ['[data-event-date]','date',formatDay(item.date)],
      ['[data-event-date-short]','date',formatDay(item.date,{day:'numeric',month:'short'})],
      ['[data-event-time]','time',item.time],
      ['[data-event-venue]','venue',item.venue]
    ]){
      const element=$(selector,node);
      if(element){element.textContent=value;mark(element,field);}
    }
    const dressLabel=$('small',node),dress=dressLabel.nextElementSibling;
    dressLabel.hidden=!item.dress;
    dress.textContent=item.dress;
    dress.hidden=!item.dress;
    mark(dressLabel,'dressLabel');
    mark(dress,'dress');
    if(item.mapsLink){
      const link=document.createElement('a');
      link.href=item.mapsLink;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.textContent='Directions';
      link.className='event-directions';
      mark(link,'mapLabel');
      $('.event-copy',node).append(link);
    }
    $('.event-timeline').append(node);
  });
  const gallerySeed = $('.gallery-slide').cloneNode(true), track = $('#gallery-track');
  track.replaceChildren();
  const galleryPhotos = config.photos.map((photo, index) => ({ photo, index }))
    .filter(({ photo }) => photo.role === 'gallery' && photo.src);
  galleryPhotos.forEach(({ photo, index }) => {
    const node = gallerySeed.cloneNode(true);
    node.dataset.eaRoyalGalleryIndex = String(index + 1);
    image($('.gallery-photo', node), photo);
    text('figcaption', photo.caption, node);
    track.append(node);
  });
  const venueSeed=$('.venue-card').cloneNode(true),venues=$('.venue-stack');venues.replaceChildren();
  config.venues.forEach(v=>{const node=venueSeed.cloneNode(true);text('h3',v.name,node);const values=[v.celebration,v.address,formatDay(v.date),v.time];$$('dd',node).forEach((e,i)=>{e.textContent=values[i];e.parentElement.hidden=!values[i];});const query=[v.name,v.address].filter(Boolean).join(', '),link=$('.gold-button',node);link.href=v.mapsLink||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);link.hidden=!query&&!v.mapsLink;link.rel='noopener noreferrer';const map=$('iframe',node);map.removeAttribute('src');map.dataset.mapSrc='https://maps.google.com/maps?q='+encodeURIComponent(query)+'&z=15&output=embed';map.title='Map of '+v.name;map.loading='lazy';const mapWrap=$('.venue-map',node);mapWrap.hidden=!query;if(mapWrap&&!mapWrap.dataset.mapBound){mapWrap.dataset.mapBound='1';mapWrap.addEventListener('click',()=>{const frame=$('iframe',mapWrap);if(frame&&!frame.getAttribute('src')&&frame.dataset.mapSrc)frame.src=frame.dataset.mapSrc;});}const label=$('.venue-map-overlay b',node);label.textContent=v.name;const address=document.createElement('small');address.textContent=v.address;label.append(address);venues.append(node);});
  const contactSeed=$('.contact-grid article').cloneNode(true),contacts=$('.contact-grid');contacts.replaceChildren();
  config.contacts.forEach(v=>{const node=contactSeed.cloneNode(true);text('h3',v.name,node);text('.script',v.relation,node);text('.contact-number',v.phone,node);$$('button',node).forEach((old,i)=>{const value=i?v.whatsapp:v.phone;if(!value){old.remove();return;}const a=document.createElement('a');a.href=i?'https://wa.me/'+value.replace(/\D/g,''):'tel:'+value.replace(/[^\d+]/g,'');a.textContent=i?'WhatsApp':'Call';if(i){a.target='_blank';a.rel='noopener noreferrer';}old.replaceWith(a);});contacts.append(node);});
  const wishList=$('#wishes-list');wishList.replaceChildren();config.wishes.forEach(w=>{const node=document.createElement('blockquote');node.className='wish-card';const p=document.createElement('p');p.textContent=w.message;const cite=document.createElement('cite');cite.textContent=w.name;node.append(p,cite);wishList.append(node);});
  $$('.preview-note,.contact-note,.editor-note,#wish-form,#personalise-dialog,#personalise-button,#music-toggle,#replay-gates,#skip-intro').forEach(e=>e.remove());
  show('#couple',enabled('couple'));show('#story',enabled('story')&&config.story.length);show('#families',enabled('families')&&config.families.length);show('#celebrations',enabled('events')&&config.events.length);show('#gallery',enabled('photos')&&galleryPhotos.length);show('#venue',enabled('venues')&&config.venues.length);show('#rsvp',enabled('rsvp'));show('#wishes',enabled('wishes')&&config.wishes.length);show('#contacts',enabled('contacts')&&config.contacts.length);show('.desert-footer',enabled('closing'));
  show('.date-plaque,.plaque-venue,.footer-date,#add-to-calendar',enabled('date'));
  show('.countdown',enabled('countdown'));
  show('.scratch-card',enabled('scratch'));
  show('#invitation>.section-heading',enabled('invite'));
  const skip=staticMode||!enabled('opening')||preview&&(params.has('skipIntro')||params.has('builder')&&params.get('intro')!=='1');
  if(skip){$('#entrance').hidden=true;document.body.classList.remove('gate-locked');}
  if(staticMode)document.documentElement.classList.add('royal-static');
  document.title=[c.groom,c.bride].filter(Boolean).join(' & ')+(c.groom||c.bride?' — Wedding invitation':'Wedding invitation');
  window.EAMusic?.configure(config,{templateId:id});
  let sending=false,submissionKey=null,submissionPayload='';
  async function submitRSVP(payload){if(!publicRequest||!project)throw Error('Replies are available on the published invitation.');if(sending)throw Error('Your reply is being sent.');if(!enabled('rsvp'))throw Error('This invitation is not collecting replies.');const serialized=JSON.stringify(payload);if(serialized!==submissionPayload){submissionKey=crypto.randomUUID();submissionPayload=serialized;}sending=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);try{const base=window.EA_APP?.path?.('/api/rsvp/')||'/wedding-invitations/api/rsvp/';const response=await fetch(base+encodeURIComponent(project.id),{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,submission_key:submissionKey}),signal:controller.signal});const body=await response.json();if(!response.ok)throw Error(body.error||'Your reply could not be sent. Please try again.');return body;}catch(e){if(e.name==='AbortError')throw Error('Your reply took too long. Please try again.');throw e;}finally{clearTimeout(timer);sending=false;}}
  let reloadTimer;const signature=JSON.stringify(config);
  addEventListener('message',event=>{if(publicRequest||!preview||event.source!==parent||event.origin!==location.origin||location.origin==='null')return;const d=event.data;if(!d||d.templateId!==id)return;if(d.type==='everafter:royal-config'&&d.draftKey===params.get('draftKey')){if(M.validate(d.config).length){notify('invalid');return;}const next=M.create(d.config);if(JSON.stringify(next)===signature)return;clearTimeout(reloadTimer);reloadTimer=setTimeout(()=>{try{sessionStorage.setItem(params.get('draftKey'),JSON.stringify(next));location.reload();}catch(_){notify('invalid');}},350);}if(d.type==='everafter:royal-section')showSection(d.section||d.sectionId);});
  function showSection(id){const target=M.sections.find(s=>s.id===id)?.target;if(!target)return;if(id==='opening'){if(params.get('intro')==='1'&&!params.has('skipIntro')&&!$('#entrance').hidden)return;const url=new URL(location.href);url.searchParams.set('intro','1');url.searchParams.delete('skipIntro');url.searchParams.delete('previewSection');location.replace(url.href);return;}const el=document.querySelector(target);if(el&&!el.hidden){$('#entrance').hidden=true;document.body.classList.remove('gate-locked');$('#main-content').inert=false;requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant',block:'start'}));}}
  window.RoyalGatewayRuntime=Object.freeze({ready:true,config,project,publicRequest,preview,staticMode,submitRSVP,showSection,fail});
  document.addEventListener('DOMContentLoaded',()=>{
    show('.plaque-scene',enabled('date'));
    show('.scratch-stage',enabled('scratch'));
    show('.invitation-intro',enabled('invite')||enabled('countdown'));
    show('#invitation .rosette-stage',enabled('invite'));
    show('#invitation',['invite','date','countdown','scratch'].some(enabled));
    if(staticMode)document.documentElement.classList.add('royal-static');
    if(preview&&params.has('previewSection'))showSection(params.get('previewSection'));
    document.documentElement.dataset.invitationReady='true';
    document.documentElement.classList.remove('royal-pending');
    clearTimeout(window.__royalLoadTimeout);notify('ready');notify('rendered');
    if(publicRequest)window.EA_PUBLIC_RENDER_READY?.();
  });
})();
