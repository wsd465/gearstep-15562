import { rect, path, circle, diamond, star, glow, grad, tau } from '../assets/atelier.mjs';
import { gems, HZ, END, clamp } from './rules.mjs';
const cream = '#fff1c2',
  gold = '#f3b865',
  jade = '#89fff0',
  ink = '#11132a',
  panel = '#10152eed';
export const count = (s) => s.bits.toString(2).split('1').length - 1;
export function timer(t) {
  return [Math.floor(t / 60), Math.floor(t % 60)].map((x) => String(x).padStart(2, '0')).join(':');
}
export function paint(b, s, ui) {
  const { paused, enabled, now, scroll, touch, particles, notice } = ui;
  function label(
    str,
    x,
    y,
    size,
    col = cream,
    align = 'center',
    weight = 700,
    font = '"Microsoft YaHei","PingFang SC",sans-serif',
  ) {
    b.font = weight + ' ' + size + 'px ' + font;
    b.textAlign = align;
    b.textBaseline = 'middle';
    b.fillStyle = col;
    b.fillText(str, x, y);
  }
  function box(x, y, w, h, r = 14) {
    rect(b, x, y + 4, w, h, '#080d2355', r);
    rect(b, x, y, w, h, panel, r);
    b.beginPath();
    b.roundRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, r);
    b.strokeStyle = '#dca75ea6';
    b.lineWidth = 1.4;
    b.stroke();
  }
  const ready = s.mode === 'ready',
    won = s.mode === 'won';
  b.clearRect(0, 0, 1280, 720);
  for (let i = 0; i < 58; i++) {
    const x = (((i * 213.13 + now * (6 + (i % 5)) - scroll * 0.44) % 1290) + 1290) % 1290,
      y = 718 - ((i * 57.1 + now * (9 + (i % 7))) % 560);
    b.globalAlpha = 0.42 + Math.sin(now * 2 + i) * 0.33;
    circle(b, x, y, (i % 3) * 0.56 + 0.7, '#fff1a0');
    if (i % 4 === 0) glow(b, x, y, 9, '#ffba5b99');
  }
  b.globalAlpha = 1;
  for (const p of particles) {
    b.globalAlpha = p.life / p.max;
    star(b, p.x - scroll, p.y, p.r, p.col);
  }
  b.globalAlpha = 1;
  if (!s.respawn && s.support) {
    b.beginPath();
    b.ellipse(s.x - scroll, s.y + 1, 16, 3, 0, 0, tau);
    b.fillStyle = '#12133190';
    b.fill();
  }
  if (ready) {
    const x = 159,
      y = 389 + Math.sin(now * 3) * 4;
    path(b, [x - 9, y - 7, x, y + 1, x + 9, y - 7], null, ink, 7);
    path(b, [x - 9, y - 7, x, y + 1, x + 9, y - 7], null, cream, 3);
  }
  box(26, 24, 211, 56, 28);
  circle(b, 55, 52, 21, '#263152', gold, 2);
  circle(b, 55, 52, 16, null, '#ab764a', 1.5);
  path(b, [55, 40, 55, 52, 64, 56], null, cream, 3);
  circle(b, 55, 52, 3, gold);
  label('齿轮踏板', 90, 53, 24, cream, 'left', 900);
  box(250, 24, 114, 56, 28);
  diamond(b, 279, 52, 15, jade, '#ecfff7', 2);
  diamond(b, 279, 52, 8, '#21adb9');
  label(String(count(s)), 310, 53, 24, 'white');
  label('/ ' + gems.length, 338, 54, 17, '#b4bbd1');
  box(1009, 24, 112, 56, 27);
  label(timer(s.tick / HZ), 1065, 53, 23, cream, 'center', 700, 'Consolas,monospace');
  for (let X of [1164, 1230]) {
    circle(b, X, 54, 27, '#090d2744');
    circle(b, X, 52, 26, panel, '#dca75eaa', 1.5);
  }
  path(b, [1151, 48, 1156, 48, 1163, 42, 1163, 62, 1156, 56, 1151, 56], cream);
  if (enabled)
    for (const R of [7, 12]) {
      b.beginPath();
      b.arc(1162, 52, R, -0.82, 0.82);
      b.strokeStyle = cream;
      b.lineWidth = 2.4;
      b.stroke();
    }
  else {
    path(b, [1168, 48, 1176, 56], null, cream, 2);
    path(b, [1176, 48, 1168, 56], null, cream, 2);
  }
  if (paused) path(b, [1224, 41, 1240, 52, 1224, 63], cream);
  else for (const x of [1222, 1233]) rect(b, x, 42, 5, 20, cream, 2);
  if (ready) {
    b.save();
    b.shadowColor = '#0d0d28';
    b.shadowBlur = 10;
    b.shadowOffsetY = 3;
    label('穿过钟楼，敲响金钟', 640, 55, 21, cream);
    b.restore();
    for (let x of [522, 758]) diamond(b, x, 54, 6, gold);
  } else {
    const pos = clamp((s.x - 158) / (END - 158), 0, 1);
    rect(b, 491, 49, 298, 6, '#181b3eda', 3);
    rect(b, 491, 49, 298 * pos, 6, gold, 3);
    for (let x of [491, 563, 634, 716, 789])
      diamond(b, x, 52, 8, x <= 491 + 298 * pos + 0.2 ? gold : ink, cream, 1.5);
    circle(b, 491 + pos * 298, 52, 6, jade, ink, 1.5);
  }
  if (ui.inspect) {
    box(22, 97, 315, 78, 12);
    label(
      '帧 ' + s.tick + '   X ' + s.x.toFixed(1) + '   脚底 Y ' + s.y.toFixed(1),
      39,
      121,
      16,
      cream,
      'left',
    );
    label(
      '接触 ' +
        (s.support ?? '无') +
        '   ' +
        (s.support ? '站立' : s.vy < 0 ? '上升' : '下落') +
        '   跌落 ' +
        s.falls,
      39,
      151,
      16,
      jade,
      'left',
    );
  }
  if (ready && !touch) {
    box(358, 622, 564, 66, 20);
    function key(str, x, w) {
      rect(b, x, 641, w, 34, '#8a603f', 7);
      rect(b, x, 638, w, 33, cream, 7);
      label(str, x + w / 2, 655, 17, ink);
    }
    key('A', 383, 34);
    key('D', 423, 34);
    label('移动', 490, 655, 18);
    key('空格', 543, 69);
    label('跳跃', 646, 655, 18);
    key('R', 702, 35);
    label('重开', 770, 655, 18);
    key('Esc', 818, 46);
    label('暂停', 891, 655, 16);
  }
  if (touch && !won && !paused) {
    for (let [x, key] of [
      [95, '◀'],
      [218, '▶'],
      [1170, '跳跃'],
    ]) {
      circle(b, x, 616, 52, '#12172fb0', '#fff2bcac', 2);
      label(key, x, 616, 23);
    }
  }
  if (notice && now < notice.until && !won) {
    box(521, 94, 238, 45, 21);
    label(notice.text, 640, 117, 18, jade);
  }
  if (paused || won) {
    rect(b, 0, 0, 1280, 720, '#080b21a6');
    box(396, 165, 488, 390, 28);
    for (let x of [425, 855]) for (let y of [194, 526]) diamond(b, x, y, 7, gold);
    label(won ? '钟声响起' : '暂停中', 640, 237, 41, cream);
    label(won ? '已抵达钟楼顶端' : '越过旋转踏板，抵达右侧金钟', 640, 296, 20, jade);
    label(
      '水晶  ' + count(s) + ' / 9       用时  ' + timer(s.tick / HZ) + '       跌落  ' + s.falls,
      640,
      350,
      19,
      cream,
    );
    rect(b, 508, 402, 264, 54, grad(b, 402, 54, '#ffe79a', '#e7a653'), 15);
    label(won ? '再玩一次  ·  R' : '继续  ·  Esc', 640, 430, 22, ink);
    label(
      won ? (count(s) === 9 ? '✦  完美通关  ✦' : '收齐九枚水晶可达成完美通关') : '重新开始  ·  R',
      640,
      496,
      18,
      won && count(s) === 9 ? jade : '#d1c3b9',
    );
  }
}
