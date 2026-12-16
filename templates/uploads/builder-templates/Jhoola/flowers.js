window.createJhoolaFlowers = function (root, density, modest) {
  'use strict';
  const get = id => root.querySelector('#'+id);
  const screen = get('screen'), air = get('air'), mogra = get('mogra');
  const garlands = screen.getContext('2d'), front = air.getContext('2d');
  const {cos, sin, PI} = Math;
  const mix = (t, a, b) => Math.min(1,Math.max(0,(t-a)/(b-a)));
  function smooth(t,a,b) { const x=mix(t,a,b); return x*x*(3-2*x); }
  let W, H, cached=false, baseTime=0;
  // On small devices reuse the same decoded strand on independent pendulums.
  // Only their transforms change, avoiding hundreds of textured strips per frame.
  function pendulums(){
    const layer=document.createElement('div');
    layer.className='strings';
    layer.setAttribute('aria-hidden','true');
    layer.hidden=true;
    screen.after(layer);
    const lines=[];
    for(let i=7;i>=0;i--)for(const side of [-1,1]){
      const el=document.createElement('div');
      const phase=side*2.3+i*4.4;
      el.style.height=(83+7*sin(i*1.9)+3.5*i)+'%';
      el.style.top=(-8-5.1*sin(phase))+'%';
      el.style.left=(50+side*(i+.5)*6.3)+'%';
      el.style.scale=String(side)+' 1';
      layer.append(el);
      lines.push({el,phase,start:2840+i*87+(side>0?93:0),distance:68-5.35*i});
    }
    let held=false;
    return ms=>{
      if(ms>5770){layer.hidden=true;held=false;return;}
      if(ms<1600 && held)return;
      held=ms<1600;
      layer.hidden=false;
      const push=smooth(ms,1650,5210);
      layer.style.transform='scale('+(1+.18*push)+')';
      const part=smooth(ms,2980,5090);
      layer.style.backgroundColor='rgba(255,231,186,'+(.43*(1-part))+')';
      for(const line of lines){
        const {el,start,distance,phase}=line;
        const q=smooth(ms,start,start+2050);
        const sway=1.5*sin(phase+Math.max(0,ms-1600)*.00185);
        const tilt=sway+13*sin(PI*q);
        el.style.transform='translateX('+(q*distance)+'cqw) rotate('+tilt+'deg)';
      }
    };
  }
  function resize() {
    cached=false;
    W = air.width = Math.round(root.clientWidth*density);
    H = air.height = Math.round(root.clientHeight*density);
    if(!screen.hidden) {
      screen.width=W; screen.height=H;
    }
  }
  function curtain(ms, t) {
    // Prepare the first frame underneath the closed doors, so allocating
    // the canvas and uploading the flowers never interrupts the door swing.
    const startTime=1400;
    if(ms<startTime && cached) return;
    if (ms > 5770 || !garlands || !mogra.naturalWidth) {
      if (!screen.hidden) {
        cached=false;
        screen.hidden=true;
        screen.width=screen.height=1;
      }
      return;
    }
    if (screen.hidden) {
      screen.width=W; screen.height=H; screen.hidden=false;
    }
    if(ms<startTime || !cached) { cached=true; baseTime=t; }
    // When only a slit of the garland is visible, move the doors over the
    // prepared frame. Start the sway from the same pose as the slit widens.
    t=baseTime + Math.max(0, ms-startTime)/1000;
    const c=garlands;
    const sw=mogra.naturalWidth, sh=mogra.naturalHeight;
    c.clearRect(0,0,W,H);
    const push=smooth(ms,Math.max(1520,startTime),5240);
    const part=smooth(ms,3210,5470);
    c.fillStyle='rgba(255,231,186,'+(.43*(1-smooth(ms,2890,4680)))+')';
    c.fillRect(0,0,W,H);

    // Each half is drawn from the edge to the centre. The centre ropes are closest
    // to the lens. Pull at the upper third, letting the weighted bells follow.
    for(let i=7; i>=0; i--){
      for(const dir of [-1,1]) {
        const phase=dir*2.3+i*4.4;
        const start=2870+i*94+(dir>0 ? 90 : 0);
        const x0=W*(.5+dir*(i+.5)*(.063+.012*push));
        const length=H*(.80+.16*push+.07*sin(i*1.9)+.035*i);
        const width=length*sw/sh*(.86+.13*cos(i));
        const top=-H*(.082+.11*push+.051*sin(phase));
        const count=ms<start ? 3 : 17;
        const slice=length/count;
        const half=width/2;
        function at(p) {
          const held=p < .35 ? (.35-p)*830 : (p-.35)*1130;
          const q=smooth(ms, start+held, start+held+1980);
          const spread=(.667-.055*i)*q;
          const drift=p*.019*sin(t*1.8+phase) + .003*sin(phase+p*4);
          return x0+W*(dir*spread+drift);
        }
        const scale=1+.12*push;
        let x=at(0);
        if((at(1)-W/2)*dir>W*.61 && (x-W/2)*dir>W*.61) continue;
        for(let s=0;s<count;s++){
          const nx=at((s+1)/count);
          const y=top+s*slice;
          if (y+slice>=0 && x+width>0 && x-width<W) {
            const slope=(nx-x)/slice;
            c.setTransform(dir*scale,0,slope,1,x,y);
            c.drawImage(mogra,0,s*sh/count,sw,sh/count,
              -half,0,width,slice+.66);
          }
          x=nx;
        }
      }
    }
    c.resetTransform();
    // Backlight on the strings as the camera passes between them.
    if(part===0||part===1)return;
    const glow=c.createRadialGradient(W*.32,H*.47,0,W*.32,H*.47,W*.85);
    glow.addColorStop(0,'rgba(255,250,221,'+.65*sin(PI*part)+')');
    glow.addColorStop(1,'rgba(255,236,172,0)');
    c.fillStyle=glow;
    c.fillRect(0,0,W,H);
  }
  const petal=new Path2D('M-1 0 Q-.38 -.94 .3 -.76 C1.23 -.69 .78 -.28 .92 .04 Q.92 .75 .05 .63 Q-.53 .57 -1 0');
  const fold=new Path2D('M-1 0 Q-.55 .55 .3 .55 Q.02 .26 -1 0');
  const glint=new Path2D('M-1 0 Q-.075 -.06 0 -1.54 Q.06 -.07 1 0 Q.08 .04 0 1.54 Q-.065 .06 -1 0');
  const hues=[
    ['#b01c51','#fa81ab','#ffdfdc'], ['#d96767','#ffbaab','#fff2da'],
    ['#971239','#e23a66','#ffabc4'], ['#c5915a','#ffefc9','#fffbe5'],
    ['#be4940','#ff8e78','#ffe9dd']
  ].map(([deep,mid,pale])=>{
    const dye=front?.createLinearGradient(-.55,.56,.44,-.78);
    dye?.addColorStop(0,deep); dye?.addColorStop(.51,mid); dye?.addColorStop(1,pale);
    return dye;
  });
  const lights=[[.075,.13],[.922,.11],[.065,.68],[.28,.83],[.912,.78],[.109,.907],[.895,.94],
    [.312,.49],[.705,.486],[.53,.488],[.472,.535],[.182,.523],[.89,.526],[.291,.057],[.84,.06]];
  function breeze(ms,t,dial) {
    if(!front) return;
    const c=front;
    c.clearRect(0,0,W,H);
    if(ms < 1850) {
      const fade=1-smooth(ms,930,1690);
      for(let i=0;i<lights.length;i++){
        const [x,y]=lights[i];
        const flash=Math.max(0,sin(2.13*t+i*4.65))**16;
        if(flash < .03) continue;
        const r=W*(i===9?.025:.017)*flash;
        c.save();
        c.translate(x*W,y*H);c.rotate(t*.14+i);c.scale(r,r);
        c.fillStyle='#fffce6';c.globalAlpha=fade*flash;c.fill(glint);
        c.restore();
      }
      // Catch a moving band of light across the kundan as the latch turns.
      const shine=(.22*dial+.39*sin(Math.PI*mix(ms,20,1000)))*fade;
      if(shine>0){
        const g=c.createRadialGradient(.5*W,.516*H,1,.5*W,.516*H,.15*W);
        g.addColorStop(0,'rgba(255,246,203,'+shine+')');g.addColorStop(1,'#fff3c300');
        c.fillStyle=g; c.fillRect(0,0,W,H);
      }
    }
    // A shower comes off the gajra, separate from the slower continuous breeze.
    for(let i=0;i<(modest ? 43 : 61); i++){
      const flung=i>=20;
      const a=i*2.39996;
      const p=flung?mix(ms,2940+(i%9)*146,5870+(i%7)*264):(i*.618+t/(9.6+i%7))%1;
      if(p<=0||p>=1) continue;
      const side=i%2 ? -1 : 1;
      const drift=.046*sin(t*1.24+a+p*7);
      let x=.5+side*(.29+.16*cos(a+9*p))+drift;
      let y=p*1.14-.08;
      if(flung){
        x=.5+side*(.15+.31*cos(a)+.37*p)+drift;
        y=.13+.45*cos(a*4.5)+p*p*1.48;
      }
      if(x<-.04||x>1.04||y<-.04||y>1.04)continue;
      const margin=Math.abs(x-.5);
      // Ease past the couple and the calligraphy without popping at the boundary.
      const cover=smooth(y,.065,.15)*(1-smooth(y,.6,.71));
      const paper=flung?0:1-smooth(y,.33,.415);
      const couple=smooth(y,.43,.525)*(1-smooth(y,.81,.92));
      const reveal=smooth(ms,1980,3390);
      const quiet=cover*(1-reveal)+Math.max(paper,couple)*reveal;
      const alpha=(1-quiet*(1-smooth(margin,.27,.398)))*sin(p*PI)**.38;
      if(alpha<.035)continue;
      const roll=cos(a+16*p+t*.45);
      const size=W*(.009+.0029*(i%5))*(flung?1.3:1);
      c.save();
      c.translate(x*W,y*H);c.rotate(a+13*p+drift*21);c.scale(size, size*roll);
      c.globalAlpha=alpha*(flung?.92:.79);
      c.fillStyle=hues[i%hues.length]; c.fill(petal);
      c.fillStyle=roll>0?'#ffe3cd8a':'#72162d66';c.fill(fold);
      c.restore();
    }
  }
  return {resize, curtain: modest ? pendulums() : curtain, breeze};
};
