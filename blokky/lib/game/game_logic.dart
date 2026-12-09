import 'dart:math';

import 'pieces.dart';

/// Bir qadam (tushish, tashlash) natijasi.
class StepResult {
  /// Shakl joyiga o'rnashdimi.
  final bool landed;

  /// Tozalangan qatorlar (o'chirilishidan oldingi raqamlari).
  final List<int> clearedRows;
  final bool levelUp;
  final bool gameOver;

  const StepResult({
    this.landed = false,
    this.clearedRows = const [],
    this.levelUp = false,
    this.gameOver = false,
  });

  int get lines => clearedRows.length;
}

/// Tepadan tushadigan bloklar o'yini mantiqi. Flutter'ga bog'liq emas, test qilinadi.
class GameState {
  static const int width = 10;
  static const int height = 18;

  /// Har shuncha qator tozalanganda daraja oshadi va tezlik ortadi.
  static const int linesPerLevel = 8;

  static const List<int> _lineScores = [0, 100, 300, 500, 800];

  final Random _rng;

  /// null — bo'sh katak, son — blok rangi indeksi.
  late List<List<int?>> board;

  late Piece piece;
  int pieceRow = 0;
  int pieceCol = 0;

  int score = 0;
  int lines = 0;
  bool gameOver = false;

  /// O'yin tugaganda reklama ko'rib davom etish (har o'yinda 1 marta).
  bool usedRevive = false;

  GameState({Random? rng}) : _rng = rng ?? Random() {
    reset();
  }

  int get level => 1 + lines ~/ linesPerLevel;

  /// Shaklning bir qator pastga tushish vaqti. Daraja oshgan sari qisqaradi.
  Duration get fallInterval =>
      Duration(milliseconds: max(90, (800 * pow(0.85, level - 1)).round()));

  void reset() {
    board = _emptyBoard();
    score = 0;
    lines = 0;
    gameOver = false;
    usedRevive = false;
    _spawn();
  }

  static List<List<int?>> _emptyBoard() =>
      List.generate(height, (_) => List<int?>.filled(width, null));

  /// Shakl shu joyga sig'adimi. Maydon tepasidan chiqib turishi mumkin (qator < 0).
  bool fits(Piece p, int row, int col) {
    for (final (r, c) in p.cells) {
      final rr = row + r;
      final cc = col + c;
      if (cc < 0 || cc >= width || rr >= height) return false;
      if (rr >= 0 && board[rr][cc] != null) return false;
    }
    return true;
  }

  void _spawn() {
    piece = randomPiece(_rng);
    pieceCol = (width - piece.cols) ~/ 2;
    pieceRow = 0;
    if (!fits(piece, pieceRow, pieceCol)) gameOver = true;
  }

  bool _tryMove(int dr, int dc) {
    if (gameOver || !fits(piece, pieceRow + dr, pieceCol + dc)) return false;
    pieceRow += dr;
    pieceCol += dc;
    return true;
  }

  bool moveLeft() => _tryMove(0, -1);
  bool moveRight() => _tryMove(0, 1);

  /// Buradi. Devor yoki bloklarga tegsa, yon tomonga surib ko'radi.
  bool rotate() {
    if (gameOver) return false;
    final r = piece.rotated();
    final baseRow = pieceRow + (piece.rows - r.rows) ~/ 2;
    final baseCol = pieceCol + (piece.cols - r.cols) ~/ 2;
    const kicks = [(0, 0), (0, -1), (0, 1), (0, -2), (0, 2), (-1, 0)];
    for (final (dr, dc) in kicks) {
      if (fits(r, baseRow + dr, baseCol + dc)) {
        piece = r;
        pieceRow = baseRow + dr;
        pieceCol = baseCol + dc;
        return true;
      }
    }
    return false;
  }

  /// Vaqt o'tishi bilan bir qator pastga. Tushib bo'lmasa, shakl joyiga o'rnashadi.
  StepResult step() {
    if (gameOver) return const StepResult(gameOver: true);
    if (_tryMove(1, 0)) return const StepResult();
    return _lock();
  }

  /// O'yinchi pastga tezlatdi: har qator uchun +1 ball.
  StepResult softDrop() {
    final r = step();
    if (!r.landed && !r.gameOver) score += 1;
    return r;
  }

  /// Shaklni birdaniga eng pastga tashlaydi: har qator uchun +2 ball.
  StepResult hardDrop() {
    if (gameOver) return const StepResult(gameOver: true);
    while (_tryMove(1, 0)) {
      score += 2;
    }
    return _lock();
  }

  /// Shakl qayerga tushishini ko'rsatish uchun (soya).
  int get ghostRow {
    var r = pieceRow;
    while (fits(piece, r + 1, pieceCol)) {
      r++;
    }
    return r;
  }

  StepResult _lock() {
    for (final (r, c) in piece.cells) {
      final rr = pieceRow + r;
      if (rr < 0) {
        gameOver = true;
        return const StepResult(landed: true, gameOver: true);
      }
      board[rr][pieceCol + c] = piece.colorIndex;
    }

    final full = [
      for (var r = 0; r < height; r++)
        if (board[r].every((v) => v != null)) r,
    ];
    final oldLevel = level;
    if (full.isNotEmpty) {
      _removeRows(full);
      lines += full.length;
      score += _lineScores[min(full.length, _lineScores.length - 1)] * oldLevel;
    }
    _spawn();
    return StepResult(
      landed: true,
      clearedRows: full,
      levelUp: level > oldLevel,
      gameOver: gameOver,
    );
  }

  /// Berilgan qatorlarni o'chiradi, ustidagi hamma narsa pastga tushadi.
  void _removeRows(List<int> rows) {
    final remove = rows.toSet();
    board = [
      for (var i = 0; i < remove.length; i++) List<int?>.filled(width, null),
      for (var r = 0; r < height; r++)
        if (!remove.contains(r)) board[r],
    ];
  }

  /// Reklama mukofoti: eng pastki [n] qator o'chadi, qolganlari pastga tushadi.
  /// O'yin tugagan bo'lsa, yangi shakl bilan davom etadi.
  void clearBottomRows([int n = 4]) {
    _removeRows([for (var r = height - n; r < height; r++) r]);
    // Kamdan-kam holat: tushayotgan shakl ostki bo'shliqda bo'lsa, tepaga suriladi.
    while (!gameOver && !fits(piece, pieceRow, pieceCol) && pieceRow > -piece.rows) {
      pieceRow--;
    }
    if (gameOver) {
      gameOver = false;
      usedRevive = true;
      _spawn();
    }
  }

  /// Bomba: (row, col) atrofidagi 3x3 maydondagi o'rnashgan bloklarni o'chiradi.
  Set<(int, int)> bomb(int row, int col) {
    final cleared = <(int, int)>{};
    for (var r = row - 1; r <= row + 1; r++) {
      for (var c = col - 1; c <= col + 1; c++) {
        if (r < 0 || r >= height || c < 0 || c >= width) continue;
        if (board[r][c] != null) {
          board[r][c] = null;
          cleared.add((r, c));
        }
      }
    }
    return cleared;
  }
}
