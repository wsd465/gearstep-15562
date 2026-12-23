/* Optional command-line runner. The browser test page itself needs no Node packages. */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { once } = require('node:events');
const root = path.resolve(__dirname, '..');
const python = process.env.PYTHON || 'python';
const base = 'http://127.0.0.1:8173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function main() {
  console.log('OS: ' + os.type() + ' ' + os.release() + ' ' + os.arch());
  console.log(execFileSync(python, ['--version'], { encoding: 'utf8' }).trim());
  console.log('Node ' + process.version + ' | Playwright ' + require('playwright/package.json').version);
  const digest = (name) =>
    crypto
      .createHash('sha256')
      .update(fs.readFileSync(path.join(root, name)))
      .digest('hex');
  const hash = digest('vendor/playcanvas-2.6.0.min.js');
  assert.equal(hash, '2f54013eb7e16145669d04aee6d7e83508edb9e3e9c5160586640e81c3d28c9e');
  console.log('PlayCanvas SHA-256: ' + hash);
  const args = ['-m', 'http.server', '8173', '--bind', '127.0.0.1'];
  console.log('Server: ' + [python, ...args].join(' '));
  const probe = async () => {
    try {
      return (await fetch(base + 'reference/', { signal: AbortSignal.timeout(500) })).status;
    } catch {
      return 0;
    }
  };
  if (await probe()) throw Error('Port 8173 is in use. Stop the previous local server first.');
  const server = spawn(python, args, {
    cwd: root,
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let browser,
    log = '';
  server.stderr.on('data', (c) => (log += c));
  try {
    for (let i = 0; i < 60 && !(await probe()); i++) await sleep(100);
    assert.equal(server.exitCode, null, log);
    assert.equal(await probe(), 200, 'HTTP service unavailable');
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--enable-unsafe-swiftshader'],
    });
    console.log('Chrome ' + browser.version() + ' (headless)');
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    page.on('requestfailed', (r) => errors.push('failed ' + r.url()));
    await page.route('**/*', (route) => {
      if (route.request().url().startsWith(base)) return route.continue();
      errors.push('external request');
      return route.abort();
    });
    for (const dir of ['starter', 'reference']) {
      await page.goto(base + dir + '/');
      await page.waitForFunction(() => window.pc?.Application.getApplication()?.frame > 1, undefined, {
        timeout: 15000,
      });
      const state = await page.evaluate(() => {
        const gl = document.getElementById('world').getContext('webgl2');
        return [
          pc.version,
          gl.getParameter(gl.VERSION).split(' (')[0],
          document.querySelector('#world').width,
          document.querySelector('#world').height,
        ];
      });
      assert.deepEqual(state, ['2.6.0', 'WebGL 2.0', 1280, 720]);
      console.log(
        dir + ' OK | PlayCanvas ' + state[0] + ' | ' + state[1] + ' | ' + state[2] + 'x' + state[3],
      );
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(230);
      await page.keyboard.press('Space');
      await page.keyboard.up('KeyD');
      await page.waitForTimeout(120);
      await page.keyboard.press('KeyR');
    }
    await page.goto(base + 'tests/');
    await page.locator('#run').click({ timeout: 20000 });
    await page.waitForFunction(() => window.results !== undefined, undefined, { timeout: 30000 });
    const actual = await page.evaluate(() => window.results);
    for (const c of actual.cases) {
      const images = [];
      for (const [key, data] of Object.entries(c.images)) {
        const name = key + '.png';
        assert(data.startsWith('data:image/png;base64,') && data.length > 20000);
        assert(fs.existsSync(path.join(__dirname, 'evidence', name)));
        images.push(name);
      }
      c.images = images;
      console.log(
        c.id +
          ' ' +
          (c.pass ? 'PASS' : 'FAIL') +
          ' | assertions=' +
          c.assertions.length +
          ' | screenshots=' +
          images.length +
          ' | failed=' +
          JSON.stringify(c.failedSteps),
      );
    }
    const [a, b, c, d] = actual.cases.map((x) => x.assertions.map((y) => y.actual));
    console.log(
      'A angle=' + a[2].degrees.toFixed(3) + ' deg | max error=' + a[1].maxError.toFixed(6) + ' px',
    );
    console.log('B drift=' + b[1].maxDrift + ' px | pad dx=' + b[2].padDisplacement.toFixed(3) + ' px');
    console.log(
      'C tick=' +
        c[3].tick +
        ' | cleared=' +
        c[3].cleared +
        ' | crystals=' +
        (c[3].crystals.toString(2).split('1').length - 1),
    );
    console.log('C falls=' + c[3].falls + ' | reset=' + c[4].mode + ' | reset tick=' + c[4].tick);
    console.log(
      'D checkpoint=' + d[0].respawn.checkpoint + ' | respawn surface=' + d[0].respawn.support,
    );
    assert.equal(actual.regressionPass, true);
    assert.deepEqual(errors, []);
    const recorded = JSON.parse(
      fs.readFileSync(path.join(__dirname, 'evidence', 'results.json'), 'utf8'),
    );
    assert.deepEqual(actual, recorded);
    console.log(
      'Score ' + actual.score + '/100 | matches evidence/results.json | browser errors=' + errors.length,
    );
  } finally {
    if (browser) await browser.close();
    if (server.exitCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
