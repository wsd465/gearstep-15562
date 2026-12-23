/* Editable clock tower illustrations. Each drawing becomes an independent sprite. */
export const tau = 2 * Math.PI;
export function art(w, h, paint, scale = 1) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const b = c.getContext('2d');
  b.scale(scale, scale);
  b.lineJoin = 'round';
  b.lineCap = 'round';
  paint(b, w, h);
  return c;
}
function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function stops(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function grad(b, y, h, ...colors) {
  return stops(b.createLinearGradient(0, y, 0, y + h), colors);
}
export function rect(b, x, y, w, h, f, r = 0) {
  b.fillStyle = f;
  if (!r) b.fillRect(x, y, w, h);
  else {
    b.beginPath();
    b.roundRect(x, y, w, h, r);
    b.fill();
  }
}
export function path(b, pts, f, s, l = 1) {
  b.beginPath();
  for (let i = 0; i < pts.length; i += 2) b[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]);
  if (f) {
    b.closePath();
    b.fillStyle = f;
    b.fill();
  }
  if (s) {
    b.strokeStyle = s;
    b.lineWidth = l;
    b.stroke();
  }
}
export function circle(b, x, y, r, f, s, l = 1) {
  b.beginPath();
  b.arc(x, y, r, 0, tau);
  if (f) {
    b.fillStyle = f;
    b.fill();
  }
  if (s) {
    b.lineWidth = l;
    b.strokeStyle = s;
    b.stroke();
  }
}
export function glow(b, x, y, r, col) {
  const g = b.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + '00');
  circle(b, x, y, r, g);
}
export function diamond(b, x, y, r, f, s, l = 1) {
  path(b, [x, y - r, x + r * 0.73, y, x, y + r, x - r * 0.73, y], f, s, l);
}
export function star(b, x, y, r, c) {
  path(
    b,
    [
      x,
      y - r,
      x + r * 0.15,
      y - r * 0.17,
      x + r * 0.72,
      y,
      x + r * 0.13,
      y + r * 0.18,
      x,
      y + r,
      x - r * 0.13,
      y + r * 0.18,
      x - r * 0.72,
      y,
      x - r * 0.15,
      y - r * 0.17,
    ],
    c,
  );
}
function clock(b, x, y, r) {
  b.save();
  b.translate(x, y);
  b.scale(r / 150, r / 150);
  glow(b, 0, 0, 350, '#ffb86198');
  glow(b, 0, 0, 245, '#ffdf9799');
  circle(b, 0, 0, 149, grad(b, -150, 300, '#fff1b9', '#ffda85', '#ffac60'), '#fffac8', 3);
  for (const R of [132, 138, 154, 163, 181]) circle(b, 0, 0, R, null, '#ffeabe9c', R === 154 ? 2 : 1);
  b.fillStyle = '#ba644892';
  b.textAlign = 'center';
  b.textBaseline = 'middle';
  b.font = 'bold 17px Georgia,serif';
  for (let i = 0; i < 60; i++) {
    b.save();
    b.rotate((i * tau) / 60);
    rect(b, -1, -131, 2, i % 5 ? 5 : 11, '#c0784d9e');
    if (!(i % 5)) {
      b.fillText(
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
        0,
        -108,
      );
      diamond(b, 0, -162, 6, '#fff0bd');
    }
    b.restore();
  }
  circle(b, 0, 0, 94, null, '#d88a5199', 2);
  circle(b, 0, 0, 89, null, '#d2855680', 1);
  for (const [a, len] of [
    [-1.03, 73],
    [0.38, 102],
  ]) {
    b.save();
    b.rotate(a);
    path(
      b,
      [0, -len, -5, -len + 21, -2, -len + 23, -3, 18, 0, 32, 3, 18, 2, -len + 23, 5, -len + 21],
      '#ad594dba',
    );
    b.restore();
  }
  circle(b, 0, 0, 9, '#b66250', '#fff1a5', 2);
  circle(b, 0, 0, 3, '#fff6b9');
  b.restore();
}
function cloud(b, x, y, w, h, c, rng) {
  b.save();
  b.translate(x, y);
  b.scale(w / 350, h / 70);
  b.fillStyle = c;
  b.beginPath();
  b.moveTo(-5, 12);
  b.bezierCurveTo(50, 1, 38, -8, 86, -7);
  b.bezierCurveTo(98, -21, 112, -23, 135, -22);
  b.bezierCurveTo(175, -72, 218, -55, 232, -28);
  b.bezierCurveTo(247, -31, 266, -23, 268, -11);
  b.bezierCurveTo(295, -15, 313, 4, 360, 6);
  b.lineTo(183, 13);
  b.closePath();
  b.fill();
  for (let i = 0; i < 8; i++) {
    const X = rng() * 290,
      Y = 10 + rng() * 16;
    path(b, [X - 42, Y, X + 20, Y - 2, X + 86, Y, X + 6, Y + 1], c);
  }
  b.restore();
}
export function heavens() {
  return art(1730, 720, (b, w, h) => {
    const rand = random(451);
    rect(
      b,
      0,
      0,
      w,
      h,
      grad(b, 0, 635, '#101431', '#273063', '#735886', '#df7a82', '#ffaf72', '#ffd98d', '#ad6580'),
    );
    glow(b, 846, 336, 542, '#ffa05e75');
    for (let i = 0; i < 450; i++) {
      let x = rand() * w,
        y = rand() * 326;
      b.globalAlpha = 0.3 + rand() * 0.69;
      if (i % 14 === 1) star(b, x, y, 2 + rand() * 4, '#ffe5ad');
      else circle(b, x, y, 0.3 + rand() * 0.85, '#fff4d5');
    }
    b.globalAlpha = 1;
    for (let i = 0; i < 23; i++)
      cloud(
        b,
        rand() * w - 90,
        98 + rand() * 240,
        100 + rand() * 400,
        rand() * 52 + 5,
        '#f199a51c',
        rand,
      );
    clock(b, 808, 209, 138);
    for (let i = 0; i < 32; i++) {
      const y = 290 + rand() * 205;
      cloud(
        b,
        rand() * w - 150,
        y,
        110 + rand() * 420,
        12 + rand() * 65,
        y < 355 ? '#ffd29c68' : '#ffe39c75',
        rand,
      );
    }
    for (const [x, y] of [
      [79, 253],
      [707, 296],
      [951, 185],
      [1302, 200],
    ]) {
      for (let j = 0; j < 5; j++) {
        const X = x + rand() * 88,
          Y = y + rand() * 29;
        path(
          b,
          [X - 6, Y - 2, X - 2, Y - 1, X, Y + 2, X + 3, Y - 2, X + 8, Y - 4, X + 3, Y, X, Y + 3],
          '#5a405d',
        );
      }
    }
  });
}
function tower(b, x, y, w, base, shade, roof, lit, rand, detail) {
  b.save();
  b.translate(x, y);
  const h = 750 - y;
  rect(b, -w / 2, 0, w, h, base);
  rect(b, w * 0.24, 0, w * 0.26, h, shade);
  const tip = w * (0.7 + rand() * 1.2);
  path(
    b,
    [
      -w * 0.65,
      0,
      -w * 0.36,
      -w * 0.31,
      -w * 0.22,
      -tip * 0.52,
      0,
      -tip,
      w * 0.24,
      -tip * 0.55,
      w * 0.36,
      -w * 0.3,
      w * 0.65,
      0,
    ],
    roof,
  );
  path(b, [0, -tip, w * 0.24, -tip * 0.55, w * 0.36, -w * 0.3, w * 0.65, 0, w * 0.18, 0], shade);
  rect(b, -1, -tip - w * 0.48, 2, w * 0.51, roof);
  circle(b, 0, -tip - 3, w * 0.045, lit);
  if (w > 40) {
    rect(b, -w * 0.25, -tip * 0.55, w * 0.5, 3, shade);
    rect(b, -w * 0.43, -w * 0.26, w * 0.86, 3, shade);
    if (detail)
      path(
        b,
        [
          1,
          -tip - w * 0.45,
          w * 0.32,
          -tip - w * 0.38,
          w * 0.22,
          -tip - w * 0.29,
          w * 0.36,
          -tip - w * 0.25,
          1,
          -tip - w * 0.23,
        ],
        lit,
      );
  }
  for (let Y = 0; Y < h; Y += w * 0.96 + 5) {
    rect(b, -w * 0.58, Y, w * 1.16, w * 0.094, roof);
    rect(b, -w * 0.53, Y + w * 0.094, w * 1.06, w * 0.05, shade);
    for (let j = -1; j <= 1; j++) {
      let X = j * w * 0.26 - w * 0.08;
      rect(b, X, Y + w * 0.28, w * 0.134, w * 0.44, rand() < 0.31 ? lit : shade, w * 0.06);
      rect(b, X, Y + w * 0.48, w * 0.134, 2, base);
    }
  }
  if (detail && w > 56) {
    circle(b, 0, w * 0.49, w * 0.36, shade, lit, 1.8);
    circle(b, 0, w * 0.49, w * 0.287, lit);
    path(b, [-w * 0.17, w * 0.42, 0, w * 0.49, w * 0.09, w * 0.28], null, base, 2);
    circle(b, 0, w * 0.49, w * 0.055, base);
  }
  b.restore();
}
export function city() {
  return art(2700, 720, (b, w, h) => {
    const rand = random(665);
    for (let layer = 0; layer < 3; layer++) {
      const pal = [
        ['#bc7081', '#b36881', '#b2687c', '#ffcd88'],
        ['#805379', '#744c73', '#75476a', '#ffba81'],
        ['#413962', '#3b3359', '#343054', '#ffb370'],
      ][layer];
      for (let x = 0; x < w + 50; ) {
        const W = 15 + rand() * (33 + layer * 25),
          Y = 427 + layer * 71 + rand() * 108;
        if (rand() < 0.45) tower(b, x, Y, W, ...pal, rand, false);
        else {
          rect(b, x, Y, W, 740 - Y, pal[0]);
          rect(b, x, Y, W, 6, pal[1]);
          rect(b, x + W * 0.4, Y - 29, W * 0.19, 30, pal[0]);
          for (let i = 0; i < 20; i++)
            rect(b, x + rand() * W, Y + 9 + rand() * 125, 2, 6, pal[rand() < 0.38 ? 3 : 1]);
        }
        x += W * 0.83;
      }
      if (layer === 1) {
        for (const [x, y, W] of [
          [70, 373, 80],
          [397, 357, 64],
          [439, 392, 35],
          [1019, 331, 60],
          [1070, 398, 41],
          [1400, 349, 79],
          [1814, 320, 76],
          [2190, 410, 90],
          [2400, 281, 58],
        ]) {
          tower(b, x, y, W, ...pal, rand, true);
        }
        for (let j = 0; j < 9; j++) {
          let X = 120 + j * 321,
            Y = 452 + rand() * 65;
          for (let n = 0; n < 2; n++) {
            b.beginPath();
            b.moveTo(X - 180, Y - n * 11);
            b.quadraticCurveTo(X, Y + 94 - n * 18, X + 180, Y - 20 - n * 11);
            b.strokeStyle = '#755172';
            b.lineWidth = n ? 1 : 4;
            b.stroke();
          }
        }
      }
      rect(
        b,
        0,
        355 + layer * 72,
        w,
        360,
        grad(b, 367 + layer * 72, 180, '#ff956000', layer === 2 ? '#231f42' : '#ffc38669'),
      );
    }
  });
}
export function arches() {
  return art(3600, 720, (b, w) => {
    const rng = random(809);
    for (const [x, y, W] of [
      [-17, 277, 119],
      [1210, 295, 100],
      [1616, 418, 120],
      [2200, 310, 110],
      [2765, 376, 120],
      [3380, 268, 124],
    ]) {
      tower(b, x, y, W, '#282645', '#1c203c', '#22223f', '#fda062', rng, true);
    }
    for (let x = 0; x < w; x += 350) {
      const y = 620 + rng() * 94;
      b.strokeStyle = '#1c1d38';
      b.lineWidth = 13;
      b.beginPath();
      b.moveTo(x - 40, y);
      b.quadraticCurveTo(x + 120, y + 125, x + 367, y - 25);
      b.stroke();
      for (let j = 0; j < 2; j++) {
        let X = x + 75 + rng() * 201,
          Y = y + 22;
        circle(b, X, Y, 70, null, '#20213d', 12);
        for (let i = 0; i < 16; i++) {
          b.save();
          b.translate(X, Y);
          b.rotate((i * tau) / 16);
          rect(b, -8, -84, 16, 18, '#20213d');
          if (i % 2 === 0) rect(b, -4, -68, 8, 68, '#20213d');
          b.restore();
        }
      }
    }
  });
}
