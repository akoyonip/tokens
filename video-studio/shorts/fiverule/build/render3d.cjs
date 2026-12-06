// node render.cjs out.mp4 [fps] [workers] — frames from window.render(t) → JPEG → ffmpeg segments → concat
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const [out, fps = 24, WK = 3] = process.argv.slice(2); const FPS = +fps, dir = path.dirname(path.resolve(out));
(async () => {
  const open = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.log('PAGEERR', e.message)); await p.goto('http://127.0.0.1:8773/index.html'); await p.waitForFunction(() => window.READY, null, { timeout: 180000 }); return [b, p]; };
  const [b0, p0] = await open(); const DUR = await p0.evaluate(() => window.DUR); await b0.close();
  const TOTAL = Math.round(DUR * FPS), per = Math.ceil(TOTAL / WK), t0 = Date.now();
  await Promise.all([...Array(+WK)].map(async (_, w) => {
    const a = w * per, e = Math.min(TOTAL, a + per); const [b, p] = await open();
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(dir, `seg_${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r));
    for (let f = a; f < e; f++) {
      await p.evaluate(t => window.render(t), f / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - a) % 120 === 0) console.log(`w${w} ${f - a}/${e - a} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await done; await b.close();
  }));
  fs.writeFileSync(path.join(dir, 'segs.txt'), [...Array(+WK)].map((_, w) => `file 'seg_${w}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'segs.txt'), '-c', 'copy', out]);
  [...Array(+WK)].forEach((_, w) => fs.unlinkSync(path.join(dir, `seg_${w}.mp4`))); console.log('DONE', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
