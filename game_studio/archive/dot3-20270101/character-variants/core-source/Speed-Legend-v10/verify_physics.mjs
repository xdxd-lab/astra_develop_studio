import assert from 'node:assert/strict';
import {createRace,at,LEN,STEP,LAPS} from '../game/race.js';
let hit=0,pass=0;
const r=createRace({impact(){hit++},pass(){pass++}});
let s=r.reset(),maxSpeed=0,maxRpm=0,maxGear=0,maxSiren=0, minNitro=1;
function collect(input,assist=true){
 r.step({left:0,right:0,gas:false,brake:false,hand:false,boost:false,...input},assist);maxSpeed=Math.max(maxSpeed,s.v);maxGear=Math.max(maxGear,s.gear);
 maxRpm=Math.max(maxRpm,s.rpm);maxSiren=Math.max(maxSiren,s.siren);minNitro=Math.min(minNitro,s.nitro);
 for (const k of ['v','s','steer','throttle','slip','rpm','time','x','nitro','rot','heading']) assert(Number.isFinite(s[k]), k);
 assert(s.rank>=1&&s.rank<=6 && Math.abs(s.x)<=6.80001 && s.v>=0);
}
assert.equal(STEP,1/240);
const seam=at(0).p.distanceTo(at(LEN).p);assert(seam<1e-6);
for(let i=0;i<240*4;i++)collect({gas:true});
assert.equal(s.steps,960);assert(Math.abs(s.time-4)<1e-9);
const pre=s.v;for(let i=0;i<240;i++)collect({brake:true});assert(s.v<pre*.5,[pre,s.v]);
for(let i=0;i<240*7;i++)collect({gas:true,boost:true});assert(minNitro<.9);
for(let i=0;i<240*280&&!s.done;i++)collect({gas:true});
assert(s.done,'race did not finish');
assert.equal(s.laps.length,LAPS);assert(s.laps.every(l=>l>0));
assert(Math.abs(s.steps/240-s.time)<1e-6);
assert(Math.abs(s.time-s.laps.reduce((a,b)=>a+b,0))<1e-9);
const t=s.time;r.step({gas:true},true);assert.equal(s.time,t);
assert(maxGear>1&&maxSiren>.25);
const original={seconds:s.time,lapSeconds:s.laps,steps:s.steps,rank:s.rank};
s=r.reset();assert.equal(s.laps.length,0);assert.equal(s.s,0);assert.equal(s.v,0);
console.log(JSON.stringify({route_m:LEN,lap_count:LAPS,physics_hz:1/STEP,race:original,max_kmh:maxSpeed*3.6,maxRpm,maxGear,maxSiren,minNitro,braking_verified:true,impact_events:hit,pass_events:pass,reset_verified:true},null,2));
