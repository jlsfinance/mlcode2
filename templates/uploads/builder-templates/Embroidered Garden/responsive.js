// Keep decorative artwork proportional while allowing personalised text to grow.
export function sceneFrame(width,height){
 const w=Math.max(0,Number(width)||0),h=Math.max(0,Number(height)||0),scale=w/1080;
 const nativeHeight=scale?Math.max(1500,h/scale):1920;
 return {scale,x:0,y:0,nativeHeight,upperHeight:nativeHeight-920};
}
export function counterScale(value){return Math.min(1,2.8/Math.max(1,String(value).length));}

export class InvitationLayout{
 constructor(root){
  this.root=root;this.pending=0;this.width=0;this.measure=document.createElement('canvas').getContext('2d');
  this.updateViewport=()=>{const viewport=window.visualViewport;document.documentElement.style.setProperty('--visible-height',(viewport?.height||window.innerHeight)+'px');document.documentElement.style.setProperty('--visible-top',(viewport?.offsetTop||0)+'px');};
  this.updateViewport();window.addEventListener('resize',this.updateViewport,{passive:true});window.visualViewport?.addEventListener('resize',this.updateViewport,{passive:true});window.visualViewport?.addEventListener('scroll',this.updateViewport,{passive:true});
  if('ResizeObserver'in window){this.observer=new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(Math.abs(width-this.width)>.5){this.width=width;this.update();}});this.observer.observe(root);}else window.addEventListener('resize',()=>this.update(),{passive:true});
  for(const image of root.querySelectorAll('img'))image.addEventListener('load',()=>this.update());
  document.fonts?.ready.then(()=>this.update());this.update();
 }
 update(){if(this.pending)return;this.pending=requestAnimationFrame(()=>{this.pending=0;this.fitNames();this.fitFrames();});}
 fitNames(){
  const host=this.root.querySelector('.names-on-scene'),heading=host?.querySelector('h1');if(!heading||!this.measure||!host.clientWidth)return;
  host.style.setProperty('--name-fit','1');const style=getComputedStyle(heading);this.measure.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  const longest=Math.max(...[...heading.querySelectorAll('[data-bind]')].map(el=>this.measure.measureText(el.textContent).width),1);
  host.style.setProperty('--name-fit',String(Math.min(1,host.clientWidth*.94/longest)));
 }
 fitFrames(){
  const frames=[['.welcome-panel','.welcome-plate','.welcome-copy',.32],['.countdown-panel','.countdown-frame','.countdown-copy',.47],['.event-outer','.ceremony-frame','.event-content',.72],['.story-inner','.story-arch','.story-copy',.56],['.gift-inner','.gift-frame','.gift-copy',.51]];
  for(const [parentSelector,imageSelector,copySelector,fraction]of frames)for(const parent of this.root.querySelectorAll(parentSelector)){
   const image=parent.querySelector(imageSelector),copy=parent.querySelector(copySelector);if(!image?.naturalWidth||!copy||parent.closest('[hidden]'))continue;
   parent.classList.remove('flow-copy');const rects=[...copy.children].map(el=>el.getBoundingClientRect()).filter(r=>r.height>0);if(!rects.length)continue;
   const height=Math.max(...rects.map(r=>r.bottom))-Math.min(...rects.map(r=>r.top)),available=image.getBoundingClientRect().height*fraction;
   parent.classList.toggle('flow-copy',height>available+1);
  }
 }
}

export function showEditor(dialog){
 if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.setAttribute('aria-modal','true');}
 document.body.classList.add('editor-open');
}
export function closeEditor(dialog){
 if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');
 document.body.classList.remove('editor-open');
}
