(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const unit=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>unit(x)**2*(3-2*unit(x));
  const fraction=x=>x-Math.floor(x);
  function buffer(w,h){
    const image=document.createElement('canvas');
    image.width=w;image.height=h;
    return image.getContext('2d');
  }
  function flare(){
    const c=buffer(80,80), g=c.createRadialGradient(40,40,0,40,40,40);
    for(const [p,color] of [[0,'#fffef1'],[.08,'#ffffeacc'],[.27,'#fff3ad71'],[.55,'#ffe29030'],[1,'#ffc47a00']])g.addColorStop(p,color);
    c.fillStyle=g;c.fillRect(0,0,80,80);
    return c.canvas;
  }
  function frond(){
    const c=buffer(300,270);
    c.filter='blur(5px)';
    c.fillStyle='#0c4134';
    for(let i=0;i<9;i++){
      const t=i/8;
      c.beginPath();
      c.moveTo(308,3+37*t);
      c.quadraticCurveTo(125+122*t,25+90*t,4+242*t,39+222*t);
      c.quadraticCurveTo(87+147*t,72+95*t,308,3+37*t);
      c.fill();
    }
    return c.canvas;
  }

  window.postmarkTide=(canvas,photo)=>{
    const c=canvas.getContext('2d'), glow=flare(), palm=frond();
    const water=buffer(92,166), light=water.createImageData(92,166);
    const petal=new Path2D('M0 5C-6 0-8-7-2-6L0-5Q6-9 5-3Q4 1 0 5');
    let w=0,h=0,k=1,refreshed=-100;
    function resize(width,height){
      w=width;h=height;
      const dpr=Math.min(1.65,window.devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);
      k=Math.min(w/390,h/630);
    }
    function clear(){c.clearRect(0,0,w,h)}
    function flash(x,y,r,a){
      c.globalAlpha=a;
      c.drawImage(glow,x-r,y-r,2*r,2*r);
    }
    // Intersecting refracted wave crests over the cloth. Resolve the soft
    // highlights at low resolution, independently of the type and paper.
    function sun(t,alpha){
      if(t-refreshed>.072){
        let i=0;
        for(let j=0;j<166;j++){
          const y=j*.29;
          for(let u=0;u<92;u++){
            const x=u*.34;
            const a=sin(x*.85+y*.6+1.7*sin(y*.57+t*.76)) + cos(y*.95+1.5*sin(x*.63-t*.82)-t*.43);
            const b=sin(x*.46-y*.4+t*.24);
            const intensity=Math.max(0,1-Math.abs(a+.47*b-.32)*2.5);
            const strength=Math.min(1,Math.abs(j-81)/54);
            light.data[i++]=255;light.data[i++]=255;light.data[i++]=206;
            light.data[i++]=intensity**2*(10+59*strength**4);
          }
        }
        water.putImageData(light,0,0);refreshed=t;
      }
      c.globalAlpha=alpha;
      c.drawImage(water.canvas,0,0,w,h);
      c.save();c.translate(w,0);c.rotate(.12*sin(t*.75)-.17);
      c.globalAlpha=alpha*.19;
      c.drawImage(palm,-.84*w,-.09*h,.89*w,.48*h);
      c.restore();
      for(let i=0;i<22;i++){
        const x=(.5+.5*cos(i*12.21+t*.17))*w;
        const y=h*fraction(i*.371+t*.022);
        flash(x,y,k*(3+i%8),alpha*(.24+.21*sin(t*1.35+i*31)));
      }
    }
    function particles(t,opening){
      for(let i=0;i<11;i++){
        const spin=i*11.5+t*(1.1+i%3*.32);
        const y=fraction(i*.378+t*(.056+.004*(i%7)));
        const x=fraction(i*.577+.105*sin(t*.95+i*2.89)-.09*y+.04*cos(spin));
        const opaque=x<.17||x>.83;
        const size=k*(.61+.175*(i%4));
        c.save();c.translate(w*x,h*y);c.rotate(spin*.7);
        c.scale(size*cos(spin),size);
        c.globalAlpha=(opaque ? .76 : (opening ? .32 : .13))*unit(10*Math.min(y,1-y));
        c.fillStyle=['#ef8572','#fcdfb7','#dc563d','#fff1c8','#cb532d'][i%5];
        c.fill(petal);c.strokeStyle='#fbe6c088';c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(0,0,-4,-4);c.stroke();
        c.restore();
      }
    }
    function gulls(t,alpha){
      if(w>h)return;
      for(let i=0;i<6;i++){
        const fly=(t%21)/14, x=1.05-1.62*fly+i*.052;
        if(x<-.06||x>1.06)continue;
        const y=.488+.01*sin(fly*PI*3+.85*i)+i*.004;
        const flap=.06+.73*sin(t*5.1-i*2.95);
        const size=(1.24-i*.108)*k;
        c.save();c.translate(x*w,y*h);
        c.rotate(.15*sin(i+t));c.scale(size,size);
        c.globalAlpha=.63*alpha;c.fillStyle='#444039';
        c.beginPath();c.moveTo(-7,-4*flap);
        c.quadraticCurveTo(-2.5,-5*flap,0,-.4);
        c.quadraticCurveTo(2,-4*flap,7,-3*flap);
        c.quadraticCurveTo(2.25,-2*flap,0,1.35);
        c.quadraticCurveTo(-2.75,-3*flap,-7,-4*flap);
        c.fill();c.restore();
      }
    }
    // Map glints to the sun and sea in the native portrait, accounting for
    // the photo's cover crop. Never paint wave motion across a guest upload.
    function surf(t,alpha){
      if(w>h || !photo.src.includes('/shore.webp'))return;
      const scale=Math.max(w/911,h/1726);
      const W=911*scale,H=1726*scale;
      c.save();c.translate((w-W)*.55,(h-H)*.5);
      flash(.858*W,.596*H,W*(.28+.043*sin(t*.84)),alpha*.77);
      for(let i=0;i<86;i++){
        const f=fraction(i*.317+t*.052);
        const x=.852+(.044+f*.079)*sin(i*38+t*.79);
        const y=.62+f*.197+sin(t*2.35+i)*.003;
        const a=.53+.46*sin(t*(2.4+i%4*.52)+i*5.7);
        c.globalAlpha=a*alpha*.8;
        c.fillStyle='#ffedb5';c.beginPath();
        c.ellipse(x*W,y*H,scale*(2+8*f)*a,scale*(.75+f*1.45),.018,0,2*PI);c.fill();
        if(i%3===0)flash(x*W,y*H,scale*(5+a*18),alpha*a*.65);
      }
      for(let j=0;j<6;j++){
        const u=fraction(t*.158+j/6);
        for(let side=0;side<2;side++){
          const left=side ? .752:0,right=side?1.05:.25-u*.18;
          const y=.616+u*u*.158;
          for(let n=0;n<2;n++){
            c.strokeStyle=n?'#dbfff7':'#226d74';
            c.lineWidth=scale*(1.2+u*2.1);
            c.globalAlpha=alpha*Math.sin(PI*u)*(n ? .39:.18);
            c.beginPath();
            for(let i=0;i<=66;i++){
              const x=left+(right-left)*i/66;
              const wave=.002*sin(i*.18+j+t)+.0007*cos(i*.81+t*3);
              c.lineTo(x*W,(y+wave+(x-.75)*u*.093-n*.0016)*H);
            }
            c.stroke();
          }
        }
      }
      c.restore();
    }
    function draw(time,ms){
      clear();const t=time*.001;
      if(ms<6400)sun(t,1-smooth((ms-4780)/1620));
      if(ms>6540){
        const alpha=smooth((ms-6540)/1000);
        surf(t,alpha);gulls(t-6.54,alpha);
      }
      particles(t,ms<6000);
      c.globalAlpha=1;
    }
    return {resize,clear,draw};
  };
})();
