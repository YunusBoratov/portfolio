import 'package:flutter/material.dart';

import '../game/pieces.dart';

const Color kBackground = Color(0xFF1B1E3C);
const Color kBoardColor = Color(0xFF262A52);
const Color kEmptyCell = Color(0xFF323766);

const List<Color> kPieceColors = [
  Color(0xFFFF6B6B),
  Color(0xFFFFA94D),
  Color(0xFFFFD43B),
  Color(0xFF51CF66),
  Color(0xFF22B8CF),
  Color(0xFF5C7CFA),
  Color(0xFFCC5DE8),
];

/// Bitta rangli blok kvadrati.
class BlockTile extends StatelessWidget {
  final Color color;
  final double size;

  const BlockTile({super.key, required this.color, required this.size});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.all(size * 0.05),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(size * 0.18),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color.lerp(color, Colors.white, 0.25)!, color],
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black26,
            offset: Offset(0, size * 0.06),
            blurRadius: size * 0.08,
          ),
        ],
      ),
    );
  }
}

/// Butun shaklni chizadi.
class PieceView extends StatelessWidget {
  final Piece piece;
  final double cell;

  const PieceView({super.key, required this.piece, required this.cell});

  @override
  Widget build(BuildContext context) {
    final color = kPieceColors[piece.colorIndex];
    return SizedBox(
      width: piece.cols * cell,
      height: piece.rows * cell,
      child: Stack(
        children: [
          for (final (r, c) in piece.cells)
            Positioned(
              left: c * cell,
              top: r * cell,
              width: cell,
              height: cell,
              child: BlockTile(color: color, size: cell),
            ),
        ],
      ),
    );
  }
}
