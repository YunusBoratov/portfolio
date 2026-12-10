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
  const listeners = [];

  async function init() {
    const AdMob = plugin();
    if (!AdMob) return;
    try {
      await AdMob.initialize({ initializeForTesting: CONFIG.TESTING });
      // GDPR / foydalanuvchi roziligi (Yevropa uchun majburiy)
      const info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === "REQUIRED") {
        await AdMob.showConsentForm();
      }
      ready = true;
      loadRewarded();
      loadInterstitial();
    } catch (e) { console.warn("AdMob init", e); }
  }

  async function loadRewarded() {
    if (!ready) return;
    try {
      await plugin().prepareRewardVideoAd({ adId: CONFIG.REWARDED_ID, isTesting: CONFIG.TESTING });
      rewardedLoaded = true;
    } catch (e) { rewardedLoaded = false; setTimeout(loadRewarded, 60000); }
    notify();
  }

  // Reklamani oxirigacha ko'rsa true qaytaradi
  async function showRewarded() {
    if (!rewardedLoaded) return false;
    rewardedLoaded = false; notify();
    try {
      const reward = await plugin().showRewardVideoAd();
      return !!reward;
    } catch (e) { return false; }
    finally { loadRewarded(); }
  }

  async function loadInterstitial() {
    if (!ready) return;
    try {
      await plugin().prepareInterstitial({ adId: CONFIG.INTERSTITIAL_ID, isTesting: CONFIG.TESTING });
      interstitialLoaded = true;
    } catch (e) { interstitialLoaded = false; setTimeout(loadInterstitial, 60000); }
  }

  // completedLevel: hozirgina yechilgan daraja; lastShownAt: oxirgi reklama vaqti (ms)
  // Reklama ko'rsatilsa, uning vaqtini qaytaradi; aks holda null.
  async function maybeInterstitial(completedLevel, lastShownAt, adsRemoved) {
    if (adsRemoved || !interstitialLoaded) return null;
    if (completedLevel <= CONFIG.INTERSTITIAL_AFTER_LEVEL) return null;
    if ((completedLevel - CONFIG.INTERSTITIAL_AFTER_LEVEL) % CONFIG.INTERSTITIAL_EVERY !== 0) return null;
    if (lastShownAt && Date.now() - lastShownAt < CONFIG.INTERSTITIAL_MIN_GAP_SEC * 1000) return null;
    interstitialLoaded = false;
    try { await plugin().showInterstitial(); } catch (e) { loadInterstitial(); return null; }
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
    onChange(fn) { listeners.push(fn); }
  };
})();
