// node shot3d.cjs url out.jpg t...  (timing per frame printed)
const { chromium } = require('playwright');
(async () => { const [url, out, ...ts] = process.argv.slice(2); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CON', m.text().slice(0, 200)); });
  await p.goto(url); await p.waitForFunction(() => window.READY, null, { timeout: 120000 });
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(t => window.render(t), +t); await p.screenshot({ path: out.replace('.jpg', `_${t}.jpg`), type: 'jpeg', quality: 85 }); console.log('t', t, Date.now() - t0, 'ms'); }
  await b.close(); })();
