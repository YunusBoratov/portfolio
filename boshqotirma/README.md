# Boshqotirma — IQ va mantiq o'yini

Telefon uchun mo'ljallangan o'zbekcha boshqotirma o'yini (HTML/CSS/JS, hech qanday kutubxonasiz).

## Imkoniyatlar
- **1492 ta savol**: topishmoqlar, mantiqiy masalalar, IQ (o'xshashlik, ortiqchasini topish, maxfiy amal), ketma-ketliklar, hisob masalalari, anagrammalar.
- **10 ta daraja**: savollar osondan boshlanib, qiyinlashib boradi. Har bir **yangi o'yin**da daraja ichidagi tartib aralashtiriladi.
- Har bir savolga **60 soniya**. Vaqt tugasa — davom etish uchun **majburiy reklama**.
- Har **5 ta savoldan keyin majburiy reklama**.
- Tangalar: to'g'ri javob +10, 💡 harf ochish (25), savolni o'tkazish (60), 🎁 reklama ko'rib +30.
- Sevimlilar (♥), ulashish, oflayn rejim (PWA — "Bosh ekranga qo'shish").

## Fayllar
| Fayl | Vazifasi |
|---|---|
| `questions.js` | Savollar bazasi: qo'lda yozilganlar + seed bilan yaratiladigan masalalar (javoblar kodda hisoblanadi) |
| `game.js` | O'yin mantig'i: taymer, klaviatura, tangalar, saqlash (localStorage) |
| `ads.js` | Reklama: brauzerda 5 soniyalik demo, Android ilovada AdMob |
| `style.css` | Dizayn |

## Sozlamalar
`game.js` boshida: `TIME`, `AD_EVERY`, `REWARD`, `HINT_COST`, `SKIP_COST`, `GIFT`.

## Haqiqiy reklama (AdMob) ulash
1. Loyihani Capacitor bilan Android ilovaga o'rang: `npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor-community/admob`, `npx cap init`, `webDir` = shu papka.
2. AdMob kabinetida ilova va reklama bloklarini yarating.
3. `ads.js` dagi `ADMOB_IDS` ni o'z ID'laringizga almashtiring (hozir Google'ning test ID'lari) va `initializeForTesting: true` ni olib tashlang.
