import 'package:flutter/material.dart';

import '../game/game_logic.dart';
import 'widgets.dart';

/// O'yin maydonini chizadi: o'rnashgan bloklar, tushayotgan shakl va uning soyasi.
/// Har bir katak uchun alohida widget o'rniga bitta Canvas: arzon telefonlarda ham tez ishlaydi.
class BoardPainter extends CustomPainter {
  final GameState game;
  final Set<int> flashRows;
  final Set<(int, int)> flashCells;

  BoardPainter({
    required this.game,
    required this.flashRows,
    required this.flashCells,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final cell = size.width / GameState.width;
    final emptyPaint = Paint()..color = kEmptyCell;

    for (var r = 0; r < GameState.height; r++) {
      for (var c = 0; c < GameState.width; c++) {
        final v = game.board[r][c];
        if (v == null) {
          canvas.drawRRect(_rect(r, c, cell), emptyPaint);
        } else {
          _block(canvas, _rect(r, c, cell), kPieceColors[v]);
        }
      }
    }

    if (!game.gameOver) {
      final color = kPieceColors[game.piece.colorIndex];
      final ghost = game.ghostRow;
      if (ghost != game.pieceRow) {
        for (final (r, c) in game.piece.cells) {
          final rr = ghost + r;
          if (rr >= 0) {
            _block(canvas, _rect(rr, game.pieceCol + c, cell), color,
                opacity: 0.22);
          }
        }
      }
      for (final (r, c) in game.piece.cells) {
        final rr = game.pieceRow + r;
        if (rr >= 0) _block(canvas, _rect(rr, game.pieceCol + c, cell), color);
      }
    }

    final flash = Paint()..color = Colors.white.withValues(alpha: 0.8);
    for (final r in flashRows) {
      for (var c = 0; c < GameState.width; c++) {
        canvas.drawRRect(_rect(r, c, cell), flash);
      }
    }
    for (final (r, c) in flashCells) {
      canvas.drawRRect(_rect(r, c, cell), flash);
    }
  }

  RRect _rect(int r, int c, double cell) => RRect.fromRectAndRadius(
        Rect.fromLTWH(c * cell, r * cell, cell, cell).deflate(cell * 0.05),
        Radius.circular(cell * 0.18),
      );

  void _block(Canvas canvas, RRect rr, Color color, {double opacity = 1}) {
    final light = Color.lerp(color, Colors.white, 0.3)!;
    final o = rr.outerRect;
    canvas.drawRRect(
      rr,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            light.withValues(alpha: opacity),
            color.withValues(alpha: opacity),
          ],
        ).createShader(o),
    );
    if (opacity == 1) {
      // Yaltiroq chiziq
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(o.left + o.width * 0.15, o.top + o.height * 0.1,
              o.width * 0.7, o.height * 0.12),
          Radius.circular(o.height * 0.06),
        ),
        Paint()..color = Colors.white.withValues(alpha: 0.27),
      );
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => true;
}
