import * as T from 'three/webgpu';
import { PI, mix, sin, cos, mod, len, lake, smooth, gates, spacing, segmentCount } from './world.js';
import { pathPoint } from './scenery.js';
import { mist } from './paints.js';
// Each shot uses its own camera and focus path. Race time is held at the cut.
export const chapters = ['日出流沙', '乘風入關', '千塔峽谷', '鏡湖初見', '浮光神殿', '逐浪歸途'],
  duration = 54;
function thread(d) {
  const u = mod(d, len) / spacing,
    i = Math.floor(u);
  return mix(gates[i].x, gates[(i + 1) % segmentCount].x, smooth(0, 1, u - i)) * 0.79;
}
export function cinemaView(cam, track, t) {
  const sec = mod(t, duration),
    i = Math.floor(sec / 9),
    u = sec / 9 - i;
  let f,
    from,
    look,
    bank = 0,
    zoom = 54;
  const v = (a, b, c) => new T.Vector3(a, b, c);
  if (i === 0) {
    f = 0.062 + u * 0.093;
    from = pathPoint(f * len, -14 + 19 * u, 54 - 41 * u);
    look = pathPoint(f * len + 135, 0, 11 + 6 * u);
    bank = 0.018 * sin(PI * u);
    zoom = 56 - u * 9;
  } else if (i === 1) {
    f = 0.168 + u * 0.113;
    from = pathPoint(f * len, thread(f * len), 4.7 + 2.35 * sin(u * PI));
    look = pathPoint(f * len + 61, thread(f * len + 61), 6.3);
    bank = -0.038 * cos(u * 5);
    zoom = 67;
  } else if (i === 2) {
    f = 0.761 + u * 0.136;
    from = pathPoint(f * len, 8 * sin(u * 5), 31 + u * 54);
    look = pathPoint(f * len + 114, 16, 39 - 25 * u);
    bank = 0.022 * sin(PI * u);
    zoom = 54;
  } else if (i === 3) {
    f = 0.412 + u * 0.092;
    from = pathPoint(f * len, -4, 43 - 35 * smooth(0, 1, u));
    look = pathPoint(f * len + 129, -13, 12);
    zoom = 60 - 11 * u;
  } else if (i === 4) {
    f = 0.533;
    let center = track.shrine[0].position,
      a = 1.22 * (u - 0.5) + track.shrine[0].rotation.y,
      r = 99 - 22 * u;
    from = center.clone().add(v(sin(a) * r, 13 + u * 39, cos(a) * r));
    look = center.clone().add(v(0, 28, 0));
    bank = 0.02 * sin(PI * u);
    zoom = 49;
  } else {
    f = 0.535 + 0.084 * u;
    from = pathPoint(f * len, thread(f * len), 6 + u ** 2 * 31);
    look = pathPoint(f * len + 74, 0, 8 + u * 9);
    zoom = 62 - 8 * u;
    bank = 0.021 * sin(u * PI * 2);
  }
  cam.position.copy(from);
  cam.lookAt(look);
  cam.rotateZ(bank);
  cam.fov = zoom;
  mist.value = lake(f * len);
  return { i, u, progress: sec / duration };
}
