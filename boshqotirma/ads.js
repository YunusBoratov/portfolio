/* Reklama moduli.
 *
 * Brauzerda: 5 soniyalik namunaviy (demo) reklama ko'rsatiladi.
 * Android ilovada (boshqotirma-android, Capacitor + @capacitor-community/admob): haqiqiy AdMob reklamasi.
 *
 * AdMob ID'lari: ADMOB.ids ga o'z reklama bloklaringizni yozing va ADMOB.test = false qiling.
 * Ilova ID'si (ca-app-pub-...~...) esa boshqotirma-android/android/app/src/main/res/values/strings.xml da.
 */
(function () {
  "use strict";

  const ADMOB = {
    test: true, // true — Google test reklamalari. Play Market'ga chiqarishdan oldin false qiling!
    ids: {
      banner: "ca-app-pub-3940256099942544/9214589741",
      interstitial: "ca-app-pub-3940256099942544/1033173712",
      rewarded: "ca-app-pub-3940256099942544/5224354917",
    },
  };
  const DEMO_SECONDS = 5;

  const cap = window.Capacitor;
  const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const AdMob = isNative && window.capacitorExports ? window.capacitorExports.registerPlugin("AdMob") : null;
  let ready = false;

  async function initAdMob() {
    if (!AdMob) return;
    try {
      // GDPR (Yevropa) foydalanuvchilari uchun rozilik oynasi — kerak bo'lsagina chiqadi
      try {
        const info = await AdMob.requestConsentInfo();
        if (info.status === "REQUIRED" && info.isConsentFormAvailable) await AdMob.showConsentForm();
      } catch (e) { /* rozilik so'rovi ishlamasa ham davom etamiz */ }
      await AdMob.initialize({ initializeForTesting: ADMOB.test });
      ready = true;
      const b = document.getElementById("banner");
      if (b) b.style.visibility = "hidden"; // joy banner uchun qoladi
      AdMob.addListener("bannerAdSizeChanged", (s) => {
        if (b && s && s.height) b.style.height = s.height + "px";
      });
      preload("interstitial");
      preload("rewarded");
      await AdMob.showBanner({ adId: ADMOB.ids.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: ADMOB.test });
    } catch (e) {
      ready = !!AdMob;
    }
  }

  // ---------- Oldindan yuklash ----------
  // Keyingi reklama doim tayyor turadi: ko'rsatish kerak bo'lganda kutish bo'lmaydi va reklama tushib qolmaydi.
  const slot = { interstitial: null, rewarded: null }; // null | Promise (yuklanmoqda / yuklangan)
  const loaded = { interstitial: false, rewarded: false };

  function preload(kind) {
    if (!AdMob || slot[kind]) return slot[kind];
    const rewarded = kind === "rewarded";
    const opts = { adId: rewarded ? ADMOB.ids.rewarded : ADMOB.ids.interstitial, isTesting: ADMOB.test };
    slot[kind] = (rewarded ? AdMob.prepareRewardVideoAd(opts) : AdMob.prepareInterstitial(opts))
      .then(() => { loaded[kind] = true; return true; })
      .catch(() => {
        // yuklanmadi (internet yo'q yoki reklama topilmadi) — 30 soniyadan keyin qayta urinamiz
        slot[kind] = null;
        loaded[kind] = false;
        setTimeout(() => preload(kind), 30000);
        return false;
      });
    return slot[kind];
  }

  // Reklama yopilguncha kutadi. Yuklanmasa yoki xato bo'lsa — o'yinchi qotib qolmasligi uchun darhol davom etadi.
  function showNative(kind) {
    const rewarded = kind === "rewarded";
    const ev = rewarded
      ? { done: "onRewardedVideoAdDismissed", fail: "onRewardedVideoAdFailedToShow" }
      : { done: "interstitialAdDismissed", fail: "interstitialAdFailedToShow" };
    return new Promise(async (resolve) => {
      const handles = [];
      let finished = false;
      const finish = (shown) => {
        if (finished) return;
        finished = true;
        handles.forEach((h) => h && h.remove && h.remove());
        slot[kind] = null;
        loaded[kind] = false;
        preload(kind); // keyingisini tayyorlab qo'yamiz
        resolve(shown === true);
      };
      try {
        // Reklama hali yuklanmagan bo'lsa ko'pi bilan 8 soniya kutamiz
        const ok = loaded[kind] || (await Promise.race([preload(kind), new Promise((r) => setTimeout(() => r(false), 8000))]));
        if (!ok) return finish(false);
        handles.push(await AdMob.addListener(ev.done, () => finish(true)));
        handles.push(await AdMob.addListener(ev.fail, () => finish(false)));
        if (rewarded) await AdMob.showRewardVideoAd();
        else await AdMob.showInterstitial();
      } catch (e) {
        finish(false);
      }
    });
  }

  const DEMOS = [
    { e: "🧠", t: "Miyangizni charxlang", d: "Har kuni 10 daqiqa mantiqiy masala — xotira va diqqat uchun eng yaxshi mashq.", c: "Batafsil" },
    { e: "📚", t: "Kitob o'qing", d: "Bir oyda 4 ta kitob — bir yilda 48 ta yangi dunyo.", c: "Boshlash" },
    { e: "🚀", t: "Sizning reklamangiz shu yerda", d: "Bu joyda AdMob reklamasi ko'rsatiladi.", c: "Bilish" },
    { e: "🎯", t: "Maqsad sari", d: "Kichik qadamlar katta natijaga olib keladi.", c: "Davom" },
  ];

  function showDemo() {
    return new Promise((resolve) => {
      const el = document.getElementById("ad");
      const body = document.getElementById("adBody");
      const close = document.getElementById("adClose");
      const bar = document.getElementById("adBar");
      const d = DEMOS[Math.floor(Math.random() * DEMOS.length)];
      body.innerHTML = `<div class="ad-demo"><div class="big-emoji">${d.e}</div><h3>${d.t}</h3><p>${d.d}</p><span class="cta">${d.c}</span></div>`;
      el.hidden = false;
      close.disabled = true;
      let left = DEMO_SECONDS;
      close.textContent = left;
      bar.style.transition = "none";
      bar.style.width = "0";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bar.style.transition = `width ${DEMO_SECONDS}s linear`;
        bar.style.width = "100%";
      }));
      const iv = setInterval(() => {
        left--;
        if (left > 0) { close.textContent = left; return; }
        clearInterval(iv);
        close.disabled = false;
        close.textContent = "✕";
      }, 1000);
      close.onclick = () => {
        if (close.disabled) return;
        close.onclick = null;
        el.hidden = true;
        resolve(true);
      };
    });
  }

  // Native reklama ko'rsatilayotganda taymer to'xtashi uchun #ad qatlami ham ochiq turadi
  async function withOverlay(fn) {
    const el = document.getElementById("ad");
    const body = document.getElementById("adBody");
    const close = document.getElementById("adClose");
    body.innerHTML = "";
    close.hidden = true;
    el.hidden = false;
    try { return await fn(); } finally { el.hidden = true; close.hidden = false; }
  }

  /** Reklama ko'rsatadi. kind: "interstitial" | "rewarded".
   *  Yopilganda resolve bo'ladi: true — reklama ko'rsatildi, false — ko'rsatib bo'lmadi (internet yo'q va h.k.). */
  async function show(kind) {
    if (AdMob && ready) return withOverlay(() => showNative(kind));
    if (AdMob) return false; // ilovada AdMob ishga tushmagan bo'lsa demo ko'rsatmaymiz
    return showDemo();
  }

  window.Ads = { show, init: initAdMob };
})();
