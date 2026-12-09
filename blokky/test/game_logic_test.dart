import 'dart:math';

import 'package:blokky/game/game_logic.dart';
import 'package:blokky/game/pieces.dart';
import 'package:flutter_test/flutter_test.dart';

const int w = GameState.width;
const int h = GameState.height;

/// Sinov uchun: tushayotgan shaklni berilgan shaklga almashtiradi.
void setPiece(GameState g, List<String> pattern, {int row = 0, int? col}) {
  g.piece = Piece.fromPattern(pattern, 0);
  g.pieceRow = row;
  g.pieceCol = col ?? (w - g.piece.cols) ~/ 2;
}

void fillRow(GameState g, int r, {int? holeAt}) {
  for (var c = 0; c < w; c++) {
    g.board[r][c] = c == holeAt ? null : 1;
  }
}

void main() {
  test('yangi o\'yin: bo\'sh maydon, tepada shakl, 1-daraja', () {
    final g = GameState(rng: Random(1));
    expect(g.board.every((row) => row.every((v) => v == null)), isTrue);
    expect(g.pieceRow, 0);
    expect(g.level, 1);
    expect(g.gameOver, isFalse);
  });

  test('step() shaklni bir qator pastga tushiradi', () {
    final g = GameState(rng: Random(1));
    final r = g.step();
    expect(r.landed, isFalse);
    expect(g.pieceRow, 1);
  });

  test('chap-o\'ng harakati devorda to\'xtaydi', () {
    final g = GameState(rng: Random(1));
    setPiece(g, ['##'], col: 0);
    expect(g.moveLeft(), isFalse);
    expect(g.moveRight(), isTrue);
    setPiece(g, ['##'], col: w - 2);
    expect(g.moveRight(), isFalse);
  });

  test('burish: devor yonida ham ishlaydi (yonga suriladi)', () {
    final g = GameState(rng: Random(1));
    setPiece(g, ['#', '#', '#', '#'], row: 2, col: w - 1);
    expect(g.rotate(), isTrue);
    expect(g.piece.cols, 4);
    expect(g.pieceCol + g.piece.cols <= w, isTrue);
  });

  test('Piece.rotated: 4 marta burilsa, o\'zi bo\'ladi', () {
    final p = Piece.fromPattern(['#..', '###'], 0);
    var q = p;
    for (var i = 0; i < 4; i++) {
      q = q.rotated();
    }
    expect(q.cells.toSet(), p.cells.toSet());
    expect(p.rotated().rows, 3);
    expect(p.rotated().cols, 2);
  });

  test('hardDrop eng pastga tushiradi va ball beradi', () {
    final g = GameState(rng: Random(1));
    setPiece(g, ['#']);
    final col = g.pieceCol;
    final r = g.hardDrop();
    expect(r.landed, isTrue);
    expect(g.board[h - 1][col], isNotNull);
    expect(g.score, 2 * (h - 1));
  });

  test('to\'lgan qator tozalanadi, tepasidagilar pastga tushadi', () {
    final g = GameState(rng: Random(1));
    fillRow(g, h - 1, holeAt: 4);
    g.board[h - 2][0] = 3; // tozalanmaydigan blok
    setPiece(g, ['#'], col: 4);
    final r = g.hardDrop();
    expect(r.lines, 1);
    expect(g.lines, 1);
    expect(g.board[h - 1][0], 3); // pastga tushdi
    expect(g.board[h - 2][0], isNull);
    expect(g.score, greaterThanOrEqualTo(100));
  });

  test('har 6 qatorda daraja oshadi, 1-darajada tushish 0.415 soniya', () {
    final g = GameState(rng: Random(1));
    expect(GameState.linesPerLevel, 6);
    expect(g.fallInterval.inMilliseconds, 415);
    g.lines = 5;
    expect(g.level, 1);
    g.lines = 6;
    expect(g.level, 2);
  });

  test('daraja oshadi va tushish tezlashadi', () {
    final g = GameState(rng: Random(1));
    final slow = g.fallInterval;
    g.lines = GameState.linesPerLevel * 3;
    expect(g.level, 4);
    expect(g.fallInterval < slow, isTrue);
    g.lines = 10000;
    expect(g.fallInterval.inMilliseconds, 60);
  });

  test('levelUp xabari: qator tozalanib daraja oshsa', () {
    final g = GameState(rng: Random(1));
    g.lines = GameState.linesPerLevel - 1;
    fillRow(g, h - 1, holeAt: 0);
    setPiece(g, ['#'], col: 0);
    final r = g.hardDrop();
    expect(r.levelUp, isTrue);
    expect(g.level, 2);
  });

  test('tepaga yetib qolsa o\'yin tugaydi', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < h; r++) {
      fillRow(g, r, holeAt: r.isEven ? 0 : 9);
    }
    g.board[0][5] = null; // 0-qatorda 0-ustun ham bo'sh: qator to'lmaydi
    setPiece(g, ['#'], row: 0, col: 5);
    // Yangi shakl chiqadigan joy band, o'yin tugashi kerak
    final r = g.hardDrop();
    expect(r.gameOver, isTrue);
    expect(g.gameOver, isTrue);
  });

  test('reklama mukofoti: pastki 4 qator o\'chadi, qolganlari tushadi', () {
    final g = GameState(rng: Random(1));
    for (var r = h - 6; r < h; r++) {
      fillRow(g, r, holeAt: 0);
    }
    g.board[h - 6][0] = 5; // 6-qatordagi belgi
    g.clearBottomRows(4);
    expect(g.board[h - 2][0], 5); // 4 qator pastga tushdi
    expect(g.board[h - 6].every((v) => v == null), isTrue);
    expect(g.board[h - 5].every((v) => v == null), isTrue);
  });

  test('o\'yin tugaganda reklama bilan davom etish', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < h; r++) {
      fillRow(g, r, holeAt: 0);
    }
    g.gameOver = true;
    g.clearBottomRows(4);
    expect(g.gameOver, isFalse);
    expect(g.board[0].every((v) => v == null), isTrue);
  });

  test('o\'yin tugaganda 10 qator tozalanadi', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < h; r++) {
      fillRow(g, r, holeAt: 0);
    }
    g.gameOver = true;
    g.clearBottomRows(10);
    expect(g.gameOver, isFalse);
    for (var r = 0; r < 10; r++) {
      expect(g.board[r].every((v) => v == null), isTrue);
    }
    expect(g.board[10][1], isNotNull);
  });

  test('tasodifiy shakllar: hammasi 1–4 katak va maydonga sig\'adi', () {
    final rng = Random(3);
    for (var i = 0; i < 300; i++) {
      final p = randomPiece(rng);
      expect(p.cells.length, inInclusiveRange(1, 4));
      expect(p.cols <= 4 && p.rows <= 4, isTrue);
    }
  });
}
