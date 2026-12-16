// Artwork coordinates never change. Only the whole view and the nearer silver case move.
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const mix = (a,b,t) => a + (b-a)*t;
function matrix(sx, sy, x, y) { return 'matrix('+[sx,0,0,sy,x,y].join(',')+')'; }

export function createMirrorCamera(stage, room, mirror, scene, aperture, photo) {
  const wide = matchMedia('(min-aspect-ratio:6/5)');
  let lens, path;

  function photoBleed(w,h) {
    return !wide.matches && photo.naturalHeight
      ? Math.max(0,(h*photo.naturalWidth/photo.naturalHeight-w)/2) : 0;
  }
  function measureLens() {
    const bounds = stage.getBoundingClientRect();
    const w = bounds.width, h = bounds.height;
    const css = getComputedStyle(mirror);
    const mw = parseFloat(css.width), mh = parseFloat(css.height);
    const bleed = photoBleed(w,h);
    stage.style.setProperty('--photo-bleed',bleed+'px');
    const scale = Math.max((mw+2)/(w+2*bleed),(mh+2)/h);
    const halfW = mw/(2*scale), halfH = mh/(2*scale);
    const focusX = clamp(w*(wide.matches ? .62 : .50), halfW-bleed, w+bleed-halfW);
    const focusY = clamp(h*(wide.matches ? .45 : .46), halfH, h-halfH);
    return {w,h,mw,mh,bleed,scale,focusX,focusY,left:bounds.left,top:bounds.top};
  }

  function ellipseAt(p) {
    const {w,h,mw,mh} = lens;
    const zoom = Math.pow(path.zoomEnd,p);
    return {cx:mix(path.x,w/2,p), cy:mix(path.y,h/2,p), rx:mw*zoom/2, ry:mh*zoom/2, zoom};
  }
  function openPath() {
    room.style.transform = 'none';
    const rect = mirror.getBoundingClientRect();
    path = {x:rect.left-lens.left+rect.width/2, y:rect.top-lens.top+rect.height/2,
      zoomEnd:Math.hypot(lens.w/lens.mw,lens.h/lens.mh)*1.055};
    const rightAligned=Math.max(0,path.x+lens.mw/2-lens.w*lens.scale);
    path.wideInset=path.x-lens.scale*lens.focusX-rightAligned;
  }
  function clip(cx,cy,rx,ry) {
    aperture.style.clipPath='ellipse('+rx+'px '+ry+'px at '+cx+'px '+cy+'px)';
  }
  function rest() {
    room.style.transform='';
    scene.style.transform='';
    aperture.style.clipPath='';
    aperture.style.opacity='';
  }
  function render(time, hinge, reflectivity) {
    if (time>=4720 || hinge<.55) { rest(); return; }
    lens ||= measureLens();
    if (time<=2260) {
      room.style.transform='none';
      const rect=mirror.getBoundingClientRect();
      const cx=rect.left-lens.left+rect.width/2, cy=rect.top-lens.top+rect.height/2;
      const sx=lens.scale*rect.width/lens.mw, sy=lens.scale*rect.height/lens.mh;
      clip(cx,cy,rect.width/2,rect.height/2);
      scene.style.transform=matrix(sx,sy,cx-sx*lens.focusX,cy-sy*lens.focusY);
      aperture.style.opacity=reflectivity;
      return;
    }
    if (!path) openPath();
    const u=clamp((time-2260)/2460,0,1);
    const p=u*u*u*(u*(u*6-15)+10);
    const {cx,cy,rx,ry,zoom}=ellipseAt(p);
    clip(cx,cy,rx,ry);
    room.style.transform=matrix(zoom,zoom,cx-zoom*path.x,cy-zoom*path.y);
    // Follow the physical glass magnification, then gently brake into the full
    // frame. Crossing one edge of a widescreen must not end the camera move.
    const v=clamp(lens.scale*(zoom-1)/(1-lens.scale),0,1);
    const travel=v + Math.pow(v,7)*(1-v)*(8-7*v);
    const remaining=1-travel;
    const scale=mix(lens.scale,1,travel);
    const leftLimit=Math.min(lens.w,cx+rx)-(lens.w+lens.bleed)*scale;
    const framedX=wide.matches
      ? Math.max(0,leftLimit)+path.wideInset*remaining
      : (path.x-lens.scale*lens.focusX)*remaining;
    const x=clamp(framedX,leftLimit,
      Math.max(0,cx-rx)+lens.bleed*scale);
    // Keep the dome in the oval as it widens; release its vertical framing
    // once there is enough glass above both heads.
    const release=clamp((p-.31)/.51,0,1);
    const hold=1-release*release*(3-2*release);
    const framedY = wide.matches
      ? (path.y-lens.scale*lens.focusY + lens.h*.18*travel)*remaining
      : (cy-scale*lens.focusY)*hold;
    const y=clamp(framedY,
      Math.min(lens.h,cy+ry)-lens.h*scale, Math.max(0,cy-ry));
    scene.style.transform=scale===1 && x===0 && y===0 ? 'none' : matrix(scale,scale,x,y);
    aperture.style.opacity='1';
  }
  return {render, invalidate() {
    lens=null; path=null;
    stage.style.setProperty('--photo-bleed',photoBleed(stage.clientWidth,stage.clientHeight)+'px');
  }};
}
