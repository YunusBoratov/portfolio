# Oltin Dala — Android ilova

Bu papkada o'yinning Android ilovasi bor. Ilova o'yinni `../ferma/` papkasidan oladi
(`index.html` va `fonts/`), uni ichiga joylab, WebView orqali internetsiz ochadi.
O'yinni o'zgartirsangiz, ilovani qayta yig'ishning o'zi kifoya: kodni ikki joyda saqlash shart emas.

| | |
|---|---|
| Paket nomi (applicationId) | `uz.oltindala.game` |
| Versiya | `versionCode 1`, `versionName 1.0.0` |
| Android | 7.0 (API 24) va undan yuqori, target API 36 |
| Ruxsatlar | yo'q (internet ham kerak emas) |
| Hajmi | release APK ≈ 0,4 MB |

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

## Play Market'ga chiqarish

1. [Google Play Console](https://play.google.com/console) da dasturchi hisobini oching (bir martalik to'lov, $25).
2. **Create app**: nomi *Oltin Dala*, tili o'zbekcha, turi *Game*, *Free*.
3. **Store listing**: matnlar `play-store/listing.md` da, rasmlar `play-store/` papkasida
   (belgi 512×512, banner 1024×500, 5 ta skrinshot 1080×1920).
4. **App content** bo'limi:
   - *Privacy policy*: `ferma/maxfiylik.html` sahifasining ochiq havolasi (masalan, GitHub Pages orqali).
   - *Ads*: No. *In-app purchases*: yo'q.
   - *Data safety*: “No data collected”, “No data shared”.
   - *Content rating* (IARC so'rovnomasi): zo'ravonlik, qimor va foydalanuvchilar muloqoti yo'q.
   - *Target audience*: masalan, 13+ yoki “Hamma uchun”. 13 yoshdan kichiklarni tanlasangiz, “Families” talablari qo'shiladi.
5. **Testing → Internal testing** ga `app-release.aab` ni yuklang va o'z telefoningizda sinab ko'ring.
   Yangi shaxsiy hisoblarda Google production'dan oldin yopiq testni (bir necha testerlar bilan bir necha kun)
   talab qilishi mumkin: Play Console nimani so'rasa, shunga amal qiling.
6. **Production → Create release** — AAB ni yuklab, ko'rib chiqishga yuboring.

Har bir yangilanishda `app/build.gradle.kts` dagi `versionCode` ni 1 ga oshiring (`versionName` ni ham yangilang).

## Tuzilishi

- `app/src/main/java/uz/oltindala/game/MainActivity.java` — WebView, butun ekran, orqaga tugmasi, fonga o'tganda musiqani to'xtatish
- `app/src/main/res/` — belgilar (adaptive icon), mavzu, zaxira qoidalari
- `play-store/` — Play Market uchun matn va rasmlar
- O'yin tomonida `window.onAndroidBack/onAndroidPause/onAndroidResume` funksiyalari ilova bilan bog'lanadi
