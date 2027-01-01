// Original procedural audio for 極速傳說. No recording, worklet, codec or network needed.
// speed: m/s; rpm: actual; throttle/brake/slip/siren: 0..1; pan: -1 left, +1 right.
// Call start() from user gestures. Update per rendered frame, NOT at the physics rate.
export function createRaceAudio() {
  let ctx, main, road, engine, cabin, mechanical, exhaust, headers, intake, exhaustAir,
    wind, tire, tireTone, tireGrain, brakeAir, brakeTone, siren, shiftBus, noise, driveWave;
  let muted = false, active = false, lastGear, prevRPM = 950, prevSpeed = 0, init = false;
  let lastHit = -1, lastPass = -1, lastShift = -1, lastScrape = -1, lastCue = -1;
  let seed = 0x7a6d18f5;
  const rand = () => ((seed ^= seed << 13, seed ^= seed >>> 17, seed ^= seed << 5, seed >>> 0) / 4294967296);
  const clamp = (v,min=0,max=1) => Math.min(max,Math.max(min, Number.isFinite(+v) ? +v : 0));
  const target = (p,v,time=.03) => p.setTargetAtTime(v,ctx.currentTime,time);
  function gain(parent,v=0) {
    const g=ctx.createGain(); g.gain.value=v; g.connect(parent); return g;
  }
  function filter(type,hz,q,parent) {
    const f=ctx.createBiquadFilter(); f.type=type; f.frequency.value=hz; f.Q.value=q;
    f.connect(parent); return f;
  }
  function oscillator(parent,kind,hz,auto=true) {
    const o=ctx.createOscillator();
    if(typeof kind==='string') o.type=kind; else o.setPeriodicWave(kind);
    o.frequency.value=hz; o.connect(parent); if(auto) o.start(); return o;
  }
  function staticNoise(parent,rate=1,loop=true) {
    const n=ctx.createBufferSource(); n.buffer=noise; n.loop=loop; n.playbackRate.value=rate;
    n.connect(parent); if(loop) n.start(0,rand()*1.4); return n;
  }
  // Each combustion cycle takes two crank revolutions. Coefficients in order space
  // represent firing impulses (8th), uneven bank resonances and body vibration.
  function voice(coeff) {
    const r=new Float32Array(coeff.length), im=new Float32Array(coeff.length);
    for(let k=1;k<coeff.length;k++) {
      const phase=.23*k+.43*Math.sin(.67*k);
      r[k]=Math.sin(phase)*coeff[k]; im[k]=Math.cos(phase)*coeff[k];
    }
    return ctx.createPeriodicWave(r,im);
  }
  function layer(parent,kind,freq) {
    const g=gain(parent); return {osc:oscillator(g,kind,freq),g:g.gain};
  }
  function air(parent,type,hz,q,rate) {
    const g=gain(parent), f=filter(type,hz,q,g);
    staticNoise(f,rate);
    return {hz:f.frequency,g:g.gain};
  }
  function fade() {
    if (!init) return;
    const visible=typeof document==='undefined'||!document.hidden;
    target(main.gain, muted||!visible ? 0 : .78,.012);
    target(road.gain, active ? 1 : 0, active ? .025 : .017);
  }
  function build() {
    // Safety ceiling and soft bus compressor, with a little subsonic rumble removed.
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-13; limiter.knee.value=9; limiter.ratio.value=5;
    limiter.attack.value=.003; limiter.release.value=.095;
    // Leave headroom on simultaneous hit, pass and shift peaks; tame the
    // exceptional unclamped compressor transient without flattening normal audio.
    const ceiling=ctx.createWaveShaper();
    ceiling.curve=Float32Array.from({length:1025},(_,i)=>{
      const x=i/512-1,a=Math.abs(x);
      return Math.sign(x)*(a<.64?a:.64+.29*Math.tanh((a-.64)/.29));
    });
    limiter.connect(ceiling); ceiling.connect(ctx.destination);
    main=gain(filter('highpass',31,.7,limiter)); road=gain(main);
    const count=Math.ceil(ctx.sampleRate*2.317);
    noise=ctx.createBuffer(1,count,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<count;i++)data[i]=2*rand()-1;
    shiftBus=gain(road,1);
    cabin=filter('lowpass',900,-1.5,shiftBus);
    engine=gain(cabin,1);
    driveWave=voice([0,.03,.12,.11,.58,.14,.14,.08,1,.09,.23,.04,.17,.07,.07,.032,.35,.05,.075,.02,.09,.025,.07,.012,.13]);
    exhaust=layer(engine,'sine',95);
    headers=layer(engine,voice([0,.01,.19,.06,.13,.09,.09,.06,.61,.08,.11,.04,.47,.06,.08,.06,.83,.04,.20,.1,.31,.06,.08,.06,.4,.02,.1,.01,.16,.02,.03,.01,.15]),8);
    // Phase flutter rather than a static pitch: stronger lope at idle.
    mechanical=layer(engine,'sine',286);
    const lope=oscillator(gain(exhaust.osc.detune,7),'sine',5.12);
    lope.connect(gain(headers.osc.detune,9));
    intake=air(engine,'bandpass',490,1.2,.72);
    exhaustAir=air(engine,'lowpass',150,0,.88);
    wind=air(road,'lowpass',670,0,1.08);
    tire=air(road,'bandpass',1380,1.7,1.21);
    tireTone=layer(road,'triangle',920);
    tireGrain=air(tireTone.osc.detune,'lowpass',68,-3,.54);
    tireGrain.g.value=1210;
    brakeAir=air(road,'bandpass',3700,1.7,.95);
    brakeTone=layer(road,'sine',2000);
    oscillator(gain(brakeTone.osc.detune,11),'sine',31);
    // A fictional two-voice, phase-locked wail. Cross-fading its gain tracks distance.
    siren=gain(road);
    const first=oscillator(gain(siren,.81),voice([0,1,.15,.065,.02]),722);
    const second=oscillator(gain(siren,.19),'triangle',964.1);
    const lfo=oscillator(gain(first.frequency,203),'sine',.70);
    lfo.connect(gain(second.frequency,271));
    init=true; fade();
  }
  async function start() {
    try {
      if (!ctx || ctx.state==='closed') {
        const C=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!C) return false;
        ctx=new C({latencyHint:'interactive'});
        build();
        if(typeof document!=='undefined') document.addEventListener('visibilitychange',fade);
      }
      if(ctx.state!=='running') await ctx.resume();
      return ctx.state==='running';
    } catch { return false; } // Silent fallback on restricted browsers.
  }
  function mute(value=true) { muted=!!value; fade(); }
  function stereo(bus,pan) {
    if(!ctx.createStereoPanner)return bus;
    const p=ctx.createStereoPanner(); p.pan.value=clamp(pan,-1,1); p.connect(bus); return p;
  }
  // Sources stop on their own; no per-effect intervals, promises, or held node list.
  function hitVoice(source,env,start,peak,attack,duration) {
    const e=env.gain;
    e.setValueAtTime(0,start);
    e.linearRampToValueAtTime(peak,start+attack);
    e.exponentialRampToValueAtTime(.0001,start+duration);
    e.linearRampToValueAtTime(0,start+duration+.006);
    if(source.buffer) source.start(start,rand()*.6); else source.start(start);
    source.stop(start+duration+.008);
  }
  function burst(dest,t,f0,f1,q,amp,attack,len) {
    const g=gain(dest),f=filter('bandpass',f0,q,g),n=staticNoise(f,.9+.2*rand(),false);
    f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+len*.75);
    hitVoice(n,g,t,amp,attack,len);
  }
  function chirp(dest,t,f0,f1,amp,attack,len,kind='sine') {
    const g=gain(dest),o=oscillator(g,kind,f0,false);
    o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len*.7);
    hitVoice(o,g,t,amp,attack,len);
  }
  function shift(strength=.6) {
    if (!init||!active||muted) return;
    const t=ctx.currentTime;
    if (t-lastShift<.123) return; lastShift=t;
    shiftBus.gain.cancelScheduledValues(t);
    shiftBus.gain.setTargetAtTime(.53,t,.008); shiftBus.gain.setTargetAtTime(1,t+.042,.026);
    burst(road,t,950,245,1.2,.16*strength,.002,.094);
    chirp(road,t+.008,133,65,.084*strength,.001,.108);
  }
  function update({rpm=950, throttle=0, speed=0, brake=0, slip=0, siren:alarm=0, gear, active:on=true, boost=false, dt=.016}={}) {
    const was=active;
    active=!!on;
    if(!init) return;
    if (was!==active) fade();
    if (!active || muted) { lastGear=undefined; return; }
    const r=clamp(rpm,720,9800), s=clamp(Math.abs(speed),0,150), v=clamp(s/80);
    const rev=clamp((r-760)/8250), gas=clamp(throttle);
    // Gear steps stay in the deterministic simulation but the sword has no transmission audio.
    lastGear=gear;
    const revSlew=clamp(dt*.6,.017,.05);
    target(exhaust.osc.frequency,93+gas*64+s*1.5+(boost?49:0),revSlew);
    target(headers.osc.frequency,124+gas*24+s*.65,revSlew);
    target(mechanical.osc.frequency,279+gas*113+s*2.95+(boost?83:0),revSlew);
    target(cabin.frequency,620+rev*1740+gas*1960,.06);
    target(engine.gain,.46+.54*clamp(rev*1.65+gas),.05);
    target(exhaust.g,.142+gas*.093+rev*.046);
    target(headers.g,.008+gas*.023);
    target(mechanical.g,.021+gas*.035+(boost?.046:0));
    target(intake.hz,310+rev*1340);
    target(intake.g,.024+gas*(.19+.205*rev));
    target(exhaustAir.hz,162+rev*285);
    target(exhaustAir.g,.14+.24*gas+(boost?.17:0));
    target(wind.hz,480+v*1660); target(wind.g,.24*v**1.45,.12);
    const friction=clamp(s/7), skid=clamp(slip)*friction, pad=clamp(brake)*friction;
    target(tire.hz,860+450*v+415*skid);
    target(tire.g,skid*.10,.024);target(tireTone.g,.032*skid,.034);
    target(tireTone.osc.frequency,560+255*v+177*skid,.04);
    target(brakeAir.g,.179*pad,.03);
    target(brakeTone.g,.019*pad,.045);
    target(brakeTone.osc.frequency,1530+1160*v,.04);
    target(siren.gain,.115*clamp(alarm),.095);
    prevRPM=r; prevSpeed=s;
  }
  function scrape(strength=.55, pan=0) {
    if(!init || muted || !active) return;
    const t=ctx.currentTime,k=Math.sqrt(clamp(strength));
    if(!k || t-lastScrape<.074) return; lastScrape=t;
    const d=stereo(road,pan),hz=1730+rand()*850;
    burst(d,t,3700,680,1.4,.68*k,.021,.36);
    chirp(d,t+.003,hz,hz*.59,.085*k,.004,.22,'triangle');
    for(let i=0;i<3;i++) burst(d,t+rand()*.097,4100,1100,1.7,.29*k,.001,.05);
  }
  function impact(strength=.7, pan=0) {
    if(!init || muted || !active) return;
    const t=ctx.currentTime,k=Math.sqrt(clamp(strength));
    if (!k) return;
    scrape(k,pan);
    if(t-lastHit<.18) return;
    lastHit=t;
    const d=stereo(road,pan);
    chirp(d,t,163,43,.36*k,.0015,.24,'triangle');
    burst(d,t,1020,135,.79,.90*k,.001,.28);
    burst(d,t+.004,5200,2500,1.2,.49*k,.001,.064);
    chirp(d,t+.002,734,542,.09*k,.001,.11);
  }
  function pass(strength=.7,pan=0) {
    if(!init || muted || !active) return;
    const t=ctx.currentTime,k=Math.sqrt(clamp(strength));
    if(!k||t-lastPass<.115) return;
    lastPass=t;
    const d=stereo(road,pan);
    const f=clamp(4200+prevSpeed*32+prevRPM*.12,4000,8600)/120;
    burst(d,t,1700,310,1,.84*k,.09,.56);
    chirp(d,t,f*1.09,f*.54,.227*k,.071,.65,driveWave);
  }
  function event(type,intensity=1,pan=0) {
    if(!init || muted) return;
    const k=clamp(intensity),t=ctx.currentTime;
    if(!k) return;
    if(type==='hit') return impact(k,pan);
    if(type==='pass') return pass(k,pan);
    if(type==='shift') return shift(k);
    if(type==='scrape') return scrape(k,pan);
    if(t-lastCue<.04 || !['go','finish','beep'].includes(type)) return;
    lastCue=t;
    const notes=type==='finish'?[523.25,659.25,783.99,1046.50]:type==='go'?[1046.50]:[523.25];
    notes.forEach((f,i)=>{
      const at=t+i*.095,d=type==='beep'?.147:.46;
      chirp(main,at,f,f,.204*k,.005,d,'triangle');
      chirp(main,at,f*2,f*2,.044*k,.003,d*.64);
    });
  }
  function dispose() {
    if(typeof document!=='undefined')document.removeEventListener('visibilitychange',fade);
    if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
    ctx=null; init=false; active=false; lastGear=undefined;
    lastHit=lastScrape=lastPass=lastShift=lastCue=-1;
  }
  return {start,update,impact,scrape,pass,mute,event,dispose};
}
