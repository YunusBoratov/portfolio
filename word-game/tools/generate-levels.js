// Lug'atlardan (tools/words/<til>.txt) darajalarni avtomatik yasaydi va www/levels.js ni yozadi.
// Ishga tushirish: node tools/generate-levels.js
const fs = require("fs");
const path = require("path");
const L = require("../www/layout.js");

const MAX_MAIN = 9;      // krossvorddagi so'zlar soni (eng ko'pi)
const MIN_LEN = 3;

const stripAccents = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
const NORMALIZE = {
  en: w => w.toUpperCase(),
  id: w => w.toUpperCase(),
  es: w => stripAccents(w.toUpperCase().replace(/Ñ/g, "\u0000")).replace(/\u0000/g, "Ñ"),
  fr: w => stripAccents(w.toUpperCase().replace(/Œ/g, "OE").replace(/Æ/g, "AE")),
  pt: w => stripAccents(w.toUpperCase()),
  de: w => (/ß/.test(w) ? null : w.toUpperCase()),
  tr: w => w.toLocaleUpperCase("tr"),
  ru: w => w.toUpperCase().replace(/Ё/g, "Е"),
  uz: w => (/[ʼ’']/.test(w.replace(/([og])[‘’'`ʻ]/gi, "$1ʻ")) ? null
    : w.replace(/([og])[‘’'`ʻ]/gi, "$1ʻ").toUpperCase())
};

function counts(letters) {
  const c = {};
  letters.forEach(ch => (c[ch] = (c[ch] || 0) + 1));
  return c;
}
function fits(sub, base) {
  for (const ch in sub) if ((base[ch] || 0) < sub[ch]) return false;
  return true;
}

function build(lang) {
  const raw = fs.readFileSync(path.join(__dirname, "words", lang + ".txt"), "utf8");
  const vocab = [...new Set(raw.split(/[\s,]+/).filter(Boolean).map(NORMALIZE[lang]).filter(Boolean))]
    .filter(w => L.split(w).length >= MIN_LEN && /^[\p{L}ʻ]+$/u.test(w));
  const info = vocab.map(w => { const s = L.split(w); return { w, len: s.length, c: counts(s) }; });

  const seen = new Set();
  const candidates = [];
  for (const base of info) {
    if (base.len < 3 || base.len > 8) continue;
    const sig = L.split(base.w).sort().join("");
    if (seen.has(sig)) continue;
    const subs = info.filter(o => o.len <= base.len && fits(o.c, base.c)).map(o => o.w);
    const needed = base.len <= 4 ? 2 : 3;
    if (subs.length < needed) continue;
    seen.add(sig);
    // Uzunroq so'zlar birinchi; ortiqchasi bonus bo'ladi
    subs.sort((a, b) => L.split(b).length - L.split(a).length || a.localeCompare(b));
    const main = subs.slice(0, MAX_MAIN);
    const layout = L.generate(main, 1);
    if (layout.width > 10 || layout.height > 10 || layout.words.length < needed) continue;
    candidates.push({ len: base.len, main, bonus: subs.slice(MAX_MAIN), n: layout.words.length });
  }

  // Barcha jumboqlar "hovuzi": o'yin ularni qiyinlik bo'yicha o'zi tanlaydi (www/game.js).
  // Tartib: harflar soni, keyin so'zlar soni.
  candidates.sort((a, b) => a.len - b.len || a.n - b.n || a.main[0].localeCompare(b.main[0]));
  const levels = candidates;
  return { levels, vocabSize: vocab.length, candidates: candidates.length };
}

const langs = fs.readdirSync(path.join(__dirname, "words")).map(f => f.replace(".txt", "")).sort();
const out = {};
for (const lang of langs) {
  const { levels, vocabSize, candidates } = build(lang);
  out[lang] = levels.map(l => (l.bonus.length ? { w: l.main, b: l.bonus } : l.main));
  const tiers = {};
  levels.forEach(l => (tiers[l.len] = (tiers[l.len] || 0) + 1));
  console.log(`${lang}: vocab=${vocabSize} jumboqlar=${levels.length} harflar soni bo'yicha=${JSON.stringify(tiers)}`);
}
const header = "// AVTOMATIK YARATILGAN FAYL - qo'lda o'zgartirmang.\n// Manba: tools/words/*.txt, generator: tools/generate-levels.js\n";
fs.writeFileSync(path.join(__dirname, "../www/levels.js"),
  header + "window.LEVELS = " + JSON.stringify(out, null, 0).replace(/\],\[/g, "],\n[").replace(/\},\{/g, "},\n{") + ";\n");
