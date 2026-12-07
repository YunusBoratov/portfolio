# Oltin Dala — Android ilova

Bu papkada o'yinning Android ilovasi bor. Ilova o'yinni `../ferma/` papkasidan oladi
(`index.html` va `fonts/`), uni ichiga joylab, WebView orqali ochadi. O'yin internetsiz ishlaydi,
internet faqat ixtiyoriy mukofotli reklama (Google AdMob) uchun kerak.
O'yinni o'zgartirsangiz, ilovani qayta yig'ishning o'zi kifoya: kodni ikki joyda saqlash shart emas.

| | |
|---|---|
| Paket nomi (applicationId) | `uz.oltindala.game` |
| Versiya | `versionCode 2`, `versionName 1.1.0` |
| Android | 7.0 (API 24) va undan yuqori, target API 36 |
| Ruxsatlar | internet (faqat reklama uchun) va AdMob'ning standart ruxsatlari |
| Hajmi | release APK ≈ 2,7 MB |

> **Muhim:** paket nomi Play Market'ga birinchi marta yuklangandan keyin hech qachon o'zgartirilmaydi.
> Boshqa nom xohlasangiz, birinchi yuklashdan oldin `app/build.gradle.kts` dagi `applicationId` ni o'zgartiring.

## Yig'ish

Kerak: JDK 17+ (21 tavsiya), Android SDK (platform 36, build-tools 36).

```bash
cd android
echo "sdk.dir=/Android/Sdk/yo'li" > local.properties   # Android Studio'da bu avtomatik
./gradlew assembleDebug      # sinov uchun: app/build/outputs/apk/debug/app-debug.apk
./gradlew bundleRelease      # Play Market uchun: app/build/outputs/bundle/release/app-release.aab
./gradlew assembleRelease    # imzolangan APK: app/build/outputs/apk/release/app-release.apk
```

Yoki Android Studio'da `android` papkasini oching va **Build → Generate Signed App Bundle** ni tanlang.

### Imzo kaliti (upload key)

Release yig'ish uchun kalit kerak. U **gitga qo'shilmaydi** (`.gitignore` da bor). `android/keystore.properties` fayli:

```properties
storeFile=/to'liq/yo'l/oltindala-upload.jks
storePassword=...
keyAlias=oltindala
keyPassword=...
```

Yangi kalit yaratish:

```bash
keytool -genkeypair -v -keystore oltindala-upload.jks -alias oltindala \
  -keyalg RSA -keysize 4096 -validity 10000
```

Kalit faylini va parolini xavfsiz joyda saqlang: har bir yangilanish shu kalit bilan imzolanadi.
Play App Signing yoqilgan bo'lsa (standart holat), kalit yo'qolsa, Play Console orqali yangisiga almashtirish mumkin.

### GitHub Actions

`.github/workflows/android.yml` har safar `ferma/` yoki `android/` o'zgarganda ilovani yig'adi.
Tayyor fayllar ish (run) sahifasidagi **Artifacts → oltin-dala-android** da bo'ladi.
Imzolangan release olish uchun repo **Settings → Secrets and variables → Actions** ga quyidagilarni qo'shing:

