import 'dart:math';

import 'pieces.dart';

class PlaceResult {
  final int points;
  final int linesCleared;
  final Set<(int, int)> clearedCells;

  const PlaceResult(this.points, this.linesCleared, this.clearedCells);
}

/// O'yin mantiqi. Flutter'ga bog'liq emas, shuning uchun oson test qilinadi.
class GameState {
  static const int size = 8;
  static const int traySize = 3;

  final Random _rng;

  /// null — bo'sh katak, son — blok rangi indeksi.
  late List<List<int?>> board;
  late List<Piece?> tray;
  int score = 0;
  int combo = 0;

  /// Reklama ko'rib davom etish har o'yinda faqat 1 marta.
  bool usedRevive = false;

  GameState({Random? rng}) : _rng = rng ?? Random() {
    reset();
  }

  void reset() {
    board = List.generate(size, (_) => List<int?>.filled(size, null));
    score = 0;
    combo = 0;
    usedRevive = false;
    tray = List<Piece?>.filled(traySize, null);
    _refillTray();
  }

  bool canPlace(Piece p, int row, int col) {
    for (final (r, c) in p.cells) {
      final rr = row + r;
      final cc = col + c;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) return false;
      if (board[rr][cc] != null) return false;
    }
    return true;
  }

  bool canPlaceAnywhere(Piece p) {
    for (var r = 0; r <= size - p.rows; r++) {
      for (var c = 0; c <= size - p.cols; c++) {
        if (canPlace(p, r, c)) return true;
      }
    }
    return false;
  }

  /// Shakl shu joyga qo'yilsa, qaysi kataklar tozalanishini qaytaradi (oldindan ko'rsatish uchun).
  Set<(int, int)> cellsClearedIf(Piece p, int row, int col) {
    if (!canPlace(p, row, col)) return {};
    final filled = {for (final (r, c) in p.cells) (row + r, col + c)};
    bool isFull(int r, int c) => board[r][c] != null || filled.contains((r, c));
    return _fullLines(isFull).$3;
  }

  /// Shaklni joylashtiradi. Joylashtirib bo'lmasa null qaytaradi.
  PlaceResult? place(int trayIndex, int row, int col) {
    final p = tray[trayIndex];
    if (p == null || !canPlace(p, row, col)) return null;

    for (final (r, c) in p.cells) {
      board[row + r][col + c] = p.colorIndex;
    }
    tray[trayIndex] = null;

    final (rows, cols, cleared) = _fullLines((r, c) => board[r][c] != null);
    for (final (r, c) in cleared) {
      board[r][c] = null;
    }

    final lines = rows + cols;
    var points = p.cells.length;
    if (lines > 0) {
      combo++;
      points += 10 * lines * lines + 10 * (combo - 1) * lines;
      if (board.every((row) => row.every((v) => v == null))) {
        points += 300; // Maydon to'liq tozalandi
      }
    } else {
      combo = 0;
    }
    score += points;

    if (tray.every((t) => t == null)) _refillTray();
    return PlaceResult(points, lines, cleared);
  }

  bool get isGameOver =>
      tray.whereType<Piece>().every((p) => !canPlaceAnywhere(p));

  /// Reklama ko'rilgandan keyin: markazdagi 2 qator va 2 ustun tozalanadi, yangi shakllar beriladi.
  void revive() {
    usedRevive = true;
    for (var i = 0; i < size; i++) {
      for (final m in [size ~/ 2 - 1, size ~/ 2]) {
        board[m][i] = null;
        board[i][m] = null;
      }
    }
    tray = List<Piece?>.filled(traySize, null);
    _refillTray();
  }

  /// Bomba: (row, col) atrofidagi 3x3 maydonni tozalaydi.
  /// Tozalangan (avval band bo'lgan) kataklarni qaytaradi.
  Set<(int, int)> bomb(int row, int col) {
    final cleared = <(int, int)>{};
    for (var r = row - 1; r <= row + 1; r++) {
      for (var c = col - 1; c <= col + 1; c++) {
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        if (board[r][c] != null) {
          board[r][c] = null;
          cleared.add((r, c));
        }
      }
    }
    if (cleared.isNotEmpty) combo = 0;
    return cleared;
  }

  (int, int, Set<(int, int)>) _fullLines(bool Function(int r, int c) isFull) {
    final cleared = <(int, int)>{};
    var rows = 0;
    var cols = 0;
    for (var r = 0; r < size; r++) {
      if (List.generate(size, (c) => isFull(r, c)).every((v) => v)) {
        rows++;
        for (var c = 0; c < size; c++) {
          cleared.add((r, c));
        }
      }
    }
    for (var c = 0; c < size; c++) {
      if (List.generate(size, (r) => isFull(r, c)).every((v) => v)) {
        cols++;
        for (var r = 0; r < size; r++) {
          cleared.add((r, c));
        }
      }
    }
    return (rows, cols, cleared);
  }

  /// Yangi 3 ta shakl beradi. Kamida bittasi sig'adigan to'plamni topishga harakat qiladi.
  void _refillTray() {
    List<Piece> candidate = [];
    for (var attempt = 0; attempt < 20; attempt++) {
      candidate = List.generate(traySize, (_) => randomPiece(_rng));
      if (candidate.any(canPlaceAnywhere)) break;
    }
    tray = List<Piece?>.from(candidate);
  }
}
