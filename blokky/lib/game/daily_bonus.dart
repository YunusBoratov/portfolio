/// Kunlik bonus mantiqi (Flutter'ga bog'liq emas, test qilinadi).
///
/// O'yinchi har kuni kirsa, 7 kunlik zanjir bo'ylab bomba oladi.
/// Bir kun o'tkazib yuborsa yoki 7-kunni olsa, zanjir 1-kundan boshlanadi.
class DailyBonus {
  /// 1-kundan 7-kungacha beriladigan bombalar soni.
  static const List<int> rewards = [1, 1, 2, 1, 2, 2, 3];

  static String dayKey(DateTime d) =>
      '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  /// Bugun olinadigan kun raqami (1..7). Bugun allaqachon olingan bo'lsa null.
  static int? claimableDay({
    required String? lastClaim,
    required int streak,
    required DateTime now,
  }) {
    if (lastClaim == dayKey(now)) return null;
    final yesterday = dayKey(DateTime(now.year, now.month, now.day - 1));
    if (lastClaim == yesterday && streak >= 1 && streak < rewards.length) {
      return streak + 1;
    }
    return 1;
  }

  static int rewardFor(int day) => rewards[day - 1];
}
