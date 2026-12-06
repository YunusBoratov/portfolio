# Play Market sahifasi uchun materiallar

| Nima | Qayerda | O'lcham |
|---|---|---|
| Ilova ikonkasi | `../www/icon.png` | 512×512 |
| Banner (Feature graphic) | `feature/<til>.png` | 1024×500 |
| Telefon skrinshotlari (har bir tilda 4 ta) | `screenshots/<til>-1..4.png` | 1080×1920 |
| Nom, qisqa va to'liq tavsif | `listing/<til>.txt` | 30 / 80 / 4000 belgigacha |

Til kodlari va Play Console tillari: `en` → English (United States), `uz` → Uzbek, `ru` → Russian,
`tr` → Turkish, `es` → Spanish (Spain va Latin America), `de` → German, `fr` → French (France),
`pt` → Portuguese (Brazil), `id` → Indonesian.

## Play Console'ga yuklash
1. **Grow → Store presence → Main store listing**: asosiy til (English) uchun nom, qisqa tavsif,
   to'liq tavsif, ikonka, banner va skrinshotlarni yuklang.
2. **Manage translations → Add your own translations**: qolgan 8 tilni qo'shing va har biriga
   `listing/<til>.txt` matnini, `feature/<til>.png` va `screenshots/<til>-*.png` rasmlarini yuklang.
3. **Category**: Game → Word. **Tags**: Word, Puzzle, Crossword, Casual.
4. **Contains ads**: Yes.

## Qayta yaratish (o'yin o'zgarsa)
```
python3 -m http.server 8765 -d www &      # o'yinni ishga tushirish
node tools/capture-screens.js             # xom suratlar -> store/raw/
node tools/compose-screens.js             # sarlavhali skrinshotlar va bannerlar
```
Skrinshot sarlavhalari `captions.json` faylida.
