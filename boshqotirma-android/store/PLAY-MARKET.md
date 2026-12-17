# Boshqotirma — Google Play'ga joylash qo'llanmasi

## 0. Chiqarishdan oldin (MAJBURIY)

1. **AdMob'da ilova yarating** (AdMob → Ilovalar → Ilova qo'shish → Android, "Google Play'da hali yo'q").
   Uchta reklama bloki yarating: **Banner**, **Interstitial** (to'liq ekran), **Rewarded** (mukofotli).
2. ID'larni Claude'ga yuboring yoki o'zingiz yozing:
   - Ilova ID'si (`ca-app-pub-XXXX~YYYY`) → `android/app/src/main/res/values/strings.xml` → `admob_app_id`
   - 3 ta blok ID'si (`ca-app-pub-XXXX/ZZZZ`) → `../boshqotirma/ads.js` → `ADMOB.ids`, va `ADMOB.test = false`
3. Qayta yig'ing: `npm run bundle` → `android/app/build/outputs/bundle/release/app-release.aab`
4. Maxfiylik siyosati ochiq bo'lishi kerak: `boshqotirma/privacy.html` main branch'ga tushgach
   **https://yunusboratov.github.io/portfolio/boshqotirma/privacy.html** manzilida ochiladi (oching va tekshiring).

> ⚠️ Test reklama ID'lari bilan ilovani Play'ga chiqarmang. O'z reklamangizni ham hech qachon bosmang — AdMob akkaunti bloklanadi.

## 1. Ilova yaratish (Play Console → Ilova yaratish)

| Maydon | Qiymat |
|---|---|
| Ilova nomi | Boshqotirma: IQ va Mantiq |
| Standart til | O'zbekcha (uz) |
| Ilova yoki o'yin | O'yin |
| Bepul yoki pullik | Bepul |

## 2. Do'kon sahifasi (Main store listing)

**Nomi (30 belgigacha):**
```
Boshqotirma: IQ va Mantiq
```

**Qisqa tavsif (80 belgigacha):**
```
Topishmoq, mantiqiy masala va IQ savollar — osondan qiyinga. Aqlingizni sinang!
```

**To'liq tavsif:**
```
Boshqotirma — o'zbek tilidagi aqlni charxlovchi o'yin. Topishmoqlar, mantiqiy masalalar, IQ savollar, ketma-ketliklar va hisob masalalari sizni kutmoqda.

🧠 NIMASI QIZIQ?
• Yuzlab saralangan savollar — har biri qo'lda tekshirilgan
• 10 ta daraja: oson savollardan boshlanib, borgan sari qiyinlashadi
• Bir xil turdagi savollar ketma-ket chiqmaydi — har safar yangi mantiq
• Har bir savolga 60 soniya — tez o'ylang!
• Har yangi o'yinda savollar aralashtiriladi

🧩 SAVOL TURLARI
• Topishmoqlar — "Tishlari bor, lekin tishlamaydi..."
• Mantiqiy masalalar — tarozi, yosh, hafta kunlari, tezlik
• IQ savollar — qonuniyatni toping, ortiqchasini toping
• Ketma-ketliklar va hisob masalalari

💡 YORDAM
Qiyin savolda tangalar bilan bitta harfni oching yoki savolni o'tkazib yuboring. To'g'ri javob uchun tanga yig'ing!

✅ Internetsiz ham o'ynash mumkin
✅ Ro'yxatdan o'tish shart emas
✅ Har bir javobdan keyin qisqa izoh

Do'stlaringiz bilan savollarni ulashing va kim tezroq topishini sinab ko'ring!
```

**Grafika** (`store/` papkasida):
| Talab | Fayl |
|---|---|
| Ilova ikonasi 512×512 | `icon-512.png` |
| Banner (Feature graphic) 1024×500 | `feature-graphic-1024x500.png` |
| Telefon skrinshotlari (2–8 ta) | `screen-1-menu.png` … `screen-5-yordam.png` (1080×1920) |

**Toifa:** O'yinlar → **Viktorina** (Trivia) yoki **Boshqotirma** (Puzzle)
**Teglar:** Trivia, Puzzle, Brain games
**Kontakt email:** o'zingizniki (do'kon sahifasida ko'rinadi)
**Maxfiylik siyosati:** https://yunusboratov.github.io/portfolio/boshqotirma/privacy.html

## 3. Ilova kontenti (App content) — javoblar

| Bo'lim | Javob |
|---|---|
| **Maxfiylik siyosati** | Yuqoridagi havola |
| **Reklamalar** | **Ha**, ilovada reklama bor |
| **Ilovaga kirish (App access)** | Barcha funksiyalar cheklovsiz ochiq (login yo'q) |
| **Maqsadli auditoriya** | **13–15, 16–17, 18+** (13 yoshgacha bo'lganlarni belgilamang — aks holda "Families" talablari qo'llanadi) |
| **Bolalarni jalb qiladimi?** | Yo'q |
| **Kontent reytingi (IARC)** | Toifa: O'yin. Zo'ravonlik, qo'rqinchli, jinsiy, so'kinish, giyohvand, qimor — hammasiga **Yo'q**. Foydalanuvchilar o'zaro muloqot qiladimi — **Yo'q**. Joylashuvni ulashadimi — **Yo'q**. Raqamli xaridlar — **Yo'q**. Natija odatda: 3+ / PEGI 3 |
| **Yangiliklar ilovasimi** | Yo'q |
| **Hukumat ilovasimi** | Yo'q |
| **Moliyaviy xususiyatlar** | Yo'q |
| **Sog'liq** | Yo'q |
| **Reklama identifikatori (Advertising ID)** | **Ha**, ishlatiladi → maqsad: **Reklama yoki marketing** |

### Ma'lumotlar xavfsizligi (Data safety)
Ilovaning o'zi hech narsa to'plamaydi, lekin AdMob SDK to'playdi — shuni ko'rsatish kerak.
Google'ning rasmiy ko'rsatmasi bilan solishtirib chiqing: https://support.google.com/admob/answer/11128377

| Savol | Javob |
|---|---|
| Ma'lumot to'playdimi yoki ulashadimi? | **Ha** |
| Uzatishda shifrlanganmi? | **Ha** |
| Foydalanuvchi o'chirishni so'ray oladimi? | Yo'q (ilova shaxsiy ma'lumot saqlamaydi) |
| **Joylashuv → Taxminiy joylashuv** | To'planadi, ulashiladi · Maqsad: Reklama, Firibgarlikka qarshi |
| **Ilova faolligi → Ilova bilan o'zaro ta'sir** | To'planadi, ulashiladi · Maqsad: Reklama, Analitika |
| **Ilova ma'lumoti va unumdorligi → Nosozlik jurnallari, Diagnostika** | To'planadi, ulashiladi · Maqsad: Analitika, Firibgarlikka qarshi |
| **Qurilma yoki boshqa ID'lar** | To'planadi, ulashiladi · Maqsad: Reklama, Firibgarlikka qarshi |
| Ma'lumot to'plash majburiymi? | Majburiy (reklama uchun) |

## 4. Test va chiqarish

1. **Testing → Closed testing** (yoki shaxsiy yangi akkaunt bo'lsa majburiy): track yarating, testerlar email ro'yxatini qo'shing.
2. `app-release.aab` ni yuklang. **Play App Signing**'ga rozi bo'ling (Google ilovani o'zi imzolaydi, sizning `boshqotirma-upload.jks` — faqat yuklash kaliti).
3. Reliz nomi: `1.0.0`, izoh: `Birinchi versiya`.
4. Testerlarga havola yuboring. Akkauntingizga 12 tester / 14 kun talabi qo'llansa — shu muddat tugagach **Production**'ga so'rov yuboriladi.
5. 14 kun ichida yangi savollar qo'shilsa: `versionCode` ni oshiring (`android/app/build.gradle`: 1 → 2, `versionName` "1.0.1"), qayta yig'ing va xuddi shu track'ga yuklang.

## 5. Imzolash kaliti — JUDA MUHIM

- `android/boshqotirma-upload.jks` va `android/keystore.properties` (parollar) **gitga kiritilmagan**.
- Ikkalasini xavfsiz joyda saqlang (Google Drive + flesh). Yo'qolsa — Play Console orqali yuklash kalitini almashtirish mumkin, lekin bu bir necha kun oladi.
- Kalit sertifikati SHA-256: `58:EA:22:15:52:48:72:84:43:4C:79:D3:91:50:38:C5:DB:C2:60:35:5F:51:40:3E:6B:1C:FE:5F:33:AD:16:F0`
