// Darajalar: har bir daraja - so'zlar ro'yxati.
// Harflar g'ildiragi avtomatik ravishda shu so'zlardan yig'iladi,
// krossvord esa layout.js orqali avtomatik joylashtiriladi.
// Krossvordga sig'magan so'zlar "bonus so'z" bo'lib qoladi.
window.LEVELS = {
  en: [
    ["CAT", "ACT"],
    ["TEA", "EAT", "ATE"],
    ["STAR", "RATS", "ARTS", "ART", "RAT", "TAR"],
    ["NOTE", "TONE", "ONE", "TEN", "NET", "NOT", "TON"],
    ["HEART", "EARTH", "HATE", "HEAT", "RATE", "TEAR", "HAT", "ART"],
    ["STONE", "NOTES", "ONSET", "TONE", "NEST", "SENT", "SON", "ONE"],
    ["PLANET", "PLANT", "PLATE", "LEAP", "PALE", "TAPE", "PAN", "TEN"],
    ["GARDEN", "DANGER", "RANGE", "ANGER", "GRADE", "READ", "DEAR", "AGE", "END"],
    ["FRIEND", "FINDER", "FRIED", "DINER", "FIRE", "RIDE", "FIND", "DIE", "FIN"],
    ["MASTER", "STREAM", "STEAM", "TAMER", "SMART", "STAR", "MEAT", "TEAR", "ARM"],
    ["CASTLE", "SCALE", "STEAL", "LEAST", "SLATE", "CAST", "SALT", "LATE", "EAST", "SEAT"],
    ["WINTER", "TWINE", "WRITE", "WIRE", "TIRE", "RENT", "WINE", "WENT", "TWIN", "NEW"]
  ],
  uz: [
    ["OTA", "ONA", "OT", "NON"],
    ["TOSH", "OSH", "SOT", "OT"],
    ["KUN", "TUN", "KUT", "TUK"],
    ["OLMA", "OLAM", "MOL", "OL"],
    ["BOZOR", "BOR", "OZ"],
    ["BAHOR", "BAHO", "BOR"],
    ["QIZIL", "QIZ", "IZ"],
    ["SHAHAR", "SHAR", "HAR"],
    ["OSMON", "OSON", "SON", "NOM", "SOM", "MOS"],
    ["QISHLOQ", "QISH", "ISH", "OSH"],
    ["OLTIN", "OLTI", "ILON", "TIL", "TIN", "OT", "OL"],
    ["SALOM", "OLAM", "OLMA", "MOL", "SOM", "SOL", "OL"],
    ["DARSLIK", "DARS", "SIR", "KIR"],
    ["TOSHBAQA", "TOSH", "BOSH", "BAQA", "OSH", "SOT", "OT"]
  ],
  ru: [
    ["КОТ", "ТОК", "КТО"],
    ["НОС", "СОН"],
    ["ТОРТ", "РОТ", "ТОР"],
    ["ЛИСА", "СИЛА"],
    ["СЛОН", "СОН", "НОС"],
    ["ПОРТ", "ПОТ", "РОТ", "ТОР"],
    ["ЛЕТО", "ТЕЛО", "ЛОТ"],
    ["ГОРОД", "ГОД", "РОД"],
    ["ЗАВОД", "ВОДА", "ЗОВ"],
    ["КАРТА", "КАРАТ", "ТАРА", "РАК"],
    ["МАРКА", "РАМКА", "РАМА", "КАРМА", "РАК", "МАК"],
    ["ПЕСОК", "СОК"],
    ["СПОРТ", "ПОРТ", "ПОСТ", "СОРТ", "ТОРС", "РОТ", "ПОТ", "ТОР"],
    ["РАКЕТА", "КАРЕТА", "КАРТА", "КАРАТ", "ТАРА", "РЕКА", "РАК"]
  ],
  tr: [
    ["ADA", "AD"],
    ["KARA", "KAR", "ARA"],
    ["ELMA", "ELA", "AL", "EL"],
    ["MASA", "ASA", "AMA"],
    ["KALE", "KEL", "AL", "EL"],
    ["OKUL", "KOL", "KUL", "OK"],
    ["KAPI", "KAP", "PAK"],
    ["SAAT", "AT", "AS"],
    ["DENİZ", "DİZ", "DİN", "İZ", "EN"],
    ["KALEM", "KALE", "ELMA", "ELA", "KEL", "AL", "EL"],
    ["KİTAP", "TAKİP", "KAP", "PAK", "AT"],
    ["KARTAL", "KART", "KARA", "KAT", "TAK", "ART", "ATA", "AL", "AT"]
  ],
  es: [
    ["SOL", "LOS"],
    ["RAMA", "ARMA", "AMAR", "MAR"],
    ["CASA", "ASA"],
    ["GATO", "GOTA", "TOGA"],
    ["LIMA", "MIL", "MAL"],
    ["MESA", "MES", "ESA"],
    ["LUNA", "UNA"],
    ["PLATO", "PALO", "PATO", "ALTO"],
    ["AMIGO", "GOMA", "MAGO", "MIGA", "AMO"],
    ["CAMINO", "COMA", "MINA", "CIMA"],
    ["PIEDRA", "PARED", "PADRE", "PERA", "PIE", "RED"],
    ["MADERA", "MADRE", "DAMA", "RAMA", "ARMA", "MAR", "RED"]
  ]
};
