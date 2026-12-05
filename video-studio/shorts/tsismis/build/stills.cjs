// node stills.cjs out_dir t1 t2 ... (server must be on :8771)
const { chromium } = require('playwright');
(async () => {
  const [out, ...ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://127.0.0.1:8771/index.html'); await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
  for (const t of ts) { await p.evaluate(t => window.render(t), +t); await p.screenshot({ path: `${out}/s_${(+t).toFixed(1)}.jpg`, type: 'jpeg', quality: 85 }); }
  await b.close();
})();
