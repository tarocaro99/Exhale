// Renders key screens on several iPhone viewports (touch, 3x) and checks for horizontal overflow
// and that the 402pt canvas fills the screen width. Usage: node scripts/devices.mjs
import { chromium } from 'playwright';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
function exe() {
  const base = join(homedir(), 'Library/Caches/ms-playwright');
  for (const d of readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const p = join(base, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell');
    if (existsSync(p)) return p;
  }
}
const devices = [['375', 375, 812], ['393', 393, 852], ['402', 402, 874], ['440', 440, 956]];
const routes = ['/login', '/home', '/stats/day', '/pods', '/pods/4', '/profile', '/settings', '/profile/edit-name'];
const b = await chromium.launch({ executablePath: exe() });
let bad = 0;
for (const [name, w, h] of devices) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('http://localhost:5173/');
  await p.waitForTimeout(600);
  await p.locator('form button[type=submit], form button').filter({ hasText: /^LOG IN$/ }).last().click();
  await p.waitForTimeout(600);
  for (const r of routes) {
    await p.goto('http://localhost:5173/#' + r);
    await p.waitForTimeout(700);
    const m = await p.evaluate(() => {
      const f = document.querySelector('[class*=frame]');
      const fr = f.getBoundingClientRect();
      // any element whose right edge pokes past the screen (ignoring off-screen pager pages / hidden)
      const over = [...document.querySelectorAll('button, img, svg, input')].filter((e) => {
        const r = e.getBoundingClientRect();
        if (!r.width || e.closest('[aria-hidden=true]')) return false;
        return r.right > innerWidth + 1 && r.left < innerWidth;
      }).length;
      return { zoom: getComputedStyle(f).zoom, fw: Math.round(fr.width), fh: Math.round(fr.height), sw: document.documentElement.scrollWidth, over };
    });
    const ok = Math.abs(m.fw - w) <= 1 && Math.abs(m.fh - h) <= 1 && m.sw <= w && m.over === 0;
    if (!ok) bad++;
    console.log(`${ok ? 'OK ' : 'BAD'} ${name}x${h} ${r.padEnd(20)} zoom=${m.zoom} frame=${m.fw}x${m.fh} scrollW=${m.sw} overflow=${m.over}`);
    if (r === '/settings' || r === '/pods/4' || r === '/login') await p.screenshot({ path: `/tmp/claude-dev-${name}-${r.replace(/\//g, '_')}.png` });
  }
  await ctx.close();
}
await b.close();
console.log(bad ? `${bad} problems` : 'all devices OK');
