import 'dart:async';
import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

/// Reklama ID'lari.
///
/// Play Marketga chiqarishdan OLDIN:
///   1. [useTestAds] ni false qiling.
///   2. `_real...` qiymatlarini AdMob'dan olgan ID'laringizga almashtiring.
/// Debug rejimida har doim test reklama ko'rsatiladi, shunda o'z reklamangizni
/// adashib bosib, akkauntingizni xavf ostiga qo'ymaysiz.
class AdIds {
  static const bool useTestAds = true;

  static const _realBanner = 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
  static const _realInterstitial = 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
  static const _realRewarded = 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';

  static bool get _test => useTestAds || kDebugMode;

  // Google'ning rasmiy test ID'lari.
  static String get banner => _test
      ? (Platform.isAndroid
          ? 'ca-app-pub-3940256099942544/6300978111'
          : 'ca-app-pub-3940256099942544/2934735716')
      : _realBanner;

  static String get interstitial => _test
      ? (Platform.isAndroid
          ? 'ca-app-pub-3940256099942544/1033173712'
          : 'ca-app-pub-3940256099942544/4411468910')
      : _realInterstitial;

  static String get rewarded => _test
      ? (Platform.isAndroid
          ? 'ca-app-pub-3940256099942544/5224354917'
          : 'ca-app-pub-3940256099942544/1712485313')
      : _realRewarded;
}

class AdManager {
  AdManager._();
  static final AdManager instance = AdManager._();

  /// To'liq ekranli reklama har nechta o'yindan keyin chiqadi.
  static const int gamesBetweenInterstitials = 2;

  /// Ikki to'liq ekranli reklama orasidagi eng kam vaqt.
  static const Duration minInterstitialGap = Duration(seconds: 90);

  /// Darajalar orasidagi majburiy reklama: shu daraja va undan keyin.
  static const int firstLevelWithAd = 4;

  /// Darajalar orasidagi ikki reklama (yoki boshqa har qanday reklama) orasidagi eng kam vaqt.
  static const Duration minLevelAdGap = Duration(seconds: 45);

  InterstitialAd? _interstitial;
  RewardedAd? _rewarded;
  final ValueNotifier<bool> rewardedReady = ValueNotifier(false);

  int _gamesSinceAd = 0;
  DateTime _lastAdTime = DateTime.now();

  final Completer<bool> _ready = Completer<bool>();

  /// true — reklama so'rash mumkin (rozilik olingan va SDK tayyor).
  Future<bool> get ready => _ready.future;

  Future<void> init() async {
    try {
      await _gatherConsent();
      final canRequest = await ConsentInformation.instance.canRequestAds();
      if (!canRequest) {
        _ready.complete(false);
        return;
      }
      await MobileAds.instance.initialize();
      _loadInterstitial();
      _loadRewarded();
      _ready.complete(true);
    } catch (e) {
      debugPrint('AdManager init xatosi: $e');
      if (!_ready.isCompleted) _ready.complete(false);
    }
  }

  /// Yevropa (GDPR) foydalanuvchilari uchun rozilik oynasi. Boshqa davlatlarda ko'rinmaydi.
  Future<void> _gatherConsent() {
    final completer = Completer<void>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () {
        ConsentForm.loadAndShowConsentFormIfRequired((FormError? error) {
          if (!completer.isCompleted) completer.complete();
        });
      },
      (FormError error) {
        if (!completer.isCompleted) completer.complete();
      },
    );
    return completer.future;
  }

  void _loadInterstitial() {
    InterstitialAd.load(
      adUnitId: AdIds.interstitial,
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) => _interstitial = ad,
        onAdFailedToLoad: (error) {
          _interstitial = null;
          Timer(const Duration(seconds: 30), _loadInterstitial);
        },
      ),
    );
  }

  void _loadRewarded() {
    RewardedAd.load(
      adUnitId: AdIds.rewarded,
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) {
          _rewarded = ad;
          rewardedReady.value = true;
        },
        onAdFailedToLoad: (error) {
          _rewarded = null;
          rewardedReady.value = false;
          Timer(const Duration(seconds: 30), _loadRewarded);
        },
      ),
    );
  }

  /// O'yin tugaganda chaqiriladi. Vaqti kelgan bo'lsa to'liq ekranli reklama ko'rsatadi,
  /// keyin [then] ni chaqiradi.
  void onGameFinished(VoidCallback then) {
    _gamesSinceAd++;
    final ad = _interstitial;
    final enoughGames = _gamesSinceAd >= gamesBetweenInterstitials;
    final enoughTime =
        DateTime.now().difference(_lastAdTime) >= minInterstitialGap;
    if (ad == null || !enoughGames || !enoughTime) {
      then();
      return;
    }
    _gamesSinceAd = 0;
    _showInterstitial(ad, then);
  }

  /// Yangi darajaga o'tishda (o'yin to'xtagan holda, o'yinchi "Continue" ni bosgach)
  /// to'liq ekranli reklama. Reklama tayyor bo'lmasa yoki yaqinda reklama ko'rsatilgan
  /// bo'lsa, darhol [then] chaqiriladi.
  void onLevelBreak(int newLevel, VoidCallback then) {
    final ad = _interstitial;
    final enoughTime =
        DateTime.now().difference(_lastAdTime) >= minLevelAdGap;
    if (newLevel < firstLevelWithAd || ad == null || !enoughTime) {
      then();
      return;
    }
    _showInterstitial(ad, then);
  }

  void _showInterstitial(InterstitialAd ad, VoidCallback then) {
    _interstitial = null;
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (a) {
        a.dispose();
        _loadInterstitial();
        then();
      },
      onAdFailedToShowFullScreenContent: (a, error) {
        a.dispose();
        _loadInterstitial();
        then();
      },
    );
    _lastAdTime = DateTime.now();
    ad.show();
  }

  /// Mukofotli reklama. Foydalanuvchi oxirigacha ko'rsa, reklama yopilgach [onRewarded] chaqiriladi,
  /// aks holda (yopib qo'ysa yoki reklama chiqmasa) [onNotRewarded].
  void showRewarded({
    required VoidCallback onRewarded,
    VoidCallback? onNotRewarded,
  }) {
    final ad = _rewarded;
    if (ad == null) {
      onNotRewarded?.call();
      return;
    }
    _rewarded = null;
    rewardedReady.value = false;

    var earned = false;
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (a) {
        a.dispose();
        _loadRewarded();
        if (earned) {
          onRewarded();
        } else {
          onNotRewarded?.call();
        }
      },
      onAdFailedToShowFullScreenContent: (a, error) {
        a.dispose();
        _loadRewarded();
        onNotRewarded?.call();
      },
    );
    _lastAdTime = DateTime.now();
    ad.show(onUserEarnedReward: (a, reward) => earned = true);
  }
}
