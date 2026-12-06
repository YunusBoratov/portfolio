// Play Market skrinshotlari uchun xom suratlar: store/raw/<til>-<n>.png
// Avval: python3 -m http.server 8765 -d www
const { chromium } = require("playwright");
const path = require("path");
const OUT = path.join(__dirname, "../store/raw/");
const URL = "http://localhost:8765/index.html";
const LANGS = ["en", "uz", "ru", "tr", "es", "de", "fr", "pt", "id"];
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

(async () => {
  const browser = await chromium.launch();
  for (const lang of LANGS) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 800 }, deviceScaleFactor: 2.5, hasTouch: false });
    const page = await ctx.newPage();
    await page.goto(URL);
    // Skrinshot uchun daraja: 6 harfgacha, so'zlari eng ko'p
    const pick = await page.evaluate(lang => {
      const lv = window.LEVELS[lang];
      let best = 0, bestN = 0;
      lv.forEach((l, i) => {
        const w = Array.isArray(l) ? l : l.w;
        const letters = window.Layout.wheelLetters(w).length;
        const n = window.Layout.generate(w, i + 1).words.length;
        if (letters <= 6 && n > bestN && i > 10) { best = i; bestN = n; }
      });
      return best;
    }, lang);
    const setState = async extra => {
      await page.evaluate(([lang, pick, extra, t]) => {
        localStorage.wordwheel = JSON.stringify(Object.assign({
          lang, coins: 350, sound: false, progress: { [lang]: pick }, current: null,
          dailyBonus: { last: t, streak: 1 }, dailyPuzzle: {}
        }, extra));
      }, [lang, pick, extra || {}, today()]);
      await page.reload();
      await page.waitForTimeout(300);
    };
    const words = async () => page.evaluate(([lang, pick]) => {
      const l = window.LEVELS[lang][pick];
      return window.Layout.generate(Array.isArray(l) ? l : l.w, pick + 1).words.map(w => w.word);
    }, [lang, pick]);
    async function swipe(word, release = true, wait = 700) {
      const pos = await page.$$eval(".letter", els => els.map(e => { const r = e.getBoundingClientRect(); return { ch: e.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
      const toks = []; for (const ch of word) { if (ch === "ʻ") toks[toks.length - 1] += ch; else toks.push(ch); }
      const used = new Set();
      const pts = toks.map(ch => { const i = pos.findIndex((q, j) => q.ch === ch && !used.has(j)); used.add(i); return pos[i]; });
      await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
      for (const q of pts.slice(1)) await page.mouse.move(q.x, q.y, { steps: 5 });
      if (release) { await page.mouse.up(); await page.waitForTimeout(wait); }
    }
    const shot = n => page.screenshot({ path: OUT + `${lang}-${n}.png` });

    // 1) O'yin jarayoni: bir nechta so'z topilgan, yana biri chizilmoqda
    await setState();
    await page.click("#playBtn"); await page.waitForTimeout(400);
    const ws = await words();
    for (const w of ws.slice(1, Math.ceil(ws.length / 2) + 1)) await swipe(w);
    await page.waitForTimeout(900);
    await swipe(ws[0], false);
    await page.waitForTimeout(200);
    await shot(1);
    await page.mouse.up(); await page.waitForTimeout(600);

    // 2) To'liq yechilgan krossvord (g'alaba oynasidan oldin)
    const rest = [];
    for (const w of ws) if (!(await page.evaluate(w => JSON.parse(localStorage.wordwheel).current.found.includes(w), w))) rest.push(w);
    for (const w of rest.slice(0, -1)) await swipe(w);
    await swipe(rest[rest.length - 1], true, 550);
    await shot(2);

    // 3) Kunlik bonus (4-kun)
    await setState({ dailyBonus: { last: yesterday(), streak: 3 } });
    await page.waitForTimeout(300);
    await shot(3);

    // 4) Bosh ekran
    await page.click("#bonusClaim"); await page.waitForTimeout(400);
    await shot(4);
    console.log(lang, "level", pick + 1, ws.length, "words");
    await ctx.close();
  }
  await browser.close();
})();
