import {
  PI,
  TAU,
  sin,
  cos,
  abs,
  max,
  min,
  clamp,
  mod,
  rng,
  len,
  total,
  segmentCount,
  road,
  height,
  names,
  styles,
  chars,
} from './world.js';
export const $ = (id) => document.getElementById(id);
export const fmt = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((v) => ('0' + v).slice(-2)).join(':') +
  '.' +
  ('00' + Math.floor((t % 1) * 1000)).slice(-3);
const map = $('map').getContext('2d'),
  fx = $('fx').getContext('2d'),
  rand = rng(256);
export const showMode = (m) => {
  $('home').hidden = $('wash').hidden = m !== 'home';
  $('hud').hidden = !['race', 'count'].includes(m);
  $('tour').hidden = m !== 'tour';
  document.body.dataset.mode = m;
};
const route = new Path2D();
function xy(d) {
  let p = road(d);
  return [212 + p.x * 0.215, 175 + p.z * 0.211];
}
for (let j = 0; j <= 270; j++) {
  route.lineTo(...xy((j / 270) * len));
}
route.closePath();
function mapDraw(r) {
  map.clearRect(0, 0, 420, 354);
  map.strokeStyle = '#20142488';
  map.lineWidth = 16;
  map.stroke(route);
  map.strokeStyle = '#fff4cd';
  map.lineWidth = 5;
  map.stroke(route);
  function dot(d, s, c) {
    map.beginPath();
    map.arc(...xy(d), s, 0, TAU);
    map.fillStyle = c;
    map.fill();
    map.lineWidth = 2.9;
    map.strokeStyle = '#331526';
    map.stroke();
  }
  dot(0, 7, '#ff7355');
  for (let b of r.ai) dot(b.d, 6.2, '#ffe272');
  let [x, y] = xy(r.d),
    p = road(r.d);
  map.save();
  map.translate(x, y);
  map.rotate(Math.atan2(p.tx, -p.tz));
  map.beginPath();
  map.moveTo(0, -18);
  map.lineTo(12, 13);
  map.lineTo(0, 7);
  map.lineTo(-12, 13);
  map.closePath();
  map.strokeStyle = '#182c41';
  map.lineWidth = 5;
  map.stroke();
  map.fillStyle = '#6dffff';
  map.fill();
  map.restore();
}
const put = (id, v) => {
  const o = $(id);
  if (o.textContent !== String(v)) o.textContent = v;
};
export function hud(r) {
  put('time', fmt(r.time));
  put('speed', Math.round(r.speed * 3.6));
  put('rank', r.place);
  put('lap', r.d >= len ? 2 : 1);
  $('energy').style.width = r.energy + '%';
  $('energy').style.background = r.lock ? '#ff9760' : chars[r.choice];
  put('pct', Math.floor(r.energy) + '%');
  put('gateCount', '靈環  ' + r.got + ' / ' + segmentCount * 2 + (r.chain > 1 ? '　連擊 × ' + r.chain : ''));
  mapDraw(r);
}
export function showWeapon(i) {
  put('name', names[i]);
  put('style', styles[i]);
  document.querySelectorAll('.diamonds i').forEach((el, j) => el.classList.toggle('on', j === i));
}
const streaks = Array.from({ length: 107 }, () => [
  rand() * TAU,
  rand(),
  rand() * 0.6 + 0.54,
  rand() * 0.08 + 0.07,
]);
let bursts = [],
  last = 0;
export function spike(kind) {
  let x = innerWidth * 0.5,
    y = innerHeight * 0.54;
  const ink =
    kind === 'hit' ? '#ff5c27' : kind === 'crystal' ? '#6effff' : kind === 'break' ? '#ff8861' : '#ffea88';
  for (let i = 0; i < (kind === 'finish' ? 240 : 41); i++) {
    let a = rand() * TAU,
      r = rand() * 0.43,
      s = innerWidth * (0.08 + rand() * 0.53);
    bursts.push({
      x: x + r * innerWidth * cos(a),
      y: y + r * innerHeight * sin(a),
      dx: cos(a) * s,
      dy: sin(a) * s,
      l: 0.3 + rand() * 0.6,
      ink,
    });
  }
}
export function effects(t, mode, r, cut) {
  const c = fx,
    w = innerWidth,
    h = innerHeight,
    dt = min(0.1, t - last);
  last = t;
  c.clearRect(0, 0, w, h);
  if (mode === 'tour' && cut < 0.105) {
    c.fillStyle = 'rgba(12,15,25,' + (0.88 - cut * 8.35) + ')';
    c.fillRect(0, 0, w, h);
  }
  if (mode === 'race') {
    const power = r.boost ? 0.73 : clamp((r.speed - 56) / 112);
    if (power > 0) {
      c.strokeStyle = r.boost ? '#cdfff6' : '#fff2c3';
      c.lineWidth = r.boost ? 1.6 : 0.86;
      for (let [a, p, v, l] of streaks) {
        let u = mod(t * v * (r.boost ? 2.35 : 1.4) + p, 1),
          q = 0.24 + u * 0.46,
          dx = cos(a) * w,
          dy = sin(a) * h;
        c.globalAlpha = power * sin(u * PI) * 0.53;
        c.beginPath();
        c.moveTo(w * 0.5 + q * dx, h * 0.445 + q * dy);
        c.lineTo(w * 0.5 + (q + l * power) * dx, h * 0.445 + (q + l * power) * dy);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    if (r.hit > 0 || r.boost) {
      let g = c.createRadialGradient(w * 0.5, h * 0.5, h * 0.28, w * 0.5, h * 0.5, w * 0.65);
      g.addColorStop(0, '#00000000');
      g.addColorStop(1, r.hit > 0 ? '#ff2321' : '#51eee6');
      c.globalAlpha = r.hit > 0 ? r.hit * 0.97 : 0.35;
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  }
  if (mode === 'race' || mode === 'finish') {
    bursts = bursts.filter((o) => o.l > 0);
    for (let o of bursts) {
      o.x += o.dx * dt;
      o.y += o.dy * dt;
      o.l -= dt;
      o.dy += 160 * dt;
      c.globalAlpha = clamp(o.l * 1.9);
      c.strokeStyle = o.ink;
      c.lineWidth = 2.3;
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.lineTo(o.x + o.dx * 0.027, o.y + o.dy * 0.027);
      c.stroke();
    }
  } else bursts.length = 0;
  c.globalAlpha = 1;
}
