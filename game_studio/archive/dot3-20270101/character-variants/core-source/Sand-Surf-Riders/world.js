// Surface coordinates. Increasing distance follows the wind, x points right.
export const { PI, sin, cos, abs, min, max, sqrt, exp, atan2, floor, hypot, pow } = Math,
  TAU = 2 * PI;
export const mix = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => max(a, min(x, b)),
  mod = (a, b) => ((a % b) + b) % b;
export function smooth(a, b, t) {
  t = clamp((t - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function rng(s) {
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
}
export const segmentCount = 24,
  laps = 2;
const N = 4096,
  points = [],
  dists = [0];
for (let i = 0; i <= N; i++) {
  let a = (i / N) * TAU,
    r = 709 + 86 * cos(3 * a + 0.65) + 83 * sin(2 * a - 0.3) + 35 * sin(6 * a + 0.3) - 33 * cos(5 * a);
  let x = -cos(a) * r,
    z = -sin(a) * r * 0.862;
  if (i) dists.push(dists[i - 1] + hypot(x - points[i - 1].x, z - points[i - 1].z));
  points.push({ x, z });
}
export const len = dists[N],
  spacing = len / segmentCount,
  total = len * laps;
const sample = [];
for (let i = 0, j = 0; i <= N; i++) {
  const d = (i / N) * len;
  while (j < N - 1 && dists[j + 1] < d) j++;
  const t = (d - dists[j]) / (dists[j + 1] - dists[j]);
  sample.push({ x: mix(points[j].x, points[j + 1].x, t), z: mix(points[j].z, points[j + 1].z, t) });
}
for (let i = 0; i <= N; i++) {
  const a = sample[(i + N - 2) % N],
    b = sample[(i + 2) % N],
    l = hypot(b.x - a.x, b.z - a.z);
  sample[i].tx = (b.x - a.x) / l;
  sample[i].tz = (b.z - a.z) / l;
}
export function road(d, x = 0) {
  const f = (mod(d, len) / len) * N,
    i = min(N - 1, floor(f)),
    t = f - i,
    a = sample[i],
    b = sample[i + 1];
  const tx = mix(a.tx, b.tx, t),
    tz = mix(a.tz, b.tz, t);
  return { x: mix(a.x, b.x, t) - tz * x, z: mix(a.z, b.z, t) + tx * x, tx, tz };
}
export const lake = (d) => {
  let p = mod(d, len) / len;
  return smooth(0.38, 0.445, p) * (1 - smooth(0.617, 0.695, p));
};
export function height(d, x = 0) {
  let a = (mod(d, len) / len) * TAU,
    s = abs(x),
    t = lake(d);
  let base =
    12 +
    6.9 * sin(a * 5 + 0.36) +
    3.7 * sin(a * 9 - 0.43) +
    2.5 * sin(a * 17 + 1) +
    1.6 * sin(23 * a) +
    0.62 * sin(a * 37 + x * 0.071) +
    0.61 * sin(x * 0.16 + a * 18) +
    0.003 * s * s;
  return (1 - t) * base - 0.06 * t;
}
export function terrain(d, x) {
  const s = abs(x),
    a = (mod(d, len) / len) * TAU,
    h = height(d, clamp(x, -22, 22)),
    t = lake(d);
  const ridge =
    1.0 - abs(0.6 * sin(x * 0.043 + 6 * cos(a * 3) + a * 10) + 0.4 * sin(a * 13 + x * 0.015)) ** 0.69;
  const shore = 94 + 22 * sin(a * 18 + 0.039 * x) + 13 * sin(33 * a - 0.021 * x) + 16 * sin(7 * a);
  const bank = smooth(shore - 16, shore + 46, s) * t * (11 + 7 * ridge + 6 * sin(18 * a + 0.078 * x));
  return (
    h +
    bank -
    1.33 * t * smooth(28, 83, s) +
    smooth(19, 100, s) *
      (5 + 23 * ridge + 7 * sin(a * 15 + x * 0.017) + 4 * sin(a * 33 + x * 0.06)) *
      smooth(1, 0.5, t) +
    smooth(87, 221, s) * (27 + 23 * sin(12 * a + x * 0.023) + 11 * sin(a * 23)) * (1 - 0.66 * t)
  );
}
export const names = ['赤霄', '碧落', '紫電'],
  styles = ['均衡型', '靈巧型', '極速型'],
  chars = ['#66ffff', '#bfff74', '#ff9dff'];
export const gates = Array.from({ length: segmentCount }, (_, i) => ({
  d: i * spacing,
  x: i === 0 ? 0 : sin(i * 2.03 - 0.84) * (i < 3 ? 6 : 10),
}));
export const hazards = gates.flatMap(({ d, x }, i) =>
  i === 0
    ? []
    : [
        { d: d + spacing * 0.53, x: (((i * 7) % 11) - 5) * 2.48 },
        ...(i % 4 === 0 ? [{ d: d + spacing * 0.53, x: (i * 7) % 11 < 5 ? 13 : -13 }] : []),
      ],
);
export const shards = gates.flatMap(({ d, x }, i) =>
  [0.23, 0.315, 0.4].map((v, j) => ({
    d: d + v * spacing,
    x: mix(x, gates[(i + 1) % segmentCount].x, v) + (i % 2 === 0 ? 1 : -1) * (5.5 + j * 0.65),
  })),
);
export const DT = 1 / 240;
export class Race {
  constructor(choice = 0, signal = () => {}) {
    this.choice = choice;
    this.signal = signal;
    this.time = 0;
    this.ticks = 0;
    this.d = 0;
    this.x = 0;
    this.y = height(0) + 2.5;
    this.vy = 0;
    this.speed = 0;
    this.vx = 0;
    this.energy = 60;
    this.boost = false;
    this.lock = false;
    this.chain = 0;
    this.got = 0;
    this.hit = 0;
    this.surge = 0;
    this.roll = 0;
    this.finished = false;
    this.collected = 0;
    this.place = 6;
    this.peak = 0;
    this.firstLap = 0;
    this.bestChain = 0;
    this.ai = [0, 1, 2, 3, 4].map((i) => ({
      i,
      d: 5 + 2.7 * i,
      x: [-8, 8, -4, 4, 0][i],
      v: 0,
      best: [61.4, 64.1, 66.8, 69.7, 73.4][i],
    }));
  }
  step(axis, brake, cast, throttle) {
    if (this.finished) return;
    ++this.ticks;
    this.time = this.ticks * DT;
    const t = this.time,
      old = this.d;
    this.hit = max(0, this.hit - DT);
    this.surge = max(0, this.surge - DT);
    if (this.energy >= 23 || (!cast && this.energy >= 5)) this.lock = false;
    const b = cast && !brake && !this.lock && this.energy > 0 && this.hit < 0.39;
    if (b !== this.boost) {
      this.boost = b;
      if (b) this.signal('boost');
    }
    this.energy = clamp(this.energy + (b ? -29 : 1.8) * DT, 0, 100);
    if (!this.energy) this.lock = true;
    const v = this.choice,
      base = [68.5, 66, 72][v];
    const target = brake
      ? 24
      : (base + (throttle ? 5 : 0) + (b ? [35, 36, 38][v] : 0) + (this.surge > 0 ? 7 : 0)) *
        (1 - 0.32 * smooth(17, 22, abs(this.x)));
    const acc = brake ? 2.32 : b ? 2.04 : [1.25, 1.52, 1.12][v];
    this.speed += DT * (target - this.speed) * acc;
    const r = road(this.d),
      q = road(this.d + 6);
    const bend = clamp((q.tz * r.tx - q.tx * r.tz) / 6, -0.005, 0.005);
    // Speed dependent lateral slip, bank, steering damping, soft shoulder.
    const intent = axis * [24, 29, 22][v] * (0.42 + 0.58 * clamp(this.speed / 65));
    this.vx +=
      DT * ((intent - this.vx) * [6.1, 7.8, 5.55][v] - bend * this.speed * this.speed * 0.74 - this.x * 0.27);
    this.x += this.vx * DT;
    if (abs(this.x) > 21) {
      this.x = clamp(this.x, -21, 21);
      this.vx *= -0.22;
    }
    this.roll += DT * (-this.vx * 0.024 - clamp(bend * 24, -0.25, 0.25) - this.roll) * 6;
    this.d = min(total, this.d + DT * this.speed * (1 + clamp(bend * this.x, -0.078, 0.078)));
    const ground = height(this.d, this.x),
      upcoming = height(this.d + 3.6, this.x);
    this.vy += DT * (104 * (upcoming + 2.45 + 0.11 * sin(t * 4) - this.y) - 14.3 * this.vy);
    this.y += this.vy * DT;
    if (this.y < ground + 1.05) {
      this.y = ground + 1.05;
      this.vy = max(this.vy, 0);
    }
    this.peak = max(this.peak, this.speed);
    const start = floor(old / len) * len,
      lo = old - start,
      hi = this.d - start;
    const n = floor(old / spacing) + 1;
    if (this.d >= n * spacing - 1e-8 && old < n * spacing - 1e-8) {
      let g = gates[n % segmentCount];
      if (abs(this.x - g.x) < 10.3) {
        this.got++;
        this.chain++;
        this.bestChain = max(this.bestChain, this.chain);
        this.energy = min(100, this.energy + 16);
        this.surge = 1.34;
        this.vy += 2.3;
        this.signal('gate', this.chain);
      } else {
        this.chain = 0;
        this.signal('miss');
      }
      if (n === segmentCount) {
        this.firstLap = t;
        this.signal('lap');
      }
    }
    for (const a of shards)
      if (lo < a.d && hi >= a.d && abs(this.x - a.x) < 3.35) {
        a.seen = start;
        this.collected++;
        this.energy = min(100, this.energy + 6);
        this.signal('crystal', this.collected);
      }
    for (const a of hazards)
      if (lo < a.d && hi >= a.d && abs(this.x - a.x) < 2.75 && this.hit === 0) {
        if (b) {
          this.signal('break');
          this.energy = min(100, this.energy + 4);
        } else {
          this.hit = 0.65;
          this.speed *= 0.56;
          this.chain = 0;
          this.vx += (this.x > a.x ? 1 : -1) * 8;
          this.vy += 6;
          this.signal('hit');
        }
      }
    let rank = 1;
    for (let bot of this.ai) {
      const i = bot.i,
        turbo = sin(t * 0.52 + i * 2.1) > 0.68,
        aim = bot.best + sin(t * 0.75 + i) * 3.7 + (turbo ? 12 : 0);
      bot.v += DT * (aim - bot.v) * 1.08;
      bot.d += bot.v * DT;
      const j = mod(bot.d, len) / spacing,
        k = floor(j) % segmentCount;
      const goal =
        mix(gates[k].x, gates[(k + 1) % segmentCount].x, smooth(0.07, 0.94, j - floor(j))) +
        sin(t * 1.09 + i) * 2.1 +
        (i - 2) * 3;
      bot.x += DT * (goal - bot.x) * 1.7;
      if (bot.d > this.d) rank++;
    }
    this.place = rank;
    if (this.d >= total) {
      this.finished = true;
      this.signal('finish', rank);
    }
  }
}
