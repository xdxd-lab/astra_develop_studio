// The simulation has a fixed clock. Only interpolate the camera, wheels and car
// transforms, never the forces, lap timer or sound. No extrapolation at impacts.
import { STEP, clamp } from './race.js';
const fields=['s','x','heading','roll','steer','spin','v','brake','rpm'];
export function motion(){
 const a={bots:[]},out={bots:[]};
 function save(b){
  for(const key of fields)a[key]=b[key];
  for(const q of b.bots){
   let r=a.bots[q.i]??={};r.x=q.x;r.s=q.s;
   out.bots[q.i]??={i:q.i};
  }
 }
 function sample(b,fraction){
  const t=clamp(fraction);
  for(const key of fields)out[key]=a[key]+t*(b[key]-a[key]);
  out.gear=b.gear;out.boost=b.boost;
  for(const q of b.bots){
   const p=a.bots[q.i],r=out.bots[q.i];
   r.s=p.s+t*(q.s-p.s);r.x=p.x+t*(q.x-p.x);
  }
  return out;
 }
 return {save,sample};
}
// Maintain bounded time debt after a background tab, slow GPU or Android resize.
// Roundoff tolerance prevents the occasional spurious dropped step at 60/120 Hz.
export function advance(bank,elapsed,step,save){
 bank+=clamp(elapsed,0,.2);
 const count=Math.floor(bank/STEP+1e-8);
 for(let i=0;i<count;i++){
  if(i===count-1)save();
  if(step())return 0;
 }
 return Math.max(0,bank-count*STEP);
}
// Fractional phase accumulator for explicit frame ceilings; auto always follows
// requestAnimationFrame (including variable refresh). Never assume device rate.
export function pace(){
 let due=-1;
 return (now,cap,reset=false)=>{
  if(!cap||reset){due=-1;return true}
  const interval=1000/cap;
  if(due<0||now-due>interval*2)due=now;
  if(now+.9<due)return false;
  do{due+=interval}while(due<=now+.9);
  return true;
 };
}
export function viewport(w,h,dpr,mobile,quality){
 const ceiling=mobile?1180000:2620000;
 return Math.min(dpr||1,mobile?1.55:1.8,Math.sqrt(ceiling/(w*h)),4096/Math.max(w,h))*quality;
}