| Sir nomi | Qiymati |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 oltindala-upload.jks` natijasi |
| `ANDROID_KEYSTORE_PASSWORD` | kalit ombori paroli |
| `ANDROID_KEY_ALIAS` | `oltindala` |
| `ANDROID_KEY_PASSWORD` | kalit paroli |

## Reklama (Google AdMob)

O'yinda reklama faqat o'yinchi o'zi tugmani bosganda chiqadi (mukofotli reklama). Kunlik limitlar `ferma/index.html` dagi `AD_LIMITS` da:

| Joy | Mukofot | Kuniga |
|---|---|---|
| Kunlik sovg'a | sovg'a ×2 | 1 |
| Match-3, yurishlar tugaganda | +5 yurish (har darajada 1 marta) | 3 |
| Match-3 xaritasi | +1 hayot | 5 |
| Buyurtmalar | mukofot ×2 | 8 |
| Zavod navbati / Dala | darhol tayyor / hamma ekin pishadi | 10 |

Brauzerda (va AdMob ulanmagan bo'lsa) reklama o'rniga 5 soniyalik “Sinov reklamasi” oynasi chiqadi.

**Hozir ilovada Google'ning SINOV identifikatorlari turibdi**: telefonda “Test Ad” yozuvli reklamalar chiqadi, lekin daromad bo'lmaydi.
Haqiqiy reklamaga o'tish:

1. [admob.google.com](https://admob.google.com) da ro'yxatdan o'ting, to'lov ma'lumotlarini kiriting
   (to'lovlar O'zbekistonga o'tkazilishini ro'yxatdan o'tishda tekshiring).
2. **Apps → Add app → Android** — ilovani qo'shing. Ilova Play'da chiqqach, uni do'kon sahifasiga bog'lang.
3. **Ad units → Rewarded** — mukofotli reklama birligini yarating.
4. `android/gradle.properties` ga yozing:
   ```properties
   admobAppId=ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
   admobRewardedId=ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ
   ```
5. `versionCode` ni oshirib, qayta yig'ing. Sinov identifikatorlari bilan yig'ilsa, Gradle ogohlantirish chiqaradi.
6. AdMob'da **Privacy & messaging** bo'limida Yevropa uchun rozilik xabarini (GDPR message) yarating:
   ilova uni o'zi ko'rsatadi (UMP SDK ulangan).

> Haqiqiy reklamani o'z telefoningizda bosmang: AdMob buni firibgarlik deb hisoblab, hisobni bloklashi mumkin.
> O'z qurilmangizni AdMob'da “test device” sifatida qo'shing.

## Play Market'ga chiqarish

1. [Google Play Console](https://play.google.com/console) da dasturchi hisobini oching (bir martalik to'lov, $25).
2. **Create app**: nomi *Oltin Dala*, tili o'zbekcha, turi *Game*, *Free*.
3. **Store listing**: matnlar `play-store/listing.md` da, rasmlar `play-store/` papkasida
   (belgi 512×512, banner 1024×500, 5 ta skrinshot 1080×1920).
4. **App content** bo'limi:
   - *Privacy policy*: `ferma/maxfiylik.html` sahifasining ochiq havolasi (masalan, GitHub Pages orqali).
   - *Ads*: **Yes, my app contains ads**. *In-app purchases*: yo'q.
   - *Data safety* — AdMob tufayli (Google'ning [AdMob uchun qo'llanmasi](https://developers.google.com/admob/android/privacy/play-data-disclosure) bilan solishtiring):
     - *Collected / Shared*: Location → Approximate location; App activity → App interactions;
       App info and performance → Crash logs, Diagnostics; Device or other IDs → Device or other IDs.
     - Maqsad: Advertising or marketing, Analytics, Fraud prevention.
     - *Encrypted in transit*: Yes. *Users can request deletion*: o'yin ma'lumotlari qurilmada — ilovani o'chirish yetarli.
   - *Content rating* (IARC so'rovnomasi): zo'ravonlik, qimor va foydalanuvchilar muloqoti yo'q; reklama bor.
   - *Target audience*: **13+** tavsiya etiladi. 13 yoshdan kichiklarni tanlasangiz, Families siyosati qo'llanadi
     va reklama sozlamalarini bolalarga moslash kerak bo'ladi.
5. **Testing → Internal testing** ga `app-release.aab` ni yuklang va o'z telefoningizda sinab ko'ring.
   Yangi shaxsiy hisoblarda Google production'dan oldin yopiq testni (bir necha testerlar bilan bir necha kun)
   talab qilishi mumkin: Play Console nimani so'rasa, shunga amal qiling.
6. **Production → Create release** — AAB ni yuklab, ko'rib chiqishga yuboring.

Har bir yangilanishda `app/build.gradle.kts` dagi `versionCode` ni 1 ga oshiring (`versionName` ni ham yangilang).

## Tuzilishi

- `app/src/main/java/uz/oltindala/game/MainActivity.java` — WebView, butun ekran, orqaga tugmasi, fonga o'tganda musiqani to'xtatish
- `app/src/main/java/uz/oltindala/game/AdsBridge.java` — AdMob mukofotli reklama va rozilik (UMP), JavaScript bilan ko'prik `AndroidAds`
- `app/src/main/res/` — belgilar (adaptive icon), mavzu, zaxira qoidalari
- `play-store/` — Play Market uchun matn va rasmlar
- O'yin tomonida `window.onAndroidBack/onAndroidPause/onAndroidResume` funksiyalari ilova bilan bog'lanadi
