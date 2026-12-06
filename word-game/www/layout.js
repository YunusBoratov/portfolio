// Krossvord generatori: so'zlarni bir-birini kesib o'tadigan qilib panjaraga joylaydi.
(function (root) {
  // So'zni harflarga bo'ladi. "Oʻ" va "Gʻ" (oʻzbek) bitta harf hisoblanadi.
  function split(word) {
    const out = [];
    for (const ch of word) {
      if (ch === "\u02BB" && out.length) out[out.length - 1] += ch;
      else out.push(ch);
    }
    return out;
  }

  function seededRandom(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function tryLayout(words) {
    const cells = new Map(); // "r,c" -> {ch, h:bool, v:bool}
    const placed = [];
    const key = (r, c) => r + "," + c;

    function canPlace(letters, r, c, dir) {
      const dr = dir === "v" ? 1 : 0, dc = dir === "h" ? 1 : 0;
      const n = letters.length;
      if (cells.has(key(r - dr, c - dc)) || cells.has(key(r + dr * n, c + dc * n))) return -1;
      let crosses = 0;
      for (let i = 0; i < n; i++) {
        const rr = r + dr * i, cc = c + dc * i;
        const cell = cells.get(key(rr, cc));
        if (cell) {
          if (cell.ch !== letters[i] || cell[dir]) return -1;
          crosses++;
        } else {
          // yonma-yon parallel katakchalar bo'sh bo'lishi kerak
          if (cells.has(key(rr + dc, cc + dr)) || cells.has(key(rr - dc, cc - dr))) return -1;
        }
      }
      return crosses;
    }

    function place(word, letters, r, c, dir) {
      const dr = dir === "v" ? 1 : 0, dc = dir === "h" ? 1 : 0;
      letters.forEach((ch, i) => {
        const k = key(r + dr * i, c + dc * i);
        const cell = cells.get(k) || { ch, h: false, v: false };
        cell[dir] = true;
        cells.set(k, cell);
      });
      placed.push({ word, r, c, dir, len: letters.length });
    }

    const bonus = [];
    words.forEach((word, idx) => {
      const letters = split(word);
      if (idx === 0) { place(word, letters, 0, 0, "h"); return; }
      let best = null;
      for (const [k, cell] of cells) {
        const [cr, cc] = k.split(",").map(Number);
        letters.forEach((ch, i) => {
          if (ch !== cell.ch) return;
          for (const dir of ["h", "v"]) {
            if (cell[dir]) continue;
            const r = dir === "v" ? cr - i : cr;
            const c = dir === "h" ? cc - i : cc;
            const crosses = canPlace(letters, r, c, dir);
            if (crosses < 1) continue;
            const box = bounds(cells, letters.length, r, c, dir);
            const score = crosses * 10 - (box.w + box.h) - Math.abs(box.w - box.h) * 0.5;
            if (!best || score > best.score) best = { r, c, dir, score };
          }
        });
      }
      if (best) place(word, letters, best.r, best.c, best.dir);
      else bonus.push(word);
    });
    return { cells, placed, bonus };
  }

  function bounds(cells, extraLen, r, c, dir) {
    let minR = Infinity, minC = Infinity, maxR = -Infinity, maxC = -Infinity;
    const add = (rr, cc) => {
      minR = Math.min(minR, rr); maxR = Math.max(maxR, rr);
      minC = Math.min(minC, cc); maxC = Math.max(maxC, cc);
    };
    for (const k of cells.keys()) { const [rr, cc] = k.split(",").map(Number); add(rr, cc); }
    if (extraLen) {
      add(r, c);
      add(dir === "v" ? r + extraLen - 1 : r, dir === "h" ? c + extraLen - 1 : c);
    }
    return { minR, minC, w: maxC - minC + 1, h: maxR - minR + 1 };
  }

  // Bir nechta tartibda urinib, eng yaxshi natijani tanlaydi (deterministik).
  function generate(words, seed) {
    const rand = seededRandom(seed || 1);
    const sorted = [...words].sort((a, b) => split(b).length - split(a).length);
    let best = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      let order = sorted;
      if (attempt > 0) {
        const rest = sorted.slice(1);
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        order = [sorted[0], ...rest];
      }
      const res = tryLayout(order);
      const box = bounds(res.cells);
      const score = res.placed.length * 1000 - Math.max(box.w, box.h) * 10 - box.w * box.h * 0.1;
      if (!best || score > best.score) best = { ...res, box, score };
      if (res.bonus.length === 0 && attempt > 15) break;
    }
    const { minR, minC, w, h } = best.box;
    return {
      width: w,
      height: h,
      words: best.placed.map(p => ({ ...p, r: p.r - minR, c: p.c - minC })),
      bonus: best.bonus,
      cells: [...best.cells].map(([k, v]) => {
        const [r, c] = k.split(",").map(Number);
        return { r: r - minR, c: c - minC, ch: v.ch };
      })
    };
  }

  // G'ildirak uchun harflar: har bir harfning eng ko'p kerakli soni.
  function wheelLetters(words) {
    const need = {};
    words.forEach(w => {
      const cnt = {};
      split(w).forEach(ch => (cnt[ch] = (cnt[ch] || 0) + 1));
      for (const ch in cnt) need[ch] = Math.max(need[ch] || 0, cnt[ch]);
    });
    const out = [];
    for (const ch in need) for (let i = 0; i < need[ch]; i++) out.push(ch);
    return out;
  }

  const api = { generate, wheelLetters, split };
  if (typeof module !== "undefined") module.exports = api;
  else root.Layout = api;
})(this);
