// AdMob reklama moduli (Capacitor + @capacitor-community/admob).
// Brauzerda plagin yo'q: reklama tugmalari yashiriladi, o'yin oddiy ishlayveradi.
//
// !!! Play Market'ga chiqarishdan oldin:
//   1) TESTING = false qiling
//   2) REWARDED_ID va INTERSTITIAL_ID ni AdMob hisobingizdagi haqiqiy ID'lar bilan almashtiring
//   3) android/app/src/main/AndroidManifest.xml dagi APPLICATION_ID ni ham almashtiring
(function () {
  "use strict";
  const CONFIG = {
    // TESTING: true bo'lsa, haqiqiy ID'lar bilan ham faqat TEST reklama chiqadi.
    // Yopiq test davomida true qoldiring (testerlar haqiqiy reklamani bosib qo'ymasin).
    // Play Market'ga OCHIQ chiqarishdan oldin false qiling.
    TESTING: true,
    // Word Wheel uchun haqiqiy AdMob ID'lari (App ID AndroidManifest.xml da):
    REWARDED_ID: "ca-app-pub-3537458219973208/5237639838",
    INTERSTITIAL_ID: "ca-app-pub-3537458219973208/5316037592",
    // Majburiy reklama qoidalari (muvozanatli variant):
    INTERSTITIAL_AFTER_LEVEL: 10,   // dastlabki 10 daraja reklamasiz
    INTERSTITIAL_EVERY: 4,          // keyin har 4 darajada bitta
    INTERSTITIAL_MIN_GAP_SEC: 180   // ikki reklama orasida kamida 3 daqiqa
  };

  const plugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  // Ixtiyoriy reklama: video ko'rib tanga yoki +10 soniya olish.
  // Majburiy reklama: faqat daraja tugagach, "Keyingi daraja" bosilganda, yuqoridagi qoidalar bilan.
  let ready = false, rewardedLoaded = false, interstitialLoaded = false;
  let rewardedLoading = null, interstitialLoading = null;
  const listeners = [];
  // Diagnostika: oxirgi xatolar (bosh ekrandagi tangalarni 5 marta bosib ko'rish mumkin)
  const log = [];
  function note(msg, e) {
    const text = msg + (e ? ": " + ((e && (e.message || e.errorMessage || e.code)) || JSON.stringify(e)) : "");
    log.push(new Date().toLocaleTimeString() + " " + text);
    if (log.length > 12) log.shift();
    console.warn("[Ads]", text);
  }

  async function init() {
    const AdMob = plugin();
    if (!AdMob) { note("plagin topilmadi (brauzer)"); return; }
    try {
      await AdMob.initialize({ initializeForTesting: CONFIG.TESTING });
      ready = true;
      note("initialize OK");
    } catch (e) { note("initialize xato", e); return; }
    // GDPR / foydalanuvchi roziligi (Yevropa uchun). Xato bo'lsa ham reklama ishlayveradi:
    // masalan AdMob'da rozilik xabari hali yaratilmagan bo'lsa, Google bu yerda xato qaytaradi.
    try {
      const info = await AdMob.requestConsentInfo();
      note("consent: " + info.status);
      if (info.isConsentFormAvailable && info.status === "REQUIRED") await AdMob.showConsentForm();
    } catch (e) { note("consent xato (reklamaga ta'sir qilmaydi)", e); }
    loadRewarded();
    loadInterstitial();
  }

  function loadRewarded() {
    if (!ready) return Promise.resolve(false);
    if (rewardedLoaded) return Promise.resolve(true);
    if (rewardedLoading) return rewardedLoading;
    rewardedLoading = plugin().prepareRewardVideoAd({ adId: CONFIG.REWARDED_ID, isTesting: CONFIG.TESTING })
      .then(() => { rewardedLoaded = true; note("rewarded yuklandi"); return true; })
      .catch(e => { rewardedLoaded = false; note("rewarded yuklanmadi", e); setTimeout(loadRewarded, 30000); return false; })
      .finally(() => { rewardedLoading = null; notify(); });
    return rewardedLoading;
  }

  // Reklamani oxirigacha ko'rsa true qaytaradi. Oldindan yuklanmagan bo'lsa, hozir yuklashga urinadi.
  async function showRewarded() {
    if (!ready) { note("showRewarded: AdMob tayyor emas"); return false; }
    if (!rewardedLoaded) {
      const ok = await Promise.race([loadRewarded(), new Promise(r => setTimeout(() => r(false), 10000))]);
      if (!ok) { note("showRewarded: reklama yuklanmadi"); return false; }
    }
    rewardedLoaded = false; notify();
    try {
      const reward = await plugin().showRewardVideoAd();
      return !!reward;
    } catch (e) { note("rewarded ko'rsatilmadi", e); return false; }
    finally { loadRewarded(); }
  }

  function loadInterstitial() {
    if (!ready || interstitialLoaded || interstitialLoading) return;
    interstitialLoading = plugin().prepareInterstitial({ adId: CONFIG.INTERSTITIAL_ID, isTesting: CONFIG.TESTING })
      .then(() => { interstitialLoaded = true; note("interstitial yuklandi"); })
      .catch(e => { interstitialLoaded = false; note("interstitial yuklanmadi", e); setTimeout(loadInterstitial, 30000); })
      .finally(() => { interstitialLoading = null; });
  }

  // completedLevel: hozirgina yechilgan daraja; lastShownAt: oxirgi reklama vaqti (ms)
  // Reklama ko'rsatilsa, uning vaqtini qaytaradi; aks holda null.
  async function maybeInterstitial(completedLevel, lastShownAt, adsRemoved) {
    if (adsRemoved || !interstitialLoaded) return null;
    if (completedLevel <= CONFIG.INTERSTITIAL_AFTER_LEVEL) return null;
    if ((completedLevel - CONFIG.INTERSTITIAL_AFTER_LEVEL) % CONFIG.INTERSTITIAL_EVERY !== 0) return null;
    if (lastShownAt && Date.now() - lastShownAt < CONFIG.INTERSTITIAL_MIN_GAP_SEC * 1000) return null;
    interstitialLoaded = false;
    try { await plugin().showInterstitial(); } catch (e) { note("interstitial ko'rsatilmadi", e); loadInterstitial(); return null; }
    loadInterstitial();
    return Date.now();
  }

  async function privacyOptions() {
    if (ready) try { await plugin().showPrivacyOptionsForm(); } catch (e) { /* forma kerak emas */ }
  }

  function notify() { listeners.forEach(fn => fn(rewardedLoaded)); }

  window.Ads = {
    init, showRewarded, maybeInterstitial, privacyOptions,
    get available() { return !!plugin(); },
    get rewardedReady() { return rewardedLoaded; },
    get ready() { return ready; },
    debug() {
      return "plagin: " + (plugin() ? "bor" : "yo'q") + " | tayyor: " + ready +
        " | rewarded: " + rewardedLoaded + " | interstitial: " + interstitialLoaded +
        " | test: " + CONFIG.TESTING + "\n" + log.join("\n");
    },
    onChange(fn) { listeners.push(fn); }
  };
})();
