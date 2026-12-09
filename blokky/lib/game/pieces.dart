import 'dart:math';

/// Bitta blok shakli. [cells] — (qator, ustun) juftliklari, chap yuqori burchak (0, 0).
class Piece {
  final List<(int, int)> cells;
  final int colorIndex;
  final int rows;
  final int cols;

  Piece._(this.cells, this.colorIndex, this.rows, this.cols);

  /// Kataklarni (0, 0) burchakka surib normallashtiradi.
  factory Piece(List<(int, int)> cells, int colorIndex) {
    final minR = cells.map((c) => c.$1).reduce(min);
    final minC = cells.map((c) => c.$2).reduce(min);
    final norm = [for (final (r, c) in cells) (r - minR, c - minC)];
    return Piece._(
      norm,
      colorIndex,
      norm.map((c) => c.$1).reduce(max) + 1,
      norm.map((c) => c.$2).reduce(max) + 1,
    );
  }

  /// '#' — blok bor, '.' — bo'sh joy.
  factory Piece.fromPattern(List<String> pattern, int colorIndex) {
    final cells = <(int, int)>[];
    for (var r = 0; r < pattern.length; r++) {
      for (var c = 0; c < pattern[r].length; c++) {
        if (pattern[r][c] == '#') cells.add((r, c));
      }
    }
    return Piece(cells, colorIndex);
  }

  /// Soat mili yo'nalishida 90° buradi.
  Piece rotated() =>
      Piece([for (final (r, c) in cells) (c, rows - 1 - r)], colorIndex);
}

/// Shakllar va ularning chiqish ehtimoli (og'irlik). Kichik shakllar ko'proq tushadi.
const List<(List<String>, int)> kShapes = [
  (['#'], 3),
  (['##'], 4),
  (['###'], 3),
  (['#.', '##'], 4),
  (['##', '##'], 2),
  (['###', '.#.'], 2),
  (['##.', '.##'], 2),
  (['.##', '##.'], 2),
  (['#..', '###'], 2),
  (['..#', '###'], 2),
  (['####'], 1),
];

const int kColorCount = 7;

final int _totalWeight = kShapes.fold(0, (sum, s) => sum + s.$2);

Piece randomPiece(Random rng) {
  var roll = rng.nextInt(_totalWeight);
  for (var i = 0; i < kShapes.length; i++) {
    roll -= kShapes[i].$2;
    if (roll < 0) return Piece.fromPattern(kShapes[i].$1, i % kColorCount);
  }
  return Piece.fromPattern(kShapes.last.$1, 0);
}
