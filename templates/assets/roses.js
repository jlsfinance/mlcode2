window.createKaleeraRoses = function (root, density, modest) {
  'use strict';
  const air=root.querySelector('#air'), ctx=air.getContext('2d');
  const cover=root.querySelector('#cover'), sheet=root.querySelector('#petals');
  const pi=Math.PI;
  const clamp=v=>Math.min(1,Math.max(0,v));
  let w,h,scale;
  // Stable starts keep the front of the shower registered with the silk
  // underneath on replay, rotation and frames dropped during a slow decode.
  let seed=817;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const breeze=repeat(21,i=>({x:random(),y:random(),size:.016+.039*random(),speed:8+random()*11,angle:random()*7,kind:i%4}));
  const shimmer=repeat(25,i=>({x:random(),y:random(),offset:random()*6,speed:1+random(),big:i%4===1}));
  const shower=repeat(modest?48:78,i=>({
    born:.35+random()*1.54,dx:random()*1.5-.75,dy:.36+random()*.82,
    spin:random()*8-4,depth:random(),phase:random()*pi*2,kind:i%4
  }));
  const rain=repeat(modest?50:76,i=>({
    born:1.63+random()*1.77,x:random(),speed:1.28+random()*1.84,phase:random()*5,
    depth:random(),kind:i%4
  })).sort((a,b)=>a.depth-b.depth);
  const rows=[];
  function row(count,offset,size,near){
    for(let i=0;i<count;i++)rows.push({
      x:(i+.5)/count*1.55-.275,y:offset+random()*.045,
      size:size*(.92+random()*.18),spin:random()*6,rate:random()*3-1.5,
      kind:near?i%4:i%2?2:0,near
    });
  }
  row(8,-.066,.45,false);row(8,.014,.48,false);
  row(8,-.156,.38,true);row(9,.092,.39,true);
  row(6,-.04,.62,true);row(4,.038,.73,true);

  // Build small mip levels once. Only the petals nearest the lens go soft.
  let leaves;
  function mip(kind,side,blur){
    const image=document.createElement('canvas');
    image.width=image.height=side;
    const brush=image.getContext('2d');
    const d=sheet.naturalWidth/2;
    if(blur)brush.filter='blur('+blur+'px)';
    brush.drawImage(sheet,(kind%2)*d,(kind>>1)*d,d,d,0,0,side,side);
    return image;
  }
  function resize(width,height,compact){
    const resolution=compact ? .93 : density;
    w=width;h=height;scale=w/h;
    air.width=Math.round(w*resolution);air.height=Math.round(h*resolution);
    ctx.setTransform(air.width/w,0,0,air.height/h,0,0);
    if(!leaves&&sheet.naturalWidth)leaves=repeat(4,i=>[mip(i,48,0),mip(i,150,0),mip(i,278,0),mip(i,190,3.3)]);
  }
  function petal(kind,x,y,size,angle,tilt,opacity=1,soft=false){
    if(!leaves||opacity<.01||size<.3||x+size<0||y+size<0||x-size>w||y-size>h)return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    // A cupped petal retains a curved edge even when it rolls side-on.
    ctx.scale(1,Math.sqrt(.082+.918*tilt*tilt));
    ctx.globalAlpha=opacity;
    ctx.drawImage(leaves[kind][soft?3:size<32?0:size<126?1:2],-size/2,-size/2,size,size);
    ctx.restore();
  }
  function sparkle(x,y,size,a){
    ctx.save();
    ctx.translate(x,y);ctx.rotate(.24);ctx.globalAlpha=a;
    ctx.fillStyle='#fffbdb';
    ctx.beginPath();
    ctx.moveTo(0,-size);ctx.lineTo(size*.14,-size*.16);ctx.lineTo(size*.72,0);
    ctx.lineTo(size*.14,size*.16);ctx.lineTo(0,size);ctx.lineTo(-size*.14,size*.16);
    ctx.lineTo(-size*.72,0);ctx.lineTo(-size*.14,-size*.16);ctx.fill();
    ctx.restore();
  }
  function atmosphere(t,inside){
    for(const b of shimmer){
      const a=Math.pow(.5+.5*Math.sin(t*b.speed+b.offset),6);
      if(a<.03)continue;
      const x=b.x>.5?.79+(b.x-.5)*.4:.015+b.x*.4;
      sparkle(w*(x+.025*Math.cos(t+b.offset)),h*b.y,w*(b.big?.015:.008),a*.92);
    }
    for(const [i,b] of breeze.entries()){
      const p=(t/b.speed+b.y)%1;
      const flight=t*1.24+b.angle;
      const edge=(i%2?1:0)+(i%2?-1:1)*(.03+b.x*.19);
      const pos=inside&&p>.46?edge+(b.x-.5)*Math.min(1,(p-.46)*4):edge;
      const x=w*(pos+.061*Math.sin(flight*.7)+.036*Math.sin(t*.42+b.angle));
      const fade=Math.min(1,p*14,(1-p)*10);
      petal(b.kind,x,h*p,w*b.size,flight,.14+.84*Math.cos(flight*1.4),fade*(inside?.84:.59));
    }
  }
  function scatter(s,dir){
    for(const a of shower){
      const f=(s-a.born)/1.66;
      if(f<=0||f>=1)continue;
      const x=w*(.5+dir*(.245*Math.sin(5.3*a.born)+a.dx*f)+.054*Math.sin(6*f+a.phase));
      const y=h*(.59-a.dy*f+1.78*f*f);
      const d=w*(.027+.077*a.depth)*(1+f*1.6);
      petal(a.kind,x,y,d,a.phase+f*a.spin,.12+.86*Math.cos(a.phase+f*7),clamp(f*17)*clamp((1-f)*6));
    }
  }
  function cascade(s,dir){
    // A diagonal wave is opaque along the cut. It uncovers a solid portrait
    // from the sky down rather than fading the couple through the silk.
    const front=(s-1.64)*.707;
    const left=front+.109*dir, right=front-.109*dir;
    if(front>-.13&&front<1.14){
      cover.style.clipPath='polygon(0 '+left*100+'%,100% '+right*100+'%,100% 100%,0 100%)';
    }
    for(const b of rain){
      const p=(s-b.born)/b.speed;
      if(p<0||p>1)continue;
      const x=w*(b.x+.092*Math.sin(p*6+b.phase));
      const y=h*(-.17+p*1.44);
      const d=w*(.025+b.depth*b.depth*.131);
      petal(b.kind,x,y,d,b.phase+p*4.5,.18+.82*Math.sin(p*7+b.phase),clamp((1-p)*6));
    }
    if(front>1.55||front<-.53)return;
    for(const a of rows){
      const x=a.x+.077*Math.sin(s*2.1+a.spin)+.08*dir*(front-.5);
      const y=front+dir*.218*(.5-x)+a.y*scale;
      const turn=s*a.rate+a.spin;
      petal(a.kind,x*w,y*h,w*a.size,turn,a.near ? .73+.27*Math.cos(turn*1.35) : .92,1,a.size>.72);
    }
  }
  function draw(t,ms,dir,moving,flight){
    ctx.clearRect(0,0,w,h);
    if(!moving)return;
    const s=ms/1000;
    if(s>2.55){
      window.paintKaleeraDoves(ctx,w,h,flight);
      // Keep the two flashes attached to the bride's wrists as the camera settles.
      if(s>4.8){
        const width=Math.max(w,h*.5), height=width*2;
        for(const [px,py] of [[.478,.744],[.784,.733],[.766,.763]]){
          const a=Math.pow(Math.max(0,Math.sin(t*2.35+px*21+py*73)),18);
          if(a>.02)sparkle(w/2+(px-.5)*width,py*height+(h-height)*.98,.023*w,a);
        }
      }
    }
    atmosphere(t,s>2.45);
    if(s>.28&&s<3.7)scatter(s,dir);
    if(s> .8&&s<6.72)cascade(s,dir);
  }
  return {resize,draw};
};
