// The cue is fixed to the viewport. Scrolling fades it without moving the pill.
export const scrollPromptTiming = Object.freeze({threshold:60, fade:500, showDelay:800, bounce:1600});

export function createScrollPrompt(button, reduced) {
  let active=false, visible=false, animation=null;

  function cancel(){animation?.cancel();animation=null;}
  function paint(show, immediate=false){
    const opacity=getComputedStyle(button).opacity;
    cancel();
    visible=show;
    button.style.pointerEvents=show?'auto':'none';
    button.setAttribute('aria-hidden',String(!show));
    button.tabIndex=show?0:-1;
    button.style.opacity=show?'1':'0';
    if(immediate||reduced.matches)return;
    animation=button.animate([{opacity},{opacity:show?1:0}],{
      duration:scrollPromptTiming.fade,
      delay:show?scrollPromptTiming.showDelay:0,
      easing:'ease-in-out',fill:'both'
    });
    const current=animation;
    current.onfinish=()=>{if(animation===current){current.cancel();animation=null;}};
  }
  function update(y=scrollY){
    if(!active)return;
    const show=y<scrollPromptTiming.threshold;
    if(show!==visible)paint(show);
  }
  function reset(){
    active=false;cancel();visible=false;button.hidden=true;
    button.style.opacity='0';button.style.pointerEvents='none';
    button.tabIndex=-1;button.setAttribute('aria-hidden','true');
  }
  function start(){
    reset();active=true;button.hidden=false;
    paint(scrollY<scrollPromptTiming.threshold);
  }
  button.addEventListener('click',()=>{
    if(active&&visible)window.scrollBy({top:.9*innerHeight,behavior:reduced.matches?'auto':'smooth'});
  });
  reduced.addEventListener('change',()=>{if(active)paint(scrollY<scrollPromptTiming.threshold,true);});
  reset();
  return {start,update,reset};
}
