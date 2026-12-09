import 'package:shared_preferences/shared_preferences.dart';

/// Telefonda saqlanadigan ma'lumotlar: rekord va ovoz sozlamasi.
class Progress {
  Progress._(this._prefs);

  static late Progress instance;

  static Future<void> load() async {
    instance = Progress._(await SharedPreferences.getInstance());
  }

  final SharedPreferences _prefs;

  int get best => _prefs.getInt('best') ?? 0;
  set best(int v) => _prefs.setInt('best', v);

  bool get soundOn => _prefs.getBool('soundOn') ?? true;
  set soundOn(bool v) => _prefs.setBool('soundOn', v);
}
