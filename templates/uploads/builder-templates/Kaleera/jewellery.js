// The pearl swags meet at the rotating eye of the jhumka. Each drop is
// suspended separately, so a change of direction travels down the strands.
window.createKaleeraPendant = function (root, density) {
  'use strict';
  const get=id=>root.querySelector('#'+id);
  const canvas=get('pendant'), ctx=canvas.getContext('2d');
  const dome=get('crown'), chain=get('chain');
  const pi=Math.PI;
  let w,h,size,anchor,shade;
  // A small, pre-rendered contact shadow keeps the metal raised without a
  // full-size CSS filter on devices using software compositing.
  function silhouette(image,width,height){
    const layer=document.createElement('canvas');
    layer.width=width;layer.height=height;
    const g=layer.getContext('2d');
    g.drawImage(image,0,0,width,height);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#6e2d0b66';
    g.fillRect(0,0,width,height);
    return layer;
  }
  function resize(width,height,compact) {
    const resolution=compact?Math.min(1.12,density):density;
    if(compact&&!shade&&chain.naturalWidth&&dome.naturalWidth){
      shade={dome:silhouette(dome,42,42),chain:silhouette(chain,6,92)};
    }
    w=width; h=height;
    canvas.width=Math.round(w*resolution);
    canvas.height=Math.round(h*.54*resolution);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/(h*.54),0,-canvas.height*.26/.54);
    size=Math.min(.322*w,.151*h);
    anchor=h*.399;
  }
  function bead(stops){
    const plate=document.createElement('canvas');
    plate.width=plate.height=40;
    const brush=plate.getContext('2d');
    const paint=brush.createRadialGradient(13,11,1,19,19,19);
    stops.forEach((shade,i)=>paint.addColorStop(i/(stops.length-1),shade));
    brush.fillStyle=paint;
    brush.beginPath();brush.arc(20,20,18.7,0,pi*2);brush.fill();
    brush.fillStyle='#fffdec';brush.beginPath();brush.arc(12,11,3.5,0,pi*2);brush.fill();
    return plate;
  }
  const pearl=bead(['#fff','#fffcf0','#ffe6c3','#cc9e71','#ab7043','#ffdeac']);
  const gold=bead(['#fffde2','#fee58e','#e49e26','#824208','#ab580a','#fdc454']);
  const stone=bead(['#ffbcc6','#ef3966','#af0843','#6c1212','#d4734a']);
  function dot(img,x,y,d){ctx.drawImage(img,x-d/2,y-d/2,d,d)}
  function glint(x,y,r,a){
    if(a<.01)return;
    ctx.save();
    ctx.translate(x,y);ctx.globalAlpha=a;ctx.rotate(.32);
    ctx.fillStyle='#fffdee';
    ctx.beginPath();
    ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.08,-r*.08,r*.77,0);
    ctx.quadraticCurveTo(r*.08,r*.08,0,r);ctx.quadraticCurveTo(-r*.08,r*.08,-r*.77,0);
    ctx.quadraticCurveTo(-r*.08,-r*.08,0,-r);ctx.fill();
    ctx.restore();
  }
  // Equally spaced seed pearls linked by small gold spacers. Each half
  // ends at the same eye, even while the guest is pulling to one side.
  function necklace(x,y,t){
    for(const dir of [-1,1]){
      for(let row=0;row<3;row++){
        const dx=(dir<0?-3:w+3)-x, dy=h*(.302+row*.022)-y;
        const sag=h*[.014,.023,.026][row];
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+dx/2,y+dy/2+sag*2,x+dx,y+dy);
        ctx.strokeStyle='#975816';ctx.lineWidth=w*.0048;ctx.stroke();
        ctx.strokeStyle='#ffe5a6';ctx.lineWidth=w*.0018;ctx.stroke();
        const count=Math.round(Math.hypot(w/2,h*(.097-row*.022))/(w*(row===1?.0109:.0183)));
        for(let i=0;i<count;i++){
          const u=i/count, px=x+dx*u, py=y+dy*u+4*sag*u*(1-u);
          if(row!==1){
            const g=(i+.5)/count;
            dot(gold,x+dx*g,y+dy*g+4*sag*g*(1-g),w*.009);
          }
          const ruby=row===2 && i%6===4;
          const d=w*(row===1?.0093:ruby?.022:row===0?.0159:.0188);
          dot(ruby?stone:row===1||!(i%6)?gold:pearl,px,py,d);
          if(ruby)glint(px-1,py-1,d*1.4,Math.pow(Math.max(0,Math.sin(t*2.7-u*5+dir)),48));
        }
      }
    }
  }
  const drops=Array.from({length:19},(_,i)=>{
    // Two rings of the dome, with the rear chains visible between the front ones.
    const back=i<8, n=back?i+1:i-8;
    const pos=back?(n-4.5)*.111:(n-5)*.09;
    const tier=(!back&&(n===2||n===5||n===8));
    return {back,pos,tier,phase:i*3.7,length:(back?.93:1.13)+.31*Math.cos(pos*6)+.048*Math.sin(i*8.1)};
  });
  function draw(t,angle,trail,still){
    ctx.clearRect(-1,0,w+2,h);
    const x=w*.5+w*.094*Math.sin(angle);
    const y=anchor-h*.015*(1-Math.cos(angle));
    if(!dome.naturalWidth||!chain.naturalWidth)return;
    necklace(x,y,t);
    ctx.save();
    ctx.translate(x,y);ctx.rotate(-angle);
    // The circular rim recedes near the two edges. The longer inner
    // pendants lead into three little canopies with their own pearl fringe.
    for(const {back,pos,tier,length,phase} of drops){
      const arc=Math.sqrt(1-4*pos*pos);
      const pivotY=size*(.838+(back?-.054:.086)*arc);
      ctx.save();
      ctx.translate(pos*size,pivotY);
      const sway=still?0:(.046*Math.sin(t*3.4+phase)+.025*Math.cos(5*t+phase));
      const lean=trail*(.5+length*.42)+sway+pos*.105;
      ctx.rotate(-lean);
      const len=size*length;
      const breadth=size*(back?.081:tier?.132:.116);
      if(shade)ctx.drawImage(shade.chain,-breadth/2+size*.018,size*.028,breadth,len);
      ctx.drawImage(chain,-breadth/2,-1,breadth,len);
      if(tier){
        const d=size*.209;
        ctx.translate(0,len*.404);
        ctx.rotate(lean*.35);
        ctx.drawImage(dome,-d/2,0,d,d);
        for(const side of [-1,1]){
          ctx.save();
          ctx.translate(side*d*.33,d*.9);
          ctx.rotate(-lean*.46-side*.058);
          ctx.drawImage(chain,0,0,chain.naturalWidth,chain.naturalHeight*.57,-d*.11,0,d*.22,d*1.62);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    if(shade)ctx.drawImage(shade.dome,-size*.476,-size*.016,size,size);
    ctx.drawImage(dome,-size/2,-size*.053,size,size);
    if(!still){
      for(const [a,b,phase] of [[-.28,.608,0],[.19,.69,2.45],[.07,.153,4.4],[-.095,.851,3.7]]){
        glint(size*a,size*b,size*.12,Math.pow(Math.max(0,Math.cos(t*2.8+angle*6+phase)),25));
      }
    }
    ctx.restore();
  }
  return {resize,draw};
};
