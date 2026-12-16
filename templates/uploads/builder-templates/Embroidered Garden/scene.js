// Responsive textile above an unchanged, proportional villa and garden.
export class GardenBackdrop{
 constructor(canvas,image){this.canvas=canvas;this.image=image;this.ctx=canvas.getContext('2d');}
 resize(frame,pixelRatio=1){
  this.frame=frame;const density=Math.max(.25,Math.min(1,frame.scale*pixelRatio));
  this.canvas.width=Math.ceil(1080*density);this.canvas.height=Math.ceil(frame.nativeHeight*density);
  this.ctx.setTransform(density,0,0,density,0,0);this.draw();
 }
 draw(){
  const {image,ctx:c,frame:f}=this;if(!f||!image.naturalWidth)return;
  const w=image.naturalWidth,h=image.naturalHeight,split=h*1000/1920;
  c.clearRect(0,0,1080,f.nativeHeight);
  c.drawImage(image,0,0,w,split,0,0,1080,f.upperHeight);
  c.drawImage(image,0,split,w,h-split,0,f.upperHeight,1080,920);
  // Keep the top lace stitches at their original proportions.
  c.drawImage(image,0,0,w,h*55/1920,0,0,1080,55);
 }
}
