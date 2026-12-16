/* Enhance the existing preview form without replacing its controls or listeners. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
  const paths = {
    person: '<circle cx="12" cy="7" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 5a5 5 0 0 1 3 5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    broken: '<path d="m12 5-3 5 5 3-3 5m9.8-13.4a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.7L8.7 10.7a16 16 0 0 0 4.6 4.6l1.3-1.3a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 2.7 3Z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>'
  };
  function icon(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
    svg.classList.add('response-icon',`icon-${kind}`); svg.innerHTML=paths[kind]; return svg;
  }
  const form=document.getElementById('rsvp-form'), card=form?.closest('.rsvp-card');
  if (form && card) {
    for (const id of ['guestName','guests','message']) {
      const input=document.getElementById(id), label=form.querySelector(`label[for="${id}"]`);
      const field=document.createElement('div'); field.className='rsvp-field';
      label.before(field); field.append(label);
      if(id==='guestName') {
        const wrap=document.createElement('div');wrap.className='name-input';wrap.append(icon('person'),input);field.append(wrap);
      } else field.append(id==='guests'?input.closest('.guest-stepper'):input);
    }
    for (const radio of form.querySelectorAll('[name="attendance"]')) {
      const label=radio.nextElementSibling, yes=radio.value==='yes';
      const title=document.createElement('strong');title.textContent=yes?'Joyfully accept':'Regretfully decline';
      const note=document.createElement('em');note.textContent=yes?'We will be there':'With you in spirit';
      label.replaceChildren(icon(yes?'heart':'broken'),title,note);
    }
    const stepper=form.querySelector('.guest-stepper');stepper.prepend(icon('people'));
    const count=document.getElementById('guest-count');count.setAttribute('aria-live','polite');
    const submit=form.querySelector('[type="submit"]');submit.replaceChildren(icon('send'),document.createTextNode('Send RSVP'));
    const names=card.querySelector('.rsvp-names'), seal=card.querySelector('.rsvp-seal');
    const monogram=document.createElement('span');monogram.className='seal-monogram';seal.replaceChildren(monogram);
    const syncNames=()=>{monogram.textContent=[...names.querySelectorAll('[data-groom], [data-bride]')].map(e=>Array.from(e.textContent.trim())[0]||'').join('&');};
    syncNames();new MutationObserver(syncNames).observe(names,{childList:true,characterData:true,subtree:true});
    const ornament=document.createElement('div');ornament.className='response-ornament';ornament.setAttribute('aria-hidden','true');ornament.innerHTML='<i></i><b>❖</b><i></i>';names.after(ornament);
    for(let i=0;i<4;i++){const gem=document.createElement('i');gem.className=`response-gem gem-${i}`;gem.setAttribute('aria-hidden','true');gem.style.animationDelay=`${i*.6}s`;card.prepend(gem);}
    const glow=document.createElement('div');glow.className='response-glow';glow.setAttribute('aria-hidden','true');card.prepend(glow);
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('response-visible',e.isIntersecting)));
    observer.observe(card);document.querySelectorAll('.contact-actions').forEach(e=>observer.observe(e));
  }
  for(const actions of document.querySelectorAll('.contact-actions')) {
    [...actions.children].forEach((button,i)=>button.replaceChildren(icon(button.textContent.toLowerCase().includes('whatsapp')?'chat':'phone'),document.createTextNode(button.textContent.toLowerCase().includes('whatsapp')?'WhatsApp':'Call')));
  }
  for(const photo of document.querySelectorAll('.gallery-photo')) {
    const window=document.createElement('div');window.className='gallery-photo-window';photo.before(window);window.append(photo);
  }
})();
