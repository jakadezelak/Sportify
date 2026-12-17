#!/usr/bin/env node
// Izriše chat reel iz ene ali več variant.
// Uporaba:  node build.js variants/A.json [variants/B.json ...] [--preview]
// Rezultat: out/<ime>.mp4 (1080x1920, 30 fps) ali out/<ime>_pv_<t>.png pri --preview
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DIR = __dirname;
const OUT = path.join(DIR, 'out');
const args = process.argv.slice(2);
const preview = args.includes('--preview');
const variants = args.filter(a => !a.startsWith('--'));
if (!variants.length) { console.error('Uporaba: node build.js variants/A.json [...] [--preview]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// Zvoki sporočil, zgenerirani s kodo (brez zunanjih datotek)
const POP = path.join(OUT, 'pop.wav'), DING = path.join(OUT, 'ding.wav');
ff('-f', 'lavfi', '-i', "aevalsrc='0.6*sin(2*PI*(700+700*exp(-t*45))*t)*exp(-t*38)':s=44100:d=0.15", POP);
ff('-f', 'lavfi', '-i', "aevalsrc='0.45*sin(2*PI*1320*t)*exp(-t*6)+0.3*sin(2*PI*1980*t)*exp(-t*9)':s=44100:d=0.7", DING);

async function build(browser, file) {
  const name = path.basename(file, '.json');
  const cfg = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  const page = await browser.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await page.addInitScript(c => { window.CFG = c; }, cfg);
  await page.goto('file://' + path.join(DIR, 'chat.html'));
  await page.waitForFunction(() => window.READY);
  const { pops, dur } = await page.evaluate(() => ({ pops: window.POPS, dur: window.DUR }));

  if (preview) {
    for (const t of [0, 1.5, dur / 2, dur - 1]) {
      await page.evaluate(t => render(t), t);
      await page.screenshot({ path: path.join(OUT, `${name}_pv_${t}.png`) });
    }
    await page.close();
    console.log(`predogled ${name}: out/${name}_pv_*.png`);
    return;
  }

  const frames = fs.mkdtempSync(path.join(OUT, `frames_${name}_`));
  for (let i = 0; i < 30 * dur; i++) {
    await page.evaluate(t => render(t), i / 30);
    await page.screenshot({ path: path.join(frames, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
  }
  await page.close();

  const ins = [], flt = [];
  pops.forEach(([t, kind], i) => {
    ins.push('-i', kind === 'img' ? DING : POP);
    flt.push(`[${i}:a]adelay=${Math.max(0, Math.round(t * 1000))}:all=1[p${i}]`);
  });
  flt.push(pops.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${pops.length}:normalize=0,apad,atrim=0:${dur},alimiter=limit=0.9[a]`);
  const sfx = path.join(frames, 'sfx.wav');
  ff(...ins, '-filter_complex', flt.join(';'), '-map', '[a]', sfx);
  const mp4 = path.join(OUT, `${name}.mp4`);
  ff('-framerate', '30', '-i', path.join(frames, '%04d.jpg'), '-i', sfx,
     '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
     '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`${name}: out/${name}.mp4 (${dur} s)`);
}

(async () => {
  const browser = await chromium.launch();
  await Promise.all(variants.map(v => build(browser, v)));
  await browser.close();
})();
