import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';

/// Fayl nomlari assets/sounds/<nom>.wav ga mos.
enum Sound { place, clear, combo, bomb, gameover, bonus, tap }

class Sfx {
  Sfx._();
  static final Sfx instance = Sfx._();

  final Map<Sound, AudioPool> _pools = {};
  bool enabled = true;

  Future<void> init() async {
    try {
      // Foydalanuvchi musiqasini to'xtatmaydi va telefonning ovozsiz rejimini hurmat qiladi.
      await AudioPlayer.global.setAudioContext(AudioContextConfig(
        focus: AudioContextConfigFocus.mixWithOthers,
        respectSilence: true,
      ).build());
      for (final s in Sound.values) {
        _pools[s] = await AudioPool.createFromAsset(
          path: 'sounds/${s.name}.wav',
          maxPlayers: 3,
          playerMode: PlayerMode.lowLatency,
        );
      }
    } catch (e) {
      debugPrint('Sfx init xatosi: $e');
    }
  }

  void play(Sound s) {
    if (!enabled) return;
    _pools[s]?.start().ignore();
  }
}
