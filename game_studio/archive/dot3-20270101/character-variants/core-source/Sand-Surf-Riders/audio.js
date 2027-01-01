// All instruments run on the Web Audio clock. No samples or encoded music.
export class Synth {
  constructor() {
    this.on = true;
    this.lastBell = -1;
  }
  start() {
    if (!this.on) return;
    if (this.c) {
      if (this.c.state === 'suspended') this.c.resume().catch(() => {});
      return;
    }
    try {
      const c = (this.c = new AudioContext()),
        main = (this.main = c.createGain()),
        lim = c.createDynamicsCompressor();
      main.gain.value = 0.57;
      main.connect(lim);
      lim.connect(c.destination);
      const delay = (this.delay = c.createDelay(1)),
        feedback = c.createGain(),
        low = c.createBiquadFilter();
      low.frequency.value = 3200;
      delay.delayTime.value = 0.31;
      feedback.gain.value = 0.26;
      delay.connect(low);
      low.connect(feedback);
      feedback.connect(delay);
      feedback.connect(main);
      // A pair of inharmonic oscillators and filtered air. Noise is generated here.
      this.hum = [];
      this.motor = c.createGain();
      this.motor.gain.value = 0;
      this.motor.connect(main);
      for (let f of [53, 106.33, 159.6]) {
        let o = c.createOscillator();
        o.type = f === 53 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.connect(this.motor);
        o.start();
        this.hum.push(o);
      }
      let b = c.createBuffer(1, 2 * c.sampleRate, c.sampleRate),
        buf = b.getChannelData(0);
      for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(),
        f = (this.air = c.createBiquadFilter()),
        amp = (this.wind = c.createGain());
      s.buffer = b;
      s.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 380;
      f.Q.value = 0.64;
      amp.gain.value = 0.05;
      s.connect(f);
      f.connect(amp);
      amp.connect(main);
      s.start();
      this.buffer = b;
      this.lastBell = c.currentTime - 2;
    } catch {
      this.c = null;
      this.on = false;
    }
  }
  toggle() {
    this.on = !this.on;
    if (this.on) this.start();
    if (this.c) this.main.gain.setTargetAtTime(this.on ? 0.57 : 0, this.c.currentTime, 0.03);
  }
  tone(f, end, loud = 0.15, len = 0.47, when = 0, wave = 'sine') {
    const c = this.c;
    if (!c || !this.on) return;
    let t = c.currentTime + when,
      o = c.createOscillator(),
      e = c.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len * 0.9);
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(loud, t + 0.013);
    e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(e);
    e.connect(this.main);
    e.connect(this.delay);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  rush(from, to, len, gain) {
    const c = this.c;
    if (!c || !this.on) return;
    let t = c.currentTime,
      s = c.createBufferSource(),
      e = c.createGain(),
      f = c.createBiquadFilter();
    s.buffer = this.buffer;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + len);
    e.gain.setValueAtTime(0.0001, t);
    e.gain.linearRampToValueAtTime(gain, t + 0.052);
    e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f);
    f.connect(e);
    e.connect(this.main);
    s.start(t);
    s.stop(t + len);
  }
  event(type, i = 0) {
    if (!this.c || !this.on) return;
    const bell = (f, w = 0, g = 0.15, l = 1.45) => {
      this.tone(f, f * 1.001, g, l, w);
      this.tone(f * 2.005, f * 2, g * 0.23, l * 0.69, w);
      this.tone(f * 3.01, f * 3, g * 0.09, l * 0.41, w);
    };
    switch (type) {
      case 'tap':
        bell(740, 0, 0.07, 0.47);
        break;
      case 'switch':
        this.rush(330, 4100, 0.39, 0.38);
        bell([392, 493.88, 587.33][i], 0.04, 0.14, 0.9);
        break;
      case 'gate': {
        let p = 440 * [1, 1.125, 1.25, 1.5, 2][(i - 1) % 5];
        bell(p);
        bell(p * 1.5, 0.087, 0.09);
        this.rush(2700, 230, 0.48, 0.34);
        break;
      }
      case 'boost':
        this.rush(220, 2450, 1.2, 0.47);
        this.tone(80, 360, 0.23, 0.84, 0, 'triangle');
        this.tone(440, 1318, 0.1, 0.71, 0.14);
        break;
      case 'crystal':
        bell([880, 1108, 1318.5][i % 3], 0, 0.125, 0.7);
        break;
      case 'hit':
        this.rush(1200, 80, 0.51, 1.28);
        this.tone(179, 31, 0.37, 0.43, 0, 'sawtooth');
        break;
      case 'break':
        this.rush(4800, 310, 0.6, 0.74);
        [1320, 1760, 2637].forEach((f, i) => bell(f, 0.06 * i, 0.12, 0.53));
        break;
      case 'count':
        this.tone(440, 440, 0.25, 0.26);
        break;
      case 'go':
        this.rush(490, 2300, 0.81, 0.5);
        bell(880);
        bell(1320, 0.12);
        break;
      case 'tour':
        this.rush(2200, 330, 1.65, 0.3);
        bell(329.63, 0, 0.19, 3);
        bell(493.88, 0.42, 0.17, 3.4);
        break;
      case 'lap':
      case 'finish':
        [293.66, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => bell(f, i * 0.145, 0.15, 2.45));
        break;
    }
  }
  update(mode, r, t) {
    let c = this.c;
    if (!c || !this.on) return;
    const now = c.currentTime,
      racing = mode === 'race',
      speed = racing ? r.speed / 106 : 0,
      tour = mode === 'tour',
      swap = racing && r.boost;
    this.air.frequency.setTargetAtTime(320 + speed * 1080 + (swap ? 350 : 0), now, 0.12);
    this.wind.gain.setTargetAtTime(0.056 + speed * 0.24 + (tour ? 0.05 : 0), now, 0.11);
    this.motor.gain.setTargetAtTime(racing ? 0.029 + speed * 0.013 : 0.002, now, 0.085);
    this.hum.forEach((o, i) =>
      o.frequency.setTargetAtTime(
        (53 + speed * 58 + (swap ? 13 : 0)) * (i + 1) + 0.4 * i + Math.sin(t * 2.8 + i) * 0.72,
        now,
        0.08,
      ),
    );
    if ((tour || mode === 'home') && now - this.lastBell > (tour ? 1.06 : 3.5)) {
      let k = Math.floor(t * 0.85) % 12,
        n = [0, 7, 12, 14, 7, 4, 9, 7, 16, 19, 14, 12][k];
      let a = 146.83 * 2 ** (n / 12);
      this.tone(a, a * 1.004, 0.052, 3.7);
      this.tone(a * 2, a * 2.003, 0.027, 2.15, 0.16);
      this.lastBell = now;
    }
  }
}
