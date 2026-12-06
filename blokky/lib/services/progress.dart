import 'package:shared_preferences/shared_preferences.dart';

import '../game/daily_bonus.dart';

/// Telefonda saqlanadigan hamma narsa: rekord, bombalar, kunlik bonus, ovoz sozlamasi.
class Progress {
  Progress._(this._prefs);

  static late Progress instance;

  static Future<void> load() async {
    instance = Progress._(await SharedPreferences.getInstance());
  }

  final SharedPreferences _prefs;

  int get best => _prefs.getInt('best') ?? 0;
  set best(int v) => _prefs.setInt('best', v);

  /// Yangi o'yinchiga 1 ta bomba sovg'a.
  int get bombs => _prefs.getInt('bombs') ?? 1;
  set bombs(int v) => _prefs.setInt('bombs', v);

  bool get soundOn => _prefs.getBool('soundOn') ?? true;
  set soundOn(bool v) => _prefs.setBool('soundOn', v);

  int get _streak => _prefs.getInt('bonusStreak') ?? 0;
  String? get _lastClaim => _prefs.getString('bonusLastClaim');

  /// Bugun olinadigan kunlik bonus kuni (1..7) yoki null.
  int? get claimableDay => DailyBonus.claimableDay(
        lastClaim: _lastClaim,
        streak: _streak,
        now: DateTime.now(),
      );

  void claimDailyBonus(int day, int bombsAmount) {
    bombs = bombs + bombsAmount;
    _prefs.setInt('bonusStreak', day);
    _prefs.setString('bonusLastClaim', DailyBonus.dayKey(DateTime.now()));
  }
}
