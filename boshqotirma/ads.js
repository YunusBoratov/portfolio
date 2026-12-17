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
      await AdMob.showBanner({ adId: ADMOB.ids.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: ADMOB.test });
    } catch (e) {
      ready = !!AdMob;
    }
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
      const finish = () => {
        if (finished) return;
        finished = true;
        handles.forEach((h) => h && h.remove && h.remove());
        resolve(true);
      };
      try {
        handles.push(await AdMob.addListener(ev.done, finish));
        handles.push(await AdMob.addListener(ev.fail, finish));
        const opts = { adId: rewarded ? ADMOB.ids.rewarded : ADMOB.ids.interstitial, isTesting: ADMOB.test };
        if (rewarded) { await AdMob.prepareRewardVideoAd(opts); await AdMob.showRewardVideoAd(); }
        else { await AdMob.prepareInterstitial(opts); await AdMob.showInterstitial(); }
      } catch (e) {
        finish();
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

  /** Reklama ko'rsatadi. kind: "interstitial" | "rewarded". Reklama yopilganda resolve bo'ladi. */
  async function show(kind) {
    if (AdMob && ready) return withOverlay(() => showNative(kind));
    if (AdMob) return true; // ilovada AdMob ishga tushmagan bo'lsa demo ko'rsatmaymiz
    return showDemo();
  }

  window.Ads = { show, init: initAdMob };
})();
