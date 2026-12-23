import { ride, leap, finish, recovery } from './inputs.mjs';
const $ = (s) => document.querySelector(s);
const frame = $('iframe'),
  status = $('#summary'),
  run = $('#run'),
  save = $('#save'),
  watch = $('#watch');
let lab, report;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function player(tape) {
  lab.reset();
  let i = 0,
    t = 0;
  return (to) => {
    while (i < tape.length && tape[i][0] < to) {
      const [at, code, on] = tape[i++];
      if (at > t) lab.advance(at - t);
      t = at;
      lab.key(code, on);
    }
    if (to > t) lab.advance(to - t);
    t = to;
    return lab.read();
  };
}
function card(c) {
  const section = document.createElement('section');
  const head = document.createElement('h2');
  head.className = c.pass ? 'ok' : 'bad';
  head.textContent =
    (c.pass ? '通过' : '失败') + ' · ' + c.title + '　' + (c.pass ? c.points : 0) + ' / ' + c.points;
  section.append(head);
  for (const a of c.assertions) {
    const item = document.createElement('p');
    item.textContent = (a.pass ? '✓ ' : '✕ ') + a.step + ' · ' + a.expected;
    if (!a.pass) item.className = 'bad';
    section.append(item);
  }
  const gallery = document.createElement('aside');
  section.append(gallery);
  for (const [name, data] of Object.entries(c.images)) {
    const a = document.createElement('a');
    a.download = name + '.png';
    a.href = data;
    const img = new Image();
    img.src = data;
    img.alt = name;
    const label = document.createElement('small');
    label.textContent = name;
    a.append(img, label);
    gallery.append(a);
  }
  const detail = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = '输入与测量记录';
  const pre = document.createElement('pre');
  pre.textContent = JSON.stringify({ ...c, images: Object.keys(c.images) }, null, 2);
  detail.append(summary, pre);
  section.append(detail);
  $('#reports').append(section);
}
function test(id, title, points, tape, fn) {
  const c = { id, title, points, input: tape, assertions: [], images: {}, failedSteps: [] };
  const check = (step, expected, actual, pass) => {
    c.assertions.push({ step, expected, actual, pass: !!pass });
    if (!pass) c.failedSteps.push(step);
  };
  const shot = (name) => {
    c.images[id + '-' + name] = lab.capture();
  };
  try {
    fn(player(tape), check, shot);
  } catch (e) {
    check('运行异常', '无异常', String(e), false);
  }
  if (c.failedSteps.length)
    try {
      shot('failure');
    } catch {}
  c.pass = !c.failedSteps.length;
  report.cases.push(c);
  card(c);
}
async function suite() {
  run.disabled = save.disabled = watch.disabled = true;
  $('#reports').replaceChildren();
  status.textContent = '正在回放…';
  report = {
    game: '齿轮踏板',
    engine: frame.contentWindow.pc.version,
    tickRate: 120,
    inputFormat:
      '[step before key change, KeyboardEvent.code, down]; tick 0 = before first simulation step',
    cases: [],
  };
  await delay(30);
  test('A', 'R2 · 四分之一圈跟随', 40, ride, (to, check, shot) => {
    const a = to(160),
      p = lab.pad('G0.5');
    shot('160');
    check(
      '起点',
      '第 160 帧站在 G0.5，脚底 Y 约 399.16，水平速度为零',
      a,
      a.support === 'G0.5' && Math.abs(a.footY - 399.16) < 0.05 && a.vx === 0,
    );
    let max = 0,
      first = null;
    for (let i = 161; i <= 460; i++) {
      const s = to(i),
        pad = lab.pad('G0.5');
      max = Math.max(max, Math.abs(s.x - a.x - (pad.x - p.x)), Math.abs(s.footY - pad.y));
      if ((s.support !== 'G0.5' || s.jumping || s.cleared || max > 0.01) && !first) first = i;
    }
    const end = lab.read(),
      q = lab.pad('G0.5'),
      degrees = ((q.a - p.a) * 180) / Math.PI;
    check(
      '连续 300 帧',
      '接触面不变，脚底和支撑点位移误差 ≤ 0.01 px，无起跳或过关',
      { maxError: max, firstBadTick: first },
      first === null,
    );
    check(
      '终点',
      '转动 90°，角色到达 (658.21, 446.92)，坐标误差 ≤ 0.05 px',
      { degrees, end },
      Math.abs(degrees - 90) < 0.001 &&
        Math.abs(end.x - 658.21) < 0.05 &&
        Math.abs(end.footY - 446.92) < 0.05,
    );
    shot('460');
  });
  await delay(20);
  test('B', 'R3 · 跳离轮齿', 40, leap, (to, check, shot) => {
    const a = to(160),
      p = lab.pad('G0.5');
    shot('160');
    check(
      '独立复位并站稳',
      '接触 G0.5，水平速度为零',
      a,
      a.support === 'G0.5' && a.vx === 0 && !a.jumping,
    );
    let max = 0,
      first = null;
    for (let i = 161; i <= 200; i++) {
      const s = to(i);
      max = Math.max(max, Math.abs(s.x - a.x));
      if ((s.support !== null || !s.jumping || s.cleared || max > 0.01) && !first) first = i;
    }
    const end = lab.read(),
      dx = lab.pad('G0.5').x - p.x;
    check(
      '起跳后 40 帧',
      '无接触、持续上升、未过关，横向漂移 ≤ 0.01 px',
      { maxDrift: max, firstBadTick: first },
      first === null,
    );
    check(
      '分离结果',
      '轮齿继续右移超过 25 px，角色脚底 Y 为 266.56 ± 0.05 px',
      { padDisplacement: dx, end },
      dx > 25 && Math.abs(end.footY - 266.56) < 0.05,
    );
    shot('200');
  });
  await delay(20);
  test('C', 'R1 / R4 / R5 · 通关与重开', 20, finish, (to, check, shot) => {
    const initial = lab.read();
    for (const [tick, cp] of [
      [456, 1],
      [843, 2],
      [1429, 3],
    ]) {
      const s = to(tick);
      check(
        '第 ' + tick + ' 帧',
        '到达第 ' + cp + ' 个存档点，尚未过关',
        s,
        s.checkpoint === cp && s.support === 'D' + cp && !s.cleared,
      );
    }
    shot('1429');
    const end = to(1894);
    check(
      '敲响金钟',
      '抵达 D4，结算为胜利，回放收齐 9 枚水晶、零跌落',
      end,
      end.cleared && end.support === 'D4' && end.x >= 4440 && end.crystals === 511 && end.falls === 0,
    );
    shot('1894');
    lab.key('KeyR', true);
    const again = lab.advance(1);
    lab.key('KeyR', false);
    report.casesResetInput = [
      [1894, 'KeyR', true],
      [1895, 'KeyR', false],
    ];
    check(
      '按 R 重开',
      '坐标、速度、接触面、计时、收集、存档、跌落和结算恢复为初始值',
      again,
      JSON.stringify(again) === JSON.stringify(initial) && again.x === 158 && again.footY === 480,
    );
    shot('restart');
  });
  test('D', 'R4 · 跌落复位（辅助检查）', 0, recovery, (to, check, shot) => {
    const a = to(733),
      b = to(766);
    check(
      '故意错过落点',
      '跌落一次，保留已有两枚水晶，在存档点 1 复位',
      { fall: a, respawn: b },
      a.falls === 1 &&
        a.footY > 795 &&
        b.x === 1191 &&
        b.footY === 409 &&
        b.support === 'D1' &&
        b.checkpoint === 1 &&
        b.crystals === 3 &&
        b.falls === 1 &&
        !b.cleared,
    );
    shot('766');
  });
  report.score = report.cases.reduce((n, c) => n + (c.pass ? c.points : 0), 0);
  report.pass = report.cases.slice(0, 3).every((c) => c.pass);
  report.regressionPass = report.cases.every((c) => c.pass);
  lab.reset();
  status.textContent =
    (report.pass ? '核心验收通过' : '核心验收未通过') +
    ' · ' +
    report.score +
    ' / 100　' +
    (report.regressionPass ? '全部检查通过' : '请检查失败步骤');
  status.className = report.regressionPass ? 'ok' : 'bad';
  run.disabled = save.disabled = watch.disabled = false;
  window.results = report;
}
run.onclick = suite;
save.onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
  );
  a.download = 'Gearstep-results.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
};
watch.onclick = async () => {
  run.disabled = watch.disabled = true;
  const to = player(finish);
  const before = status.textContent;
  const start = performance.now();
  while (true) {
    const tick = Math.min(1894, Math.floor((performance.now() - start) * 0.12));
    to(tick);
    status.textContent = '全收集回放 · ' + tick + ' / 1894 帧';
    if (tick === 1894) break;
    await new Promise(requestAnimationFrame);
  }
  status.textContent = before;
  run.disabled = watch.disabled = false;
};
for (let i = 0; i < 300 && !lab; i++) {
  lab = frame.contentWindow.lab;
  if (!lab) await delay(50);
}
if (lab) {
  run.disabled = watch.disabled = false;
  status.textContent = '准备就绪 · 三项计分测试和一项跌落检查';
} else status.textContent = '加载失败，请在支持 WebGL 2 的浏览器中通过本地 HTTP 服务打开本页。';
