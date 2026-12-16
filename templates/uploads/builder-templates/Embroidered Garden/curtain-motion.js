// Native-pixel pearl-center measurements from the analyzed reference movie.
// No source images or source movie are used by the invitation.
export const CURTAIN_ROWS=[250,450,675,900];
export const CURTAIN_CHECKPOINTS=[[5.05,[540,540,540,540]],[5.3,[538,528,526,538]],[5.55,[535,518,503,518]],[6,[520,490,442,480]],[6.5,[499,461,371,430]],[7,[466,420,294,383]],[7.368,[438,396,254,335]],[7.75,[418,366,214,291]],[8.3,[391,336,165,230]],[8.75,[375,313,141,193]],[9.05,[367,303,130,180]],[10,[355,293,128,174]]];
const clamp=t=>Math.max(0,Math.min(1,t));
export function prepareCubic(xs,ys,{startSlope,endSlope}={}){
 const n=xs.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=xs[i+1]-xs[i];d[i]=(ys[i+1]-ys[i])/h[i]}
 m[0]=startSlope??d[0];m[n-1]=endSlope??d[n-2];for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}}
 return x=>{if(x<=xs[0])return ys[0];if(x>=xs.at(-1))return ys.at(-1);let k=0;while(x>xs[k+1])k++;const t=(x-xs[k])/h[k],t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*ys[k]+(t3-2*t2+t)*h[k]*m[k]+(-2*t3+3*t2)*ys[k+1]+(t3-t2)*h[k]*m[k+1]};
}
export const cubicValue=(xs,ys,x)=>prepareCubic(xs,ys)(x);
const times=CURTAIN_CHECKPOINTS.map(p=>p[0]);
const rowCurves=CURTAIN_ROWS.map((_,i)=>prepareCubic(times,CURTAIN_CHECKPOINTS.map(p=>p[1][i]),{startSlope:0,endSlope:0}));
export function curtainRowCenters(seconds){return rowCurves.map(fn=>fn(seconds))}
function verticalCurve(top,rows){const upper=prepareCubic([140,250,450,675],[top,rows[0],rows[1],rows[2]]),lower=prepareCubic([675,900],[rows[2],rows[3]]);return y=>y<=675?upper(y):lower(y)}
const finalCurve=verticalCurve(365,curtainRowCenters(10));
let lastTime,lastPose;
export function curtainPoseAt(seconds){if(seconds===lastTime)return lastPose;const rows=curtainRowCenters(seconds),top=540-175*clamp((540-rows[0])/185),curve=verticalCurve(top,rows);lastTime=seconds;lastPose={centerAt:curve,progressAt:y=>clamp((540-curve(y))/(540-finalCurve(y)))};return lastPose;}
export function curtainCenterAt(seconds,y){return curtainPoseAt(seconds).centerAt(y)}
export function curtainProgress(seconds,y=675){return curtainPoseAt(seconds).progressAt(y)}
export function resamplePath(points,spacing=14.5){
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
 const total=lengths.at(-1),n=Math.max(2,Math.round(total/spacing)+1),result=[];let k=1;
 for(let i=0;i<n;i++){const distance=total*i/(n-1);while(k<lengths.length-1&&lengths[k]<distance)k++;const q=(distance-lengths[k-1])/(lengths[k]-lengths[k-1]||1);result.push({x:points[k-1].x+(points[k].x-points[k-1].x)*q,y:points[k-1].y+(points[k].y-points[k-1].y)*q})}return result;
}
