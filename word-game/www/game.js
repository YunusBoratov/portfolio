(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const HINT_COST = 25, WIN_REWARD = 10, BONUS_REWARD = 5, AD_REWARD = 25, DAILY_PUZZLE_REWARD = 50;
  const DAILY_BONUS = [20, 30, 40, 50, 60, 80, 100];

  // ---------- Saqlash ----------
  const store = {
    load() {
      try { return JSON.parse(localStorage.getItem("wordwheel") || "{}"); } catch (e) { return {}; }
    },
    save() { localStorage.setItem("wordwheel", JSON.stringify(state)); }
  };
  const detected = (navigator.language || "en").slice(0, 2).toLowerCase();
  const state = Object.assign({
    lang: window.LEVELS[detected] ? detected : "en",
    coins: 100,
    sound: true,
    adsRemoved: false,
    progress: {},      // til -> daraja indeksi
    current: null,     // joriy daraja holati (topilgan so'zlar, ochilgan kataklar)
    dailyBonus: { last: null, streak: 0 },
    dailyPuzzle: {}    // til -> oxirgi yechilgan sana
  }, store.load());
  if (!window.LEVELS[state.lang]) state.lang = "en";

  const t = key => (window.I18N[state.lang] || window.I18N.en)[key];
  const levels = () => window.LEVELS[state.lang];
  const levelIndex = () => state.progress[state.lang] || 0;
  const levelWords = l => (Array.isArray(l) ? l : l.w);
  const levelExtra = l => (Array.isArray(l) ? [] : l.b || []);

  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d); };
  function hash(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
  }
  // Kun so'zi: o'rtacha va qiyin darajalardan sanaga bog'liq tanlov
  function dailyIndex() {
    const n = levels().length, from = Math.floor(n * 0.3);
    return from + (hash(dateKey() + state.lang) % (n - from));
  }

  // ---------- Ovoz ----------
  let audio;
  function beep(freq, dur, type, when) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      const t0 = audio.currentTime + (when || 0);
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.18, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(audio.destination);
      o.start(t0); o.stop(t0 + dur);
    } catch (e) { /* ovoz ishlamasa ham o'yin davom etadi */ }
  }
  const sfx = {
    tick: n => beep(440 + n * 60, 0.08, "triangle"),
    good: () => { beep(660, 0.12); beep(880, 0.18, "sine", 0.1); },
    bad: () => beep(160, 0.25, "sawtooth"),
    win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.25, "sine", i * 0.12)),
    coin: () => [988, 1319].forEach((f, i) => beep(f, 0.15, "square", i * 0.08))
  };
  const vibrate = ms => navigator.vibrate && navigator.vibrate(ms);

  // ---------- Ekranlar ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  }
  function updateCoins() {
    document.querySelectorAll(".coinCount").forEach(el => (el.textContent = state.coins));
  }
  function addCoins(n) { state.coins += n; store.save(); updateCoins(); sfx.coin(); }

  function renderHome() {
    document.documentElement.lang = state.lang;
    $("playLabel").textContent = t("play");
    $("langLabel").textContent = t("language");
    $("dailyLabel").textContent = t("dailyPuzzle");
    $("privacyLink").textContent = t("privacy");
    const doneToday = state.dailyPuzzle[state.lang] === dateKey();
    $("dailyState").textContent = doneToday ? "✓" : "+50 🪙";
    $("dailyBtn").classList.toggle("done", doneToday);
    $("playLevel").textContent = levelIndex() < levels().length ? `${t("level")} ${levelIndex() + 1}` : "✓";
    $("soundBtn").textContent = state.sound ? "🔊" : "🔇";
    updateCoins();
  }

  const sel = $("langSelect");
  Object.keys(window.LEVELS).forEach(code => {
    const o = document.createElement("option");
    o.value = code; o.textContent = window.I18N[code].name;
    sel.appendChild(o);
  });
  sel.value = state.lang;
  sel.onchange = () => { state.lang = sel.value; state.current = null; store.save(); renderHome(); };
  $("soundBtn").onclick = () => { state.sound = !state.sound; store.save(); renderHome(); };
  $("playBtn").onclick = () => {
    if (levelIndex() >= levels().length) { toast(t("done"), 2500); return; }
    show("game"); startLevel("main");
  };
  $("dailyBtn").onclick = () => {
    if (state.dailyPuzzle[state.lang] === dateKey()) { toast(t("dailyDone"), 2000); return; }
    show("game"); startLevel("daily");
  };
  $("privacyLink").onclick = e => {
    if (window.Ads.available) { e.preventDefault(); window.Ads.privacyOptions(); }
  };
  $("backBtn").onclick = goHome;
  function goHome() { $("winModal").classList.remove("show"); renderHome(); show("home"); }

  // ---------- Kunlik bonus ----------
  function checkDailyBonus() {
    const today = dateKey(), b = state.dailyBonus;
    if (b.last === today) return;
    const streak = b.last === yesterdayKey() ? b.streak + 1 : 1;
    const day = (streak - 1) % DAILY_BONUS.length;
    $("bonusTitle").textContent = t("dailyBonus");
    $("bonusDays").innerHTML = DAILY_BONUS.map((c, i) =>
      `<div class="bday${i < day ? " past" : ""}${i === day ? " today" : ""}"><small>${t("day")} ${i + 1}</small><b>${c}</b>🪙</div>`).join("");
    $("bonusClaim").textContent = t("claim") + " +" + DAILY_BONUS[day];
    $("bonusModal").classList.add("show");
    $("bonusClaim").onclick = () => {
      state.dailyBonus = { last: today, streak };
      addCoins(DAILY_BONUS[day]);
      $("bonusModal").classList.remove("show");
    };
  }

  // ---------- Daraja ----------
  let level; // { mode, idx, words, layout, letters, found:Set, opened:Set, bonus:Set }
  function startLevel(mode) {
    const idx = mode === "daily" ? dailyIndex() : levelIndex();
    const data = levels()[idx];
    const words = levelWords(data);
    const layout = window.Layout.generate(words, idx + 1);
    const key = mode === "daily" ? "daily:" + dateKey() : "main";
    let cur = state.current;
    if (!cur || cur.lang !== state.lang || cur.idx !== idx || cur.key !== key) {
      cur = state.current = { lang: state.lang, idx, key, found: [], opened: [], bonus: [] };
      store.save();
    }
    level = {
      mode, idx, words, layout,
      extra: layout.bonus.concat(levelExtra(data)),
      letters: shuffle(window.Layout.wheelLetters(words)),
      found: new Set(cur.found), opened: new Set(cur.opened), bonus: new Set(cur.bonus)
    };
    $("levelTitle").textContent = mode === "daily" ? "⭐ " + t("dailyPuzzle") : `${t("level")} ${idx + 1}`;
    $("hintBtn").setAttribute("aria-label", t("hint"));
    $("shuffleBtn").setAttribute("aria-label", t("shuffle"));
    renderGrid();
    renderWheel();
    updateCoins();
    updateAdButton();
  }

  function persist() {
    Object.assign(state.current, { found: [...level.found], opened: [...level.opened], bonus: [...level.bonus] });
    store.save();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- Krossvord panjarasi ----------
  const cellKey = (r, c) => r + "," + c;
  function wordCells(w) {
    return window.Layout.split(w.word).map((_, i) =>
      cellKey(w.r + (w.dir === "v" ? i : 0), w.c + (w.dir === "h" ? i : 0)));
  }
  function renderGrid() {
    const grid = $("grid"), wrap = $("gridWrap");
    const { width, height, cells } = level.layout;
    const avail = Math.min((wrap.clientWidth - 32) / width, (wrap.clientHeight - 16) / height);
    const size = Math.max(22, Math.min(64, Math.floor(avail)));
    const gap = Math.max(2, Math.round(size * 0.08));
    grid.style.width = width * size + "px";
    grid.style.height = height * size + "px";
    grid.innerHTML = "";
    cells.forEach(({ r, c, ch }) => {
      const d = document.createElement("div");
      const k = cellKey(r, c);
      d.className = "cell" + (level.opened.has(k) ? " open" : "");
      d.dataset.k = k;
      d.textContent = ch;
      Object.assign(d.style, {
        left: c * size + gap / 2 + "px", top: r * size + gap / 2 + "px",
        width: size - gap + "px", height: size - gap + "px",
        fontSize: size * (ch.length > 1 ? 0.42 : 0.55) + "px"
      });
      grid.appendChild(d);
    });
  }
  function openCells(keys, cls) {
    keys.forEach((k, i) => {
      const el = document.querySelector(`.cell[data-k="${k}"]`);
      if (!el) return;
      const wasOpen = level.opened.has(k);
      level.opened.add(k);
      setTimeout(() => {
        el.classList.add("open");
        if (cls) el.classList.add(cls);
        if (!wasOpen) el.classList.add("flash");
      }, i * 70);
    });
  }
  function syncFoundByCells() {
    // Yordam orqali to'liq ochilgan so'zlar ham topilgan hisoblanadi
    level.layout.words.forEach(w => {
      if (!level.found.has(w.word) && wordCells(w).every(k => level.opened.has(k))) level.found.add(w.word);
    });
  }

  // ---------- Harflar g'ildiragi ----------
  const wheel = $("wheel"), lines = $("lines");
  let letterEls = [], path = [], dragging = false, pointer = null;

  function renderWheel() {
    wheel.querySelectorAll(".letter").forEach(e => e.remove());
    const n = level.letters.length;
    const radius = n <= 3 ? 30 : n <= 5 ? 33 : 35; // foizda
    const fontSize = wheel.clientWidth * (n > 6 ? 0.12 : 0.14);
    letterEls = level.letters.map((ch, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const el = document.createElement("div");
      el.className = "letter";
      el.textContent = ch;
      el.style.left = 50 + Math.cos(a) * radius + "%";
      el.style.top = 50 + Math.sin(a) * radius + "%";
      el.style.fontSize = fontSize * (ch.length > 1 ? 0.8 : 1) + "px";
      el.style.width = n > 6 ? "20%" : "23%";
      wheel.appendChild(el);
      return el;
    });
    resetPath();
  }

  function centerOf(el) {
    const wr = wheel.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - wr.left, y: r.top + r.height / 2 - wr.top };
  }
  function hit(x, y) {
    for (let i = 0; i < letterEls.length; i++) {
      const r = letterEls[i].getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (Math.hypot(x - cx, y - cy) < r.width * 0.5) return i;
    }
    return -1;
  }
  function drawLines() {
    const pts = path.map(i => centerOf(letterEls[i]));
    if (dragging && pointer && pts.length) {
      const wr = wheel.getBoundingClientRect();
      pts.push({ x: pointer.x - wr.left, y: pointer.y - wr.top });
    }
    lines.innerHTML = pts.length > 1
      ? `<polyline points="${pts.map(p => p.x + "," + p.y).join(" ")}"/>` : "";
    letterEls.forEach((el, i) => el.classList.toggle("sel", path.includes(i)));
    const prev = $("preview");
    prev.className = "";
    prev.innerHTML = path.map(i => `<span>${level.letters[i]}</span>`).join("");
  }
  function resetPath() { path = []; dragging = false; pointer = null; drawLines(); }

  function addIndex(i) {
    if (i < 0) return;
    if (path.length >= 2 && path[path.length - 2] === i) { path.pop(); sfx.tick(path.length); return; }
    if (path.includes(i)) return;
    path.push(i);
    sfx.tick(path.length);
  }

  wheel.addEventListener("pointerdown", e => {
    const i = hit(e.clientX, e.clientY);
    if (i < 0) return;
    wheel.setPointerCapture(e.pointerId);
    dragging = true; path = []; pointer = { x: e.clientX, y: e.clientY };
    addIndex(i); drawLines();
  });
  wheel.addEventListener("pointermove", e => {
    if (!dragging) return;
    pointer = { x: e.clientX, y: e.clientY };
    addIndex(hit(e.clientX, e.clientY));
    drawLines();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    const word = path.map(i => level.letters[i]).join("");
    drawLines();
    submit(word);
  };
  wheel.addEventListener("pointerup", end);
  wheel.addEventListener("pointercancel", end);

  // ---------- So'zni tekshirish ----------
  function feedback(kind, msg) {
    const prev = $("preview");
    prev.classList.add(kind === "good" ? "good" : "shake");
    if (msg) toast(msg);
    setTimeout(() => { if (!dragging) { path = []; drawLines(); } }, kind === "good" ? 450 : 400);
  }
  function submit(word) {
    if (path.length < 2) { path = []; drawLines(); return; }
    const target = level.layout.words.find(w => w.word === word);
    if (target) {
      if (level.found.has(word)) { sfx.bad(); feedback("bad", t("already")); return; }
      level.found.add(word);
      openCells(wordCells(target));
      sfx.good(); vibrate(20);
      feedback("good");
      persist();
      checkWin();
      return;
    }
    if (level.extra.includes(word)) {
      if (level.bonus.has(word)) { feedback("bad", t("already")); return; }
      level.bonus.add(word);
      addCoins(BONUS_REWARD);
      feedback("good", t("bonus"));
      persist();
      return;
    }
    sfx.bad(); vibrate([30, 40, 30]);
    feedback("bad", path.length > 2 ? t("wrong") : null);
  }

  function checkWin() {
    if (level.found.size < level.layout.words.length) return;
    let reward;
    if (level.mode === "daily") {
      reward = DAILY_PUZZLE_REWARD;
      state.dailyPuzzle[state.lang] = dateKey();
    } else {
      reward = WIN_REWARD;
      state.progress[state.lang] = levelIndex() + 1;
    }
    state.coins += reward;
    state.current = null;
    store.save();
    setTimeout(() => {
      sfx.win(); vibrate(60);
      const g = t("great");
      $("winTitle").textContent = g[Math.floor(Math.random() * g.length)];
      $("winReward").textContent = "🪙 " + t(level.mode === "daily" ? "dailyReward" : "reward");
      const more = level.mode === "main" && levelIndex() < levels().length;
      $("nextBtn").textContent = more ? t("next") : "✓";
      $("winModal").classList.add("show");
      updateCoins();
    }, 700);
  }
  $("nextBtn").onclick = async () => {
    $("winModal").classList.remove("show");
    if (level.mode === "main") await window.Ads.maybeInterstitial(levelIndex(), state.adsRemoved);
    if (level.mode === "main" && levelIndex() < levels().length) startLevel("main");
    else { goHome(); if (level.mode === "main") toast(t("done"), 3000); }
  };

  // ---------- Tugmalar ----------
  $("shuffleBtn").onclick = () => {
    level.letters = shuffle(level.letters);
    renderWheel();
  };
  $("hintBtn").onclick = () => {
    if (state.coins < HINT_COST) {
      sfx.bad();
      if (window.Ads.rewardedReady) askAd(); else toast(t("noCoins"));
      return;
    }
    const closed = level.layout.words
      .filter(w => !level.found.has(w.word))
      .flatMap(wordCells)
      .filter(k => !level.opened.has(k));
    if (!closed.length) return;
    state.coins -= HINT_COST; updateCoins();
    openCells([closed[0]], "hinted");
    sfx.tick(3);
    syncFoundByCells();
    persist();
    checkWin();
  };

  // ---------- Reklama ko'rib tanga olish ----------
  function updateAdButton() { $("adBtn").hidden = !window.Ads.rewardedReady; }
  window.Ads.onChange(updateAdButton);
  function askAd() {
    $("adText").textContent = t("watchAd");
    $("adModal").classList.add("show");
  }
  $("adBtn").onclick = askAd;
  $("adNo").onclick = () => $("adModal").classList.remove("show");
  $("adYes").onclick = async () => {
    $("adModal").classList.remove("show");
    if (await window.Ads.showRewarded()) { addCoins(AD_REWARD); toast(t("adThanks")); }
  };

  let toastTimer;
  function toast(msg, ms) {
    const el = $("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), ms || 1200);
  }

  window.addEventListener("resize", () => { if (level && $("game").classList.contains("active")) { renderGrid(); renderWheel(); } });

  // Android "orqaga" tugmasi: o'yindan bosh ekranga, bosh ekrandan chiqish
  const AppPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppPlugin) {
    AppPlugin.addListener("backButton", () => {
      const modal = document.querySelector(".modal.show");
      if (modal && modal.id !== "winModal") modal.classList.remove("show");
      else if ($("game").classList.contains("active")) goHome();
      else AppPlugin.exitApp();
    });
  }

  renderHome();
  checkDailyBonus();
  window.Ads.init();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !window.Capacitor) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
