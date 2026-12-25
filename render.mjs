// THE WORLD TODAY — builds a newspaper front page (1024x1024 PNG) from news.json.
// Writes design/front.html and renders it to entry.png with a local Chromium-based browser (headless).
//   node render.mjs        (set BROWSER to override the browser path)
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const news = JSON.parse(readFileSync(join(root, 'news.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const { top, stories } = news;

const nums = top.numbers.map((n) => `<div class="num"><b>${esc(n.value)}</b><span>${esc(n.label)}</span></div>`).join('');
const grid = stories.map((s) => `<div class="card"><i>${esc(s.kicker)}</i><h3>${esc(s.headline)}</h3><p>${esc(s.body)}</p></div>`).join('');
const idx = [news.index_top, ...stories.map((s) => s.index)]
  .map((t, i) => `<li><em>${i + 1}</em>${esc(t)}</li>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1024px;height:1024px;background:#f1ead8;color:#1a1a1a;font-family:Georgia,'Times New Roman',serif;overflow:hidden;padding:22px 30px}
.mast{text-align:center;border-bottom:4px double #1a1a1a;padding-bottom:6px}
.mast h1{font-family:'Times New Roman',serif;font-size:76px;letter-spacing:5px;line-height:1.05;font-weight:bold}
.dateline{display:flex;justify-content:space-between;border-bottom:1px solid #1a1a1a;padding:5px 2px;font-size:15px;letter-spacing:2px;font-weight:bold}
.top{padding:12px 0 10px;border-bottom:3px solid #1a1a1a}
.top i,.card i{font-style:normal;font:bold 13px Arial,sans-serif;letter-spacing:2px;color:#a3201a}
.top h2{font-size:44px;line-height:1.08;margin:4px 0 6px}
.top p{font-size:19px;line-height:1.3;margin-bottom:10px}
.nums{display:flex;gap:12px}
.num{flex:1;background:#1a1a1a;color:#f1ead8;padding:8px 10px;text-align:center}
.num b{display:block;font:bold 62px/1 Impact,'Arial Narrow',sans-serif;color:#f6c744}
.num span{display:block;font:13px/1.2 Arial,sans-serif;margin-top:3px}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:0;border-bottom:3px solid #1a1a1a}
.card{padding:10px 12px;border-right:1px solid #1a1a1a;border-top:1px solid #1a1a1a;height:196px;overflow:hidden}
.card{grid-column:span 2}.card:nth-child(n+4){grid-column:span 3}.card:nth-child(3),.card:nth-child(5){border-right:0}
.card:nth-child(-n+3){border-top:0}
.card h3{font-size:23px;line-height:1.12;margin:3px 0 4px}
.card p{font-size:17px;line-height:1.3}
.index{padding-top:12px}
.index h4{font:bold 13px Arial,sans-serif;letter-spacing:3px;margin-bottom:4px}
.index ol{list-style:none;columns:2;column-gap:28px;font-size:19px;line-height:1.55}
.index li{white-space:nowrap}
.index em{display:inline-block;width:22px;font:bold 14px Arial,sans-serif;color:#a3201a;font-style:normal}
.foot{position:absolute;left:30px;right:30px;bottom:14px;border-top:1px solid #1a1a1a;padding-top:5px;display:flex;justify-content:space-between;font:12px Arial,sans-serif;color:#444}
</style></head><body>
<div class="mast"><h1>THE WORLD TODAY</h1></div>
<div class="dateline"><span>${esc(news.date_label)}</span><span>WORLD EDITION</span><span>PAGE ONE</span></div>
<div class="top"><i>${esc(top.kicker)} · TOP STORY</i><h2>${esc(top.headline)}</h2><p>${esc(top.summary)}</p><div class="nums">${nums}</div></div>
<div class="grid">${grid}</div>
<div class="index"><h4>INDEX</h4><ol>${idx}</ol></div>
<div class="foot"><span>Sources: AP via PBS, Al Jazeera, Reuters, SBS News. Numbers as reported on Dec. 23–24, 2026.</span><span>news-image-20261224</span></div>
</body></html>`;

mkdirSync(join(root, 'design'), { recursive: true });
const htmlPath = join(root, 'design', 'front.html');
writeFileSync(htmlPath, html);

const out = join(root, 'entry.png');
const candidates = [process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error('No Chromium-based browser found; set BROWSER');
execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1024,1024', '--default-background-color=00000000', `--screenshot=${out}`, pathToFileURL(htmlPath).href], { stdio: 'inherit' });

const buf = readFileSync(out);
const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20), size = statSync(out).size;
console.log(`wrote ${out}: ${w}x${h}, ${size} bytes`);
if (w !== 1024 || h !== 1024) throw new Error('image must be 1024x1024');
if (size > 1048576) throw new Error('image larger than 1 MiB');
