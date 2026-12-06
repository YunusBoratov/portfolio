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
  static String get dailyBonus =>
      _t('Daily bonus', 'Kunlik bonus', 'Ежедневный бонус');
  static String day(int n) => _t('Day $n', '$n-kun', 'День $n');
  static String get streakInfo => _t("Come back every day: rewards grow!",
      "Har kuni kiring: sovg'a kattalashadi!",
      'Заходите каждый день: награда растёт!');
  static String get claim => _t('Claim', 'Olish', 'Забрать');
  static String get claimDouble =>
      _t('Claim ×2 (ad)', '×2 olish (reklama)', 'Забрать ×2 (реклама)');
  static String get bombHint => _t('Tap a cell to blast 3×3',
      'Portlatish uchun katakni bosing (3×3)', 'Нажмите на клетку: взрыв 3×3');
  static String get noBombs =>
      _t('Out of bombs', 'Bomba qolmadi', 'Бомбы закончились');
  static String get watchAdForBomb => _t('Watch an ad to get 1 bomb?',
      "Reklama ko'rib 1 ta bomba olasizmi?",
      'Посмотреть рекламу и получить 1 бомбу?');
  static String get comeBackTomorrow => _t(
      'Come back tomorrow for your daily bonus!',
      'Ertaga kunlik bonus uchun qaytib keling!',
      'Возвращайтесь завтра за ежедневным бонусом!');
  static String get watch => _t('Watch', "Ko'rish", 'Смотреть');
  static String get cancel => _t('Cancel', 'Bekor qilish', 'Отмена');
  static String useBomb(int n) =>
      _t('Use a bomb ($n)', 'Bomba ishlatish ($n)', 'Использовать бомбу ($n)');
}
