import 'dart:math';

/// Bitta blok shakli. [cells] — (qator, ustun) juftliklari, chap yuqori burchak (0, 0).
class Piece {
  final List<(int, int)> cells;
  final int colorIndex;
  final int rows;
  final int cols;

  Piece(this.cells, this.colorIndex)
      : rows = cells.map((c) => c.$1).reduce(max) + 1,
        cols = cells.map((c) => c.$2).reduce(max) + 1;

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
}

/// Barcha shakllar. Yangi shakl qo'shish uchun shu ro'yxatga yozing.
const List<List<String>> kShapes = [
  // Nuqta
  ['#'],
  // Chiziqlar
  ['##'], ['#', '#'],
  ['###'], ['#', '#', '#'],
  ['####'], ['#', '#', '#', '#'],
  ['#####'], ['#', '#', '#', '#', '#'],
  // Kvadratlar
  ['##', '##'],
  ['###', '###', '###'],
  // Kichik burchaklar
  ['#.', '##'], ['.#', '##'], ['##', '#.'], ['##', '.#'],
  // Katta burchaklar
  ['#..', '#..', '###'], ['..#', '..#', '###'],
  ['###', '#..', '#..'], ['###', '..#', '..#'],
  // T shakllar
  ['###', '.#.'], ['.#.', '###'], ['#.', '##', '#.'], ['.#', '##', '.#'],
  // Zigzaglar
  ['##.', '.##'], ['.##', '##.'], ['#.', '##', '.#'], ['.#', '##', '#.'],
  // L shakllar
  ['#.', '#.', '##'], ['.#', '.#', '##'], ['##', '#.', '#.'], ['##', '.#', '.#'],
  ['###', '#..'], ['###', '..#'], ['#..', '###'], ['..#', '###'],
];

const int kColorCount = 7;

Piece randomPiece(Random rng) => Piece.fromPattern(
      kShapes[rng.nextInt(kShapes.length)],
      rng.nextInt(kColorCount),
    );
