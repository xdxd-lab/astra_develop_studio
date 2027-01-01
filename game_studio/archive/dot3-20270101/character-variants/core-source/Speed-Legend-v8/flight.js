import * as T from 'three/webgpu';
import {buildRider} from '../asset/rider.mjs';
import {painted} from './world.js';
export const HOVER_OFFSET=0; // Fixed chassis offset from road. Never integrated as a flight input.
function texture(kind){
 return painted(kind==='shadow'?64:128,128,(ctx,w,h)=>{
  if(kind==='shadow'){
   const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
   g.addColorStop(0,'#120a21b8');g.addColorStop(.65,'#18092362');g.addColorStop(1,'#18092300');
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);return;
  }
  const glow=kind==='gold',g=ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,glow?'#ffab1900':'#3b69ff00');g.addColorStop(.4,glow?'#ffc14644':'#3bcfff44');
  g.addColorStop(.82,glow?'#ffd15dbd':'#83f4ffd3');g.addColorStop(1,glow?'#fff9d7ff':'#e0fffff9');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(w*.49,0);ctx.bezierCurveTo(w*.39,h*.38,w*.12,h*.72,w*.09,h*.94);ctx.quadraticCurveTo(w*.5,h*1.08,w*.91,h*.94);ctx.bezierCurveTo(w*.88,h*.72,w*.61,h*.38,w*.49,0);ctx.fill();
  ctx.globalCompositeOperation='source-atop';const x=ctx.createLinearGradient(0,0,w,0);
  x.addColorStop(0,'#ffffff00');x.addColorStop(.5,glow?'#fff7d46b':'#e7ffff8c');x.addColorStop(1,'#ffffff00');ctx.fillStyle=x;ctx.fillRect(0,0,w,h);
 });
}
// Tiny repeating tangent normals: tactile nap in the workshop, mip-filtered in the race.
let flock;
function flockTexture(){
 if(flock)return flock;
 const n=64, data=new Uint8Array(n*n*4);let seed=31337;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const heights=Float32Array.from({length:n*n},rand);
 const at=(x,y)=>heights[((y+n)%n)*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=(y*n+x)*4;
  let dx=(at(x+1,y)-at(x-1,y))*.44,dy=(at(x,y+1)-at(x,y-1))*.44;
  let l=1/Math.hypot(dx,dy,1);
  data[i]=128+127*dx*l;data[i+1]=128+127*dy*l;data[i+2]=128+127*l;data[i+3]=255;
 }
 flock=new T.DataTexture(data,n,n,T.RGBAFormat);flock.wrapS=flock.wrapT=T.RepeatWrapping;
 flock.repeat.set(13,11);flock.generateMipmaps=true;flock.minFilter=T.LinearMipmapLinearFilter;flock.magFilter=T.LinearFilter;flock.needsUpdate=true;return flock;
}
function count(root){let triangles=0,draws=0;root.traverse(o=>{if(!o.isMesh)return;draws++;const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3;});return {triangles,draws};}
export function createFlight(){
 const car=new T.Group(),rig=new T.Group(),fx=new T.Group(),lods=new Map();car.add(rig);rig.add(fx);
 const shadow=new T.Mesh(new T.PlaneGeometry(2.5,5.3),new T.MeshBasicMaterial({map:texture('shadow'),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;car.add(shadow);
 const mats=['cyan','gold'].map(kind=>new T.MeshBasicMaterial({map:texture(kind),transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,toneMapped:false}));
 const jets=[],g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);g.rotateX(Math.PI/2);
 for(let i=0;i<2;i++){
  let nozzle=new T.Group();fx.add(nozzle);jets.push(nozzle);
  for(let j=0;j<2;j++){
   const blade=new T.Mesh(g,mats[i]);blade.rotation.z=j*Math.PI/2;nozzle.add(blade);
  }
 }
 let active; const show=which=>{
  if(active?.name===which)return;
  let v=lods.get(which);if(!v){
   const a=buildRider(T,which==='high');a.group.rotation.y=Math.PI;rig.add(a.group);
   for(const m of a.group.children)if(m.material.name.includes('short flock')){
    m.material.normalMap=flockTexture();m.material.normalScale.set(.82,.82);
   }
   v={...a,name:which,budget:count(a.group)};lods.set(which,v);
  }
  for(const a of lods.values())a.group.visible=a===v;
  const ports=v.exhaustPorts;
  for(let i=0;i<jets.length;i++){
   const p=ports?.[Math.min(i,ports.length-1)];
   const [x,y,z]=Array.isArray(p)?p:p?[p.x,p.y,p.z]:[(i-.5)*.8,.75,-2.2];
   jets[i].position.set(-x,y,-z);
  }
  active=v;
  const effects=count(fx);
  Object.assign(car.userData,{detail:which,triangles:v.budget.triangles+effects.triangles+2,exteriorTriangles:v.budget.triangles,highExteriorTriangles:lods.get('high')?.budget.triangles??0,drawCalls:v.budget.draws+effects.draws+1,highLoaded:lods.has('high')});
 };
 show('base');
 return {car,rig,setDetail:async which=>show(which), animate(p,t,studio=false){
  rig.position.y=HOVER_OFFSET;
  rig.rotation.z=studio?0:-Math.max(-.15,Math.min(.15,p.steer*.50+p.roll));
  const gas=studio?.30:Math.min(1,(p.throttle??0)*.70+p.v*.005),boost=!!p.boost,wave=.92+.08*Math.sin(t*37);
  fx.visible=studio||gas>.016||!p.brake;
  for(let i=0;i<2;i++){
   const k=i===0?1:.68;
   jets[i].scale.set((.24+gas*.30+(boost?.22:0))*k,(.24+gas*.30+(boost?.22:0))*k,(.48+gas*2.4+(boost?2.05:0))*wave*(i===0?1:.83));
   mats[i].opacity=(.26+.46*gas+(boost?.24:0))*(i===0?1:.8);
  }
 }};
}
