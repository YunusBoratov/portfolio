/* Boshqotirma — savollar bazasi.
 * Qo'lda yozilgan savollar (H) + qat'iy seed bilan yaratiladigan savollar (generatorlar).
 * Har bir savol: { id, lvl (1-10), cat, q, a, e (izoh, ixtiyoriy), num (javob raqammi) }
 */
(function () {
  "use strict";

  // ---------- Qo'lda yozilgan savollar: [daraja, turkum, savol, javob, izoh] ----------
  const H = [
    // ===== Topishmoqlar =====
    [1, "Topishmoq", "Tishlari bor, lekin hech qachon tishlamaydi. Har kuni sochingizga tegadi.", "TAROQ"],
    [1, "Topishmoq", "Oyoqsiz yuradi, qanotsiz uchadi, ko'zsiz yig'laydi.", "BULUT"],
    [1, "Topishmoq", "Yuragi yo'q, lekin kechayu kunduz chiqillab uradi.", "SOAT"],
    [1, "Topishmoq", "Sindirmaguningizcha undan foydalana olmaysiz.", "TUXUM"],
    [1, "Topishmoq", "Hamma joyda bor, lekin uni hech kim ko'rmagan. Usiz bir necha daqiqa ham yashay olmaysiz.", "HAVO"],
    [1, "Topishmoq", "Yomg'ir yog'sa ochiladi, uyda esa yig'ilib burchakda turadi.", "SOYABON"],
    [1, "Topishmoq", "U sizga tegishli, ammo boshqalar undan sizga nisbatan ancha ko'proq foydalanishadi.", "ISM", "Ismingizni o'zingizdan ko'ra boshqalar ko'proq aytishadi."],
    [1, "Topishmoq", "Qorong'ida yo'qoladi, yorug'da esa doim izingizdan yuradi.", "SOYA"],
    [1, "Topishmoq", "Ishlatgan sari ko'pik chiqaradi, o'zi esa kichrayib boradi.", "SOVUN"],
    [1, "Topishmoq", "Varaqlari bor, lekin daraxt emas. Ochiladi, yopiladi, ichida so'zlar yashaydi.", "KITOB"],
    [1, "Topishmoq", "Qanoti bor, lekin qush emas. Osmonda uchadi, lekin jonli emas.", "SAMOLYOT"],
    [1, "Topishmoq", "To'rt oyog'i bor, lekin bir qadam ham yurmagan. Ustida ovqatlanasiz.", "STOL"],
    [2, "Topishmoq", "Qanchalik ko'p quritsa, o'zi shunchalik ho'l bo'ladi.", "SOCHIQ"],
    [2, "Topishmoq", "Teshiklarga to'la, lekin suvni ushlab tura oladi.", "GUBKA"],
    [2, "Topishmoq", "Siz kulsangiz u ham kuladi, siz qovoq solsangiz u ham. Lekin u tirik emas.", "KO'ZGU"],
    [2, "Topishmoq", "Doim yuqoriga ko'tariladi, lekin hech qachon pastga tushmaydi.", "YOSH", "Yoshingiz faqat ortadi."],
    [2, "Topishmoq", "Suvda tug'iladi, lekin suvga tushsa yo'q bo'lib ketadi.", "TUZ"],
    [2, "Topishmoq", "Pastga ham tushadi, yuqoriga ham chiqadi, lekin joyidan bir qadam ham jilmaydi.", "ZINAPOYA"],
    [2, "Topishmoq", "Ko'zlaringizni yumganingizda ko'rasiz, ochganingizda yo'qoladi.", "TUSH"],
    [2, "Topishmoq", "Qancha ko'p qazisangiz, u shuncha kattalashadi.", "CHUQUR"],
    [2, "Topishmoq", "Bitta ko'zi bor, lekin hech narsani ko'rmaydi. Ortidan doim ip ergashadi.", "IGNA"],
    [2, "Topishmoq", "Yoqsangiz yig'laydi, yig'lagan sari bo'yi qisqaradi.", "SHAM"],
    [2, "Topishmoq", "Tishi yo'q, lekin mahkam tishlab turadi. Kalitni ko'rsa, og'zini ochadi.", "QULF"],
    [2, "Topishmoq", "Oqadi, lekin oyog'i yo'q. O'zani bor, lekin unda uxlamaydi. Oxiri dengizga quyiladi.", "DARYO"],
    [3, "Topishmoq", "Ertalab to'rt oyoqda, kunduzi ikki oyoqda, kechqurun uch oyoqda yuradi.", "ODAM", "Go'daklikda emaklaydi, katta bo'lib ikki oyoqda, qariganda hassa bilan yuradi."],
    [3, "Topishmoq", "Uning nomini aytishingiz bilanoq, uni buzasiz.", "SUKUT"],
    [3, "Topishmoq", "Shaharlari bor, lekin uylari yo'q. Daryolari bor, lekin suvi yo'q. O'rmonlari bor, lekin bitta ham daraxti yo'q.", "XARITA"],
    [3, "Topishmoq", "Kalitlari ko'p, lekin bitta ham eshik ochmaydi. Bo'sh joyi bor, lekin unga kira olmaysiz.", "KLAVIATURA"],
    [3, "Topishmoq", "Hamisha oldinda turadi, lekin hech qachon yetib kelmaydi.", "ERTAGA"],
    [3, "Topishmoq", "Qanchalik ko'p bo'lsa, shunchalik kam ko'rasiz.", "QORONG'ULIK"],
    [3, "Topishmoq", "Qanchalik ko'p olsangiz, ortingizda shunchalik ko'p iz qoldirasiz.", "QADAM"],
    [3, "Topishmoq", "Uni boshqa birovga aytsangiz, u endi sizniki bo'lmay qoladi.", "SIR"],
    [3, "Topishmoq", "Oyog'i yo'q, lekin kelib-ketib turadi. Qo'li yo'q, lekin sohilni yuvadi.", "TO'LQIN"],
    [3, "Topishmoq", "Otamning ham, onamning ham farzandiman, lekin hech kimning o'g'li emasman. Men kimman?", "QIZ"],
    [3, "Topishmoq", "Dumaloq, ichida okeanlar bor, lekin bir tomchi ham suvi yo'q. Uni qo'lingizda aylantirasiz.", "GLOBUS"],
    [3, "Topishmoq", "Tili bor, lekin gapirmaydi. Chalinsa, hamma eshitadi.", "QO'NG'IROQ"],
    [3, "Topishmoq", "Besh aka-ukaning bitta uyi bor, lekin har birining alohida xonasi. Qishda siz bilan birga yuradi.", "QO'LQOP"],
    [3, "Topishmoq", "Tunda chiqadi, lekin o'zi nur sochmaydi — boshqaning nurini qaytaradi.", "OY"],
    [4, "Topishmoq", "Undan yengil narsa yo'q, lekin eng kuchli odam ham uni bir necha daqiqadan ortiq ushlab turolmaydi.", "NAFAS"],
    [4, "Topishmoq", "Uni boshqalarga bergan sari o'zingizda kamaymaydi, aksincha ko'payadi.", "BILIM"],
    [4, "Topishmoq", "Bitta teshikdan kirib, uchta teshikdan chiqasiz. Chiqqaningizdan keyin esa uning ichida bo'lasiz.", "KO'YLAK"],
    [4, "Topishmoq", "Ishlatmasangiz zanglaydi, ishlatgan sari charxlanadi. Lekin u temir emas.", "AQL"],
    [4, "Topishmoq", "Ikki aka-uka burunning ikki tomonida yashaydi, lekin bir-birini hech qachon ko'ra olmaydi.", "KO'Z"],
    [4, "Topishmoq", "Burchakda jimgina turadi-yu, butun dunyoni aylanib chiqadi. Konvertga yopishtiriladi.", "MARKA"],
    [4, "Topishmoq", "Bir kishi yomg'irda soyabonsiz va bosh kiyimsiz yurdi, lekin birorta ham sochi ho'l bo'lmadi. Nega? U ...", "KAL"],
    [4, "Topishmoq", "Qaysi so'z har doim noto'g'ri yoziladi?", "NOTO'G'RI", "\"Noto'g'ri\" so'zi doim aynan \"noto'g'ri\" deb yoziladi."],
    [5, "Topishmoq", "Kechasi hech kim ko'rmaganda tushadi, ertalab maysalar ustida yaltiraydi, quyosh chiqqach g'oyib bo'ladi.", "SHABNAM"],
    [5, "Topishmoq", "Uni yasagan kishi sotadi, sotib olgan kishi ishlatmaydi, ishlatgan kishi esa buni bilmaydi.", "TOBUT"],
    [5, "Topishmoq", "Hammaga beriladi, ammo hech kim uni to'xtata olmaydi, qaytarib ham bo'lmaydi. Uni yo'qotish eng katta isrof.", "VAQT"],

    // ===== Mantiq =====
    [1, "Mantiq", "Musobaqada ikkinchi o'rinda yugurayotgan sportchini quvib o'tdingiz. Endi nechanchi o'rindasiz?", "2", "Siz ikkinchini quvib o'tdingiz — uning o'rnini egalladingiz, birinchi esa hali oldinda."],
    [1, "Mantiq", "Qaysi biri og'irroq: 1 kg paxtami yoki 1 kg temirmi? (PAXTA, TEMIR yoki TENG)", "TENG"],
    [2, "Mantiq", "Bir yilda nechta oyda 28 kun bor?", "12", "Hamma oylarda kamida 28 kun bor."],
    [2, "Mantiq", "Fermerning 17 ta qo'yi bor edi. To'qqiztasidan boshqa hammasi qochib ketdi. Nechta qo'y qoldi?", "9"],
    [2, "Mantiq", "Shifokor sizga 3 ta tabletka berib, har yarim soatda bittadan ichishni buyurdi. Hamma tabletkalar necha daqiqada tugaydi?", "60", "Birinchisi darhol, ikkinchisi 30-daqiqada, uchinchisi 60-daqiqada."],
    [2, "Mantiq", "Ikki ota va ikki o'g'il baliq oviga borib, 3 ta baliq tutishdi. Har biriga bittadan baliq tegdi. Ular necha kishi edi?", "3", "Bobo, ota va o'g'il: ota ham ota, ham o'g'il."],
    [2, "Mantiq", "Qorong'i xonaga bitta gugurt bilan kirdingiz. Xonada sham, moychiroq va pechka bor. Birinchi navbatda nimani yoqasiz?", "GUGURT"],
    [2, "Mantiq", "Bir yilda nechta oy 31 kundan iborat?", "7", "Yanvar, mart, may, iyul, avgust, oktabr, dekabr."],
    [3, "Mantiq", "Ota va o'g'il avtohalokatga uchradi. Ota voqea joyida halok bo'ldi, o'g'ilni kasalxonaga olib kelishdi. Jarroh: \"Men uni operatsiya qila olmayman, u mening o'g'lim!\" dedi. Jarroh bolaning kimi?", "ONASI"],
    [3, "Mantiq", "Bir xonaning 4 ta burchagida bittadan mushuk o'tiribdi. Har bir mushukning qarshisida 3 ta mushuk bor. Xonada jami nechta mushuk bor?", "4"],
    [3, "Mantiq", "Ko'ldagi nilufarlar har kuni ikki baravar ko'payadi va 48 kunda butun ko'lni qoplaydi. Ko'lning yarmini necha kunda qoplaydi?", "47"],
    [3, "Mantiq", "1000 ga 40 qo'shing. Yana 1000 qo'shing. Keyin 30, yana 1000, keyin 20, yana 1000 va nihoyat 10 qo'shing. Natija qancha?", "4100", "Ko'pchilik 5000 deydi, lekin to'g'risi 4100."],
    [3, "Mantiq", "Bitta g'isht 1 kg va yana yarim g'isht og'irlikda. Bitta g'isht necha kilogramm?", "2", "Yarim g'isht = 1 kg, demak butun g'isht 2 kg."],
    [3, "Mantiq", "Ota 4 o'g'liga: \"Har biringizning bittadan singlingiz bor\" dedi. Oilada jami nechta farzand bor?", "5", "Hamma o'g'illarning singlisi — bitta qiz."],
    [3, "Mantiq", "Uch nafar shifokor Rustamni o'z akalari deyishadi. Rustam esa: \"Mening bitta ham ukam yo'q\" deydi. Ikkalasi ham rost gapirayapti. Shifokorlar Rustamga kim bo'ladi?", "SINGIL"],
    [4, "Mantiq", "Shisha probkasi bilan birga 1100 so'm turadi. Shisha probkadan 1000 so'm qimmat. Probka necha so'm?", "50", "Probka 50, shisha 1050: jami 1100."],
    [4, "Mantiq", "5 ta dastgoh 5 ta detalni 5 daqiqada yasaydi. 100 ta dastgoh 100 ta detalni necha daqiqada yasaydi?", "5", "Har bir dastgoh bitta detalni 5 daqiqada yasaydi."],
    [4, "Mantiq", "6 yoshimda singlim mendan ikki baravar kichik edi. Hozir men 70 yoshdaman. Singlim necha yoshda?", "67", "Farq 3 yosh va u o'zgarmaydi."],
    [4, "Mantiq", "Uchta qutining yorliqlari: \"Olma\", \"Nok\", \"Aralash\". Barcha yorliqlar noto'g'ri yopishtirilgan. Hammasini to'g'rilash uchun eng kamida nechta mevani olib ko'rish kerak?", "1", "\"Aralash\" qutidan bitta meva oling — u qolgan ikkitasini ham aniqlab beradi."],
    [4, "Mantiq", "Bir sutkada (24 soat) soat mili va minut mili necha marta ustma-ust tushadi?", "22"],
    [4, "Mantiq", "Ikki ona va ikki qiz bitta xonada o'tiribdi. Xonada eng kamida necha kishi bor?", "3", "Buvi, ona va qiz."],
    [4, "Mantiq", "Ota-onamning farzandi, lekin na akam, na ukam, na opam, na singlim. U kim?", "MEN"],
    [4, "Mantiq", "Bitta tuxumni 4 daqiqada qaynatish mumkin. 6 ta tuxumni bitta qozonda bir vaqtda qaynatish necha daqiqa oladi?", "4"],
    [4, "Mantiq", "Kubning nechta qirrasi bor?", "12"],
    [5, "Mantiq", "Bir kishi suratga qarab dedi: \"Mening aka-ukam ham, opa-singlim ham yo'q, lekin bu odamning otasi — mening otamning o'g'li.\" Suratdagi odam unga kim bo'ladi?", "O'G'LI", "\"Otamning o'g'li\" — uning o'zi. Demak, suratdagi odamning otasi — u."],
    [5, "Mantiq", "Onamning yagona akasining yagona singlisi menga kim bo'ladi?", "ONAM"],
    [5, "Mantiq", "Sakkizta bir xil ko'rinishdagi tangadan bittasi yengilroq. Pallali tarozida eng kamida necha marta tortib, uni aniq topish mumkin?", "2", "3+3 ni torting. Teng bo'lsa — qolgan 2 tadan; teng bo'lmasa — yengil 3 talikdan 1+1 ni torting."],
    [5, "Mantiq", "Savatda 5 ta olma bor edi. Siz ularni 5 ta bolaga bittadan berdingiz, lekin savatda bitta olma qoldi. Oxirgi bolaga olma nima bilan birga berildi?", "SAVAT"],
    [5, "Mantiq", "Bir kishi 8 kun davomida kunduzi umuman uxlamadi, lekin charchamadi ham. U qachon uxlagan?", "KECHASI"],
    [5, "Mantiq", "Agar 2 kishi 2 ta chuqurni 2 soatda qazisa, 1 kishi 1 ta chuqurni necha soatda qazadi?", "2"],
    [5, "Mantiq", "Uchta mushuk uchta sichqonni 3 daqiqada tutadi. 100 ta sichqonni 100 daqiqada nechta mushuk tutadi?", "3", "3 ta mushuk har daqiqada 1 ta sichqon tutadi."],
    [5, "Mantiq", "Kitob 100 so'm va yana o'z narxining yarmiga teng turadi. Kitob necha so'm?", "200", "Narxning yarmi 100 so'm, demak narx 200."],
    [6, "Mantiq", "Ayiq 1 km janubga, 1 km sharqqa, 1 km shimolga yurib, chiqqan joyiga qaytib keldi. Ayiq qanday rangda?", "OQ", "Bunday yo'l Shimoliy qutbdan boshlanadi — u yerda oq ayiqlar yashaydi."],
    [6, "Mantiq", "27 ta bir xil tangadan bittasi yengilroq. Pallali tarozida eng kamida necha marta tortib, uni aniq topish mumkin?", "3", "Har tortishda guruhni 3 ga bo'lasiz: 27 → 9 → 3 → 1."],
    [6, "Mantiq", "100 kishidan 90 tasi choyni, 80 tasi kofeni yaxshi ko'radi. Ikkalasini ham yaxshi ko'radiganlar kamida nechta?", "70", "90 + 80 − 100 = 70."],
    [6, "Mantiq", "Oilada har bir qizning aka-ukalari soni opa-singillari soniga teng. Har bir o'g'ilning esa opa-singillari aka-ukalaridan ikki baravar ko'p. Oilada nechta farzand bor?", "7", "4 qiz va 3 o'g'il."],
    [6, "Mantiq", "Soat 6 ni 5 soniyada chaladi (6 ta zarb). 12 ni necha soniyada chaladi?", "11", "6 zarb orasida 5 ta oraliq: har biri 1 soniya. 12 zarbda 11 ta oraliq."],
    [6, "Mantiq", "Katta kubni bo'yab, keyin 27 ta bir xil kichik kubchaga bo'lishdi. Nechta kubchaning hech bir tomoni bo'yalmagan?", "1"],
    [6, "Mantiq", "Katta kubni bo'yab, 27 ta kichik kubchaga bo'lishdi. Nechta kubchaning aynan 2 ta tomoni bo'yalgan?", "12", "Har bir qirraning o'rtasidagi kubcha: 12 ta qirra."],
    [6, "Mantiq", "Katta kubni bo'yab, 27 ta kichik kubchaga bo'lishdi. Nechta kubchaning aynan 1 ta tomoni bo'yalgan?", "6"],
    [6, "Mantiq", "Barcha mushuklar hayvon. Ba'zi hayvonlar qora rangda. Demak, ba'zi mushuklar albatta qora bo'ladimi? (HA yoki YO'Q)", "YO'Q", "Qora hayvonlar orasida mushuk bo'lmasligi ham mumkin."],
    [6, "Mantiq", "Tetraedrning (uchburchakli piramida) nechta yog'i bor?", "4"],
    [7, "Mantiq", "Orolda ritsarlar doim rost, yolg'onchilar doim yolg'on gapiradi. A dedi: \"Biz ikkalamiz ham yolg'onchimiz.\" A va B dan nechtasi ritsar?", "1", "A ritsar bo'lsa, gapi yolg'on bo'lib qoladi — demak A yolg'onchi, gapi yolg'on, ya'ni B ritsar."],
    [7, "Mantiq", "Sinfda 30 o'quvchi bor. 18 tasi futbol, 15 tasi shaxmat o'ynaydi, 5 tasi hech birini o'ynamaydi. Ikkalasini ham o'ynaydiganlar nechta?", "8", "18 + 15 − (30 − 5) = 8."],
    [7, "Mantiq", "Katta kubni bo'yab, 64 ta bir xil kubchaga (4×4×4) bo'lishdi. Nechta kubchaning hech bir tomoni bo'yalmagan?", "8", "Ichki 2×2×2 kub."],
    [7, "Mantiq", "Katta kubni bo'yab, 64 ta kubchaga (4×4×4) bo'lishdi. Nechta kubchaning aynan 1 ta tomoni bo'yalgan?", "24", "Har bir yoqda 2×2 = 4 ta, 6 ta yoq."],
    [7, "Mantiq", "Yassi pitsani 3 ta to'g'ri kesim bilan eng ko'pi bilan nechta bo'lakka bo'lish mumkin?", "7"],
    [7, "Mantiq", "Ikkita soat bor: biri umuman yurmaydi, ikkinchisi har kuni 1 daqiqa orqada qoladi. Qaysi biri aniq vaqtni ko'proq ko'rsatadi? (BIRINCHI yoki IKKINCHI)", "BIRINCHI", "To'xtagan soat kuniga 2 marta aniq vaqtni ko'rsatadi, ikkinchisi esa taxminan 2 yilda bir marta."],
    [7, "Mantiq", "81 ta bir xil tangadan bittasi yengilroq. Pallali tarozida eng kamida necha marta tortib, uni aniq topish mumkin?", "4"],
    [8, "Mantiq", "Agar 1 = 5, 2 = 25, 3 = 125, 4 = 625 bo'lsa, 5 = ?", "1", "Birinchi qatorning o'zida yozilgan: 1 = 5, demak 5 = 1."],
    [8, "Mantiq", "Yassi pitsani 4 ta to'g'ri kesim bilan eng ko'pi bilan nechta bo'lakka bo'lish mumkin?", "11"],
    [8, "Mantiq", "Hech bir baliq qush emas. Ba'zi qushlar suzadi. Demak, suzadiganlarning ba'zilari baliq emasmi? (HA yoki YO'Q)", "HA", "Suzadigan qushlar baliq emas."],
    [8, "Mantiq", "1 dan 100 gacha bo'lgan sonlarni yozib chiqishda 9 raqami necha marta ishlatiladi?", "20"],
    [8, "Mantiq", "1 dan 100 gacha bo'lgan sonlarni yozib chiqishda 1 raqami necha marta ishlatiladi?", "21"],
    [8, "Mantiq", "Bir sutkada soat va minut millari necha marta to'g'ri burchak hosil qiladi?", "44"],
    [8, "Mantiq", "3 kishi 3 kunda 3 qozon osh yeydi. 9 kishi 9 kunda necha qozon osh yeydi?", "27", "Bir kishi bir kunda 1/3 qozon yeydi: 9 × 9 ÷ 3 = 27."],
    [8, "Mantiq", "Velosipedchi A dan B ga 20 km/soat, qaytishda esa 30 km/soat tezlikda yurdi. Uning butun yo'ldagi o'rtacha tezligi necha km/soat?", "24", "Masofa 60 km bo'lsin: borish 3 soat, qaytish 2 soat. 120 ÷ 5 = 24."],
    [9, "Mantiq", "Yigit dedi: \"Kechadan oldingi kuni men 17 yoshda edim, kelasi yil esa 20 yoshga to'laman.\" Uning tug'ilgan kuni qaysi oyda?", "DEKABR", "Tug'ilgan kuni 31-dekabr, bugun 1-yanvar."],
    [9, "Mantiq", "Baliqning boshi 9 sm. Dumi bosh va tananing yarmi yig'indisiga teng. Tanasi esa bosh va dum yig'indisiga teng. Baliqning butun uzunligi necha sm?", "72", "Bosh 9, dum 27, tana 36."],
    [9, "Mantiq", "Ketma-ketlikni davom ettiring:\n1, 11, 21, 1211, 111221, ?", "312211", "Har bir son oldingisini \"o'qiydi\": 111221 = uchta 1, ikkita 2, bitta 1."],
    [10, "Mantiq", "Yo'lakda 100 ta yopiq eshik bor. 1-kishi hamma eshikni ochadi, 2-kishi har 2-eshikning holatini o'zgartiradi, 3-kishi har 3-eshikni va hokazo 100-kishigacha. Oxirida nechta eshik ochiq qoladi?", "10", "Faqat to'liq kvadrat raqamli eshiklar: 1, 4, 9, ..., 100."],
    [10, "Mantiq", "Shaxmat taxtasida jami nechta kvadrat bor (barcha o'lchamdagilarni hisoblang)?", "204", "1² + 2² + ... + 8² = 204."],

    // ===== Hisob =====
    [5, "Hisob", "2 ning 10-darajasi nechaga teng?", "1024"],
    [6, "Hisob", "1 dan 100 gacha bo'lgan barcha sonlar yig'indisi qancha?", "5050", "(1 + 100) × 50 = 5050."],
    [7, "Hisob", "1 dan 50 gacha bo'lgan barcha toq sonlar yig'indisi qancha?", "625", "Birinchi 25 ta toq son yig'indisi 25² = 625."],
    [4, "Ketma-ketlik", "Ketma-ketlikni davom ettiring:\n2, 3, 5, 7, 11, 13, ?", "17", "Tub sonlar."],
    [6, "Ketma-ketlik", "Ketma-ketlikni davom ettiring:\n1, 2, 6, 24, 120, ?", "720", "×2, ×3, ×4, ×5, ×6."],

    // ===== IQ: o'xshashlik va ortiqchasi =====
    [1, "IQ", "Kun — hafta, oy — ?", "YIL"],
    [1, "IQ", "Ko'z — ko'rish, quloq — ?", "ESHITISH"],
    [2, "IQ", "Qo'l — qo'lqop, oyoq — ?", "PAYPOQ"],
    [2, "IQ", "Rassom — mo'yqalam, yozuvchi — ?", "QALAM"],
    [2, "IQ", "Sut — sigir, asal — ?", "ASALARI"],
    [2, "IQ", "Gramm — kilogramm, metr — ?", "KILOMETR"],
    [3, "IQ", "Qush — qanot, baliq — ?", "SUZGICH"],
    [3, "IQ", "Askar — armiya, futbolchi — ?", "JAMOA"],
    [3, "IQ", "Soat — vaqt, termometr — ?", "HARORAT"],
    [3, "IQ", "Oyoq — tizza, qo'l — ?", "TIRSAK"],
    [3, "IQ", "Qo'y — qo'zi, ot — ?", "TOY"],
    [4, "IQ", "Sigir — buzoq, echki — ?", "ULOQ"],
    [1, "IQ", "Ortiqchasini toping:\nOLMA, NOK, SABZI, O'RIK, GILOS", "SABZI", "Qolganlari meva."],
    [2, "IQ", "Ortiqchasini toping:\nTOSHKENT, SAMARQAND, BUXORO, OLMAOTA, XIVA", "OLMAOTA", "Qolganlari O'zbekiston shaharlari."],
    [2, "IQ", "Ortiqchasini toping:\nKVADRAT, ROMB, TRAPETSIYA, DOIRA, PARALLELOGRAMM", "DOIRA", "Qolganlari to'rtburchaklar."],
    [2, "IQ", "Ortiqchasini toping:\nMETR, SANTIMETR, KILOGRAMM, KILOMETR, MILLIMETR", "KILOGRAMM", "Qolganlari uzunlik birliklari."],
    [2, "IQ", "Ortiqchasini toping:\n1, 4, 9, 16, 20, 25", "20", "Qolganlari to'liq kvadratlar."],
    [3, "IQ", "Ortiqchasini toping:\nMERKURIY, VENERA, OY, MARS, YUPITER", "OY", "Oy — sayyora emas, yo'ldosh."],
    [3, "IQ", "Ortiqchasini toping:\n16, 25, 36, 48, 64", "48"],
    [3, "IQ", "Ortiqchasini toping:\n2, 4, 8, 16, 24, 32", "24", "Qolganlari 2 ning darajalari."],
    [4, "IQ", "Ortiqchasini toping:\n3, 5, 7, 9, 11, 13", "9", "9 — tub son emas."],
    [4, "IQ", "Ortiqchasini toping:\n8, 27, 64, 100, 125", "100", "Qolganlari kublar."],
    [4, "IQ", "Ortiqchasini toping:\nPINGVIN, TUYAQUSH, KIVI, BURGUT", "BURGUT", "Faqat burgut ucha oladi."],
    [4, "IQ", "Ortiqchasini toping:\nODAM, ILON, DELFIN, KO'RSHAPALAK, SIGIR", "ILON", "Qolganlari sut emizuvchilar."],
    [4, "IQ", "Ortiqchasini toping:\nMIS, TEMIR, OLTIN, OLMOS, KUMUSH", "OLMOS", "Qolganlari metallar."],
    [4, "IQ", "Ortiqchasini toping:\n121, 343, 454, 565, 678", "678", "Qolganlari ikki tomondan bir xil o'qiladi."],
    [4, "IQ", "Ortiqchasini toping:\nNIL, AMAZONKA, AMUDARYO, BAYKAL, MISSISIPI", "BAYKAL", "Baykal — ko'l, qolganlari daryolar."],
    [5, "IQ", "Ortiqchasini toping:\nKIT, AKULA, DELFIN, TYULEN", "AKULA", "Akula — baliq, qolganlari sut emizuvchilar."],
    [5, "IQ", "Ortiqchasini toping:\n11, 13, 17, 19, 21, 23", "21", "21 = 3 × 7, tub emas."],
    [5, "IQ", "Ortiqchasini toping:\nXLOR, KISLOROD, AZOT, TEMIR, VODOROD", "TEMIR", "Qolganlari oddiy sharoitda gaz."],
    [5, "IQ", "Bu harf \"Toshkent\" so'zida ikki marta, \"Termiz\" so'zida bir marta uchraydi, \"Buxoro\" so'zida esa umuman yo'q. Qaysi harf?", "T"],
  ];

  // ---------- Anagramma uchun so'zlar ----------
  const WORDS = {
    "hayvon": ["ARSLON", "YO'LBARS", "TUYA", "QUYON", "BURGUT", "TOVUS", "KAPTAR", "CHUMOLI", "ASALARI", "KAPALAK", "TIMSOH", "DELFIN", "JIRAFA", "KARKIDON", "BEGEMOT", "ZEBRA", "KENGURU", "BO'RI", "TULKI", "AYIQ", "MAYMUN", "ILON", "TOSHBAQA", "QARG'A", "LAYLAK", "CHUMCHUQ", "SINCHALAK", "QUNDUZ", "OHU", "TUYAQUSH"],
    "meva yoki sabzavot": ["OLMA", "ANOR", "UZUM", "BEHI", "O'RIK", "SHAFTOLI", "GILOS", "QOVUN", "TARVUZ", "ANJIR", "XURMO", "LIMON", "APELSIN", "MANDARIN", "BANAN", "KARTOSHKA", "SABZI", "PIYOZ", "BODRING", "POMIDOR", "QALAMPIR", "KARAM", "LAVLAGI", "SARIMSOQ", "QOVOQ"],
    "O'zbekiston shahri": ["TOSHKENT", "SAMARQAND", "BUXORO", "XIVA", "NAMANGAN", "ANDIJON", "FARG'ONA", "QARSHI", "TERMIZ", "NUKUS", "NAVOIY", "JIZZAX", "GULISTON", "URGANCH", "MARG'ILON", "QO'QON", "SHAHRISABZ", "CHIRCHIQ", "ANGREN", "DENOV"],
    "kasb": ["SHIFOKOR", "O'QITUVCHI", "HAYDOVCHI", "DURADGOR", "MUHANDIS", "OSHPAZ", "TIKUVCHI", "SARTAROSH", "DEHQON", "QURUVCHI", "UCHUVCHI", "DASTURCHI", "JURNALIST", "HAKAM", "ADVOKAT", "RASSOM"],
    "buyum yoki transport": ["KOMPYUTER", "TELEFON", "DERAZA", "ESHIK", "GILAM", "CHOYNAK", "PIYOLA", "QOSHIQ", "PICHOQ", "SANDIQ", "CHIROQ", "KO'ZOYNAK", "VELOSIPED", "MASHINA", "POYEZD", "KEMA", "DIVAN", "ROYAL"],
    "fan": ["MATEMATIKA", "FIZIKA", "KIMYO", "BIOLOGIYA", "TARIX", "GEOGRAFIYA", "ADABIYOT", "ASTRONOMIYA", "INFORMATIKA", "GEOMETRIYA"],
  };

  // ---------- Yordamchilar ----------
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      chance: (p) => next() < p,
    };
  }
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const tokens = (s) => s.toUpperCase().replace(/[ʻʼ’‘`]/g, "'").match(/[OG]'|[^\s]/g) || [];
  const DAYS = ["DUSHANBA", "SESHANBA", "CHORSHANBA", "PAYSHANBA", "JUMA", "SHANBA", "YAKSHANBA"];
  const dl = (i) => DAYS[((i % 7) + 7) % 7].toLowerCase();
  const DAY = (i) => DAYS[((i % 7) + 7) % 7];
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const NAMES = ["Ali", "Vali", "Sardor", "Jasur", "Bobur", "Aziz", "Doniyor", "Sherzod", "Kamola", "Nilufar", "Madina", "Dilnoza", "Otabek", "Jamshid", "Shahzod", "Sevara"];
  const SEQ = "Ketma-ketlikni davom ettiring:\n";

  // ---------- Generatorlar ----------
  const G = [];
  const gen = (n, cat, f) => G.push({ n, cat, f });

  // Arifmetik progressiya
  gen(50, "Ketma-ketlik", (r) => {
    const down = r.chance(0.3);
    const d = r.int(2, 15) * (down ? -1 : 1);
    const a = down ? r.int(90, 160) : r.int(1, 60);
    const s = [0, 1, 2, 3, 4, 5].map((i) => a + d * i);
    return { lvl: Math.abs(d) <= 6 ? 2 : 3, q: SEQ + s.slice(0, 5).join(", ") + ", ?", a: s[5], e: `Har bir son oldingisidan ${Math.abs(d)} ga ${d > 0 ? "katta" : "kichik"}.` };
  });

  // Geometrik progressiya
  gen(40, "Ketma-ketlik", (r) => {
    if (r.chance(0.3)) {
      const k = r.int(1, 15), s = [32, 16, 8, 4, 2, 1].map((x) => x * k);
      return { lvl: 3, q: SEQ + s.slice(0, 5).join(", ") + ", ?", a: s[5], e: "Har bir son oldingisining yarmi." };
    }
    const a = r.int(1, 7), m = r.int(2, 4);
    const s = [0, 1, 2, 3, 4].map((i) => a * m ** i);
    return { lvl: m === 2 ? 2 : 3, q: SEQ + s.slice(0, 4).join(", ") + ", ?", a: s[4], e: `Har bir son oldingisidan ${m} marta katta.` };
  });

  // Ikkinchi tartibli ayirma
  gen(50, "Ketma-ketlik", (r) => {
    const a = r.int(1, 20), d0 = r.int(1, 6), c = r.int(1, 4);
    const s = [a];
    for (let i = 0; i < 5; i++) s.push(s[i] + d0 + c * i);
    const diffs = [0, 1, 2, 3, 4].map((i) => d0 + c * i);
    return { lvl: c === 1 ? 3 : c === 2 ? 4 : 5, q: SEQ + s.slice(0, 5).join(", ") + ", ?", a: s[5], e: `Ayirmalar: ${diffs.join(", ")} — har safar ${c} ga ortadi.` };
  });

  // Ikki ketma-ketlik aralash
  gen(40, "Ketma-ketlik", (r) => {
    const a = r.int(1, 20), p = r.int(2, 9), b = r.int(30, 70);
    let q = r.int(-6, 6);
    if (q === 0) q = -3;
    const s = [a, b, a + p, b + q, a + 2 * p, b + 2 * q, a + 3 * p, b + 3 * q];
    return { lvl: 6, q: SEQ + s.slice(0, 7).join(", ") + ", ?", a: s[7], e: `Toq o'rinlarda: +${p}; juft o'rinlarda: ${q > 0 ? "+" : "−"}${Math.abs(q)}.` };
  });

  // Fibonachchi turidagi
  gen(30, "Ketma-ketlik", (r) => {
    if (r.chance(0.35)) {
      const s = [r.int(1, 4), r.int(1, 4), r.int(1, 6)];
      while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]);
      return { lvl: 7, q: SEQ + s.slice(0, 6).join(", ") + ", ?", a: s[6], e: "Har bir son oldingi uchta son yig'indisiga teng." };
    }
    const s = [r.int(1, 9), r.int(1, 12)];
    while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]);
    return { lvl: 4, q: SEQ + s.slice(0, 6).join(", ") + ", ?", a: s[6], e: "Har bir son oldingi ikki son yig'indisiga teng." };
  });

  // Daraja va kvadratlar
  gen(30, "Ketma-ketlik", (r) => {
    const kind = r.int(0, 4), st = r.int(1, 6);
    let f, e, lvl;
    if (kind === 0) { const k = r.int(1, 9) * (r.chance(0.5) ? 1 : -1); f = (n) => n * n + k; e = `n² ${k > 0 ? "+" : "−"} ${Math.abs(k)}`; lvl = 5; }
    else if (kind === 1) { f = (n) => n * n * n; e = "Kublar: n³"; lvl = 5; }
    else if (kind === 2) { f = (n) => n * (n + 1); e = "n × (n + 1)"; lvl = 6; }
    else if (kind === 3) { const k = r.int(0, 5); f = (n) => 2 ** n + k; e = `2ⁿ${k ? " + " + k : ""}`; lvl = 6; }
    else { const k = r.int(1, 5); f = (n) => n * n * n - k; e = `n³ − ${k}`; lvl = 7; }
    const s = [0, 1, 2, 3, 4, 5].map((i) => f(st + i));
    if (s[0] < 0) return null;
    return { lvl, q: SEQ + s.slice(0, 5).join(", ") + ", ?", a: s[5], e: `Qoida: ${e}.` };
  });

  // x → m·x + b
  gen(40, "Ketma-ketlik", (r) => {
    const m = r.chance(0.65) ? 2 : 3;
    let b = r.int(-3, 5);
    if (b === 0) b = 1;
    const s = [r.int(1, 6)];
    for (let i = 0; i < 5; i++) s.push(s[i] * m + b);
    if (s.some((x) => x <= 0) || s[5] > 9999) return null;
    return { lvl: m === 2 ? 6 : 8, q: SEQ + s.slice(0, 5).join(", ") + ", ?", a: s[5], e: `Har bir son: oldingisi × ${m} ${b > 0 ? "+" : "−"} ${Math.abs(b)}.` };
  });

  // Navbatma-navbat amallar
  gen(40, "Ketma-ketlik", (r) => {
    const st = r.int(1, 9), a = r.int(1, 6), b = r.int(2, 3), minus = r.chance(0.4), mulFirst = r.chance(0.5);
    const s = [st];
    for (let i = 0; i < 6; i++) {
      const mul = (i % 2 === 0) === mulFirst;
      s.push(mul ? s[i] * b : minus ? s[i] - a : s[i] + a);
    }
    if (s.some((x) => x <= 0) || s[6] > 9999) return null;
    const ops = mulFirst ? `×${b}, ${minus ? "−" : "+"}${a}` : `${minus ? "−" : "+"}${a}, ×${b}`;
    return { lvl: minus ? 8 : 7, q: SEQ + s.slice(0, 6).join(", ") + ", ?", a: s[6], e: `Amallar navbatma-navbat: ${ops}, ...` };
  });

  // Harflar ketma-ketligi
  gen(40, "Ketma-ketlik", (r) => {
    const kind = r.int(0, 3);
    let idx = [], lvl, e;
    if (kind === 0) { const st = r.int(2, 5); const a = r.int(0, 25 - 5 * st); for (let i = 0; i < 6; i++) idx.push(a + st * i); lvl = st <= 2 ? 3 : 4; e = `Har safar ${st} ta harf oldinga.`; }
    else if (kind === 1) { const st = r.int(2, 5); const a = r.int(5 * st, 25); for (let i = 0; i < 6; i++) idx.push(a - st * i); lvl = 5; e = `Har safar ${st} ta harf orqaga.`; }
    else if (kind === 2) { const a = r.int(0, 10); let c = a; for (let i = 0; i < 6; i++) { idx.push(c); c += i + 1; } lvl = 6; e = "Qadamlar: +1, +2, +3, +4, +5."; }
    else { const p = r.int(1, 2), q = p + r.int(1, 2); const a = r.int(0, 25 - 3 * (p + q)); let c = a; for (let i = 0; i < 6; i++) { idx.push(c); c += i % 2 === 0 ? p : q; } lvl = 6; e = `Qadamlar navbatma-navbat: +${p}, +${q}.`; }
    if (idx.some((x) => x < 0 || x > 25)) return null;
    const L = idx.map((i) => ABC[i]);
    return { lvl, q: "Lotin alifbosi (A–Z) bo'yicha davom ettiring:\n" + L.slice(0, 5).join(", ") + ", ?", a: L[5], e };
  });

  // Quduqdagi shilliqqurt
  gen(30, "Mantiq", (r) => {
    const u = r.int(2, 8), d = r.int(1, u - 1), D = r.int(u + 3, 40);
    const days = Math.ceil((D - u) / (u - d)) + 1;
    return { lvl: 5, q: `Shilliqqurt chuqurligi ${D} metr bo'lgan quduq tubida. U kunduzi ${u} metr yuqoriga ko'tariladi, kechasi esa ${d} metr pastga sirpanib tushadi. U nechanchi kuni quduqdan chiqib oladi?`, a: days, e: `Har sutkada ${u - d} m ko'tariladi, lekin oxirgi kuni ${u} m chiqib, qaytib tushmaydi.` };
  });

  // Arralash
  gen(30, "Mantiq", (r) => {
    const k = r.int(2, 5), t = r.int(2, 9), m = r.int(k + 1, 12);
    const T = (k - 1) * t;
    const obj = r.pick(["yog'och g'o'lani", "temir quvurni", "uzun taxtani"]);
    return { lvl: 6, q: `Bir ${obj} ${k} bo'lakka arralash uchun ${T} daqiqa kerak bo'ladi. Xuddi shunday narsani ${m} bo'lakka arralash uchun necha daqiqa kerak?`, a: (m - 1) * t, e: `${k} bo'lak uchun ${k - 1} ta kesim kerak — bitta kesim ${t} daqiqa. ${m} bo'lak uchun ${m - 1} ta kesim.` };
  });

  // Zinapoya
  gen(30, "Mantiq", (r) => {
    const a = r.int(2, 5), p = r.int(8, 22), b = r.int(a + 2, 16);
    return { lvl: a === 2 ? 5 : 6, q: `Uyning 1-qavatidan ${a}-qavatigacha ${(a - 1) * p} ta pog'ona bor. 1-qavatdan ${b}-qavatgacha nechta pog'ona bor? (qavatlar orasidagi pog'onalar soni bir xil)`, a: (b - 1) * p, e: `Har qavat oralig'ida ${p} ta pog'ona; ${b}-qavatgacha ${b - 1} ta oraliq.` };
  });

  // Soat burchagi
  gen(40, "Hisob", (r) => {
    const h = r.int(1, 12), m = r.int(0, 29) * 2;
    let ang = Math.abs(30 * (h % 12) + 0.5 * m - 6 * m);
    if (ang > 180) ang = 360 - ang;
    return { lvl: m === 0 ? 5 : m % 10 === 0 ? 7 : 8, q: `Soat aynan ${h}:${String(m).padStart(2, "0")} ni ko'rsatmoqda. Soat mili va minut mili orasidagi kichik burchak necha gradus?`, a: ang, e: "Minut mili har daqiqada 6°, soat mili esa 0,5° suriladi." };
  });

  // Ota va o'g'il yoshi (marta)
  gen(40, "Hisob", (r) => {
    const s = r.int(2, 20), k = r.int(3, 7), m = r.int(2, k - 1);
    if ((s * (k - m)) % (m - 1)) return null;
    const n = (s * (k - m)) / (m - 1);
    if (n < 1 || n > 40 || k * s < 22 || k * s > 75) return null;
    return { lvl: 8, q: `Hozir ota o'g'lidan ${k} marta katta. ${n} yildan keyin esa ota o'g'lidan ${m} marta katta bo'ladi. O'g'il hozir necha yoshda?`, a: s, e: `O'g'il ${s}, ota ${k * s} yoshda. ${n} yildan keyin: ${k * s + n} = ${m} × ${s + n}.` };
  });

  // Yoshlar yig'indisi
  gen(35, "Hisob", (r) => {
    const kind = r.int(0, 2);
    if (kind === 0) { const u = r.int(3, 30), D = r.int(1, 12); return { lvl: 3, q: `Aka va ukaning yoshlari yig'indisi ${2 * u + D} ga teng. Aka ukadan ${D} yosh katta. Uka necha yoshda?`, a: u, e: `(${2 * u + D} − ${D}) ÷ 2 = ${u}.` }; }
    if (kind === 1) { const u = r.int(1, 20), D = r.int(18, 35); return { lvl: 3, q: `Ona qizidan ${D} yosh katta. Ularning yoshlari yig'indisi ${2 * u + D} ga teng. Qizi necha yoshda?`, a: u, e: `(${2 * u + D} − ${D}) ÷ 2 = ${u}.` }; }
    const s = r.int(2, 15), F = r.int(2 * s + 2, 2 * s + 30);
    if (F < 22 || F > 60) return null;
    return { lvl: 6, q: `Ota ${F} yoshda, o'g'li ${s} yoshda. Necha yildan keyin ota o'g'lidan aynan 2 marta katta bo'ladi?`, a: F - 2 * s, e: `${F} + x = 2 × (${s} + x) → x = ${F - 2 * s}.` };
  });

  // Qo'l berib ko'rishish / turnir / diagonal
  gen(30, "Hisob", (r) => {
    const N = r.int(5, 40), kind = r.int(0, 2);
    if (kind === 0) return { lvl: 6, q: `Uchrashuvda ${N} kishi bor edi. Har biri qolganlarning har biri bilan bir martadan qo'l berib ko'rishdi. Jami nechta qo'l berib ko'rishish bo'ldi?`, a: (N * (N - 1)) / 2, e: `${N} × ${N - 1} ÷ 2.` };
    if (kind === 1) return { lvl: 6, q: `Turnirda ${N} ta jamoa qatnashdi. Har bir jamoa qolganlarning har biri bilan bir martadan o'ynadi. Jami nechta o'yin o'tkazildi?`, a: (N * (N - 1)) / 2, e: `${N} × ${N - 1} ÷ 2.` };
    return { lvl: 8, q: `${N} burchakli qavariq ko'pburchakning nechta diagonali bor?`, a: (N * (N - 3)) / 2, e: `n × (n − 3) ÷ 2 = ${N} × ${N - 3} ÷ 2.` };
  });

  // Teskari: ko'rishishlardan kishilar soni
  gen(20, "Hisob", (r) => {
    const N = r.int(6, 30);
    return { lvl: 8, q: `Ziyofatda har bir mehmon qolgan har bir mehmon bilan bir martadan qo'l berib ko'rishdi. Jami ${(N * (N - 1)) / 2} ta qo'l berib ko'rishish bo'ldi. Ziyofatda nechta mehmon bor edi?`, a: N, e: `n × (n − 1) ÷ 2 = ${(N * (N - 1)) / 2} → n = ${N}.` };
  });

  // Tovuq va quyonlar / mashinalar
  gen(35, "Hisob", (r) => {
    const t = r.int(3, 30), q = r.int(2, 25);
    if (r.chance(0.3)) return { lvl: 6, q: `Avtoturargohda yengil mashinalar va mototsikllar turibdi: jami ${t + q} ta transport va ${2 * t + 4 * q} ta g'ildirak. Nechta mashina bor?`, a: q, e: `Hammasi mototsikl bo'lsa ${2 * (t + q)} g'ildirak bo'lardi; ortiqcha ${2 * q} g'ildirak ÷ 2 = ${q}.` };
    const askQ = r.chance(0.5);
    return { lvl: askQ ? 6 : 7, q: `Hovlida tovuqlar va quyonlar bor: jami ${t + q} ta bosh va ${2 * t + 4 * q} ta oyoq. Nechta ${askQ ? "quyon" : "tovuq"} bor?`, a: askQ ? q : t, e: `Quyonlar ${q} ta, tovuqlar ${t} ta.` };
  });

  // Birgalikda ishlash
  const PAIRS = [];
  for (let a = 2; a <= 60; a++) for (let b = a + 1; b <= 60; b++) if ((a * b) % (a + b) === 0) PAIRS.push([a, b]);
  gen(35, "Hisob", (r) => {
    const [a, b] = r.pick(PAIRS), n1 = r.pick(NAMES);
    let n2 = r.pick(NAMES);
    if (n1 === n2) return null;
    const T = (a * b) / (a + b);
    if (r.chance(0.5)) return { lvl: 7, q: `${n1} bir ishni yolg'iz o'zi ${a} soatda, ${n2} esa ${b} soatda bajaradi. Ikkalasi birga ishlasa, bu ishni necha soatda tugatishadi?`, a: T, e: `1/${a} + 1/${b} = 1/${T}.` };
    return { lvl: 8, q: `${n1} va ${n2} birga bir ishni ${T} soatda bajarishadi. ${n1} yolg'iz o'zi uni ${a} soatda bajaradi. ${n2} yolg'iz o'zi necha soatda bajaradi?`, a: b, e: `1/${T} − 1/${a} = 1/${b}.` };
  });

  // Foizlar
  gen(35, "Hisob", (r) => {
    const kind = r.int(0, 2);
    if (kind === 0) {
      const P = r.pick([50000, 100000, 200000, 400000, 500000, 800000, 1000000]), p = r.pick([10, 20, 25, 30, 40, 50]);
      const F = (P * (100 + p) * (100 - p)) / 10000;
      if (!Number.isInteger(F)) return null;
      const item = r.pick(["Telefon", "Ko'ylak", "Velosiped", "Soat"]);
      return { lvl: 7, q: `${item} narxi ${fmt(P)} so'm edi. Avval narx ${p}% ga oshirildi, keyin yangi narx ${p}% ga tushirildi. Hozirgi narx necha so'm?`, a: F, e: `${fmt(P)} × ${(100 + p) / 100} × ${(100 - p) / 100} = ${fmt(F)}. Narx boshlang'ichidan pastroq!` };
    }
    if (kind === 1) {
      const P = r.int(2, 60) * 10000, p = r.pick([10, 20, 25, 30, 40, 50, 60, 75]);
      const F = (P * (100 - p)) / 100;
      if (!Number.isInteger(F)) return null;
      return { lvl: 6, q: `Chegirmada ${p}% arzonlashgan kurtka ${fmt(F)} so'm turadi. Chegirmagacha uning narxi necha so'm edi?`, a: P, e: `${fmt(F)} ÷ ${(100 - p) / 100} = ${fmt(P)}.` };
    }
    const x = r.int(2, 80) * 10, p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]);
    const y = (x * p) / 100;
    if (!Number.isInteger(y)) return null;
    return { lvl: 5, q: `Qaysi sonning ${p}% i ${y} ga teng?`, a: x, e: `${y} ÷ ${p} × 100 = ${x}.` };
  });

  // Poyezd
  gen(30, "Hisob", (r) => {
    const v = r.int(10, 30), t = r.int(5, 20), k = r.int(2, 30);
    const L = v * t, B = v * k;
    if (L < 100 || L > 600) return null;
    return { lvl: 8, q: `Uzunligi ${L} m bo'lgan poyezd yo'l chetidagi ustun yonidan ${t} soniyada o'tadi. Shu tezlikda u uzunligi ${B} m bo'lgan ko'prikdan necha soniyada to'liq o'tib oladi?`, a: t + k, e: `Tezlik ${v} m/s. Bosib o'tiladigan yo'l: ${L} + ${B} = ${L + B} m.` };
  });

  // Maxfiy amal (operator)
  const OPS = [
    { f: (a, b) => a * b + a + b, lvl: 7, d: "a × b + a + b" },
    { f: (a, b) => a * a + b * b, lvl: 7, d: "a² + b²" },
    { f: (a, b) => a * b - a - b, lvl: 7, d: "a × b − a − b" },
    { f: (a, b) => (a > b ? (a + b) * (a - b) : null), lvl: 8, d: "(a + b) × (a − b)" },
    { f: (a, b) => a * (b + 1), lvl: 7, d: "a × (b + 1)" },
    { f: (a, b) => (a + b) * (a + b), lvl: 7, d: "(a + b)²" },
    { f: (a, b) => a * a - b, lvl: 8, d: "a² − b" },
    { f: (a, b) => 2 * a + 3 * b, lvl: 7, d: "2a + 3b" },
    { f: (a, b) => a * a + b, lvl: 7, d: "a² + b" },
    { f: (a, b) => (a + b) * b, lvl: 8, d: "(a + b) × b" },
    { f: (a, b) => a * b * 2, lvl: 7, d: "2 × a × b" },
    { f: (a, b) => "" + a * b + (a + b), lvl: 9, d: "avval a × b, keyin yoniga a + b yoziladi" },
    { f: (a, b) => "" + (a + b) + a * b, lvl: 9, d: "avval a + b, keyin yoniga a × b yoziladi" },
    { f: (a, b) => (a > b ? "" + (a - b) + (a + b) : null), lvl: 10, d: "avval a − b, keyin yoniga a + b yoziladi" },
    { f: (a, b) => "" + a * a + b * b, lvl: 10, d: "avval a², keyin yoniga b² yoziladi" },
  ];
  gen(60, "IQ", (r) => {
    const op = r.pick(OPS), sym = r.pick(["◆", "★", "⊕", "▲", "●"]);
    const pairs = [];
    while (pairs.length < 4) {
      const a = r.int(2, 9), b = r.int(1, 8);
      if (op.f(a, b) === null || pairs.some((p) => p[0] === a && p[1] === b)) continue;
      pairs.push([a, b]);
    }
    const ex = pairs.slice(0, 3), qp = pairs[3];
    const fits = OPS.filter((o) => ex.every(([a, b]) => String(o.f(a, b)) === String(op.f(a, b))));
    if (fits.length !== 1) return null;
    const lines = ex.map(([a, b]) => `${a} ${sym} ${b} = ${op.f(a, b)}`).join("\n");
    return { lvl: op.lvl, q: `Qonuniyatni toping:\n${lines}\n${qp[0]} ${sym} ${qp[1]} = ?`, a: op.f(qp[0], qp[1]), e: `Qoida: ${op.d}.` };
  });

  // Son → son qoidasi
  const MAPS = [
    { f: (x) => x * x + 1, lvl: 5, d: "x² + 1" },
    { f: (x) => 2 * x + 3, lvl: 4, d: "2x + 3" },
    { f: (x) => 3 * x - 1, lvl: 4, d: "3x − 1" },
    { f: (x) => x * x - x, lvl: 6, d: "x² − x" },
    { f: (x) => x * (x + 1), lvl: 6, d: "x × (x + 1)" },
    { f: (x) => x * x * x, lvl: 6, d: "x³" },
    { f: (x) => x * x + x + 1, lvl: 7, d: "x² + x + 1" },
    { f: (x) => 4 * x - 3, lvl: 5, d: "4x − 3" },
    { f: (x) => (x + 1) * (x + 1), lvl: 6, d: "(x + 1)²" },
    { f: (x) => 5 * x + 2, lvl: 5, d: "5x + 2" },
    { f: (x) => x * x - 2 * x, lvl: 7, d: "x² − 2x" },
    { f: (x) => 2 * x * x, lvl: 6, d: "2x²" },
    { f: (x) => x * x * x - x, lvl: 8, d: "x³ − x" },
    { f: (x) => 10 * x - x * x, lvl: 8, d: "10x − x²" },
  ];
  gen(45, "IQ", (r) => {
    const m = r.pick(MAPS), xs = [];
    while (xs.length < 4) { const x = r.int(2, 11); if (!xs.includes(x)) xs.push(x); }
    if (xs.some((x) => m.f(x) < 0)) return null;
    const fits = MAPS.filter((o) => xs.slice(0, 3).every((x) => o.f(x) === m.f(x)));
    if (fits.length !== 1) return null;
    return { lvl: m.lvl, q: `Har bir son bitta qoida bo'yicha o'zgaradi:\n${xs.slice(0, 3).map((x) => `${x} → ${m.f(x)}`).join("\n")}\n${xs[3]} → ?`, a: m.f(xs[3]), e: `Qoida: ${m.d}.` };
  });

  // Hafta kunlari
  gen(40, "Mantiq", (r) => {
    const X = r.int(0, 6), N = r.int(8, 1000), back = r.chance(0.3);
    const ans = back ? DAY(X - N) : DAY(X + N);
    return { lvl: back ? 6 : N < 60 ? 4 : N < 250 ? 5 : 6, q: back ? `Bugun ${dl(X)}. ${N} kun oldin haftaning qaysi kuni bo'lgan?` : `Bugun ${dl(X)}. ${N} kundan keyin haftaning qaysi kuni bo'ladi?`, a: ans, e: `${N} = 7 × ${Math.floor(N / 7)} + ${N % 7}. Faqat qoldiq ${N % 7} muhim.` };
  });

  const REL = { "-3": "uch kun oldin", "-2": "kechadan oldingi kun", "-1": "kecha", "1": "ertaga", "2": "ertadan keyingi kun", "3": "uch kundan keyin" };
  gen(30, "Mantiq", (r) => {
    const o1 = r.pick([-3, -2, -1, 1, 2, 3]), o2 = r.pick([-3, -2, -1, 1, 2, 3]);
    if (o1 === o2) return null;
    const X = r.int(0, 6);
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return { lvl: Math.abs(o1 - o2) >= 4 ? 8 : 7, q: `Agar ${REL[o1]} ${dl(X)} bo'lsa, ${REL[o2]} haftaning qaysi kuni?`, a: DAY(X - o1 + o2), e: `Bugun — ${dl(X - o1)}. ${cap(REL[o2])} — ${dl(X - o1 + o2)}.` };
  });

  // Ikki xonali son
  gen(30, "Hisob", (r) => {
    const a = r.int(1, 9), b = r.int(1, 9);
    if (a === b) return null;
    const n = 10 * a + b, rev = 10 * b + a;
    const word = rev < n ? "kamayadi" : "ortadi";
    return { lvl: 9, q: `Ikki xonali sonning raqamlari yig'indisi ${a + b} ga teng. Agar raqamlarining o'rnini almashtirsak, son ${Math.abs(n - rev)} ga ${word}. Bu qaysi son?`, a: n, e: `${n} → ${rev}.` };
  });

  // Ketma-ket sonlar
  gen(30, "Hisob", (r) => {
    const k = r.int(3, 5), even = r.chance(0.4), big = r.chance(0.5);
    let n = r.int(2, 80);
    if (even && n % 2) n++;
    const step = even ? 2 : 1;
    const nums = Array.from({ length: k }, (_, i) => n + i * step);
    const S = nums.reduce((x, y) => x + y, 0);
    return { lvl: even ? 5 : 4, q: `Ketma-ket kelgan ${k} ta ${even ? "juft son" : "natural son"}ning yig'indisi ${S} ga teng. Ularning eng ${big ? "kattasi" : "kichigi"} qaysi?`, a: big ? nums[k - 1] : nums[0], e: `Sonlar: ${nums.join(", ")}.` };
  });

  // O'rta arifmetik
  gen(30, "Hisob", (r) => {
    const n = r.int(4, 10), A = r.int(10, 60), B = A + r.int(-10, 10);
    const x = n * A - (n - 1) * B;
    if (x <= 0 || B === A) return null;
    return { lvl: 7, q: `${n} ta sonning o'rta arifmetigi ${A} ga teng. Ulardan bittasi o'chirilgach, qolganlarining o'rta arifmetigi ${B} bo'ldi. O'chirilgan son nechaga teng?`, a: x, e: `${n} × ${A} − ${n - 1} × ${B} = ${x}.` };
  });

  // Quvurlar
  gen(25, "Hisob", (r) => {
    const a = r.int(2, 30), b = r.int(a + 1, 40);
    if ((a * b) % (b - a)) return null;
    const T = (a * b) / (b - a);
    if (T > 120) return null;
    return { lvl: 9, q: `Hovuzni birinchi quvur ${a} soatda to'ldiradi, ikkinchi quvur esa to'la hovuzni ${b} soatda bo'shatadi. Ikkala quvur bir vaqtda ochilsa, bo'sh hovuz necha soatda to'ladi?`, a: T, e: `1/${a} − 1/${b} = 1/${T}.` };
  });

  // Kupyuralar
  gen(30, "Hisob", (r) => {
    const [d1, d2] = r.pick([[1000, 5000], [2000, 5000], [5000, 10000], [10000, 50000], [1000, 2000], [2000, 10000]]);
    const x = r.int(2, 20), y = r.int(2, 20);
    return { lvl: 7, q: `Hamyonda faqat ${fmt(d1)} va ${fmt(d2)} so'mlik kupyuralar bor: jami ${x + y} dona, umumiy summa ${fmt(d1 * x + d2 * y)} so'm. ${fmt(d2)} so'mlik kupyuradan nechta?`, a: y, e: `${fmt(d1)} × ${x} + ${fmt(d2)} × ${y} = ${fmt(d1 * x + d2 * y)}.` };
  });

  // Ikki baravar ko'payish
  gen(30, "Mantiq", (r) => {
    const N = r.int(12, 90), kind = r.int(0, 2);
    const [what, back] = [["yarmi", 1], ["choragi", 2], ["sakkizdan bir qismi", 3]][kind];
    const [txt, unit] = r.chance(0.5) ? ["Idishdagi bakteriyalar har daqiqada ikki baravar ko'payadi va idish", "daqiqa"] : ["Ko'ldagi suv o'tlari har kuni ikki baravar ko'payadi va ko'l", "kun"];
    return { lvl: 5 + kind, q: `${txt} ${N} ${unit}da to'ladi. Uning ${what} necha ${unit}da to'lgan?`, a: N - back, e: `Har ${unit} oldin miqdor ikki baravar kam bo'lgan: ${N} − ${back} = ${N - back}.` };
  });

  // Ishchilar va devorlar
  gen(20, "Hisob", (r) => {
    const a = r.int(2, 9), b = r.int(2, 24);
    if (a === b || (b * b) % a) return null;
    return { lvl: 9, q: `${a} ta usta ${a} kunda ${a} ta devor quradi. ${b} ta usta ${b} kunda nechta devor quradi?`, a: (b * b) / a, e: `Bitta usta bir kunda 1/${a} devor quradi: ${b} × ${b} ÷ ${a} = ${(b * b) / a}.` };
  });

  // Paypoqlar
  gen(25, "Mantiq", (r) => {
    const cols = ["qizil", "ko'k", "yashil", "qora"].slice(0, r.int(2, 4));
    const cnt = cols.map(() => r.int(3, 15));
    const total = cnt.reduce((x, y) => x + y, 0);
    const list = cols.map((c, i) => `${cnt[i]} ta ${c}`).join(", ");
    const kind = r.int(0, 2);
    const base = `Qutida ${list} paypoq bor. Qorong'ida qaramasdan olinadi.`;
    if (kind === 0) return { lvl: 6, q: `${base} Bir xil rangdagi kamida bitta juftlikni kafolatli olish uchun eng kamida nechta paypoq olish kerak?`, a: cols.length + 1, e: `Eng yomon holatda har rangdan bittadan: ${cols.length} ta. Keyingisi albatta juft hosil qiladi.` };
    if (kind === 1) { const i = r.int(0, cols.length - 1); return { lvl: 8, q: `${base} Kafolatli ravishda ikkita ${cols[i]} paypoq olish uchun eng kamida nechta paypoq olish kerak?`, a: total - cnt[i] + 2, e: `Eng yomon holatda avval boshqa rangdagi ${total - cnt[i]} tasi chiqadi.` }; }
    const mn = Math.min(...cnt);
    return { lvl: 9, q: `${base} Har bir rangdan kamida bittadan bo'lishini kafolatlash uchun eng kamida nechta paypoq olish kerak?`, a: total - mn + 1, e: `Eng yomon holatda eng kam rangdan boshqa hammasi chiqadi: ${total - mn} ta.` };
  });

  // Kalendar
  gen(25, "Mantiq", (r) => {
    const X = r.int(0, 6), D = r.int(8, 31);
    const month = r.pick(["yanvar", "mart", "may", "iyul", "avgust", "oktabr", "dekabr"]);
    return { lvl: 5, q: `${month[0].toUpperCase() + month.slice(1)} oyining 1-sanasi ${dl(X)}. Shu oyning ${D}-sanasi haftaning qaysi kuni?`, a: DAY(X + D - 1), e: `${D} − 1 = ${D - 1} kun keyin; qoldiq ${(D - 1) % 7}.` };
  });

  // Kitob betlari
  gen(30, "Hisob", (r) => {
    const n = r.chance(0.35) ? r.int(15, 99) : r.int(100, 600);
    const digits = n < 100 ? 9 + 2 * (n - 9) : 189 + 3 * (n - 99);
    return { lvl: n < 100 ? 7 : 8, q: `Kitob betlarini 1 dan boshlab raqamlash uchun jami ${digits} ta raqam ishlatildi. Kitobda necha bet bor?`, a: n, e: n < 100 ? `1–9: 9 raqam, qolgani ikki xonali: (${digits} − 9) ÷ 2 = ${n - 9} ta bet.` : `1–9: 9, 10–99: 180 raqam. Qolgan ${digits - 189} ÷ 3 = ${n - 99} ta uch xonali bet.` };
  });

  // Yig'indi va ko'paytma
  gen(30, "Hisob", (r) => {
    const a = r.int(3, 25), b = r.int(2, a - 1);
    if (r.chance(0.5)) return { lvl: 7, q: `Ikki natural sonning yig'indisi ${a + b}, ko'paytmasi esa ${a * b}. Ulardan kattasi qaysi?`, a: a, e: `${a} + ${b} = ${a + b}, ${a} × ${b} = ${a * b}.` };
    return { lvl: 8, q: `Ikki natural sonning ayirmasi ${a - b}, ko'paytmasi esa ${a * b}. Ulardan kichigi qaysi?`, a: b, e: `${a} − ${b} = ${a - b}, ${a} × ${b} = ${a * b}.` };
  });

  // Anagrammalar
  function anagrams() {
    const r = rng(777);
    const out = [];
    for (const [cat, list] of Object.entries(WORDS)) {
      for (const w of list) {
        const t = tokens(w);
        let s;
        let guard = 0;
        do {
          s = t.slice();
          for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
          guard++;
        } while (s.join("") === t.join("") && guard < 20);
        const n = t.length;
        const lvl = n <= 4 ? 2 : n === 5 ? 3 : n === 6 ? 4 : n === 7 ? 5 : n === 8 ? 6 : n === 9 ? 7 : 8;
        out.push({ lvl, cat: "So'z", q: `Harflari aralashib ketgan so'zni tiklang (${cat}):\n${s.join(" ")}`, a: w });
      }
    }
    return out;
  }

  // ---------- Yig'ish ----------
  const ALL = [];
  const seen = new Set();
  function add(id, o) {
    if (seen.has(o.q)) return false;
    seen.add(o.q);
    const a = String(o.a).toUpperCase();
    ALL.push({ id, lvl: o.lvl, cat: o.cat, q: o.q, a, e: o.e || "", num: /^\d+$/.test(a) });
    return true;
  }
  H.forEach((h, i) => add("h" + i, { lvl: h[0], cat: h[1], q: h[2], a: h[3], e: h[4] }));
  anagrams().forEach((o, i) => add("w" + i, o));
  G.forEach((g, gi) => {
    const r = rng(1000 + gi * 7919);
    let made = 0, tries = 0;
    while (made < g.n && tries < g.n * 60) {
      tries++;
      const o = g.f(r);
      if (!o || o.a === null || o.a === undefined) continue;
      if (add(`g${gi}_${made}`, { ...o, cat: g.cat })) made++;
    }
  });

  window.QUESTIONS = ALL;
  window.QTOKENS = tokens;
})();
