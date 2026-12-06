import 'package:blokky/game/daily_bonus.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final today = DateTime(2026, 3, 1, 10);

  test('birinchi marta: 1-kun', () {
    expect(
        DailyBonus.claimableDay(lastClaim: null, streak: 0, now: today), 1);
  });

  test('bugun olingan bo\'lsa: null', () {
    expect(
        DailyBonus.claimableDay(
            lastClaim: '2026-03-01', streak: 3, now: today),
        isNull);
  });

  test('kecha olingan: zanjir davom etadi (oy chegarasida ham)', () {
    expect(
        DailyBonus.claimableDay(
            lastClaim: '2026-02-28', streak: 3, now: today),
        4);
  });

  test('kun o\'tkazib yuborilsa: 1-kundan boshlanadi', () {
    expect(
        DailyBonus.claimableDay(
            lastClaim: '2026-02-27', streak: 5, now: today),
        1);
  });

  test('7-kundan keyin yana 1-kun', () {
    expect(
        DailyBonus.claimableDay(
            lastClaim: '2026-02-28', streak: 7, now: today),
        1);
  });

  test('sovg\'alar', () {
    expect(DailyBonus.rewards.length, 7);
    expect(DailyBonus.rewardFor(1), 1);
    expect(DailyBonus.rewardFor(7), 3);
    expect(DailyBonus.dayKey(DateTime(2026, 1, 5)), '2026-01-05');
  });
}
