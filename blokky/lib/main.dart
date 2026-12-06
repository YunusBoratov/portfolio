import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'ads/ad_manager.dart';
import 'services/progress.dart';
import 'services/sound.dart';
import 'ui/game_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  await Progress.load();
  Sfx.instance.enabled = Progress.instance.soundOn;
  runApp(const BlokkyApp());
  Sfx.instance.init();
  // Reklama SDK'si fonda ishga tushadi, o'yin uni kutib turmaydi.
  AdManager.instance.init();
}

class BlokkyApp extends StatelessWidget {
  const BlokkyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Blokky',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        colorSchemeSeed: const Color(0xFF6C5CE7),
        useMaterial3: true,
      ),
      home: const GameScreen(),
    );
  }
}
