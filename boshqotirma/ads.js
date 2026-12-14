/* Reklama moduli.
 *
 * Brauzerda: 5 soniyalik namunaviy (demo) reklama ko'rsatiladi.
 * Android ilovada (Capacitor + @capacitor-community/admob o'rnatilgan bo'lsa):
 * haqiqiy AdMob reklamalari ko'rsatiladi. Quyidagi ID'lar Google'ning TEST ID'lari —
 * ilovani chiqarishdan oldin AdMob kabinetingizdagi o'z ID'laringizga almashtiring.
 */
(function () {
  "use strict";

  const ADMOB_IDS = {
    banner: "ca-app-pub-3940256099942544/6300978111",
    interstitial: "ca-app-pub-3940256099942544/1033173712",
    rewarded: "ca-app-pub-3940256099942544/5224354917",
  };
  const DEMO_SECONDS = 5;

  const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  let admobReady = false;

  async function initAdMob() {
    if (!AdMob) return;
    try {
      await AdMob.initialize({ initializeForTesting: true });
      admobReady = true;
      await AdMob.showBanner({ adId: ADMOB_IDS.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0 });
      const b = document.getElementById("banner");
      if (b) b.style.visibility = "hidden";
    } catch (e) {
      admobReady = false;
    }
  }

  async function showAdMob(kind) {
    if (kind === "rewarded") {
      await AdMob.prepareRewardVideoAd({ adId: ADMOB_IDS.rewarded });
      await AdMob.showRewardVideoAd();
    } else {
      await AdMob.prepareInterstitial({ adId: ADMOB_IDS.interstitial });
      await AdMob.showInterstitial();
    }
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

  /** Reklama ko'rsatadi. kind: "interstitial" | "rewarded". Reklama yopilganda resolve bo'ladi. */
  async function show(kind) {
    if (admobReady) {
      try { await showAdMob(kind); return true; } catch (e) { /* demo'ga o'tamiz */ }
    }
    return showDemo();
  }

  window.Ads = { show, init: initAdMob };
})();
