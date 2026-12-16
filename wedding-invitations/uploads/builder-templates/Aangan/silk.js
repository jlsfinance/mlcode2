/* The wax stays against the paper. The short loop, brass cap and fringe
   share one pivot but the loose threads lag behind the binding. */
window.aanganSilk = function(button,constrained) {
  'use strict';
  const canvas=button.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const image=button.querySelector('img');
  if(!ctx)return {draw(){},release(){},resize(){}};
  const silk=document.createElement('canvas');
  let width=0, height=0;
  function resize(){
    const next=Math.ceil(button.clientWidth*Math.min(Math.max(2,devicePixelRatio),constrained?2:3));
    if(!next || next===width)return;
    width=next; height=next*3;
    canvas.width=Math.ceil(2.1*width);canvas.height=Math.ceil(1.12*height);
    silk.width=0;
  }
  function release(){
    if(!canvas.width&&!silk.width)return;
    canvas.width=canvas.height=0;
    if(silk.width)silk.width=silk.height=0;
    width=0;
    button.classList.remove('woven');
  }
  function draw(t,bend,tension){
    if(!width)resize();
    if(!width||!image.complete||!image.naturalWidth)return;
    const w=width,h=height;
    // Resample once per size, then swing native-size sections at frame rate.
    if(!silk.width){
      silk.width=width;silk.height=height;
      const source=silk.getContext('2d');
      source.imageSmoothingQuality='high';
      source.drawImage(image,0,0,width,height);
    }
    const sway=Math.sin(2.15*t)*.139+.029*Math.sin(3.57*t+.9);
    const angle=sway*(1-tension)+bend;
    const sweep=(Math.sin(2.15*t-1.22)*.12-sway*.7)*(1-tension)-bend*.45;
    const joint=h*.289, cap=h*.394;
    ctx.resetTransform();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.translate(canvas.width*.5,0);
    ctx.save();
    ctx.translate(0,joint);
    ctx.rotate(angle);
    ctx.drawImage(silk,0,joint-1,w,cap-joint+2,
      -w/2,-1,w,cap-joint+2);
    ctx.translate(0,cap-joint);
    const count=constrained?16:24;
    const length=(h-cap)/count;
    for(let i=0;i<count;i++){
      const y=cap+i*length;
      ctx.rotate(sweep/count);
      ctx.drawImage(silk,0,y,w,Math.min(length+.85,h-y),
        -w*.5,0,w,Math.min(length+.85,h-y));
      ctx.translate(0,length);
    }
    ctx.restore();
    if(!button.classList.contains('woven'))button.classList.add('woven');
  }
  return {draw,resize,release};
};

window.aanganPetals = function(canvas,constrained) {
  'use strict';
  const ctx=canvas.getContext('2d');
  if(!ctx)return {draw(){},release(){},resize(){}};
  let w=0,h=0,last=-1;
  function resize(){
    w=canvas.clientWidth; h=canvas.clientHeight;
    const ratio=Math.min(constrained?1.25:2,devicePixelRatio);
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width===width&&canvas.height===height)return;
    canvas.width=width;canvas.height=height;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    last=-1;
  }
  function release(){
    if(canvas.width)canvas.width=canvas.height=0;
    w=h=0;
    last=-1;
  }
  const petalShape=new Path2D('M-1 .1 C-.33 -.8 .64 -1.04 1 -.25 Q.52 .83 -1 .1');
  const crease=new Path2D('M-1 .1 Q.05 .06 1 -.25 Q.5 .85 -1 .1');
  const shades=[['#e55366','#ffaaa4'],['#e89714','#ffd353'],['#fc9487','#ffe0c9'],['#d52861','#ff7299'],['#fffae6','#ffd499']];
  function petal(x,y,r,angle,fold,i,alpha){
    const [front,back]=shades[i%shades.length];
    ctx.save();
    ctx.translate(x,y);ctx.rotate(angle);
    ctx.scale(r,Math.max(.14,Math.abs(fold))*r);
    ctx.globalAlpha=alpha;
    ctx.fillStyle=fold<0?back:front;
    ctx.fill(petalShape);
    ctx.fillStyle=fold<0?front:back;
    ctx.fill(crease);
    ctx.restore();
  }
  function gleam(x,y,r,power){
    if(power<.06)return;
    ctx.save();ctx.translate(x,y);ctx.scale(r*power,r*power);ctx.globalAlpha=power;
    ctx.fillStyle='#fffdfa';ctx.shadowColor='#ffc264';ctx.shadowBlur=7;
    ctx.beginPath();
    for(let i=0;i<4;i++){
      ctx.moveTo(0,-1);ctx.quadraticCurveTo(0,0,.77,0);ctx.lineTo(0,0);ctx.fill();ctx.rotate(Math.PI/2);
    }
    ctx.restore();
  }
  function draw(t,ms){
    if(!w)resize();
    // Keep the gesture and folds at display rate. Only the distant drift can skip a frame.
    if(constrained&&t-last<.032&&(ms===0||ms>7760))return;
    last=t;
    ctx.clearRect(0,0,w,h);
    const inside=ms>4600;
    if(inside && window.aanganBirds)window.aanganBirds(ctx,w,h,t);
    // Sparse edge drift leaves the inscription, seal and portrait still.
    const count=inside?20:12;
    for(let i=0;i<count;i++){
      const progress=(t/(10+i%5*1.55)+i*.61803)%1;
      const k= i*12.17+progress*9;
      const distance=.048+(i*7%19)/100+.052*Math.sin(k);
      const x=w*(i%2?1-distance:distance);
      const y=h*(progress*1.14-.07);
      petal(x,y,w*(.007+i%4*.0025),k*.6,Math.sin(k*1.5),i,(inside ? .85 : .61)*Math.min(1,progress*10,10-progress*10));
    }
    if(ms<1800){
      [[.153,.112],[.923,.072],[.18,.383],[.86,.371],[.22,.87],[.74,.8]].forEach(([x,y],i)=>{
        gleam(w*x,h*y,w*.021,Math.pow(Math.max(0,Math.sin(t*1.73+i*1.68)),10)*(1-ms/1800));
      });
    }
    // A short shower starts behind the last opening fold, never on a timer
    // left running from a skipped or replayed opening.
    if(ms>2870 && ms<7760)for(let i=0;i<58;i++){
      const p=(ms-2870-((i*677)%1530))/(2130+((i*311)%1130));
      if(p<0||p>1)continue;
      const spin=13*p+1.25*i;
      const x=w*(.5+(i%2?-1:1)*(.49-(.13+(i*31%100)*.0049)*Math.sin(1.72*p)+.041*Math.cos(spin*.7)));
      const y=h*(.48+.06*(i%3)-p*(1.25+(i%6)*.19)+p*p*2.44);
      petal(x,y,w*(.008+i%6*.0027),spin,Math.sin(spin*1.3),i,Math.min(1,p*7,4-4*p));
    }
  }
  return {draw,resize,release};
};
