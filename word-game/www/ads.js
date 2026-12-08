// AdMob reklama moduli (Capacitor + @capacitor-community/admob).
// Brauzerda plagin yo'q: reklama tugmalari yashiriladi, o'yin oddiy ishlayveradi.
//
// !!! Play Market'ga chiqarishdan oldin:
//   1) TESTING = false qiling
//   2) REWARDED_ID ni AdMob hisobingizdagi haqiqiy "Rewarded" reklama bloki ID'si bilan almashtiring
//   3) android/app/src/main/AndroidManifest.xml dagi APPLICATION_ID ni ham almashtiring
(function () {
  "use strict";
  const CONFIG = {
    TESTING: true,
    // Google'ning rasmiy TEST ID'lari:
    REWARDED_ID: "ca-app-pub-3940256099942544/5224354917",
  };

  const plugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  // Reklama faqat o'yinchi o'zi xohlaganda chiqadi (video ko'rib tanga yoki +10 soniya olish).
  // Avtomatik chiqadigan reklama yo'q.
  let ready = false, rewardedLoaded = false;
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

  async function privacyOptions() {
    if (ready) try { await plugin().showPrivacyOptionsForm(); } catch (e) { /* forma kerak emas */ }
  }

  function notify() { listeners.forEach(fn => fn(rewardedLoaded)); }

  window.Ads = {
    init, showRewarded, privacyOptions,
    get available() { return !!plugin(); },
    get rewardedReady() { return rewardedLoaded; },
    onChange(fn) { listeners.push(fn); }
  };
})();
