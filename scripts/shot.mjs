// QA screenshot: renders a route at 402×<frame height> with design insets, side-by-side with the frame.
// usage: node scripts/shot.mjs <route> <frame-file> [out.png] [--state key=json ...]
//   e.g. node scripts/shot.mjs /pods/1 231-4793_ps1-off.png /tmp/ps1.png --state autoShare=false
import { chromium } from 'playwright';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2); const si = args.indexOf("--state"); const pos = si >= 0 ? args.slice(0, si) : args; const rest = si >= 0 ? args.slice(si) : [];
const [route, frame, out = `/tmp/claude-qa-${frame.replace(".png", "")}.png`] = pos;
const state = {};
for (let i = 0; i < rest.length; i++) if (rest[i] === '--state') { const [k, v] = rest[++i].split('='); state[k] = JSON.parse(v); }

const framePath = join('exhale-assets/frames', frame);
const h = Number(execFileSync('sips', ['-g', 'pixelHeight', framePath]).toString().match(/pixelHeight: (\d+)/)[1]);

function exe() {
  const base = join(homedir(), 'Library/Caches/ms-playwright');
  for (const d of readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const p = join(base, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell');
    if (existsSync(p)) return p;
  }
}
const browser = await chromium.launch({ executablePath: exe() });
const page = await browser.newPage({ viewport: { width: 402, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await page.addInitScript((st) => {
  const s = { state: { loggedIn: true, ...st }, version: 0 };
  localStorage.setItem('exhale-demo', JSON.stringify(s));
}, state);
await page.goto(`http://localhost:5173/#${route}`);
await page.addStyleTag({ content: `[class*="frame"]{--top-inset:58px!important;--bottom-inset:35px!important}[class*="statusBar"]{display:block!important;position:absolute;top:0;left:0;right:0;z-index:100;pointer-events:none}` });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);
const shot = out.replace('.png', '.app.png');
await page.screenshot({ path: shot });
await browser.close();
// side-by-side: frame | app
execFileSync('python3', ['-c', `
from PIL import Image
a=Image.open('${framePath}').convert('RGB'); b=Image.open('${shot}').convert('RGB')
c=Image.new('RGB',(a.width+b.width+6,max(a.height,b.height)),(255,0,255)); c.paste(a,(0,0)); c.paste(b,(a.width+6,0)); c.save('${out}')
`]);
console.log(out);
