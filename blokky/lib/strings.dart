import 'dart:ui' show PlatformDispatcher;

/// O'yindagi yozuvlar. Telefon tiliga qarab chiqadi: o'zbek, rus, qolgan hamma tillarda ingliz.
class S {
  static final String _lang = PlatformDispatcher.instance.locale.languageCode;

  static String _t(String en, String uz, String ru) => switch (_lang) {
        'uz' => uz,
        'ru' => ru,
        _ => en,
      };

  static String get gameOver => _t('Game over', "O'yin tugadi", 'Игра окончена');
  static String get score => _t('Score', 'Ball', 'Очки');
  static String get best => _t('Best', 'Rekord', 'Рекорд');
  static String get watchAdToContinue => _t('Watch ad: clear 10 rows & continue',
      "Reklama: 10 qatorni tozalab davom etish",
      'Реклама: убрать 10 рядов и продолжить');
  static String get clearRowsAd => _t('−4 rows', '−4 qator', '−4 ряда');
  static String get clearRowsQuestion => _t(
      'Watch an ad to clear the 4 bottom rows?',
      "Reklama ko'rib, eng pastki 4 qatorni tozalaysizmi?",
      'Посмотреть рекламу и убрать 4 нижних ряда?');
  static String get level => _t('Level', 'Daraja', 'Уровень');
  static String levelUp(int n) => _t('Level $n!', '$n-daraja!', 'Уровень $n!');
  static String get fasterNow => _t('Blocks will fall faster now!',
      'Endi bloklar tezroq tushadi!', 'Теперь блоки падают быстрее!');
  static String get continueBtn => _t('Continue', 'Davom etish', 'Продолжить');
  static String get paused => _t('Paused', 'Pauza', 'Пауза');
  static String get resume => _t('Resume', 'Davom etish', 'Продолжить');
  static String get playAgain => _t('Play again', 'Qaytadan boshlash', 'Играть снова');
  static String get restart => _t('Restart', 'Qaytadan', 'Заново');
  static String get watch => _t('Watch', "Ko'rish", 'Смотреть');
  static String get cancel => _t('Cancel', 'Bekor qilish', 'Отмена');
}
