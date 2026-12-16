/* Two die-cut sheets and a separate floral proscenium form the paper theatre. */
window.aanganTheatre = function(stage) {
  'use strict';
  const theatre = stage.querySelector('#theatre');
  const portal = theatre.querySelector('.portal');
  const garden = stage.querySelector('.garden');

  // The aperture extends through the foot of each sheet. The same curve is
  // used for the raised gold lip, the paper edge and the debossed keyline.
  function cut(id, paper, shade, inset, rise, lip) {
    const el = document.createElement('div');
    el.className = 'mat '+id;
    const arch = 'M36 850V318 Q18 268 45 244 C39 213 64 187 92 193 C91 165 114 148 137 151 Q149 118 175 122 Q195 105 200 91 Q205 105 225 122 Q251 118 263 151 C286 148 309 165 308 193 C336 187 361 213 355 244 Q382 268 364 318 V850';
    const defs = '<defs>'+
      '<linearGradient id="'+id+'-ground" x2="0.78" y2=".45"><stop stop-color="'+paper+'"/><stop offset=".72" stop-color="'+paper+'"/><stop offset="1" stop-color="'+shade+'"/></linearGradient>'+
      '<linearGradient id="'+id+'-gold" x2=".96" y2=".32"><stop stop-color="#9e5b25"/><stop offset=".18" stop-color="#ffeabb"/><stop offset=".43" stop-color="#c99037"/><stop offset=".62" stop-color="#fff3c3"/><stop offset=".86" stop-color="#da9f54"/><stop offset="1" stop-color="#ab5c22"/></linearGradient>'+
      '<pattern id="'+id+'-jali" patternUnits="userSpaceOnUse" width="28" height="32">'+
      '<path d="M14 0Q14 12 0 16Q14 20 14 32Q14 20 28 16Q14 12 14 0Z" stroke="#fff7d5" stroke-width=".9" fill="none"/>'+
      '<path d="M14 8Q19 13 14 20Q9 13 14 8M5 14Q12 12 14 22Q5 21 5 14M23 14Q16 12 14 22Q23 21 23 14" fill="'+lip+'" stroke="#fff8d9" stroke-width=".65"/>'+
      '<circle cx="14" cy="2" r="1.15" fill="#fefbe5"/></pattern></defs>';
    const aperture = '<path d="M-80 -200H480V840H-80Z '+arch+' Z" fill-rule="evenodd"';
    const edge = '<path d="'+arch+'" fill="none" stroke-linejoin="round"';
    el.innerHTML='<svg viewBox="0 0 400 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+defs+
      '<g transform="translate('+inset+' '+rise+') scale('+(1-inset/200)+' 1)">'+
      aperture+' fill="url(#'+id+'-ground)"/>'+aperture+' opacity=".63" fill="url(#'+id+'-jali)"/>'+
      edge+' stroke="'+lip+'" stroke-width="17"/>'+edge+' stroke="url(#'+id+'-gold)" stroke-width="13"/>'+
      edge+' stroke="'+paper+'" stroke-width="9"/>'+edge+' stroke="#fffbee" stroke-width="3" stroke-dasharray=".2 5" stroke-linecap="round"/>'+
      edge+' stroke="url(#'+id+'-gold)" stroke-width="1" transform="translate(0 4)"/></g></svg>';
    theatre.append(el);
    return el;
  }
  const coral = cut('gulabi','#f7b2a3','#d76762',16,26,'#c36653');
  const blue = cut('aasman','#cde7ef','#76a9bf',0,-22,'#6999b2');

  for (const branch of garden.querySelectorAll('.festoon')) {
    // Split at each cord so the bells have different pendulum lengths.
    for(const [x,y,l,r] of [[10.2,35,0,84],[21.4,29,16,74],[31,24,26,62]]){
      const strand = document.createElement('i');
      strand.className='strand';
      strand.style.cssText='--x:'+x+'%;--y:'+y+'%;--l:'+l+'%;--r:'+r+'%';
      branch.append(strand);
    }
    const flowers=document.createElement('i');
    flowers.className='flowers';
    branch.append(flowers);
  }

  const clamp = t => Math.max(0,Math.min(1,t));
  const ease = t => (1-Math.cos(Math.PI*clamp(t)))*.5;
  const planes=[[blue,1990,3200,4810,1],[coral,2160,3480,5070,-1],[portal,2450,4640,6440,1]];
  function paint(ms) {
    // Expand the concertina, then travel through each aperture. All planes
    // share one vanishing point and leave the viewport before being hidden.
    for (const [el,start,hold,exit,sign] of planes) {
      const fold = 1-ease((ms-start)/(hold-start));
      const zoom = ease((ms-hold)/(exit-hold));
      if(el.hidden!==(ms>=exit))el.hidden=ms>=exit;
      if(ms>=exit)continue;
      el.style.transform='translateZ('+(zoom*183)+'cqw) rotateX('+(fold*-13)+'deg) rotateY('+(fold*sign*4)+'deg) scale('+(1+fold*.11)+')';
    }
    const land = ease((ms-3860)/2810);
    garden.style.transform = ms>=6670?'none':'scale('+(1+.134*(1-land))+')';
  }
  return paint;
};
