export const HZ = 120,
  DT = 1 / HZ,
  TAU = Math.PI * 2,
  END = 4440;
export const decks = [
  [0, 322, 480],
  [1108, 1320, 409],
  [2150, 2370, 442],
  [3330, 3510, 395],
  [4210, 4640, 419],
].map(([x, end, y], i) => ({ id: 'D' + i, x, end, y }));
export const wheels = [
  // x, y, radius, number of carriers, width, radians/sec, phase
  [533, 514, 133, 6, 102, Math.PI / 5, -1.89],
  [878, 464, 119, 5, 98, -0.78, -1.18],
  [1510, 464, 103, 5, 90, 0.93, -1.6],
  [1824, 423, 135, 6, 90, -0.79, -1.25],
  [2021, 544, 71, 4, 72, 1.06, -1.45],
  [2562, 470, 113, 5, 86, -1.04, -1.55],
  [2842, 390, 101, 4, 83, 0.96, -1.92],
  [3145, 471, 125, 5, 88, -0.84, -1.28],
  [3708, 426, 108, 4, 82, 1.07, -1.9],
  [4010, 465, 124, 5, 86, -1.14, -1.4],
].map(([x, y, r, n, w, speed, phase], i) => ({ id: 'G' + i, x, y, r, n, w, speed, phase }));
export const gems = [
  [526, 288],
  [870, 243],
  [1510, 265],
  [1824, 176],
  [2560, 246],
  [2840, 177],
  [3152, 251],
  [3710, 205],
  [4014, 232],
];
export const checkpoints = [0, 1, 2, 3].map((i) => ({ x: i ? decks[i].x + 83 : 158, y: decks[i].y }));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function padsAt(t) {
  const out = [];
  for (const g of wheels)
    for (let i = 0; i < g.n; i++) {
      const a = g.phase + g.speed * t + (i * TAU) / g.n;
      out.push({
        id: g.id + '.' + i,
        x: g.x + g.r * Math.cos(a),
        y: g.y + g.r * Math.sin(a),
        w: g.w,
        a,
      });
    }
  return out;
}
export function initial() {
  return {
    x: 158,
    y: 480,
    vx: 0,
    vy: 0,
    face: 1,
    support: 'D0',
    tick: 0,
    pads: padsAt(0),
    cp: 0,
    mode: 'ready',
    falls: 0,
    bits: 0,
    buffer: 0,
    coyote: 0,
    prev: false,
    events: [],
    respawn: 0,
    stride: 0,
    land: 0,
  };
}
export function sample(s) {
  return {
    tick: s.tick,
    x: +s.x.toFixed(3),
    footY: +s.y.toFixed(3),
    vx: +s.vx.toFixed(3),
    vy: +s.vy.toFixed(3),
    support: s.support,
    jumping: !s.support && s.vy < 0,
    cleared: s.mode === 'won',
    checkpoint: s.cp,
    falls: s.falls,
    crystals: s.bits,
    mode: s.mode,
  };
}
export function step(s, input = {}) {
  s.events = [];
  if (input.reset) {
    Object.assign(s, initial());
    return;
  }
  if (s.mode === 'won') return;
  const axis = Number(!!input.right) - Number(!!input.left);
  if (s.mode === 'ready' && !axis && !input.jump) return;
  s.mode = 'play';
  const before = s.pads;
  s.pads = padsAt(++s.tick * DT);
  s.land = Math.max(0, s.land - DT);
  if (s.respawn) {
    if (--s.respawn === 0) {
      Object.assign(s, checkpoints[s.cp], {
        vx: 0,
        vy: 0,
        face: 1,
        support: 'D' + s.cp,
        prev: !!input.jump,
        coyote: 0,
        buffer: 0,
      });
      s.events.push('respawn');
    }
    return;
  }
  const grounded = !!s.support;
  s.coyote = grounded ? 12 : Math.max(0, s.coyote - 1);
  s.buffer = input.jump && !s.prev ? 15 : Math.max(0, s.buffer - 1);
  s.prev = !!input.jump;
  // Apply the carrier delta only while the character still owns the contact.
  if (s.buffer && s.coyote) {
    s.support = null;
    s.vy = -666;
    s.buffer = s.coyote = 0;
    s.events.push('jump');
  }
  const oldX = s.x,
    oldY = s.y;
  const ix = s.support ? before.findIndex((p) => p.id === s.support) : -1;
  if (ix !== -1) {
    s.x += s.pads[ix].x - before[ix].x;
    s.y = s.pads[ix].y;
  }
  if (axis) s.face = axis;
  const accel = (grounded ? 3000 : 2230) * DT;
  s.vx += clamp(321 * axis - s.vx, -accel, accel);
  s.x = clamp(s.x + s.vx * DT, 16, 4618);
  if (grounded) s.stride += Math.abs(s.vx) * DT;
  const surfaces = decks.map((d) => ({
    id: d.id,
    x: (d.x + d.end) / 2,
    w: d.end - d.x,
    y: d.y,
    oldY: d.y,
    oldX: (d.x + d.end) / 2,
  }));
  s.pads.forEach((p, i) => surfaces.push({ ...p, oldY: before[i].y, oldX: before[i].x }));
  const cur = surfaces.find((p) => p.id === s.support);
  if (cur && Math.abs(s.x - cur.x) > cur.w / 2 + 8) s.support = null;
  if (!s.support) {
    s.vy = Math.min(s.vy + 1570 * DT, 960);
    s.y += s.vy * DT;
    let best = 2,
      hit = null;
    for (const p of surfaces) {
      if (cur && p.id === cur.id) continue; // stepped beyond this edge during the horizontal pass
      const a = oldY - p.oldY,
        b = s.y - p.y;
      if (a > 0.01 || b < 0 || b - a <= 0 || s.vy < 0) continue;
      const f = -a / (b - a);
      if (f < best && Math.abs(oldX + (s.x - oldX) * f - (p.oldX + (p.x - p.oldX) * f)) <= p.w / 2 + 8) {
        best = f;
        hit = p;
      }
    }
    if (hit) {
      s.support = hit.id;
      s.y = hit.y;
      s.vy = 0;
      s.land = 0.115;
      s.events.push('land');
    }
  }
  for (let i = 0; i < gems.length; i++)
    if (!(s.bits & (1 << i)) && Math.hypot(s.x - gems[i][0], s.y - 30 - gems[i][1]) < 46) {
      s.bits |= 1 << i;
      s.events.push('gem');
    }
  for (let i = s.cp + 1; i < checkpoints.length; i++)
    if (s.support === 'D' + i && s.x >= checkpoints[i].x - 36) {
      s.cp = i;
      s.events.push('flag');
    }
  if (s.y > 795) {
    s.falls++;
    s.respawn = 33;
    s.events.push('fall');
  }
  if (s.x >= END && s.support === 'D4') {
    s.mode = 'won';
    s.events.push('win');
  }
}
