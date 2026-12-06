// Xom suratlarni Play Market skrinshotlariga aylantiradi (1080x1920) va banner (1024x500) yasaydi.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const CAPTIONS = JSON.parse(fs.readFileSync(path.join(ROOT, "store/captions.json"), "utf8"));

const page1080 = (img, title) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:radial-gradient(circle at 50% 0%,#5a80d6 0%,#2d4a8a 45%,#1b2a4e 100%);display:flex;flex-direction:column;align-items:center}
  h1{color:#fff;font-size:76px;line-height:1.12;font-weight:900;text-align:center;margin:90px 70px 0;text-shadow:0 6px 20px rgba(0,0,0,.35);
    height:255px;display:flex;align-items:center;justify-content:center}
  .phone{margin-top:40px;width:780px;height:1515px;border-radius:70px;background:#0d1424;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.5)}
  .phone img{width:100%;height:100%;border-radius:50px;display:block;object-fit:cover;object-position:top}
</style></head><body><h1>${title}</h1><div class="phone"><img src="file://${img}"></div></body></html>`;

const feature = (tag) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;width:1024px;height:500px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:linear-gradient(120deg,#1b2a4e,#2d4a8a 55%,#4b6fc2);display:flex;align-items:center;color:#fff}
  .left{flex:1;padding-left:70px}
  h1{font-size:84px;margin:0;font-weight:900;white-space:nowrap;text-shadow:0 6px 18px rgba(0,0,0,.35)}
  p{font-size:32px;margin:14px 0 0;max-width:520px;font-weight:700;color:#ffd76a}
  .wheel{flex:0 0 auto;width:360px;height:360px;margin-right:60px;border-radius:50%;background:#fff;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.4)}
  .wheel svg{position:absolute;inset:0}
  .l{position:absolute;width:84px;height:84px;margin:-42px;border-radius:50%;display:grid;place-items:center;font-size:52px;font-weight:900;color:#2d4a8a}
  .l.on{background:#f5a623;color:#fff}
</style></head><body><div class="left"><h1>Word Wheel</h1><p>${tag}</p></div>
<div class="wheel"><svg width="360" height="360"><polyline points="180,60 294,143 251,277" fill="none" stroke="#f5a623" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="l on" style="left:180px;top:60px">W</div><div class="l on" style="left:294px;top:143px">O</div><div class="l on" style="left:251px;top:277px">R</div>
<div class="l" style="left:109px;top:277px">D</div><div class="l" style="left:66px;top:143px">S</div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(ROOT, "store/.tmp.html");
  for (const [lang, c] of Object.entries(CAPTIONS)) {
    for (let n = 1; n <= 4; n++) {
      fs.writeFileSync(tmp, page1080(path.join(ROOT, `store/raw/${lang}-${n}.png`), c.shots[n - 1]));
      await page.goto("file://" + tmp);
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(ROOT, `store/screenshots/${lang}-${n}.png`) });
    }
    await page.setViewportSize({ width: 1024, height: 500 });
    fs.writeFileSync(tmp, feature(c.feature));
    await page.goto("file://" + tmp);
    await page.screenshot({ path: path.join(ROOT, `store/feature/${lang}.png`) });
    await page.setViewportSize({ width: 1080, height: 1920 });
    console.log(lang, "ok");
  }
  fs.unlinkSync(tmp);
  await browser.close();
})();
