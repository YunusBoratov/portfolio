import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../ads/ad_manager.dart';
import '../game/game_logic.dart';
import '../game/pieces.dart';
import 'widgets.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  final GameState game = GameState();
  final GlobalKey _boardKey = GlobalKey();

  int best = 0;
  bool gameOver = false;

  /// Board katagining o'lchami (px), layout paytida hisoblanadi.
  double _cell = 40;

  // Sudrab olib kelinayotgan shakl uchun oldindan ko'rinish.
  int? _hoverIndex;
  int _hoverRow = 0;
  int _hoverCol = 0;

  /// Endigina tozalangan kataklar (qisqa oq chaqnash effekti uchun).
  Set<(int, int)> _flashing = {};

  BannerAd? _banner;
  bool _bannerLoaded = false;

  @override
  void initState() {
    super.initState();
    _loadBest();
    AdManager.instance.ready.then((ok) {
      if (ok && mounted) _loadBanner();
    });
  }

  @override
  void dispose() {
    _banner?.dispose();
    super.dispose();
  }

  // ---------------- Saqlash ----------------

  Future<void> _loadBest() async {
    final prefs = await SharedPreferences.getInstance();
    if (mounted) setState(() => best = prefs.getInt('best') ?? 0);
  }

  Future<void> _saveBest() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('best', best);
  }

  // ---------------- Reklama ----------------

  void _loadBanner() {
    _banner = BannerAd(
      adUnitId: AdIds.banner,
      size: AdSize.banner,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (_) {
          if (mounted) setState(() => _bannerLoaded = true);
        },
        onAdFailedToLoad: (ad, error) {
          ad.dispose();
          _banner = null;
        },
      ),
    )..load();
  }

  void _restart() {
    AdManager.instance.onGameFinished(() {
      if (!mounted) return;
      setState(() {
        game.reset();
        gameOver = false;
      });
    });
  }

  void _revive() {
    AdManager.instance.showRewarded(onRewarded: () {
      if (!mounted) return;
      setState(() {
        game.revive();
        gameOver = game.isGameOver;
      });
    });
  }

  // ---------------- Sudrash (drag & drop) ----------------

  /// Shakl barmoqdan yuqorida ko'rinadi, shunda barmoq uni to'sib qo'ymaydi.
  double get _lift => _cell * 1.2;

  /// Barmoq joyidan shaklning chap yuqori burchagigacha bo'lgan siljish.
  Offset _visualShift(Piece p) =>
      Offset(-p.cols * _cell / 2, -p.rows * _cell - _lift);

  (int, int)? _cellFor(Piece p, Offset pointer) {
    final box = _boardKey.currentContext?.findRenderObject() as RenderBox?;
    if (box == null) return null;
    final local = box.globalToLocal(pointer + _visualShift(p));
    return ((local.dy / _cell).round(), (local.dx / _cell).round());
  }

  void _updateHover(int index, Offset pointer) {
    final p = game.tray[index];
    if (p == null) return;
    final cell = _cellFor(p, pointer);
    if (cell == null) return;
    final (r, c) = cell;
    if (_hoverIndex == index && _hoverRow == r && _hoverCol == c) return;
    setState(() {
      _hoverIndex = index;
      _hoverRow = r;
      _hoverCol = c;
    });
  }

  void _drop(int index, Offset pointer) {
    final p = game.tray[index];
    final cell = p == null ? null : _cellFor(p, pointer);
    setState(() => _hoverIndex = null);
    if (cell == null) return;

    final result = game.place(index, cell.$1, cell.$2);
    if (result == null) return;

    if (result.linesCleared > 0) {
      HapticFeedback.mediumImpact();
    } else {
      HapticFeedback.selectionClick();
    }

    setState(() {
      _flashing = result.clearedCells;
      if (game.score > best) {
        best = game.score;
        _saveBest();
      }
    });

    if (result.clearedCells.isNotEmpty) {
      Future.delayed(const Duration(milliseconds: 250), () {
        if (mounted) setState(() => _flashing = {});
      });
    }
    if (game.isGameOver) {
      Future.delayed(const Duration(milliseconds: 450), () {
        if (mounted) setState(() => gameOver = true);
      });
    }
  }

  // ---------------- UI ----------------

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: kBackground,
      body: SafeArea(
        child: Stack(
          children: [
            Column(
              children: [
                _header(),
                Expanded(
                  child: LayoutBuilder(builder: (context, cons) {
                    final side =
                        min(cons.maxWidth - 24, cons.maxHeight * 0.66);
                    _cell = side / GameState.size;
                    return Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        _board(side),
                        SizedBox(height: _cell * 0.6),
                        _tray(),
                      ],
                    );
                  }),
                ),
                if (_banner != null && _bannerLoaded)
                  SizedBox(
                    width: _banner!.size.width.toDouble(),
                    height: _banner!.size.height.toDouble(),
                    child: AdWidget(ad: _banner!),
                  ),
              ],
            ),
            if (gameOver) _gameOverOverlay(),
          ],
        ),
      ),
    );
  }

  Widget _header() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 4),
      child: Row(
        children: [
          const Icon(Icons.emoji_events, color: Color(0xFFFFD43B)),
          const SizedBox(width: 6),
          Text('$best',
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w600)),
          Expanded(
            child: Center(
              child: Text(
                '${game.score}',
                style:
                    const TextStyle(fontSize: 40, fontWeight: FontWeight.w800),
              ),
            ),
          ),
          IconButton(
            tooltip: 'Qaytadan',
            icon: const Icon(Icons.refresh),
            onPressed: _restart,
          ),
        ],
      ),
    );
  }

  Widget _board(double side) {
    // Oldindan ko'rinish: shakl qayerga tushadi va qaysi qatorlar tozalanadi.
    final hoverPiece = _hoverIndex == null ? null : game.tray[_hoverIndex!];
    final validHover = hoverPiece != null &&
        game.canPlace(hoverPiece, _hoverRow, _hoverCol);
    final ghost = validHover
        ? {for (final (r, c) in hoverPiece!.cells) (_hoverRow + r, _hoverCol + c)}
        : <(int, int)>{};
    final willClear = validHover
        ? game.cellsClearedIf(hoverPiece!, _hoverRow, _hoverCol)
        : <(int, int)>{};

    return DragTarget<int>(
      onWillAcceptWithDetails: (_) => true,
      onMove: (d) => _updateHover(d.data, d.offset),
      onLeave: (_) => setState(() => _hoverIndex = null),
      onAcceptWithDetails: (d) => _drop(d.data, d.offset),
      builder: (context, candidate, rejected) {
        return Container(
          key: _boardKey,
          width: side,
          height: side,
          decoration: BoxDecoration(
            color: kBoardColor,
            borderRadius: BorderRadius.circular(_cell * 0.2),
          ),
          child: Column(
            children: [
              for (var r = 0; r < GameState.size; r++)
                Row(
                  children: [
                    for (var c = 0; c < GameState.size; c++)
                      SizedBox(
                        width: _cell,
                        height: _cell,
                        child: _cellWidget(r, c, hoverPiece, ghost, willClear),
                      ),
                  ],
                ),
            ],
          ),
        );
      },
    );
  }

  Widget _cellWidget(int r, int c, Piece? hoverPiece, Set<(int, int)> ghost,
      Set<(int, int)> willClear) {
    if (_flashing.contains((r, c))) {
      return BlockTile(color: Colors.white, size: _cell);
    }
    final value = game.board[r][c];
    if (willClear.contains((r, c))) {
      // Tozalanadigan qator shu shakl rangida yonadi.
      return BlockTile(
          color: kPieceColors[hoverPiece!.colorIndex], size: _cell);
    }
    if (value != null) {
      return BlockTile(color: kPieceColors[value], size: _cell);
    }
    if (ghost.contains((r, c))) {
      return Opacity(
        opacity: 0.4,
        child: BlockTile(
            color: kPieceColors[hoverPiece!.colorIndex], size: _cell),
      );
    }
    return Container(
      margin: EdgeInsets.all(_cell * 0.05),
      decoration: BoxDecoration(
        color: kEmptyCell,
        borderRadius: BorderRadius.circular(_cell * 0.18),
      ),
    );
  }

  Widget _tray() {
    final trayCell = _cell * 0.55;
    return SizedBox(
      height: trayCell * 5 + 8,
      child: Row(
        children: [
          for (var i = 0; i < GameState.traySize; i++)
            Expanded(child: _traySlot(i, trayCell)),
        ],
      ),
    );
  }

  Widget _traySlot(int index, double trayCell) {
    final p = game.tray[index];
    if (p == null) return const SizedBox.shrink();
    final fits = game.canPlaceAnywhere(p);
    final small = Center(child: PieceView(piece: p, cell: trayCell));

    return Draggable<int>(
      data: index,
      maxSimultaneousDrags: fits && !gameOver ? 1 : 0,
      dragAnchorStrategy: pointerDragAnchorStrategy,
      // DragTarget barmoq joyini emas, shakl markazini tekshiradi.
      feedbackOffset: Offset(0, -p.rows * _cell / 2 - _lift),
      feedback: Transform.translate(
        offset: _visualShift(p),
        child: PieceView(piece: p, cell: _cell),
      ),
      childWhenDragging: Opacity(opacity: 0.2, child: small),
      onDraggableCanceled: (_, __) => setState(() => _hoverIndex = null),
      // Kichik shakllarni ham oson ushlash uchun butun slot bosiladigan bo'ladi.
      child: Container(
        color: Colors.transparent,
        child: Opacity(opacity: fits ? 1 : 0.3, child: small),
      ),
    );
  }

  Widget _gameOverOverlay() {
    return Positioned.fill(
      child: Container(
        color: Colors.black.withValues(alpha: 0.7),
        alignment: Alignment.center,
        child: Container(
          margin: const EdgeInsets.all(32),
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: kBoardColor,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text("Joy qolmadi!",
                  style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              Text('Ball: ${game.score}', style: const TextStyle(fontSize: 22)),
              Text('Rekord: $best',
                  style: const TextStyle(fontSize: 16, color: Colors.white70)),
              const SizedBox(height: 24),
              if (!game.usedRevive)
                ValueListenableBuilder<bool>(
                  valueListenable: AdManager.instance.rewardedReady,
                  builder: (context, ready, _) => ready
                      ? Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: FilledButton.icon(
                            style: FilledButton.styleFrom(
                              backgroundColor: const Color(0xFF51CF66),
                              minimumSize: const Size.fromHeight(52),
                            ),
                            onPressed: _revive,
                            icon: const Icon(Icons.play_circle_fill),
                            label: const Text("Reklama ko'rib davom etish"),
                          ),
                        )
                      : const SizedBox.shrink(),
                ),
              FilledButton(
                style: FilledButton.styleFrom(
                    minimumSize: const Size.fromHeight(52)),
                onPressed: _restart,
                child: const Text('Qaytadan boshlash'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
