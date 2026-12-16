/* The gold rim is the common hinge. Every course opens a fraction later
   than the one underneath it. The centre becomes the camera aperture. */
window.padmaLotus = function(stage, ease){
  'use strict';
  const $=s=>stage.querySelector(s);
  const cup=$('#flower'), leaves=$('.petals'), rim=$('#bezel'), stone=$('.stone');
  const locket=$('#locket'), lake=$('#lake'), view=$('.view');
  const stamp=$('.inscription'), cue=$('.lift');
  const {sin,cos,PI}=Math;
  const petals=[];
  function row(n,kind,length,width,tilt,offset,delay,base){
    for(let i=0;i<n;i++){
      const petal=document.createElement('i');
      petal.className='petal '+kind;
      petal.style.height=length+'cqw';
      petal.style.width=width+'cqw';
      const angle=i*360/n+offset;
      const phase=angle*PI/180;
      const start=delay+140*(1+cos(phase));
      petal.style.setProperty('--shine',(.54+.3*cos(phase)).toFixed(2));
      leaves.append(petal);
      petals.push({el:petal,angle,phase,tilt,start,base,kind});
    }
  }
  row(13,'pink',33.8,15.4,47,0,90,.046);
  row(11,'rose',28.1,14.4,55,14,520,.054);
  row(8,'pink',20.3,10.4,60,-6,850,.061);
  let w,h,lastSpread=-1;
  function size(){w=stage.clientWidth;h=stage.clientHeight;lastSpread=-1}
  size();
  function pose(t,ms,still){
    // Once the rim clears the corners the only motion here is the camera settling.
    const settle=ease(2530,5950,ms);
    view.style.transform=settle===1?'none':'scale('+(1+.54*(1-settle))+')';
    if(ms>=5520){
      locket.style.visibility=cup.style.visibility='hidden';
      lake.style.visibility='visible';
      lake.style.clipPath='none';
      return {x:w*.5,y:h*.5,radius:0};
    }
    locket.style.visibility='visible';
    const release=ease(0,700,ms), roll=ease(1600,5300,ms);
    const hand=ease(0,780,ms)*(1-ease(790,1700,ms));
    const hover=(1-ease(350,2200,ms))*(still?0:1);
    const x=w*.5 + w*.0084*hover*sin(t*.85);
    const y=h*(.58-.08*roll) + w*(.0072*hover*sin(t*1.22)-.026*hand);
    const travel=ease(1830,5610,ms);
    const radius=.1*w;
    // The edge stays registered to the hole at every screen aspect ratio.
    const reach=Math.hypot(w,h)*.535;
    const zoom=1+(reach/radius/.735-1)*(travel**2.25);
    const turn=hover*(3.5*sin(.48*t)+1.4*sin(.76*t))+27*ease(250,3690,ms);
    leaves.style.transform='rotate('+turn+'deg)';
    const place='translate3d('+(x-w/2)+'px,'+(y-h*.58)+'px,0)';
    cup.style.transform=place;
    locket.style.transform=place;
    const text=1-ease(70,1200,ms);
    stamp.style.opacity=text;
    stamp.style.transform='translateY('+(-10*(1-text))+'px)';
    stamp.style.filter=text>0&&text<1?'blur('+((1-text)*4)+'px)':'none';
    cue.style.opacity=1-ease(0,410,ms);
    cup.style.visibility=ms>5240?'hidden':'visible';
    if(ms<=5240 && ms!==lastSpread){
      lastSpread=ms;
      const wave=sin(ms*.003);
      for(const p of petals){
        const unfolding=ease(p.start,p.start+2110,ms);
        const pitch=p.tilt-(p.tilt+6)*unfolding+1.35*wave+hover*1.68*sin(ms*.002+p.phase*2);
        const radial=w*(Math.min(.088,p.base+.008*hand+.026*unfolding+.008*release)+.092*(zoom-1));
        const pan=p.angle+(p.kind==='rose'?-12:5)*unfolding;
        const scale=1+.16*unfolding+.62*travel;
        p.el.style.transform='perspective('+(w*1.52)+'px) rotateZ('+pan+'deg) translateY(-'+radial+'px) rotateX('+(-pitch)+'deg) scale('+scale+')';

      }
    }
    const tilt=ease(1450,2740,ms);
    const vanish=ease(2190,2510,ms);
    stone.style.opacity=1-vanish;
    stone.style.transform='translateY('+(-.085*hand*w)+'px) rotateX('+(-103*tilt)+'deg) scale('+(1+.16*hand)+')';
    const lift=stone.firstElementChild;
    lift.style.transform='rotate('+(-turn*.85)+'deg)';
    rim.style.transform='scale('+zoom+') rotate('+turn+'deg)';
    const aperture=ease(155,510,ms)*radius*zoom*.864;
    lake.style.visibility=ms>150?'visible':'hidden';
    lake.style.clipPath=ms>150?'circle('+aperture+'px at '+x+'px '+y+'px)':'none';
    return {x,y,radius:w*.32};
  }
  return {pose,size};
};
