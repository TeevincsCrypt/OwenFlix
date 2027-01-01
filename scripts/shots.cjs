// node scripts/shots.cjs <outDir> <w> <h> t1 t2 ...   (needs `npm run preview` on :4173)
const { chromium } = require('playwright');
(async () => {
  const [out, w, h, ...ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 900))); p.on('pageerror', (e) => { console.log('PAGEERR', e.message); process.exit(1); });
  await p.goto('http://localhost:4173/?render'); const t0 = Date.now(); await p.waitForSelector('body[data-ready]', { timeout: 45000, state: 'attached' }); console.log('ready', Date.now() - t0);
  await p.evaluate(([w, h]) => film.setSize(w, h, 1), [+w, +h]);
  for (const t of ts) { const s = Date.now(); const u = await p.evaluate((t) => { film.renderFrame(t); return film.canvas.toDataURL('image/jpeg', 0.92); }, +t); require('fs').writeFileSync(`${out}/f${(+t).toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(t, Date.now() - s, 'ms'); }
  await b.close();
})();
