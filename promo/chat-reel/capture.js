#!/usr/bin/env node
// Posname zaslon generiranih ekip iz aplikacije (../../index.html) z izmišljenimi igralci.
// Zahteve na JSONBin so blokirane, zato pravi podatki niso ne prebrani ne spremenjeni.
// Uporaba: node capture.js [izhod.png]   ->  privzeto assets/teams.png (1080x1400)
const { chromium } = require('playwright');
const path = require('path');

const names = ['Matej','Gašper','Rok','Tilen','Nejc','Žan','Miha','Blaž','Urban','Klemen'];
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tekme = []; const d = new Date('2026-09-01');
for (let i = 0; i < 24; i++) {
  const s = [...names].sort(() => R() - .5);
  d.setDate(d.getDate() + (i % 2 ? 0 : 3));
  tekme.push({ datum: d.toISOString().slice(0, 10), rezultat: ['zmaga_beli','zmaga_crni','zmaga_beli','neodloceno'][Math.floor(R() * 4)], beli: s.slice(0, 5), crni: s.slice(5), opomba: '' });
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await ctx.route(/jsonbin\.io/, r => r.abort());
  await ctx.addInitScript(([t, n]) => {
    localStorage.setItem('ledina_tekme', JSON.stringify(t));
    localStorage.setItem('ledina_igralci', JSON.stringify(n));
    localStorage.setItem('ledina_version', 'v3');
  }, [tekme, names]);
  const p = await ctx.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../../index.html'));
  await p.waitForTimeout(3500);
  await p.evaluate(() => { document.querySelectorAll('.toast,#toast,[class*=install]').forEach(e => e.remove()); showPage('ekipe'); });
  for (const it of await p.$$('#ekipe-player-grid > *')) await it.click();
  await p.click('text=Generiraj ekipe');
  await p.waitForTimeout(300);
  const out = path.resolve(process.argv[2] || path.join(__dirname, 'assets/teams.png'));
  await p.locator('#ekipe-result .team-cards').screenshot({ path: out });
  console.log('shranjeno: ' + out);
  await b.close();
})();
