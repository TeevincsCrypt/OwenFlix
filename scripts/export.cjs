// Renders the film frame by frame (no dropped frames, no screen recorder) and adds the score.
// npm run build && npm run film -- [width] [height] [fps]      resumable: finished chunks are kept
const { chromium } = require('playwright'); const { spawn, spawnSync } = require('child_process'); const fs = require('fs'), http = require('http'), path = require('path');
const [W, H, FPS] = [process.argv[2] ?? 1080, process.argv[3] ?? 1920, process.argv[4] ?? 60].map(Number), WORKERS = +(process.env.WORKERS ?? 2), ED = JSON.parse(fs.readFileSync('src/edit.json', 'utf8')), D = ED.beats * ED.beat, CH = 2.4;
const dir = `renders/edit-${W}x${H}-${FPS}`, root = path.resolve('dist'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png' };
fs.mkdirSync(dir, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(root, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': mime[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', async () => {
  const todo = [...Array(Math.round(D / CH)).keys()].filter((c) => !fs.existsSync(`${dir}/${String(c).padStart(2, '0')}.mp4`)); const t0 = Date.now(); let n = 0; const all = todo.length * CH * FPS;
  await Promise.all([...Array(WORKERS)].map(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 400 } }); await p.goto(`http://127.0.0.1:${srv.address().port}/?render`); await p.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 }); await p.evaluate(([w, h]) => film.setSize(w, h, 1), [W, H]);
    for (let c; (c = todo.shift()) !== undefined; ) {
      const out = `${dir}/${String(c).padStart(2, '0')}`, ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-threads', '1', `${out}.part.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((r) => ff.on('close', r));
      for (let i = 0; i < Math.round(CH * FPS); i++) { const u = await p.evaluate(async (t) => { film.renderFrame(t); const bl = await new Promise((r) => film.canvas.toBlob(r, 'image/jpeg', 0.95)); const a = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let k = 0; k < a.length; k += 32768) s += String.fromCharCode(...a.subarray(k, k + 32768)); return btoa(s); }, c * CH + i / FPS); if (!ff.stdin.write(Buffer.from(u, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); if (++n % 100 === 0) console.log(`${n}/${all} frames, ${((Date.now() - t0) / n).toFixed(0)} ms each`); }
      ff.stdin.end(); if (await done) throw new Error('ffmpeg failed'); fs.renameSync(`${out}.part.mp4`, `${out}.mp4`);
    }
    await b.close();
  }));
  fs.writeFileSync(`${dir}/list.txt`, [...Array(Math.round(D / CH)).keys()].map((c) => `file '${String(c).padStart(2, '0')}.mp4'`).join('\n'));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', `${dir}/list.txt`, '-i', 'renders/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', D, '-movflags', '+faststart', `renders/monica-${W}x${H}.mp4`], { stdio: 'inherit' }); srv.close(); console.log(r.status ? 'mux failed' : `renders/monica-${W}x${H}.mp4`); process.exit(r.status);
});
