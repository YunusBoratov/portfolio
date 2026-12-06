import 'dart:ui' show PlatformDispatcher;

/// O'yindagi yozuvlar. Telefon tiliga qarab chiqadi: o'zbek, rus, qolgan hamma tillarda ingliz.
class S {
  static final String _lang = PlatformDispatcher.instance.locale.languageCode;

  static String _t(String en, String uz, String ru) => switch (_lang) {
        'uz' => uz,
        'ru' => ru,
        _ => en,
      };

  static String get noSpace => _t('No space left!', 'Joy qolmadi!', 'Нет места!');
  static String get score => _t('Score', 'Ball', 'Очки');
  static String get best => _t('Best', 'Rekord', 'Рекорд');
  static String get watchAdToContinue => _t('Watch ad to continue',
      "Reklama ko'rib davom etish", 'Продолжить за рекламу');
  static String get playAgain => _t('Play again', 'Qaytadan boshlash', 'Играть снова');
  static String get restart => _t('Restart', 'Qaytadan', 'Заново');
}
