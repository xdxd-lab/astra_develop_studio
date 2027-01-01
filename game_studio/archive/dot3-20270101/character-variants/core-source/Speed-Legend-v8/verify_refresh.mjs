// Rendering-clock regression (synthetic vsync timestamps, NOT device FPS).
import assert from 'node:assert/strict';
import {createRace,STEP} from '../game/race.js';
import {motion,advance,pace,viewport} from '../game/display.js';
const results=[];let reference;
for(const hz of [60,90,120,144,59.94,'jitter']){
 let sim=createRace({impact(){},pass(){}}),b=sim.reset(),m=motion();m.save(b);
 let bank=0,t=0,i=0,prior=0,maxResidual=0;
 const input={gas:1,brake:0,hand:0,left:0,right:0,boost:0};
 while(t<20-1e-10){
  const delta=Math.min(20-t,hz==='jitter'?[.009,.016,.013,.035,.062,.008,.012,.018][i%8]:1/hz);
  t+=delta;i++;
  bank=advance(bank,delta,()=>{sim.step(input,true);return b.done},()=>m.save(b));
  const out=m.sample(b,bank/STEP);
  const residual=Math.abs(t-(b.steps*STEP+bank));
  maxResidual=Math.max(maxResidual,residual);
  assert(out.s>=prior-1e-9&&out.s<=b.s+1e-9&&b.s-out.s<.46);
  assert(out.bots.every(q=>isFinite(q.s)&&isFinite(q.x)));
  prior=out.s;
 }
 assert(Math.abs(t-20)<1e-8);
 assert(maxResidual<1e-8);
 assert(b.steps===4800);
 reference??=structuredClone(b);assert.deepEqual(b,reference);
 results.push({hz,frames:i,steps:b.steps,metres:b.s,maxResidual});
}
const caps=[];
for(const hz of [60,90,120]){
 for(const target of [0,60,90,120]){
  let draw=pace(),count=0;
  for(let j=0;j<10*hz;j++)count+=Number(draw(1000*j/hz,target));
  assert.equal(count,Math.min(hz,target||hz)*10);
  caps.push({hz,target,drawsPerSecond:count/10});
 }
}
let cappedSteps=0;advance(0,25,()=>{cappedSteps++},()=>{});assert.equal(cappedSteps,48);
for(const [w,h] of [[360,640],[390,844],[412,915],[915,412],[1440,3040],[3440,1440]]){
 let factor=viewport(w,h,3,true,1);assert(factor<=1.55);assert(w*h*factor**2<=1180000.1);
}
console.log(JSON.stringify({results,caps,cappedSteps,portableCeilingPixels:1180000,device:'Synthetic frame timing only, not phone FPS.'},null,2));
