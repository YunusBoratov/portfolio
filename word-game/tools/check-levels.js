// Barcha darajalarni tekshiradi: krossvord joylashuvi va so'zlar harflar g'ildiragidan tuzilishi.
const path = require("path");
global.window = {};
require(path.join(__dirname, "../www/levels.js"));
const L = require(path.join(__dirname, "../www/layout.js"));
let bad = 0;
for (const [lang, levels] of Object.entries(window.LEVELS)) {
  levels.forEach((lvl, i) => {
    const words = Array.isArray(lvl) ? lvl : lvl.w;
    const dup = words.filter((w, j) => words.indexOf(w) !== j);
    const g = L.generate(words, i + 1);
    const letters = L.wheelLetters(words);
    const flag = g.words.length < 2 || dup.length || letters.length > 8 || g.width > 10 || g.height > 10;
    if (flag) bad++;
    console.log(`${flag ? "!!" : "ok"} ${lang}#${i + 1} letters=${letters.length} grid=${g.width}x${g.height} placed=${g.words.length} bonus=[${g.bonus}] ${dup.length ? "DUP " + dup : ""}`);
  });
}
process.exit(bad ? 1 : 0);
