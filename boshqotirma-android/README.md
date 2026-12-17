# Boshqotirma — Android (Google Play)

`../boshqotirma` dagi veb-o'yinning Capacitor 9 bilan o'ralgan Android versiyasi. Reklama: `@capacitor-community/admob`.

## Talablar
- Node.js 24+, JDK 21, Android SDK (platform 37, build-tools 37)
- `android/local.properties`: `sdk.dir=/yo'l/android-sdk`
- `android/keystore.properties` + `android/boshqotirma-upload.jks` (imzolash kaliti, gitda yo'q)

## Buyruqlar
```bash
npm install
npm run bundle   # Play Market uchun: android/app/build/outputs/bundle/release/app-release.aab
npm run apk      # Telefonga o'rnatish uchun: android/app/build/outputs/apk/release/app-release.apk
```
`npm run sync` o'yin fayllarini `../boshqotirma` dan `www/` ga ko'chiradi (`scripts/copy-web.js`) — o'yinni faqat `../boshqotirma` da o'zgartiring.

## Yangi versiya
`android/app/build.gradle` → `versionCode` ni +1, `versionName` ni yangilang, keyin `npm run bundle`.

## Play Market
To'liq qo'llanma, matnlar va rasmlar: [`store/PLAY-MARKET.md`](store/PLAY-MARKET.md).
