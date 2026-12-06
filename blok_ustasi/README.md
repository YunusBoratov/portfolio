# Blok Ustasi 🧩

8x8 maydonga bloklarni sudrab joylashtirib, to'lgan qator va ustunlarni tozalaydigan puzzle o'yin.
Daromad AdMob reklamasidan keladi. **Server kerak emas**: o'yin to'liq oflayn ishlaydi.

## O'yin qoidalari
- Pastda har safar 3 ta shakl beriladi. Ularni maydonga sudrab qo'yasiz.
- Qator yoki ustun to'lsa, u tozalanadi va ball beriladi.
- Ketma-ket tozalashlar (combo) va maydonni to'liq tozalash qo'shimcha ball beradi.
- Birorta shakl ham sig'masa, o'yin tugaydi.

## Reklama joylari
| Tur | Qayerda | Fayl |
|---|---|---|
| Banner | Ekranning pastida, doim ko'rinadi | `lib/ui/game_screen.dart` |
| Interstitial (to'liq ekran) | Har 2 o'yindan keyin, kamida 90 soniya oralig'ida | `lib/ads/ad_manager.dart` |
| Rewarded (mukofotli) | "Reklama ko'rib davom etish": markaz tozalanadi (har o'yinda 1 marta) | `lib/ads/ad_manager.dart` |

Yevropadagi foydalanuvchilar uchun GDPR rozilik oynasi (UMP) ham qo'shilgan.

## Ishga tushirish
1. [Flutter](https://docs.flutter.dev/get-started/install) va Android Studio'ni o'rnating.
2. Platforma fayllarini yarating. Mavjud fayllar o'zgarmaydi. `uz.sizningism` o'rniga o'zingizning nomingizni yozing, chunki bu keyinchalik ilovaning Play Market ID'si bo'ladi va uni o'zgartirib bo'lmaydi:
   ```bash
   cd blok_ustasi
   flutter create --org uz.sizningism --platforms android .
   flutter pub get
   ```
3. Testlarni ishga tushiring: `flutter test`
4. Telefonni ulab, o'yinni ishga tushiring: `flutter run`

## Play Marketga chiqarishdan oldin
1. AdMob'da ilova va 3 ta reklama bloki yarating: Banner, Interstitial, Rewarded.
2. `android/app/src/main/AndroidManifest.xml` faylida **App ID** ni o'zingiznikiga almashtiring.
3. `lib/ads/ad_manager.dart` faylida `_real...` ID'larni o'zingiznikiga almashtiring va `useTestAds = false` qiling.
4. Ilovani imzolash kalitini yarating ([qo'llanma](https://docs.flutter.dev/deployment/android#sign-the-app)), keyin build qiling:
   ```bash
   flutter build appbundle
   ```
   Natija: `build/app/outputs/bundle/release/app-release.aab`
5. Ikon, skrinshotlar va Privacy Policy havolasini tayyorlang.

⚠️ O'z reklamangizni hech qachon bosmang. Test qilish uchun faqat test reklamalardan foydalaning.

## Fayllar
```
lib/
  main.dart              ilovaning kirish nuqtasi
  game/pieces.dart       shakllar (yangisini qo'shish oson)
  game/game_logic.dart   o'yin mantiqi, Flutter'ga bog'liq emas
  ads/ad_manager.dart    barcha reklama mantiqi
  ui/game_screen.dart    o'yin ekrani, sudrash (drag & drop)
  ui/widgets.dart        bloklar va ranglar
test/                    o'yin mantiqi testlari
```
