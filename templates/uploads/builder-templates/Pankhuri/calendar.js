window.pankhuriCalendar = function(date,couple,venue,{signal}) {
  if(!date)return;
  const {formatDay}=window.WeddingKeepsakeModel;
  const first=new Date(date.slice(0,8)+'01T12:00:00Z');
  const target=Number(date.slice(-2));
  const last=new Date(first);
  last.setUTCMonth(last.getUTCMonth()+1,0);
  const days=last.getUTCDate();
  const offset=first.getUTCDay();
  const month=formatDay(date,{month:'long'});
  const year=date.slice(0,4);
  const section=document.getElementById('date');
  const table=section.querySelector('table');
  const body=table.tBodies[0];
  section.querySelector('.pn-month h3').textContent=month;
  section.querySelector('.pn-month span').textContent=year;
  table.setAttribute('aria-label',month+' '+year);
  const chosen=section.querySelector('.pn-chosen time');
  chosen.dateTime=date;
  chosen.textContent=formatDay(date,{weekday:'long',day:'numeric',month:'long'});
  section.querySelector('.pn-silk span').textContent=[couple.bride,couple.groom]
    .filter(Boolean).map(name=>[...name][0]).join(' & ');
  for(let i=0;i<Math.ceil((days+offset)/7)*7;i++){
    const row=i%7===0?body.insertRow():body.rows[body.rows.length-1];
    const cell=row.insertCell(), day=i-offset+1;
    if(day<1||day>days)continue;
    cell.textContent=day;
    if(day===target){
      row.dataset.anchor='';
      cell.setAttribute('aria-label',day+', wedding day');
      cell.append(document.getElementById('date-marker').content.cloneNode(true));
    }
  }
  window.pankhuriDownload(section.querySelector('.pn-save'),{
    id:'wedding', name:couple.ceremony||'Wedding', date, time:couple.time,
    durationMinutes:300, venue:venue.name, address:venue.address, mapsLink:venue.mapsLink
  },couple);
  const folio = document.querySelector('#date .pn-folio');
  if (!folio) return;
  const heart = folio.querySelector('.pn-mark');
  const cells = Array.from(folio.querySelectorAll('td')).filter(cell => cell.textContent.trim());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Visit actual cells in the chosen month, keeping the wedding day for last.
  const path = [1,5,6,13,19,26,20,27,days,target].map((day,i)=>
    i<9 && day===target ? (day===days ? day-1 : day+1) : day);
  const stops = [0,.106,.251,.296,.436,.48,.62,.664,.752,1];
  let points = [], position = 0;
  const clamp = x => Math.max(0, Math.min(1,x));
  const ease = t => t*t*(3-2*t);

  function draw() {
    const p = reduced.matches ? 1 : position;
    const t = clamp((p - .211)/.762);
    let i = 0;
    while (i < stops.length-2 && t > stops[i+1]) i++;
    const u = (t-stops[i])/(stops[i+1]-stops[i]);
    const s = ease(u);
    const [x,y] = points[i], [xx,yy] = points[i+1];
    const curve = -Math.sin(Math.PI*u)*Math.abs(xx-x)*.024;
    heart.style.transform = 'translate('+(x+(xx-x)*s)+'px,'+(y+(yy-y)*s+curve)+'px)';
    heart.style.opacity = clamp((p-.183)*31);
    folio.classList.toggle('pn-land',t>=1);
    folio.style.setProperty('--roll',ease(clamp(p/.219))*100+'%');
    folio.style.setProperty('--hem',clamp((.229-p)*28));
    folio.style.setProperty('--finish',ease(clamp((p-.923)/.077)));
  }

  function measure() {
    const centre = day => {
      const box = cells[day-1].getBoundingClientRect();
      return [box.left+box.width*.5,box.top+box.height*.5];
    };
    const [x0,y0] = centre(target);
    points = path.map(day => {
      const [x,y] = centre(day);
      return [x-x0,y-y0];
    });
    draw();
  }

  folio.addEventListener('ink',e => {
    position = clamp(e.detail);
    draw();
  });
  reduced.addEventListener('change',draw,{signal});
  const observer=new ResizeObserver(measure);
  observer.observe(folio.querySelector('.pn-grid'));
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  document.fonts.ready.then(()=>{if(!signal.aborted)measure()});
  measure();
  folio.classList.add('pn-active');
};
