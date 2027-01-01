// 2.225 km closed coastal route. Follow the Frenet frame with metres and radians.
import {CatmullRomCurve3,Vector3} from 'three/webgpu';
export const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)), TAU=Math.PI*2;
export const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const knots=[[-324,2,65],[-324,2,-126],[-288,4,-233],[-138,12,-284],[-38,17,-260],[104,14,-291],[246,3,-247],[288,1,-157],[223,0,-42],[232,1,14],[323,3,93],[343,3,178],[264,2,252],[139,1,244],[18,3,183],[-68,7,193],[-148,6,239],[-237,2,233],[-311,2,163]].map(a=>vec(...a));
const route=new CatmullRomCurve3(knots,true,'catmullrom',.475);
route.arcLengthDivisions=4096; export const LEN=route.getLength(),N=2048,LAPS=2,STEP=1/240;
export const mod=(s,m=LEN)=>(s%m+m)%m,diff=(s)=>mod(s+LEN/2)-LEN/2;
const pts=route.getSpacedPoints(N);pts.pop();
const yaw=pts.map((p,i)=>{let t=pts[(i+1)%N].clone().sub(pts[(i+N-1)%N]);return Math.atan2(-t.x,-t.z)});
const angles=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const curve=yaw.map((v,i)=>angles(yaw[(i+3)%N],yaw[(i+N-3)%N])/6*N/LEN);
export const kappa=s=>curve[Math.floor(mod(s)*N/LEN)%N];
export function at(s,x=0,h=0){
 const f=mod(s)*N/LEN,i=Math.floor(f)%N,j=(i+1)%N,a=f-Math.floor(f);
 let p=pts[i].clone().lerp(pts[j],a),r=yaw[i]+a*angles(yaw[j],yaw[i]);
 const right=vec(Math.cos(r),0,-Math.sin(r)), pitch=Math.atan2(pts[j].y-pts[i].y,LEN/N);
 p.addScaledVector(right,x);p.y+=h;
 const dir=vec(-Math.sin(r),Math.tan(pitch),-Math.cos(r)).normalize();
 return {p,r,pitch,right,dir};
}
export const district=s=>{let a=mod(s)/LEN;return a<.155?'暮港大道':a<.356?'流星跨海橋':a<.57?'曙光金融區':a<.795?'中央環線':'霓灣碼頭'};
export const mapPts=pts.filter((p,i)=>!(i%8));
const gRatios=[0,13.4,8.88,6.43,5.04,4.25,3.61],gearMax=gRatios.map(g=>.347*2*Math.PI*8100/(60*g));
export const racers=['LUX','MICA','JIN','RHEA','NOVA','YOU'];
export function createRace(audio){
 let state={};
 const reset=()=>{
  state={s:0,x:-1.86,v:0,lateral:0,heading:0,rot:0,roll:0,steer:0,spin:0,slip:0,throttle:0,brake:0,impact:0,gear:1,rpm:950,nitro:1,boost:false,shift:0,time:0,steps:0,bots:[],laps:[],rank:6,lap:1,sector:0,passed:0,siren:0,hitTimer:0,flash:0,done:false};
  for(let i=0;i<5;i++)state.bots.push({s:(5-i)*9,x:(i%2?-1:1)*2.15,v:0,pass:0,spin:0,i,name:racers[i],done:false});
  return state;
 };
 const step=(input,assist)=>{
  const b=state,dt=STEP;if(b.done)return;
  b.time+=dt;b.steps++; b.flash=Math.max(0,b.flash-dt*3.5);b.hitTimer-=dt;
  let k=kappa(b.s),ahead=.5*(kappa(b.s+5)+kappa(b.s+12));
  let v=b.v, desiredBrake=input.brake?1:0,throttle=(input.gas&&!desiredBrake)?1:0,d=(input.left||0)-(input.right||0);
  b.throttle+=(throttle-b.throttle)*dt*12;b.brake+=(desiredBrake-b.brake)*dt*17;
  b.boost=!!input.boost&&b.nitro>.008&&v>3&&b.throttle>.3;
  b.nitro=clamp(b.nitro+dt*(b.boost?-.285:.033+(input.hand?.08:0)));
  let rg=gRatios[b.gear], rev=60*rg*v/(.347*TAU);
  b.shift-=dt;
  if(b.shift<=0&&((rev>8000&&b.gear<6)||(b.gear>1&&v<gearMax[b.gear-1]*.80))){
   b.gear+=rev>8000?1:-1;b.shift=.175;
  }
  b.rpm+=(clamp(rev+850+1600*b.throttle*(1-clamp(v/14)),930,8400)-b.rpm)*dt*18;
  const drive=(b.shift>.06?.22:1)*(11.1-.069*v)*b.throttle;
  const accel=drive+(b.boost?11.8:0)-.00094*v*v-.73-(input.hand?7:0)-17.7*b.brake;
  b.v=v=clamp(v+dt*accel,0,92);
  // Bicycle steering with speed-dependent rack, two saturating axles and yaw damping.
  const feed=assist?(.65*k+.35*ahead)*2.7*(.91+.09*clamp(v/40)):0;
  const recovery=assist?clamp((b.heading*-.76+b.x*.008)*(1-.8*Math.abs(d)),-.13,.13):0;
  const demand=clamp(d*(.037+.42/(1+v*v/128))+feed+recovery,-.54,.54);
  b.steer+=(demand-b.steer)*(1-Math.exp(-dt*7.5));
  const u=Math.max(v,6),h=b.heading,lat=b.lateral,yawRate=b.rot;
  const sf=b.steer-Math.atan2(lat+1.25*yawRate,u),sr=-Math.atan2(lat-1.45*yawRate,u);
  const mu=assist?1.46:1.15;
  let f=mu*11.4*Math.tanh(15*sf),r=mu*(input.hand?4.6:10.7)*Math.tanh(16*sr);
  b.lateral=clamp((lat+dt*(f+r-yawRate*v))*(1-dt*(v<7?7:.34)),-14,14);
  b.rot=clamp(yawRate+dt*((f*1.25-r*1.45)/1.65-yawRate*(v<8?7:1.3)),-1.6,1.6);
  const ds=clamp((v*Math.cos(h)-b.lateral*Math.sin(h))/Math.max(.62,1+k*b.x),0,110)*dt;
  b.x-=(v*Math.sin(h)+b.lateral*Math.cos(h))*dt;
  b.heading=clamp(h+b.rot*dt-k*ds,-.93,.93);b.s+=ds;b.spin+=dt*v/.347;
  b.roll+=(-clamp((f+r)*.0022,-.059,.059)-b.roll)*dt*8;
  b.slip=clamp((Math.abs(sr)*5+Math.abs(sf)*2-.12)+(input.hand?.75:0))*clamp(v/10);
  const bump=(amount,pan=0)=>{if(b.hitTimer<=0){audio.impact(amount,pan);b.flash=amount;b.hitTimer=.32}};
  if(Math.abs(b.x)>6.80){
   let side=Math.sign(b.x); b.x=side*6.80;
   let severity=clamp((Math.abs(b.lateral)+Math.abs(v*Math.sin(b.heading)))/28,.15,1);
   b.v*=1-(b.hitTimer>0?.004:.17+.24*severity);b.heading=side*.042;b.rot=0;b.lateral=side*Math.min(.9,v*.1);
   if(v>2)bump(severity,side);
  }
  let siren=0;b.rank=1;
  for(let q of b.bots){
   let curvature=Math.max(...[6,22,42,68].map(dd=>Math.abs(kappa(q.s+dd)))),target=Math.min(74-q.i*3.3,Math.sqrt((27-q.i*1.8)/(curvature+.001)));
   let gap=diff(q.s-b.s),xd=q.x-b.x; q.pass-=dt;
   if(gap<0&&gap>-26&&Math.abs(xd)<2.5)target=Math.min(target,Math.max(6,v+2));
   q.v=clamp(q.v+dt*clamp((target-q.v)*1.6,-10,8.6-.24*q.i),0,66);
   let aim=(q.i%2?-1:1)*(2.05+1.5*Math.sin(.008*q.s+q.i*3));
   if(gap<0&&gap>-28&&Math.abs(xd)<2.5)aim=b.x>0?-3.1:3.1;
   for(let other of b.bots){if(q===other)continue;let dg=diff(other.s-q.s);if(dg>0&&dg<13&&Math.abs(other.x-q.x)<2.2){q.v=Math.min(q.v,Math.max(0,other.v-.3));aim=other.x>0?-3.2:3.2;}}
   q.x+=clamp(aim-q.x,-2.5,2.5)*dt;
   q.s+=q.v*dt;q.spin+=q.v*dt/.346;
   if(q.s>=LEN*LAPS)q.done=true;
   if(q.s>b.s||q.done)b.rank++;
   if(q.i===2)siren=clamp(1-Math.abs(gap)/116)**2;
   if(Math.abs(gap)<4.36&&Math.abs(xd)<1.94){
    if(Math.abs(gap)>3.7&&gap>0&&v>q.v){b.v=Math.max(3,q.v*.93);q.v+=2}
    let side=xd>=0?1:-1;
    q.x=clamp(q.x+side*.064,-6.68,6.68);b.x=clamp(b.x-side*.046,-6.8,6.8);b.lateral=side*1.2;
    if(v>1){b.v*=.9965;bump(clamp(.26+Math.abs(v-q.v)*.026),side)}
   }
   if(Math.abs(gap)<.24&&q.pass<=0&&Math.abs(xd)>1.8&&Math.abs(xd)<9&&Math.abs(v-q.v)>1.5){
    audio.pass(clamp(.24+Math.abs(v-q.v)/32),clamp(xd/4,-1,1));q.pass=2;
    if(v>q.v){b.passed++;b.nitro=clamp(b.nitro+.14);}
   }
  }
  b.siren=siren;
  let sector=Math.floor(b.s/(LEN/3));
  if(sector>b.sector){b.sector=sector;b.checkAt=b.time;}
  if(b.s>=b.lap*LEN){b.laps.push(b.time-b.laps.reduce((a,b)=>a+b,0));if(b.lap===LAPS)b.done=true;else b.lap++}
 };
 return{step,reset};
}
