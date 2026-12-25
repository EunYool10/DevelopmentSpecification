// Makes assets/og/*.jpg (1200x630 share pictures), favicon-32.png and apple-touch-icon.png
// from data/projects.json and the real screenshots. Usage: node og.cjs <repo>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const repo = process.argv[2];
const data = JSON.parse(fs.readFileSync(path.join(repo, 'data/projects.json'), 'utf8'));
const projects = data.projects;
const CAT = { game: '게임', web: '웹 서비스', ai: 'AI', android: 'Android 앱' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fileUrl = (p) => 'file:///' + path.join(repo, p).replace(/\\/g, '/');
const ko = (v) => (v && typeof v === 'object' ? v.ko : v);

const css = `
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css');
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; }
body { font-family: 'Pretendard Variable', Pretendard, sans-serif; background: #fff; color: #111827; display: grid; grid-template-columns: 520px 1fr; gap: 48px; padding: 64px; align-items: center; overflow: hidden; }
.brand { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 700; letter-spacing: -0.01em; position: absolute; top: 56px; left: 64px; }
.brand img { width: 30px; height: 30px; }
.left { padding-top: 40px; }
.kind { font-size: 20px; color: #4b5563; margin-bottom: 14px; }
h1 { font-size: 52px; line-height: 1.15; letter-spacing: -0.03em; font-weight: 800; word-break: keep-all; }
h1.big { font-size: 64px; letter-spacing: -0.04em; line-height: 1.02; }
p.sum { margin-top: 20px; font-size: 22px; line-height: 1.55; color: #374151; word-break: keep-all; }
.meta { margin-top: 26px; display: flex; gap: 18px; font-size: 18px; color: #6b7280; }
.meta b { color: #111827; font-weight: 600; }
.mono { font-family: ui-monospace, Consolas, monospace; }
.shot { height: 440px; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #f3f4f6; }
.shot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
.bar { position: absolute; left: 64px; bottom: 52px; width: 56px; height: 4px; border-radius: 2px; background: #2563eb; }
.icons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.icons img { width: 100%; aspect-ratio: 1; border-radius: 22%; border: 1px solid #e5e7eb; }
`;

function projectHtml(p) {
  const shot = p.screenshots.find((s) => s.kind !== 'mobile') || p.screenshots[0];
  const cats = p.categories.map((c) => CAT[c]).join(' · ');
  const ver = p.version ? `<span class="mono"><b>v${esc(p.version)}</b></span>` : '';
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="brand"><img src="${fileUrl('assets/favicon.svg')}" alt="">Development Specification</div>
<div class="left">
  <p class="kind">${esc(ko(p.kind))}</p>
  <h1>${esc(ko(p.name))}</h1>
  <p class="sum">${esc(ko(p.summary))}</p>
  <p class="meta"><span>${esc(cats)}</span>${ver}</p>
</div>
<div class="shot"><img src="${fileUrl(shot.src + '.webp')}" alt="" style="object-position: ${p.categories.includes('game') && p.demoType === 'download' ? 'center' : 'left top'}"></div>
<div class="bar"></div>
</body></html>`;
}

function homeHtml() {
  const n = (c) => projects.filter((p) => p.categories.includes(c)).length;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="brand"><img src="${fileUrl('assets/favicon.svg')}" alt="">Development Specification</div>
<div class="left">
  <h1 class="big">DEVELOPMENT<br>SPECIFICATION</h1>
  <p class="sum">직접 만든 게임 · 웹 서비스 · Android 앱의 기능, 기술, 변경 이력, 개발 명세서를 한곳에.</p>
  <p class="meta"><span>프로젝트 <b>${projects.length}</b></span><span>게임 <b>${n('game')}</b></span><span>웹 서비스 <b>${n('web')}</b></span><span>Android 앱 <b>${n('android')}</b></span></p>
</div>
<div class="icons">${projects.map((p) => `<img src="${fileUrl(p.icon)}" alt="">`).join('')}</div>
<div class="bar"></div>
</body></html>`;
}

function iconHtml(size, rx) {
  // Full-bleed square (iOS rounds the corners itself), same marks as favicon.svg.
  return `<!doctype html><html><head><style>*{margin:0}html,body{background:transparent;width:${size}px;height:${size}px;overflow:hidden}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#111827"/><text x="32" y="42" text-anchor="middle" font-family="Consolas,ui-monospace,monospace" font-size="27" font-weight="700" letter-spacing="-1" fill="#ffffff">DS</text><rect x="14" y="48" width="12" height="3" rx="1.5" fill="#2563eb"/></svg>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(__dirname, '_og.html');
  fs.mkdirSync(path.join(repo, 'assets/og'), { recursive: true });
  const jobs = [['home', homeHtml()], ...projects.map((p) => [p.id, projectHtml(p)])];
  for (const [name, html] of jobs) {
    fs.writeFileSync(tmp, html);
    await page.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(repo, `assets/og/${name}.jpg`);
    await page.screenshot({ path: out, type: 'jpeg', quality: 84 });
    console.log(out, fs.statSync(out).size);
  }
  for (const [file, size, rx] of [['assets/favicon-32.png', 32, 14], ['assets/apple-touch-icon.png', 180, 0]]) {
    const pg = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    fs.writeFileSync(tmp, iconHtml(size, rx));
    await pg.goto('file:///' + tmp.replace(/\\/g, '/'));
    await pg.screenshot({ path: path.join(repo, file), omitBackground: rx > 0 });
    console.log(file, fs.statSync(path.join(repo, file)).size);
    await pg.close();
  }
  fs.unlinkSync(tmp);
  await browser.close();
})();
