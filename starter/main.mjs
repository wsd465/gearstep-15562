import { buildStage } from '../assets/stage.mjs';
import { rect } from '../assets/atelier.mjs';
import { unlock, play } from '../assets/sound.mjs';
const world = document.getElementById('world'),
  hud = document.getElementById('hud').getContext('2d');
const HZ = 120;
const wheels = [{ id: 'G0', x: 533, y: 514, r: 133, n: 6, w: 102, speed: Math.PI / 5, phase: -1.89 }];
function padsAt(t) {
  const g = wheels[0];
  return Array.from({ length: g.n }, (_, i) => {
    const a = g.phase + g.speed * t + (i * Math.PI * 2) / g.n;
    return { id: g.id + '.' + i, x: g.x + g.r * Math.cos(a), y: g.y + g.r * Math.sin(a), w: g.w };
  });
}
const layout = {
  HZ,
  wheels,
  padsAt,
  decks: [{ id: 'D0', x: 0, end: 322, y: 480 }],
  checkpoints: [{ x: 158, y: 480 }],
  gems: [[526, 288]],
};
const { app, update } = buildStage(world, layout, true);
const start = () => ({
  x: 158,
  y: 480,
  vy: 0,
  vx: 0,
  face: 1,
  land: 0,
  support: 'D0',
  stride: 0,
  pads: padsAt(0),
  tick: 0,
  cp: 0,
  bits: 0,
});
let s = start(),
  acc = 0,
  jump = false;
const held = new Set();
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  unlock();
  held.add(e.code);
  if (e.code === 'Space') {
    e.preventDefault();
    jump = true;
  }
  if (e.code === 'KeyR') {
    s = start();
    jump = false;
    held.clear();
  }
});
window.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', () => {
  held.clear();
  jump = false;
});
function simulate() {
  s.pads = padsAt(++s.tick / HZ);
  const move =
    Number(held.has('KeyD') || held.has('ArrowRight')) -
    Number(held.has('KeyA') || held.has('ArrowLeft'));
  s.vx = move * 260;
  if (move) s.face = move;
  // R1: expand the training deck into a traversable course.
  s.x = Math.min(300, Math.max(20, s.x + s.vx / HZ));
  s.stride += Math.abs(s.vx / HZ);
  if (jump && s.support) {
    s.vy = -600;
    s.support = null;
    play('jump');
  }
  jump = false;
  s.vy += 1570 / HZ;
  s.y += s.vy / HZ;
  // R2 / R3: replace the flat ground with moving contact and release rules.
  if (s.y >= 480) {
    s.y = 480;
    s.vy = 0;
    s.support = 'D0';
  }
  // R4 / R5: add flags, falling, finish state and reset.
}
const Demo = pc.createScript('trainingDeck');
Demo.prototype.update = function (dt) {
  acc += Math.min(0.1, dt);
  while (acc >= 1 / HZ) {
    simulate();
    acc -= 1 / HZ;
  }
  update(s, 0, s.tick / HZ);
};
const controller = new pc.Entity('Training deck');
app.root.addChild(controller);
controller.addComponent('script');
controller.script.create('trainingDeck');
rect(hud, 40, 37, 550, 116, '#10152ef0', 15);
hud.font = 'bold 24px "Microsoft YaHei",sans-serif';
hud.fillStyle = '#ffdfa4';
hud.fillText('起始工程  /  钟楼练习台', 66, 80);
hud.fillStyle = '#b0f0e0';
hud.font = '18px "Microsoft YaHei",sans-serif';
hud.fillText('A / D 移动，空格跳跃。当前仅开放左侧石台。', 66, 121);
app.start();
