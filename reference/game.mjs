import * as level from './rules.mjs';
import { buildStage } from '../assets/stage.mjs';
import { Controls, bindings } from './input.mjs';
import * as sound from '../assets/sound.mjs';
import { paint } from './hud.mjs';
const world = document.querySelector('#world'),
  hud = document.querySelector('#hud'),
  b = hud.getContext('2d');
const replay = new URLSearchParams(location.search).has('replay');
const { app, update } = buildStage(world, level);
const ui = {
  now: 0,
  scroll: 0,
  paused: false,
  enabled: true,
  particles: [],
  touch: matchMedia('(pointer:coarse)').matches,
  notice: null,
};
const keys = new Controls();
let s = level.initial(),
  acc = 0;
function reset() {
  s = level.initial();
  keys.clear();
  acc = 0;
  Object.assign(ui, { paused: false, scroll: 0, particles: [], notice: null, now: 0 });
}
function pause() {
  if (s.mode === 'won') return;
  ui.paused = !ui.paused;
  keys.clear();
  acc = 0;
}
function mute() {
  ui.enabled = sound.toggle();
}
function notice(text) {
  ui.notice = { text, until: ui.now + 1.45 };
}
function tick() {
  const input = keys.read();
  if (input.reset) {
    reset();
    return;
  }
  level.step(s, input);
  ui.now += level.DT;
  const target = level.clamp(s.x - 408, 0, 3360);
  ui.scroll += (target - ui.scroll) * 0.065;
  for (const event of s.events) {
    if (!replay) sound.play(event);
    if (event === 'flag') notice('已激活存档点  ' + s.cp + ' / 3');
    if (event === 'respawn') {
      ui.scroll = target;
      notice('已返回存档点');
    }
    if (event === 'gem' || event === 'land' || event === 'jump' || event === 'flag' || event === 'win') {
      const bright = ['gem', 'flag', 'win'].includes(event);
      for (let i = 0; i < (event === 'win' ? 72 : bright ? 20 : 7); i++) {
        const a = i * 2.4,
          life = bright ? 0.6 : 0.23;
        ui.particles.push({
          x: s.x,
          y: s.y - (bright ? 35 : 3),
          vx: Math.cos(a) * (bright ? 155 : 86),
          vy: -Math.abs(Math.sin(a)) * (bright ? 225 : 80),
          life,
          max: life,
          r: bright ? 6 : 3,
          col: i % 2 ? '#fff6b4' : '#69ffe9',
        });
      }
    }
  }
  for (const p of ui.particles) {
    p.x += p.vx * level.DT;
    p.y += p.vy * level.DT;
    p.vy += 420 * level.DT;
    p.life -= level.DT;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0);
}
function draw() {
  update(s, ui.scroll, ui.now);
  paint(b, s, ui);
}
function keyDown(e) {
  if (!(e.code in bindings) && !['Escape', 'KeyP', 'KeyM', 'Enter', 'F2'].includes(e.code)) return;
  e.preventDefault();
  if (e.repeat) return;
  sound.unlock();
  if (e.code === 'Escape' || e.code === 'KeyP') pause();
  else if (e.code === 'KeyM') mute();
  else if (e.code === 'F2') ui.inspect = !ui.inspect;
  else if (e.code === 'KeyR') {
    keys.key(e.code, true);
    tick();
  } else if (e.code === 'Enter' && s.mode === 'won') reset();
  else if (!ui.paused) keys.key(e.code, true);
}
function pointer(e) {
  e.preventDefault();
  sound.unlock();
  const r = hud.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 1280) / r.width,
    y = ((e.clientY - r.top) * 720) / r.height;
  if (y < 91 && x > 1200) {
    pause();
    return;
  }
  if (y < 91 && x > 1129) {
    mute();
    return;
  }
  if (ui.paused || s.mode === 'won') {
    if (y >= 399 && y <= 461 && x >= 493 && x <= 786) {
      if (ui.paused) pause();
      else reset();
    } else if (ui.paused && y > 467 && y < 530 && x > 510 && x < 770) reset();
    return;
  }
  if (e.pointerType === 'touch') ui.touch = true;
  if (!ui.touch || y < 530) return;
  hud.setPointerCapture(e.pointerId);
  keys.key(x < 155 ? 'ArrowLeft' : x < 330 ? 'ArrowRight' : 'Space', true, e.pointerId);
}
if (!replay) {
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', (e) => keys.key(e.code, false));
  window.addEventListener('blur', () => {
    keys.clear();
    if (s.mode === 'play' && !ui.paused) pause();
  });
  hud.addEventListener('pointerdown', pointer);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    hud.addEventListener(name, (e) => keys.key('Space', false, e.pointerId));
  hud.addEventListener('pointermove', (e) => {
    const r = hud.getBoundingClientRect();
    hud.style.cursor =
      ui.paused ||
      s.mode === 'won' ||
      (e.clientY - r.top < r.height * 0.13 && e.clientX - r.left > r.width * 0.87)
        ? 'pointer'
        : 'default';
  });
}
const Clock = pc.createScript('clockworkController');
Clock.prototype.update = function (dt) {
  if (!replay && !ui.paused) {
    acc += Math.min(dt, 0.1);
    while (acc >= level.DT) {
      acc -= level.DT;
      tick();
    }
  }
  draw();
};
const root = new pc.Entity('Play session');
app.root.addChild(root);
root.addComponent('script');
root.script.create('clockworkController');
app.start();
draw();
document.querySelector('#load').remove();
if (replay) {
  ui.inspect = !new URLSearchParams(location.search).has('clean');
  window.lab = {
    reset,
    read: () => level.sample(s),
    key: (c, on) => keys.key(c, on),
    advance: (n) => {
      for (let i = 0; i < n; i++) tick();
      return level.sample(s);
    },
    pad: (id) => s.pads.find((p) => p.id === id),
    render: () => {
      draw();
      app.render();
    },
    capture() {
      draw();
      app.render();
      const shot = document.createElement('canvas');
      shot.width = 1280;
      shot.height = 720;
      const c = shot.getContext('2d');
      c.drawImage(world, 0, 0);
      c.drawImage(hud, 0, 0);
      return shot.toDataURL('image/png');
    },
  };
}
