import 'package:blok_ustasi/game/pieces.dart';
import 'package:blok_ustasi/ui/widgets.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

// Bu fayl `flutter create .` yaratadigan standart testning o'rnini egallaydi.
void main() {
  testWidgets('PieceView shakl o\'lchamida chiziladi', (tester) async {
    final piece = Piece.fromPattern(['###', '.#.'], 0);
    await tester.pumpWidget(Directionality(
      textDirection: TextDirection.ltr,
      child: Center(child: PieceView(piece: piece, cell: 20)),
    ));
    expect(find.byType(BlockTile), findsNWidgets(4));
    expect(tester.getSize(find.byType(PieceView)), const Size(60, 40));
  });
}
