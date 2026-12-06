import 'package:flutter/material.dart';

import '../ads/ad_manager.dart';
import '../game/daily_bonus.dart';
import '../strings.dart';
import 'widgets.dart';

/// Kunlik bonus oynasi. Natija: olinadigan bomba ko'paytuvchisi
/// (1 — oddiy, 2 — reklama ko'rib ikki barobar), null — yopildi.
class DailyBonusDialog extends StatelessWidget {
  final int day;

  const DailyBonusDialog({super.key, required this.day});

  @override
  Widget build(BuildContext context) {
    final amount = DailyBonus.rewardFor(day);
    return Dialog(
      backgroundColor: kBoardColor,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(S.dailyBonus,
                style:
                    const TextStyle(fontSize: 26, fontWeight: FontWeight.w800)),
            const SizedBox(height: 4),
            Text(S.streakInfo,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white70)),
            const SizedBox(height: 16),
            Wrap(
              alignment: WrapAlignment.center,
              spacing: 8,
              runSpacing: 8,
              children: [
                for (var d = 1; d <= DailyBonus.rewards.length; d++)
                  _DayTile(day: d, current: day),
              ],
            ),
            const SizedBox(height: 20),
            FilledButton(
              style: FilledButton.styleFrom(
                  minimumSize: const Size.fromHeight(50)),
              onPressed: () => Navigator.of(context).pop(1),
              child: Text('${S.claim}  💣×$amount'),
            ),
            ValueListenableBuilder<bool>(
              valueListenable: AdManager.instance.rewardedReady,
              builder: (context, ready, _) => ready
                  ? Padding(
                      padding: const EdgeInsets.only(top: 10),
                      child: FilledButton.icon(
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF51CF66),
                          minimumSize: const Size.fromHeight(50),
                        ),
                        onPressed: () => Navigator.of(context).pop(2),
                        icon: const Icon(Icons.play_circle_fill),
                        label: Text('${S.claimDouble}  💣×${amount * 2}'),
                      ),
                    )
                  : const SizedBox.shrink(),
            ),
          ],
        ),
      ),
    );
  }
}

class _DayTile extends StatelessWidget {
  final int day;
  final int current;

  const _DayTile({required this.day, required this.current});

  @override
  Widget build(BuildContext context) {
    final done = day < current;
    final today = day == current;
    final last = day == DailyBonus.rewards.length;
    return Container(
      width: last ? 120 : 64,
      height: 76,
      decoration: BoxDecoration(
        color: today
            ? const Color(0xFF6C5CE7)
            : done
                ? kEmptyCell.withValues(alpha: 0.5)
                : kEmptyCell,
        borderRadius: BorderRadius.circular(14),
        border: today ? Border.all(color: Colors.white, width: 2) : null,
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(S.day(day),
              style: const TextStyle(fontSize: 12, color: Colors.white70)),
          const SizedBox(height: 4),
          done
              ? const Icon(Icons.check_circle, color: Color(0xFF51CF66))
              : Text('💣×${DailyBonus.rewardFor(day)}',
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }
}
