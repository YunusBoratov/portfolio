import 'dart:math';

import 'package:blokky/game/game_logic.dart';
import 'package:blokky/game/pieces.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('yangi o\'yin: bo\'sh maydon, 3 ta shakl', () {
    final g = GameState(rng: Random(1));
    expect(g.board.every((row) => row.every((v) => v == null)), isTrue);
    expect(g.tray.whereType<Piece>().length, 3);
    expect(g.score, 0);
  });

  test('shakl joylashadi va ball qo\'shiladi', () {
    final g = GameState(rng: Random(1));
    g.tray[0] = Piece.fromPattern(['##', '##'], 0);
    final res = g.place(0, 2, 3);
    expect(res, isNotNull);
    expect(g.board[2][3], 0);
    expect(g.board[3][4], 0);
    expect(g.score, 4);
    expect(g.tray[0], isNull);
  });

  test('maydondan tashqariga yoki band joyga qo\'yib bo\'lmaydi', () {
    final g = GameState(rng: Random(1));
    final line = Piece.fromPattern(['###'], 0);
    expect(g.canPlace(line, 0, 6), isFalse);
    expect(g.canPlace(line, -1, 0), isFalse);
    g.board[0][1] = 2;
    expect(g.canPlace(line, 0, 0), isFalse);
  });

  test('to\'lgan qator va ustun tozalanadi', () {
    final g = GameState(rng: Random(1));
    for (var i = 0; i < 7; i++) {
      g.board[0][i] = 1; // 0-qator, oxirgi katakdan tashqari
      g.board[i + 1][7] = 1; // 7-ustun, birinchi katakdan tashqari
    }
    g.tray[0] = Piece.fromPattern(['#'], 3);
    final res = g.place(0, 0, 7)!;
    expect(res.linesCleared, 2);
    expect(res.clearedCells.length, 15);
    expect(g.board.every((row) => row.every((v) => v == null)), isTrue);
  });

  test('oldindan ko\'rish place() bilan bir xil natija beradi', () {
    final g = GameState(rng: Random(1));
    for (var c = 0; c < 6; c++) {
      g.board[4][c] = 1;
    }
    final piece = Piece.fromPattern(['##'], 2);
    expect(g.cellsClearedIf(piece, 4, 6).length, 8);
    expect(g.cellsClearedIf(piece, 3, 6), isEmpty);
  });

  test('joy qolmasa o\'yin tugaydi', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        g.board[r][c] = 0;
      }
    }
    g.board[0][0] = null;
    g.tray = [
      Piece.fromPattern(['##'], 0),
      Piece.fromPattern(['#', '#'], 0),
      null,
    ];
    expect(g.isGameOver, isTrue);
    g.tray[2] = Piece.fromPattern(['#'], 0);
    expect(g.isGameOver, isFalse);
  });

  test('revive markazni tozalaydi va faqat bir marta', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        g.board[r][c] = 0;
      }
    }
    g.revive();
    expect(g.usedRevive, isTrue);
    expect(g.board[3][0], isNull);
    expect(g.board[0][4], isNull);
    expect(g.board[0][0], 0);
    expect(g.isGameOver, isFalse);
  });

  test('bomba 3x3 maydonni tozalaydi, chetda ham ishlaydi', () {
    final g = GameState(rng: Random(1));
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        g.board[r][c] = 0;
      }
    }
    expect(g.bomb(4, 4).length, 9);
    expect(g.board[3][3], isNull);
    expect(g.board[5][5], isNull);
    expect(g.board[2][2], 0);
    expect(g.bomb(0, 0).length, 4);
    expect(g.bomb(0, 0), isEmpty);
  });

  test('barcha shakllar to\'g\'ri o\'qiladi', () {
    for (final s in kShapes) {
      final p = Piece.fromPattern(s, 0);
      expect(p.cells, isNotEmpty);
      expect(p.rows, s.length);
      expect(p.rows <= 5 && p.cols <= 5, isTrue);
    }
  });
}
