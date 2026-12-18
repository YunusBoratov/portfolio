(function () {
  "use strict";

  // ---------- Sozlamalar ----------
  const TIME = 60;          // har bir savol uchun soniya
  const AD_EVERY = 7;       // har 7 ta savoldan keyin majburiy reklama
  const AD_MIN_GAP = 120;   // ikki majburiy reklama orasida kamida shuncha soniya
  const FREE_START = 10;    // yangi o'yinchi uchun dastlabki reklamasiz savollar
  const REWARD = 10;        // to'g'ri javob uchun tanga
  const HINT_COST = 25;     // bitta harf ochish narxi
  const SKIP_COST = 60;     // savolni o'tkazib yuborish narxi
  const GIFT = 30;          // reklama ko'rib olinadigan tanga
  const MIN_GAP = 30;       // bir turdagi savollar orasidagi eng kam masofa
  const ORDER_V = 2;        // tartiblash qoidasi versiyasi
  const KEY = "boshqotirma_v1";
  const POOL = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "X", "Y", "Z", "O'", "G'"];

  const Q = window.QUESTIONS;
  const tok = window.QTOKENS;
  const byId = new Map(Q.map((q) => [q.id, q]));
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  // ---------- Holat ----------
  function fresh() { return { coins: 100, solved: 0, favs: [], order: null, idx: 0, since: 0, cur: null, pendingAd: false, played: 0, lastAd: 0 }; }
  function load() {
    try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return fresh(); }
  }
  let S = load();
  // Bazadan o'chirilgan savollarni saqlangan o'yindan olib tashlash
  if (S.order) {
    const before = S.order.slice(0, S.idx).filter((id) => byId.has(id)).length;
    S.order = S.order.filter((id) => byId.has(id));
    S.idx = Math.min(before, S.order.length);
  }
  if (S.cur && !byId.has(S.cur.id)) S.cur = null;
  // Eski qoida bilan tuzilgan o'yin: o'tilgan qismi qoladi, qolgani yangi qoida bo'yicha tartiblanadi
  if (S.order && S.orderV !== ORDER_V) {
    const keepN = S.idx + (S.cur && S.cur.id === S.order[S.idx] ? 1 : 0);
    const head = S.order.slice(0, keepN);
    S.order = head.concat(buildOrder(S.order.slice(keepN), head));
    S.orderV = ORDER_V;
  }
  if (S.cur && S.cur.id !== (S.order || [])[S.idx]) S.cur = null;
  S.favs = (S.favs || []).filter((id) => byId.has(id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Tartib: bir turdagi savollar orasida kamida MIN_GAP ta boshqa savol bo'ladi,
  // shu shart ichida esa eng past darajadagi savol tanlanadi (osondan qiyinga).
  // history — allaqachon o'tilgan savollar (davom etayotgan o'yin uchun).
  function buildOrder(ids, history) {
    const kind = window.QKIND;
    let rest = shuffle((ids || Q.map((q) => q.id)).map((id) => byId.get(id)).filter(Boolean));
    const past = (history || []).map((id) => byId.get(id)).filter(Boolean);
    const last = {};
    past.forEach((q, i) => (last[kind(q)] = i));
    const out = [];
    while (rest.length) {
      const t = past.length + out.length;
      const gap = (q) => (last[kind(q)] === undefined ? Infinity : t - last[kind(q)]);
      const minL = Math.min(...rest.map((q) => q.lvl));
      let c = [];
      for (const w of [2, 4, 99]) {
        c = rest.filter((q) => gap(q) >= MIN_GAP && q.lvl <= minL + w);
        if (c.length) break;
      }
      if (!c.length) {
        // Takrorlanish muqarrar bo'lsa — eng uzoq vaqt oldin chiqqan turni olamiz
        const m = Math.max(...rest.map(gap));
        c = rest.filter((q) => gap(q) === m);
      }
      const lo = Math.min(...c.map((q) => q.lvl));
      c = c.filter((q) => q.lvl === lo);
      const q = c[Math.floor(Math.random() * c.length)];
      rest.splice(rest.indexOf(q), 1);
      last[kind(q)] = t;
      out.push(q.id);
    }
    return out;
  }

  // ---------- Ekranlar ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }

  function goHome() {
    stopTimer();
    closeModal();
    save();
    $("stSolved").textContent = S.solved;
    $("stCoins").textContent = S.coins;
    $("stTotal").textContent = Q.length;
    $("btnContinue").hidden = !S.order;
    show("home");
  }

  function startNew() {
    S.order = buildOrder();
    S.orderV = ORDER_V;
    S.idx = 0;
    S.since = 0;
    S.cur = null;
    S.pendingAd = false;
    save();
    openGame();
  }

  async function openGame() {
    show("game");
    if (S.pendingAd) await runForcedAd();
    loadCurrent();
  }

  // ---------- Savol ----------
  const cur = () => S.cur;
  const curQ = () => byId.get(S.cur.id);
  const answerTokens = () => tok(curQ().a);

  function makeTiles(ans) {
    const total = ans.length <= 12 ? 16 : 24;
    const tiles = ans.slice();
    while (tiles.length < total) tiles.push(POOL[Math.floor(Math.random() * POOL.length)]);
    return shuffle(tiles);
  }

  function loadCurrent() {
    while (S.idx < S.order.length && !byId.has(S.order[S.idx])) S.idx++;
    if (S.idx >= S.order.length) return finished();
    const q = byId.get(S.order[S.idx]);
    if (!S.cur || S.cur.id !== q.id) {
      S.cur = { id: q.id, tiles: q.num ? null : makeTiles(tok(q.a)), typed: [], locked: 0, left: TIME, timedOut: false };
      save();
    }
    render();
    if (S.cur.timedOut) timeUp();
    else startTimer();
  }

  function render() {
    const q = curQ();
    $("coins").textContent = S.coins;
    $("qNum").textContent = S.idx + 1;
    $("qTotal").textContent = S.order.length;
    $("qCat").textContent = q.cat;
    $("qLvl").textContent = q.lvl + "-daraja";
    const qt = $("qText");
    qt.textContent = q.q;
    qt.classList.toggle("long", q.q.length > 130);
    $("btnFav").classList.toggle("fav-on", S.favs.includes(q.id));
    $("card").classList.remove("shake");
    renderSlots();
    renderKeys();
    updateTimer();
  }

  function renderSlots(state) {
    const ans = answerTokens();
    const c = cur();
    const el = $("slots");
    el.className = "slots" + (ans.length > 7 ? " small" : "") + (state ? " " + state : "");
    el.innerHTML = ans.map((_, i) => {
      const t = c.typed[i];
      const cls = "slot" + (t ? " filled" : "") + (i < c.locked ? " locked" : "");
      return `<span class="${cls}">${t ? esc(t.t) : ""}</span>`;
    }).join("");
    $("btnOk").classList.toggle("ready", c.typed.length === ans.length);
  }

  function renderKeys() {
    const c = cur();
    const el = $("keys");
    if (!c.tiles) {
      el.className = "keys num";
      el.innerHTML = "1234567890".split("").map((d) => `<button class="key" data-d="${d}">${d}</button>`).join("");
      return;
    }
    const used = new Set(c.typed.map((t) => t.k));
    el.className = "keys" + (c.tiles.length > 16 ? " dense" : "");
    el.innerHTML = c.tiles.map((t, i) => `<button class="key${used.has(i) ? " used" : ""}" data-k="${i}">${esc(t)}</button>`).join("");
  }

  function typeToken(t, k) {
    const c = cur();
    if (!c || c.timedOut || c.typed.length >= answerTokens().length) return;
    c.typed.push({ t, k });
    vibrate(8);
    renderSlots();
    if (k >= 0) {
      const b = $("keys").querySelector(`[data-k="${k}"]`);
      if (b) b.classList.add("used");
    }
    save();
  }

  function backspace() {
    const c = cur();
    if (!c || c.typed.length <= c.locked) return;
    const t = c.typed.pop();
    if (t.k >= 0) {
      const b = $("keys").querySelector(`[data-k="${t.k}"]`);
      if (b) b.classList.remove("used");
    }
    renderSlots();
    save();
  }

  function clearTyped() {
    const c = cur();
    c.typed = c.typed.slice(0, c.locked);
    renderSlots();
    renderKeys();
  }

  function check() {
    const c = cur();
    const ans = answerTokens();
    if (c.timedOut) return;
    if (c.typed.length < ans.length) {
      const s = $("slots");
      s.classList.remove("wrong");
      void s.offsetWidth;
      renderSlots("wrong");
      setTimeout(() => renderSlots(), 350);
      return;
    }
    if (c.typed.map((t) => t.t).join("") === ans.join("")) return correct();
    vibrate([40, 60, 40]);
    const card = $("card");
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    renderSlots("wrong");
    setTimeout(() => { clearTyped(); save(); }, 550);
  }

  function correct() {
    stopTimer();
    vibrate(30);
    renderSlots("right");
    const q = curQ();
    S.coins += REWARD;
    S.solved++;
    advance();
    bumpCoins();
    setTimeout(() => {
      modal(`
        <div class="emoji">🎉</div>
        <h2>To'g'ri!</h2>
        <div class="answer-box">${esc(q.a)}</div>
        ${q.e ? `<div class="explain">${esc(q.e)}</div>` : ""}
        <p>+${REWARD} tanga</p>
        <div class="btns"><button class="btn primary big" data-act="next">${S.pendingAd ? "Keyingi savol · reklama" : "Keyingi savol →"}</button></div>
      `, { next: () => { closeModal(); next(); } });
    }, 350);
  }

  // Keyingi savolga o'tish (holat darhol saqlanadi — sahifani yangilab reklamadan qochib bo'lmaydi)
  function advance() {
    S.idx++;
    S.cur = null;
    S.since++;
    S.played = (S.played || 0) + 1;
    const gapOk = Date.now() - (S.lastAd || 0) >= AD_MIN_GAP * 1000;
    if (S.played >= FREE_START && S.since >= AD_EVERY && gapOk) S.pendingAd = true;
    save();
  }

  async function next() {
    if (S.pendingAd) await runForcedAd();
    loadCurrent();
  }

  // Majburiy reklama ko'rildi: hisob noldan, keyingisi kamida AD_MIN_GAP soniyadan keyin
  function adSeen() {
    S.since = 0;
    S.lastAd = Date.now();
    save();
  }

  async function runForcedAd() {
    stopTimer();
    await Ads.show("interstitial");
    adSeen();
    S.pendingAd = false;
    save();
  }

  function finished() {
    stopTimer();
    modal(`
      <div class="emoji">🏆</div>
      <h2>Barakalla!</h2>
      <p>Siz barcha ${S.order.length} ta savoldan o'tdingiz. Yangi o'yinda savollar qaytadan aralashtiriladi.</p>
      <div class="btns">
        <button class="btn primary big" data-act="again">Yangi o'yin</button>
        <button class="btn" data-act="home">Bosh menyu</button>
      </div>
    `, { again: () => { closeModal(); startNew(); }, home: goHome });
  }

  // ---------- Taymer ----------
  let timer = null, last = 0, saveTick = 0;
  const isPaused = () => !$("modal").hidden || !$("ad").hidden || document.hidden;

  function startTimer() {
    stopTimer();
    last = Date.now();
    timer = setInterval(tick, 250);
    updateTimer();
  }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }

  function tick() {
    const now = Date.now();
    const c = cur();
    if (!c || isPaused()) { last = now; return; }
    c.left -= (now - last) / 1000;
    last = now;
    if (c.left <= 0) {
      c.left = 0;
      stopTimer();
      updateTimer();
      timeUp();
      return;
    }
    updateTimer();
    if (++saveTick % 8 === 0) save();
  }

  function updateTimer() {
    const c = cur();
    if (!c) return;
    const left = Math.max(0, c.left);
    $("timerFill").style.width = (left / TIME) * 100 + "%";
    const sec = Math.ceil(left);
    $("clock").textContent = sec;
    const warn = left <= 10;
    $("clock").classList.toggle("warn", warn);
    document.querySelector(".timer").classList.toggle("warn", warn);
  }

  function timeUp() {
    const c = cur();
    c.timedOut = true;
    c.left = 0;
    save();
    updateTimer();
    vibrate([80, 60, 80]);
    modal(`
      <div class="emoji">⏰</div>
      <h2>Vaqt tugadi!</h2>
      <p>Davom etish uchun qisqa reklamani ko'ring. Shundan so'ng vaqt yana ${TIME} soniyaga tiklanadi.</p>
      <div class="btns">
        <button class="btn primary big" data-act="ad">▶ Reklama ko'rib davom etish</button>
        <button class="btn ghost" data-act="home">Bosh menyu</button>
      </div>
    `, {
      ad: async () => {
        closeModal();
        await Ads.show("rewarded");
        adSeen();
        c.timedOut = false;
        c.left = TIME;
        save();
        updateTimer();
        startTimer();
      },
      home: goHome,
    }, true);
  }

  // ---------- Yordam, sovg'a, sevimli, ulashish ----------
  function coinTag(n) { return `<small><span class="coin"></span>${n}</small>`; }

  function openHint() {
    const c = cur();
    if (!c || c.timedOut) return;
    const ans = answerTokens();
    const canReveal = c.locked < ans.length - 1 && S.coins >= HINT_COST;
    const canSkip = S.coins >= SKIP_COST;
    modal(`
      <div class="emoji">💡</div>
      <h2>Yordam</h2>
      <p>Sizda ${S.coins} ta tanga bor.</p>
      <div class="btns">
        <button class="btn opt" data-act="reveal" ${canReveal ? "" : "disabled style='opacity:.45'"}><span>Bitta harfni ochish</span>${coinTag(HINT_COST)}</button>
        <button class="btn opt" data-act="skip" ${canSkip ? "" : "disabled style='opacity:.45'"}><span>Savolni o'tkazib yuborish</span>${coinTag(SKIP_COST)}</button>
        <button class="btn opt mint" data-act="gift"><span>Reklama ko'rib tanga olish</span><small style="color:#062b1f">+${GIFT}</small></button>
        <button class="btn ghost" data-act="close">Yopish</button>
      </div>
    `, {
      reveal: () => { closeModal(); reveal(); },
      skip: () => { closeModal(); skip(); },
      gift: () => { closeModal(); gift(); },
      close: closeModal,
    });
  }

  function reveal() {
    const c = cur();
    const ans = answerTokens();
    if (c.locked >= ans.length - 1 || S.coins < HINT_COST) return;
    S.coins -= HINT_COST;
    c.typed = c.typed.slice(0, c.locked);
    const t = ans[c.locked];
    let k = -1;
    if (c.tiles) {
      const used = new Set(c.typed.map((x) => x.k));
      k = c.tiles.findIndex((x, i) => x === t && !used.has(i));
    }
    c.typed.push({ t, k });
    c.locked++;
    save();
    $("coins").textContent = S.coins;
    renderSlots();
    renderKeys();
  }

  function skip() {
    if (S.coins < SKIP_COST) return;
    const q = curQ();
    stopTimer();
    S.coins -= SKIP_COST;
    advance();
    $("coins").textContent = S.coins;
    modal(`
      <div class="emoji">⏭️</div>
      <h2>Javob</h2>
      <div class="answer-box">${esc(q.a)}</div>
      ${q.e ? `<div class="explain">${esc(q.e)}</div>` : ""}
      <div class="btns"><button class="btn primary big" data-act="next">${S.pendingAd ? "Keyingi savol · reklama" : "Keyingi savol →"}</button></div>
    `, { next: () => { closeModal(); next(); } });
  }

  async function gift() {
    const shown = await Ads.show("rewarded");
    if (!shown) { toast("Reklama hozir yo'q — internetni tekshirib, keyinroq urining"); return; }
    S.lastAd = Date.now();
    S.coins += GIFT;
    save();
    $("coins").textContent = S.coins;
    bumpCoins();
    toast(`+${GIFT} tanga!`);
  }

  function bumpCoins() {
    const p = $("coinsPill");
    $("coins").textContent = S.coins;
    p.classList.remove("bump");
    void p.offsetWidth;
    p.classList.add("bump");
  }

  function toggleFav() {
    const id = cur().id;
    const i = S.favs.indexOf(id);
    if (i >= 0) S.favs.splice(i, 1); else S.favs.push(id);
    save();
    $("btnFav").classList.toggle("fav-on", i < 0);
    toast(i < 0 ? "Sevimlilarga qo'shildi" : "Sevimlilardan olib tashlandi");
  }

  async function share() {
    const q = curQ();
    const text = `🧠 Boshqotirma\n\n${q.q}\n\nJavobini topa olasizmi?`;
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast("Nusxa olindi — do'stingizga yuboring!");
    } catch (e) { toast("Ulashib bo'lmadi"); }
  }

  function showFavs() {
    const passed = new Set(S.order ? S.order.slice(0, S.idx) : []);
    const items = S.favs.map((id) => byId.get(id)).filter(Boolean);
    const list = items.length
      ? items.map((q) => `<div class="fav-item">${esc(q.q)}<b>${passed.has(q.id) ? "Javob: " + esc(q.a) : "Javob: hali yechilmagan"}</b></div>`).join("")
      : `<p>Hozircha bo'sh. O'yin davomida ♥ tugmasini bosing.</p>`;
    modal(`<h2>♥ Sevimlilar</h2><div class="fav-list">${list}</div><div class="btns"><button class="btn" data-act="close">Yopish</button></div>`, { close: closeModal });
  }

  function showRules() {
    modal(`
      <div class="emoji">📜</div>
      <h2>Qoidalar</h2>
      <ul class="rules">
        <li>Jami ${Q.length} ta savol: topishmoq, mantiq, IQ, ketma-ketlik va hisob.</li>
        <li>Savollar osondan boshlanib, 10-darajagacha qiyinlashadi. Har yangi o'yinda tartib aralashtiriladi.</li>
        <li>Bir xil turdagi savollar (masalan, yosh yoki tanga masalalari) ketma-ket chiqmaydi: bir turdagi savol kamida ${MIN_GAP} ta boshqa savoldan keyin qaytadi.</li>
        <li>Har bir savolga ${TIME} soniya beriladi. Vaqt tugasa, davom etish uchun reklama ko'riladi.</li>
        <li>Dastlabki ${FREE_START} ta savol reklamasiz. Keyin har ${AD_EVERY} ta savoldan so'ng qisqa reklama chiqadi (ikki reklama orasida kamida ${AD_MIN_GAP / 60} daqiqa).</li>
        <li>To'g'ri javob: +${REWARD} tanga. 💡 orqali harf ochish (${HINT_COST}) yoki savolni o'tkazish (${SKIP_COST}).</li>
        <li>🎁 sovg'a qutisi — reklama ko'rib +${GIFT} tanga.</li>
      </ul>
      <div class="btns"><button class="btn primary big" data-act="close">Tushunarli</button></div>
    `, { close: closeModal });
  }

  // ---------- Modal va xabar ----------
  let modalState = null;
  function modal(html, actions, locked) {
    modalState = { actions, locked };
    const m = $("modal");
    $("sheet").innerHTML = html;
    m.hidden = false;
    m.onclick = (e) => {
      const b = e.target.closest("[data-act]");
      if (b && !b.disabled && actions[b.dataset.act]) return actions[b.dataset.act]();
      if (e.target === m && !locked && actions.close) actions.close();
    };
  }
  function closeModal() { modalState = null; $("modal").hidden = true; $("sheet").innerHTML = ""; }

  // Android "Orqaga" tugmasi: oyna → yopiladi, o'yin → bosh menyu, bosh menyu → ilovadan chiqish
  function onBack(exitApp) {
    if (!$("ad").hidden) return; // reklama paytida ishlamaydi
    if (!$("modal").hidden && modalState) {
      const a = modalState.actions;
      if (!modalState.locked && a.close) return a.close();
      if (a.home) return a.home();
      return; // majburiy oyna (masalan, "Keyingi savol") — tugmani bosish kerak
    }
    if ($("game").classList.contains("active")) return goHome();
    exitApp();
  }
  const capApp = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.capacitorExports
    ? window.capacitorExports.registerPlugin("App") : null;
  if (capApp) capApp.addListener("backButton", () => onBack(() => { save(); capApp.exitApp(); }));

  let toastEl = null, toastT = 0;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.style.cssText = "position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:50;background:#2a1b52;border:1px solid rgba(255,255,255,.15);padding:10px 16px;border-radius:12px;font-weight:700;transition:opacity .3s;pointer-events:none";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.style.opacity = "1";
    clearTimeout(toastT);
    toastT = setTimeout(() => (toastEl.style.opacity = "0"), 1600);
  }

  // ---------- Hodisalar ----------
  $("keys").addEventListener("click", (e) => {
    const b = e.target.closest(".key");
    if (!b) return;
    if (b.dataset.d !== undefined) typeToken(b.dataset.d, -1);
    else if (!b.classList.contains("used")) typeToken(cur().tiles[+b.dataset.k], +b.dataset.k);
  });
  $("btnBack").onclick = backspace;
  $("btnOk").onclick = check;
  $("btnHint").onclick = openHint;
  $("btnGift").onclick = () => { if (!cur() || cur().timedOut) return; gift(); };
  $("coinsPill").onclick = $("btnGift").onclick;
  $("btnFav").onclick = toggleFav;
  $("btnShare").onclick = share;
  $("btnHome").onclick = goHome;
  $("btnContinue").onclick = openGame;
  $("btnNew").onclick = () => {
    if (!S.order) return startNew();
    modal(`
      <h2>Yangi o'yin?</h2>
      <p>Savollar qaytadan aralashtiriladi va 1-savoldan boshlanadi. Tangalaringiz saqlanib qoladi.</p>
      <div class="btns">
        <button class="btn primary big" data-act="yes">Boshlash</button>
        <button class="btn ghost" data-act="close">Bekor qilish</button>
      </div>
    `, { yes: () => { closeModal(); startNew(); }, close: closeModal });
  };
  $("btnFavs").onclick = showFavs;
  $("btnRules").onclick = showRules;

  // Kompyuterda klaviaturadan yozish
  document.addEventListener("keydown", (e) => {
    if (!$("game").classList.contains("active") || isPaused() || !cur()) return;
    if (e.key === "Backspace") return backspace();
    if (e.key === "Enter") return check();
    const k = e.key.toUpperCase();
    const c = cur();
    if (!c.tiles) { if (/^\d$/.test(k)) typeToken(k, -1); return; }
    const used = new Set(c.typed.map((t) => t.k));
    const i = c.tiles.findIndex((t, j) => t === k && !used.has(j));
    if (i >= 0) typeToken(c.tiles[i], i);
  });

  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  // ---------- Ishga tushirish ----------
  Ads.init();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  goHome();
})();
