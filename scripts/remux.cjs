// Puts the current sound mix on the already rendered picture without re-rendering a frame.
// npm run audio && npm run remux
const { spawnSync } = require('child_process');
for (const [src, out] of [['renders/monica-1080x1920.mp4', 'renders/monica-1080x1920.mp4'], ['renders/monica-upload.mp4', 'renders/monica-upload.mp4']]) {
  if (!require('fs').existsSync(src)) continue; const tmp = out.replace('.mp4', '.new.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-i', 'renders/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', '90', '-movflags', '+faststart', tmp], { stdio: 'inherit' });
  if (r.status) process.exit(1); require('fs').renameSync(tmp, out); console.log(out);
}
