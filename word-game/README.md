# Word Wheel: so'z o'yini (Android / Play Market)

Harflar g'ildiragidan barmoq bilan so'z chizib, krossvordni to'ldiradigan o'yin.

## Hozir nimalar bor
- 5 til: English, O'zbekcha, Русский, Türkçe, Español. Telefon tiliga qarab avtomatik tanlanadi.
- 64 ta daraja. Krossvord har bir darajada avtomatik quriladi (`www/layout.js`).
- Tangalar: daraja uchun +10, bonus so'z uchun +5, yordam (bitta harfni ochish) 25 tanga.
- Ovoz, tebranish, progress saqlanadi (`localStorage`).
- Internetsiz ishlaydi.

## Yangi daraja yoki til qo'shish
1. `www/levels.js` faylida kerakli tilga so'zlar ro'yxatini qo'shing, masalan: `["SALOM", "OLAM", "MOL"]`.
2. Yangi til uchun `www/i18n.js` faylida interfeys matnlarini tarjima qiling.
3. Tekshiring: `npm run check`. Har bir daraja to'g'ri joylashishi kerak.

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

## Pul ishlash variantlari
- **Pullik ilova**: oddiy, lekin so'z o'yinlarida kam yuklab olinadi.
- **Bepul + reklama** (AdMob): eng keng tarqalgan usul. Masalan, "reklama ko'rib +25 tanga".
- **Bepul + ichki xarid**: tanga paketlari, "reklamasiz" versiya.

Tavsiya: bepul + reklama + "reklamasiz" xaridi.
