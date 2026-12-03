#!/usr/bin/env node
/* Render the Galaxy Map (galaxy.html) to an MP4 that loops seamlessly: exactly one cycle, start and end in black.
   It runs the page on a virtual clock and captures every frame, so the video is smooth even on a slow machine.
   Needs Node, Playwright with Chromium, and ffmpeg.  Takes a few minutes per minute of video.
   Usage: node tools/render-galaxy.js [out.mp4] [--fps 30] [--width 1920] [--height 1080] [--seconds N]
   Re-run after editing js/galaxy-tables.js to get an updated video. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? parseFloat(args[i + 1]) : dflt; };
const out = path.resolve(args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || 'galaxy-map.mp4');
const fps = opt('fps', 30), width = opt('width', 1920), height = opt('height', 1080);
const page = 'file://' + path.join(__dirname, '..', 'galaxy.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'galaxy-frames-'));

(async () => {
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width, height } });
  const cdp = await tab.context().newCDPSession(tab);
  await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
  await tab.goto(page, { waitUntil: 'domcontentloaded' }).catch(() => {});
  const advance = (ms) => new Promise((r) => { cdp.once('Emulation.virtualTimeBudgetExpired', r); cdp.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: ms }); });
  await advance(50);
  const seconds = opt('seconds', await tab.evaluate(() => window.OMS_GALAXY_LOOP_SECONDS));
  const frames = Math.round(seconds * fps);
  console.log(`render-galaxy: ${seconds}s at ${fps} fps, ${width}x${height}, ${frames} frames`);
  for (let i = 0; i < frames; i++) {
    await advance(1000 / fps);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(6, '0')}.jpg`), Buffer.from(data, 'base64'));
    if (i % (fps * 10) === 0) console.log(`  frame ${i} / ${frames}`);
  }
  await browser.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(tmp, 'f%06d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('render-galaxy: wrote ' + out);
})().catch((e) => { console.error(e); process.exit(1); });
