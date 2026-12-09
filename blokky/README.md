# Blokky 🧩

Tepadan tushadigan bloklar o'yini: bloklarni surib, burib, to'liq qator yig'asiz.
Daromad AdMob reklamasidan keladi. **Server kerak emas**: o'yin to'liq oflayn ishlaydi.

## Imkoniyatlar
- 1–4 katakli kichik shakllar, keyingi shakl oldindan ko'rinmaydi
- Har 8 qatordan keyin daraja oshadi va tushish tezlashadi
- Rekord telefonda saqlanadi
- 📺 Reklama ko'rib pastki 4 qatorni tozalash (o'yinchi o'zi xohlasa)
- 💣 Bomba: 3×3 maydonni portlatadi
- 🎁 Kunlik bonus: 7 kunlik zanjir, reklama ko'rsa ×2
- Boshqaruv: tugmalar yoki barmoq (bosish — burish, surish — harakat, pastga tez surish — tashlash)
- 🔊 Ovozlar (`tool/generate_sounds.py` bilan yaratilgan)
- Ingliz, o'zbek va rus tillari (telefon tiliga qarab)

## Reklama joylari
| Tur | Qayerda |
|---|---|
| Banner | Ekranning pastida |
| Interstitial | Har 2 o'yindan keyin, kamida 90 soniya oralig'ida |
| Rewarded | Pastki 4 qatorni tozalash (o'yin davomida va tugaganda), kunlik bonus ×2, +1 bomba |

## Build (kompyuter kerak emas)
GitHub Actions `blokky/` papkasidagi har bir o'zgarishda avtomatik ravishda:
1. Android fayllari va ikonkani yaratadi, kodni tekshiradi, testlarni ishga tushiradi.
2. APK (telefonda sinash uchun) va AAB (Play Market uchun) build qiladi.
3. APK'ni emulyatorda ishga tushirib ko'radi.

Natija: repo → **Actions** → oxirgi "Blokky APK" run → pastdagi **Artifacts**.

## Play Marketga chiqarish: qadamlar ro'yxati

### 1. Imzolash kaliti (bir marta)
Repo → **Settings → Secrets and variables → Actions → New repository secret** orqali 2 ta secret qo'shing:
- `BLOKKY_KEYSTORE_BASE64`: kalit faylining base64 matni
- `BLOKKY_KEYSTORE_PASSWORD`: kalit paroli

Shundan keyin har bir build'da **`blokky-playstore-aab`** artefakti chiqadi.
⚠️ Kalit faylini va parolni xavfsiz joyda saqlang (masalan, Google Drive'da). Ularni hech kimga bermang va repoga yuklamang.

### 2. AdMob
1. admob.google.com → **Apps → Add app** → Android, "No" (hali Play Marketda emas) → nomi: Blokky.
2. **App ID** ni oling (`ca-app-pub-...~...`).
3. 3 ta **Ad unit** yarating: Banner, Interstitial, Rewarded. Har birining ID'sini oling (`ca-app-pub-.../...`).
4. Bu 4 ta ID'ni menga yuboring, men kodga qo'yaman:
   - `android/app/src/main/AndroidManifest.xml` → `APPLICATION_ID`
   - `lib/ads/ad_manager.dart` → `_real...` qiymatlar va `useTestAds = false`

### 3. Play Console
1. play.google.com/console → ro'yxatdan o'tish ($25), shaxsni tasdiqlash.
2. **Create app** → nomi `Blokky – Falling Blocks Puzzle`, Game, Free.
3. Matnlar va javoblar: `store/listing.md`.
4. Rasmlar: `store/play_icon_512.png`, `store/feature_graphic_1024x500.png` va telefoningizdagi skrinshotlar.

### 4. Yopiq test (shaxsiy akkauntlar uchun majburiy)
**Testing → Closed testing** → AAB faylni yuklang → kamida **12 ta tester** qo'shing (ularning Gmail manzillari) → ular **14 kun** davomida o'yinni o'rnatib tursin. Shundan keyin **Production**'ga chiqarish uchun ariza berasiz.

### 5. Privacy Policy sahifasi
`privacy-policy.html` faylida `CONTACT_EMAIL` ni o'zingizning emailingizga almashtiring. Keyin uni GitHub Pages orqali joylang:
1. Bu branch'ni `main`'ga merge qiling.
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Bir necha daqiqadan keyin sahifa shu manzilda ochiladi:
   `https://yunusboratov.github.io/portfolio/blokky/privacy-policy.html`

## Fayllar
```
lib/
  main.dart                ilovaning kirish nuqtasi
  strings.dart             barcha yozuvlar (en/uz/ru)
  game/pieces.dart         shakllar
  game/game_logic.dart     o'yin mantiqi (Flutter'ga bog'liq emas)
  game/daily_bonus.dart    kunlik bonus mantiqi
  ads/ad_manager.dart      barcha reklama mantiqi
  services/progress.dart   telefonda saqlanadigan ma'lumotlar
  services/sound.dart      ovozlar
  ui/game_screen.dart      o'yin ekrani
  ui/daily_bonus_dialog.dart
  ui/widgets.dart          bloklar va ranglar
assets/                    ovozlar va ikonka
store/                     Play Market rasmlari va matnlari
tool/                      ovoz va rasmlarni yaratuvchi skriptlar
test/                      testlar
privacy-policy.html        Privacy Policy sahifasi
```
