// Bougainvillea rests on the paper from its first frame. Each sprig sways
// on its own CSS transform. The flight changes only its translation/rotation,
// so the ongoing movement carries across the instant the guest touches it.
window.createJasmineBed = function (button) {
  const field = button.querySelector('#flowers');
  const sprigs = [];
  let seed = 31672, aspect = 1;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const clamp = v => Math.max(0,Math.min(1,v));
  const varied = range => (random()-.5)*range;
  const angle = p => Math.atan2(p.y-.51,p.x-.5);
  const rows = [3,5,6,6,6,6,6,5];
  const rim = [];

  // Follow the crown, fluted columns and stone sill. Vary the end points
  // in both axes so the suspended flowers never read as a straight line.
  for (let i=0; i<12; i++) {
    const u = (i+.5)/12;
    rim.push({x:-.13+u*1.26+varied(.05),y:-.172-.05*Math.sin(u*Math.PI)+varied(.07)});
  }
  for (const x of [-.115,1.115]) {
    for (let i=0;i<10;i++) rim.push({x:x+varied(.075),y:-.134+i*.119+varied(.086)});
  }
  for (let i=0;i<11;i++) rim.push({x:-.099+i*.121+varied(.091),y:1.038+varied(.086)});
  rows.forEach((count,row) => {
    for (let j=0;j<count;j++) {
      const node = document.createElement('i');
      const x = .5+(j-(count-1)/2)*.16+varied(.066);
      const y = .079+row*.12+varied(.053);
      const size = .258+random()*.114;
      const sprite = Math.floor(random()*4);
      node.style.left = x*100+'%';
      node.style.top = y*100+'%';
      node.style.width = size*100+'%';
      node.style.backgroundPosition = (sprite%2)*100+'% '+(sprite>>1)*100+'%';
      node.style.animationDuration = (3.5+random()*1.8)+'s';
      node.style.animationDelay = -random()*5+'s';
      field.append(node);
      sprigs.push({node,x,y,size,roll:random()*360,
        spin:(random()>.5?1:-1)*(65+random()*116),
        bow:varied(.16),phase:random()*6.28,speed:random(),start:0});
    }
  });
  // Pair in angular order to keep the middle clear rather than sending
  // a blossom across another's path. DOM order still controls the overlap.
  rim.sort((a,b)=>angle(a)-angle(b));
  sprigs.sort((a,b)=>angle(a)-angle(b)).forEach((s,i)=>{ s.end=rim[i]; });

  function resize() {
    // Translation percentages use the bloom's square box, not its parent.
    if (field.clientWidth) aspect = field.clientHeight/field.clientWidth;
    for (const s of sprigs) s.last = null;
  }
  function touch(event) {
    const rect = field.getBoundingClientRect();
    const x = event.detail ? clamp((event.clientX-rect.left)/rect.width) : .5;
    const y = event.detail ? clamp((event.clientY-rect.top)/rect.height) : .5;
    for (const s of sprigs) {
      s.start = Math.min(175,145*Math.hypot(s.x-x,(s.y-y)*aspect))+s.speed*58;
    }
  }
  function draw(ms) {
    const fade = clamp((ms-3330)/2920);
    field.style.opacity = (1-fade)**2.15;
    if (fade===1) return;
    for (const s of sprigs) {
      const age = Math.max(0,ms-s.start);
      if (s.last===age) continue;
      s.last=age;
      const t = clamp(age/(910+s.speed*265));
      const travel = 1-(1-t*t)**4;
      const lift = Math.sin(Math.PI*t);
      const drift = Math.sin(s.phase+.0038*age)*travel;
      const x = (s.end.x-s.x)*travel+s.bow*lift+.031*drift;
      const y = (s.end.y-s.y)*travel-.045*lift+.023*travel*Math.sin(s.phase+.0027*age);
      s.node.style.translate = (x*100/s.size-50)+'% '+(y*aspect*100/s.size-50)+'%';
      s.node.style.rotate = (s.roll + s.spin*travel+drift*17)+'deg';
    }
  }
  return {touch,draw,resize};
};
