import { art, rect, path, circle, diamond, star, glow, grad, tau } from './atelier.mjs';
const ink = '#10132b',
  steel = '#30345b',
  gold = '#ffbf60',
  ivory = '#fff0a4',
  bronze = '#aa5433',
  mint = '#81ffea';
function bolt(b, x, y, r) {
  circle(b, x, y, r + 1, ink);
  circle(b, x, y, r, grad(b, y - r, r * 2, ivory, gold, bronze));
  path(b, [x - r * 0.5, y + r * 0.3, x + r * 0.5, y - r * 0.3], null, '#7a4237', 1.5);
}
export function gear(n) {
  return art(
    340,
    340,
    (b) => {
      b.translate(170, 170);
      const ring = (R, c, l) => circle(b, 0, 0, R, null, c, l);
      for (let i = 0; i < n * 3; i++) {
        b.save();
        b.rotate((tau * i) / (n * 3));
        path(b, [105, -16, 137, -12, 137, 12, 105, 16], bronze, ink, 6);
        path(b, [111, -12, 134, -9, 134, 8, 111, 13], gold);
        path(b, [117, 0, 134, -6, 134, 8, 114, 13], '#d27c38');
        path(b, [116, -11, 134, -9, 134, 5], null, ivory, 2);
        b.restore();
      }
      for (let i = 0; i < n; i++) {
        b.save();
        b.rotate((tau * i) / n);
        path(b, [12, -26, 81, -14, 108, -25, 154, -13, 154, 13, 108, 25, 81, 14, 12, 26], steel, ink, 7);
        path(b, [27, -19, 86, -10, 108, -21, 150, -9, 150, 10, 107, 21, 83, 10, 27, 19], '#b76139');
        path(b, [25, -17, 85, -9, 108, -19, 150, -8, 150, -3, 85, -3, 26, -10], gold);
        path(b, [39, -8, 89, -3, 89, 3, 39, 8], ink);
        rect(b, 42, -2, 38, 4, '#54e1d0', 2);
        circle(b, 150, 0, 13, steel, ink, 4);
        bolt(b, 150, 0, 7);
        b.restore();
      }
      ring(101, ink, 34);
      ring(103, bronze, 24);
      ring(111, ivory, 4);
      ring(101, gold, 16);
      ring(100, '#74333a', 9);
      ring(89, '#df853b', 4);
      ring(81, ink, 3);
      for (let i = 0; i < n * 6; i++) {
        b.save();
        b.rotate((tau * i) / (n * 6));
        if (i % 3 === 0) bolt(b, 101, 0, 5);
        else rect(b, 98, -1, 6, 2, gold);
        b.restore();
      }
      circle(b, 0, 0, 43, steel, ink, 5);
      ring(38, gold, 4);
      ring(30, '#161934', 8);
      for (let i = 0; i < 8; i++) {
        b.save();
        b.rotate((tau * i) / 8);
        circle(b, 32, 0, 2.2, ivory);
        b.restore();
      }
      circle(b, 0, 0, 23, '#176178', ink, 4);
      ring(19, '#51e7d8', 3);
      diamond(b, 0, 0, 13, mint, ink, 2);
      diamond(b, 0, 0, 6, '#fffcec');
    },
    1.5,
  );
}
export function stepArt() {
  return art(
    110,
    40,
    (b) => {
      path(b, [4, 6, 106, 6, 97, 22, 68, 22, 55, 37, 42, 22, 13, 22], ink, ink, 3);
      path(b, [8, 9, 102, 9, 95, 19, 65, 19, 55, 31, 45, 19, 15, 19], '#ce7134');
      rect(b, 17, 9, 76, 8, '#125267');
      rect(b, 1, 1, 108, 11, ink, 3);
      rect(b, 4, 2, 102, 7, '#34b9b5', 2);
      rect(b, 5, 2, 100, 3, '#caffdf', 1);
      for (let i = 0; i < 7; i++)
        path(b, [18 + i * 11, 6, 21 + i * 11, 6, 19 + i * 11, 9, 16 + i * 11, 9], '#16718b');
      for (let x of [8, 102]) bolt(b, x, 8, 4);
      diamond(b, 55, 19, 9, ivory, ink, 2);
      diamond(b, 55, 19, 5, '#2ac4ba');
    },
    2,
  );
}
export function deck(w) {
  return art(w + 16, 385, (b) => {
    b.translate(8, 0);
    rect(b, 9, 11, w - 18, 380, grad(b, 0, 275, '#492842', '#272043', '#14162e'));
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 6; j++) {
        const x = j * 68 - (i % 2) * 30 + 10;
        if (x > w - 12) continue;
        rect(
          b,
          Math.max(x, 10),
          53 + i * 32,
          Math.min(65, w - 12 - x),
          29,
          i % 2 === j % 3 ? '#27243f' : '#302743',
          3,
        );
      }
    for (let x of [17, w - 44]) {
      rect(b, x, 41, 28, 351, ink);
      rect(b, x + 5, 42, 17, 355, '#613345');
      rect(b, x + 7, 42, 4, 360, '#b05d3e');
      rect(b, x + 11, 42, 3, 360, '#e59549');
      for (let y = 74; y < 380; y += 78) {
        rect(b, x - 4, y, 36, 20, ink, 2);
        rect(b, x - 1, y + 4, 30, 10, '#a5593c');
        bolt(b, x + 14, y + 8, 5);
      }
    }
    b.save();
    b.translate(w / 2, 130);
    let a = (w - 120) / 2;
    b.beginPath();
    b.arc(0, 0, a, Math.PI, tau);
    b.lineTo(a, 290);
    b.lineTo(-a, 290);
    b.closePath();
    b.fillStyle = ink;
    b.fill();
    b.strokeStyle = '#865043';
    b.lineWidth = 7;
    b.stroke();
    b.clip();
    for (let i = -3; i < 4; i++) {
      rect(b, i * 28 - 4, -120, 8, 410, '#292442');
      circle(b, i * 28, 26, 6, '#ad6146');
    }
    rect(b, -a, 22, a * 2, 10, '#583243');
    b.restore();
    rect(b, -4, 15, w + 8, 34, ink, 2);
    rect(b, -1, 19, w + 2, 21, '#945039');
    rect(b, 0, 21, w, 15, '#322139');
    for (let x = 10; x < w - 2; x += 24) diamond(b, x, 29, 5, gold);
    rect(b, -6, 0, w + 12, 19, ink, 4);
    rect(b, -4, 1, w + 8, 14, '#168794', 3);
    rect(b, -4, 1, w + 8, 5, '#bcffe5', 2);
    for (let x = 14; x < w; x += 38) path(b, [x, 6, x + 3, 14], null, '#1c485f', 3);
    for (let x of [3, w - 15]) {
      rect(b, x, 0, 14, 24, bronze);
      rect(b, x, 0, 14, 7, ivory);
      bolt(b, x + 7, 16, 5);
    }
  });
}
export function shard() {
  return art(
    80,
    84,
    (b) => {
      glow(b, 40, 42, 39, '#49fff2bb');
      diamond(b, 40, 42, 19, '#057689', ink, 3);
      diamond(b, 40, 42, 17, '#5bffed', '#ddfffd', 2);
      path(b, [40, 27, 40, 47, 30, 42], '#eaffff');
      path(b, [40, 47, 50, 42, 40, 57], '#159fbd');
      star(b, 48, 29, 7, 'white');
      star(b, 25, 52, 4, '#c4fffc');
    },
    1.5,
  );
}
export function flag(active) {
  return art(
    96,
    122,
    (b) => {
      rect(b, 18, 16, 6, 104, ink);
      rect(b, 20, 16, 2, 101, gold);
      diamond(b, 21, 13, 9, gold, ink, 2);
      path(
        b,
        [24, 22, 53, 17, 83, 26, 71, 38, 83, 54, 54, 47, 24, 53],
        active ? '#18bcb0' : '#bd3e46',
        ink,
        3,
      );
      path(b, [26, 26, 54, 21, 79, 29], null, ivory, 2);
      diamond(b, 45, 35, 9, ivory);
      rect(b, 7, 110, 28, 12, ink, 3);
      rect(b, 11, 109, 20, 5, gold, 2);
      if (active) glow(b, 21, 13, 22, '#82fff9aa');
    },
    1.5,
  );
}
export function sign() {
  return art(
    90,
    89,
    (b) => {
      rect(b, 32, 27, 12, 62, ink);
      rect(b, 35, 28, 5, 59, bronze);
      path(b, [6, 12, 61, 12, 83, 31, 61, 50, 6, 50], gold, ink, 4);
      path(b, [10, 17, 59, 17, 75, 31, 59, 45, 10, 45], '#64343b');
      path(b, [23, 31, 58, 31, 49, 23, 58, 31, 49, 39], null, ivory, 5);
      bolt(b, 14, 31, 3);
    },
    1.5,
  );
}
export function bell() {
  return art(
    232,
    260,
    (b) => {
      glow(b, 116, 150, 115, '#fff0aeaa');
      for (let x of [24, 187]) {
        rect(b, x, 64, 21, 201, ink);
        rect(b, x + 5, 68, 11, 190, '#904344');
        rect(b, x + 6, 68, 4, 188, gold);
        for (let y of [82, 204, 242]) {
          rect(b, x - 6, y, 33, 16, ink, 2);
          rect(b, x - 4, y + 3, 29, 7, gold);
        }
      }
      path(b, [8, 76, 65, 43, 116, 8, 167, 43, 224, 76], ink, ink, 5);
      path(b, [9, 71, 66, 39, 116, 4, 166, 39, 223, 71], null, gold, 6);
      rect(b, 15, 66, 202, 12, bronze);
      rect(b, 17, 69, 198, 3, ivory);
      diamond(b, 116, 43, 22, gold);
      diamond(b, 116, 43, 14, mint);
      rect(b, 111, 72, 10, 40, ink);
      circle(b, 116, 187, 14, bronze, ink, 5);
      b.beginPath();
      b.moveTo(64, 183);
      b.bezierCurveTo(95, 153, 66, 108, 116, 98);
      b.bezierCurveTo(166, 108, 137, 153, 168, 183);
      b.closePath();
      b.fillStyle = grad(b, 98, 85, ivory, gold, '#d27438');
      b.fill();
      b.strokeStyle = ink;
      b.lineWidth = 5;
      b.stroke();
      rect(b, 60, 174, 112, 14, gold, 6);
      rect(b, 64, 175, 104, 4, ivory);
      diamond(b, 116, 143, 16, ink);
      diamond(b, 116, 143, 10, mint);
    },
    1.5,
  );
}
export function runner(frame) {
  return art(
    110,
    100,
    (b) => {
      b.translate(63, 92);
      const run = frame >= 1 && frame <= 8,
        air = frame >= 9;
      const swing = run ? Math.sin(((frame - 1) * tau) / 8) : air ? 0.72 : 0;
      b.translate(0, run ? -Math.abs(swing) * 3 : 0);
      // wind-up boots and forearms
      for (let side of [-1, 1]) {
        const x = side * (6 + swing * 8),
          y = side * swing > 0 ? -4 : 0;
        path(b, [side * 6, -20, x, -10 + y, x + 1, -6 + y], null, ink, 10);
        rect(b, x - 6, y - 10, 16, 10, ink, 4);
        rect(b, x - 4, y - 8, 12, 5, '#da8445', 2);
      }
      path(b, [-12, -39, 10, -40, 16, -15, 3, -10, -17, -15], '#216680', ink, 4);
      path(b, [-5, -37, 7, -37, 9, -17, 1, -14, -5, -18], mint);
      path(b, [-9, -32, -18 - swing * 7, -21], null, ink, 9);
      circle(b, -18 - swing * 7, -21, 5, gold, ink, 2);
      path(b, [10, -32, 17 + swing * 6, -24], null, ink, 8);
      circle(b, 17 + swing * 6, -24, 5, ivory, ink, 2);
      const f = (frame % 3) * 3;
      path(
        b,
        [
          -9,
          -40,
          -26,
          -39 + f,
          -43,
          -43 + f,
          -58,
          -38,
          -48,
          -36,
          -54,
          -29,
          -38,
          -33 + f,
          -21,
          -28 + f,
          -7,
          -31,
        ],
        '#ff4b36',
        ink,
        3,
      );
      path(b, [-10, -38, -25, -36 + f, -42, -40 + f], null, '#ffac62', 2);
      rect(b, -17, -41, 35, 12, '#f04432', 5);
      rect(b, -15, -39, 29, 3, '#ff9853', 2);
      path(b, [-5, -64, -10, -77, -15, -77], null, ink, 4);
      circle(b, -15, -77, 5, gold, ink, 2);
      rect(b, -22, -69, 46, 35, ink, 15);
      rect(b, -19, -67, 40, 30, grad(b, -67, 29, '#fffde7', '#fcd584', '#d57936'), 13);
      rect(b, -10, -61, 33, 22, ink, 10);
      rect(b, -6, -58, 26, 15, '#16384a', 7);
      for (let x of [2, 14]) rect(b, x, -56, 4, 10, mint, 2);
      circle(b, -15, -49, 8, gold, ink, 3);
      circle(b, -15, -49, 4, '#c5652e');
      path(b, [-12, -63, -5, -65, 9, -65], null, 'white', 2);
    },
    2,
  );
}
