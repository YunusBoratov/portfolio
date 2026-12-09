import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';

/// Fayl nomlari assets/sounds/NOM.wav ga mos.
enum Sound { place, clear, combo, bomb, gameover, bonus, tap }

/// O'yin ovozlari.
///
/// Har bir ovoz uchun oldindan yaratilgan 2 ta pleyer navbat bilan qayta ishlatiladi.
/// Har safar yangi pleyer yaratilmaydi: aks holda pleyerlar to'planib qolib,
/// bir necha daqiqadan keyin ovoz o'chadi va o'yin qota boshlaydi.
class Sfx {
  Sfx._();
  static final Sfx instance = Sfx._();

  static const int _playersPerSound = 2;

  final Map<Sound, List<AudioPlayer>> _players = {};
  final Map<Sound, int> _next = {};
  bool enabled = true;

  Future<void> init() async {
    try {
      // Foydalanuvchi musiqasini to'xtatmaydi va telefonning ovozsiz rejimini hurmat qiladi.
      await AudioPlayer.global.setAudioContext(AudioContextConfig(
        focus: AudioContextConfigFocus.mixWithOthers,
        respectSilence: true,
      ).build());
      for (final s in Sound.values) {
        final list = <AudioPlayer>[];
        for (var i = 0; i < _playersPerSound; i++) {
          final p = AudioPlayer();
          await p.setPlayerMode(PlayerMode.lowLatency);
          await p.setReleaseMode(ReleaseMode.stop);
          await p.setSource(AssetSource('sounds/${s.name}.wav'));
          list.add(p);
        }
        _players[s] = list;
      }
    } catch (e) {
      debugPrint('Sfx init xatosi: $e');
    }
  }

  void play(Sound s) {
    if (!enabled) return;
    final list = _players[s];
    if (list == null || list.isEmpty) return;
    final i = (_next[s] ?? 0) % list.length;
    _next[s] = i + 1;
    final p = list[i];
    p.stop().then((_) => p.resume()).catchError((Object e) {
      debugPrint('Sfx play xatosi: $e');
    });
  }
}
