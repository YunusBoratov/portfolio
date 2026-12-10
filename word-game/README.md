# Word Wheel: so'z o'yini (Android / Play Market)

Harflar g'ildiragidan barmoq bilan so'z chizib, krossvordni to'ldiradigan o'yin.

## Hozir nimalar bor
- 9 til: English, O'zbekcha, Русский, Türkçe, Español, Deutsch, Français, Português, Bahasa Indonesia.
  Telefon tiliga qarab avtomatik tanlanadi.
- Cheksiz darajalar: har biri oldingisidan qiyinroq (3 harfdan 8 harfgacha, so'zlar soni oshadi).
- 7-darajadan boshlab vaqt bor (30 soniya asos + ko'p so'zli jumboqqa qo'shimcha vaqt, darajalar
  o'sgan sari qisqaradi, eng kami 20 soniya asos).
- Vaqt tugasa: reklama ko'rib +10 soniya (qolgan joyidan davom) yoki qaytadan boshlash (yangi so'zlar bilan).
- Jumboqlar takrorlanmaydi: tushganlari eslab qolinadi, yaqinda chiqqan so'zlar ham kam chiqadi.
- Jumboqlar hovuzi: har bir tilda 140 dan 1500 tagacha (lug'at qancha katta bo'lsa, shuncha ko'p).
  Krossvord avtomatik quriladi (`www/layout.js`).
- O'zbekchada `Oʻ` va `Gʻ` bitta harf hisoblanadi.
- Tangalar: daraja uchun +10, bonus so'z uchun +5, yordam (bitta harfni ochish) 25 tanga.
- Kunlik bonus (7 kunlik zanjir: 20 → 100 tanga) va "Kun so'zi" (+50 tanga).
- AdMob reklama, muvozanatli variant:
  - ixtiyoriy video: +25 tanga yoki vaqt tugaganda +10 soniya;
  - majburiy reklama: dastlabki 10 daraja reklamasiz, keyin har 4 darajada bitta, faqat daraja
    tugaganda va ikki reklama orasida kamida 3 daqiqa (sozlamalar `www/ads.js` dagi `CONFIG` da);
  - GDPR roziligi so'raladi.
- Maxfiylik siyosati: `www/privacy.html`.
- Ovoz, tebranish, progress saqlanadi, internetsiz ishlaydi.

## Darajalar qanday yasaladi
Darajalar qo'lda yozilmaydi. Lug'atdan barcha mumkin bo'lgan jumboqlar yasaladi, o'yin esa
daraja raqamiga qarab ulardan mosini tanlaydi (`www/game.js` dagi `difficulty` va `pickPuzzle`):
1. `tools/words/<til>.txt` lug'atga so'z qo'shing (kichik harfda, bo'sh joy bilan ajratib).
   Faqat keng tarqalgan, aniq so'zlarni qo'shing, chunki lug'atdagi har bir so'z o'yinda javob bo'ladi.
2. `node tools/generate-levels.js`: `www/levels.js` qayta yaratiladi.
3. `npm run check`: barcha darajalar tekshiriladi.

Yangi til: `tools/words/<kod>.txt` lug'ati, `www/i18n.js` matnlari va
`tools/generate-levels.js` ichidagi `NORMALIZE` qoidasi kerak.

## Brauzerda sinash
```
python3 -m http.server 8000 -d www
```
Keyin http://localhost:8000 manzilini oching.

## Android (APK / AAB) yig'ish
Kompyuteringizga Android Studio o'rnating (SDK litsenziyasini o'zingiz qabul qilasiz). Keyin:
```
npm install
npx cap sync android
npx cap open android
```
Android Studio'da: **Build → Generate Signed App Bundle (.aab)**. Kalit (keystore) yarating va uni
**albatta xavfsiz joyda saqlang**. Usiz ilovani yangilab bo'lmaydi. Keystore fayllari git'ga yuklanmaydi.

## Play Market'ga joylash
1. https://play.google.com/console sahifasida dasturchi akkaunti oching (bir martalik $25).
2. Yangi ilova yarating va `.aab` faylni yuklang.
3. Kerak bo'ladiganlar: ikonka 512×512 (`www/icon.png`), banner 1024×500, kamida 2 ta skrinshot,
   tavsif (har bir til uchun alohida), maxfiylik siyosati (privacy policy) havolasi, yosh reytingi anketasi.
4. Yangi shaxsiy akkauntlar ilovani ochiq chiqarishdan oldin kamida 12 ta testerda 14 kun yopiq test o'tkazishi shart.

## Reklamani sozlash (AdMob)
Hozir Google'ning **test** reklamalari ulangan. Chiqarishdan oldin:
1. https://admob.google.com hisob oching va ilova qo'shing.
2. Ikkita reklama bloki yarating: **Rewarded** (С вознаграждением) va **Interstitial** (Межстраничное).
3. `www/ads.js` faylida `TESTING: false` qiling, `REWARDED_ID` va `INTERSTITIAL_ID` ni o'zingiznikiga almashtiring.
4. `android/app/src/main/AndroidManifest.xml` faylida `APPLICATION_ID` ni o'zingiznikiga almashtiring.
5. AdMob'da GDPR xabarini yoqing (Privacy & messaging bo'limi).
6. `www/privacy.html` sahifasida `[YOUR-EMAIL]` o'rniga emailingizni yozing va sahifani internetga joylang
   (masalan, GitHub Pages). Havolani Play Console'ga kiriting.
7. Play Console'dagi "Data safety" anketasida reklama identifikatori yig'ilishini belgilang.

**Diqqat:** o'z reklamangizni o'zingiz bosmang, AdMob hisobni bloklaydi.

## Pul ishlash variantlari
- **Pullik ilova**: oddiy, lekin so'z o'yinlarida kam yuklab olinadi.
- **Bepul + reklama** (AdMob): eng keng tarqalgan usul. Masalan, "reklama ko'rib +25 tanga".
- **Bepul + ichki xarid**: tanga paketlari, "reklamasiz" versiya.

Tavsiya: bepul + reklama + "reklamasiz" xaridi.
