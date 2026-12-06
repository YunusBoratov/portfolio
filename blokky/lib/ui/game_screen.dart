import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import '../ads/ad_manager.dart';
import '../game/daily_bonus.dart';
import '../game/game_logic.dart';
import '../game/pieces.dart';
import '../services/progress.dart';
import '../services/sound.dart';
import '../strings.dart';
import 'daily_bonus_dialog.dart';
import 'widgets.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  final GameState game = GameState();
  final GlobalKey _boardKey = GlobalKey();

  final Progress progress = Progress.instance;
  late int best = progress.best;
  bool gameOver = false;

  /// Bomba rejimi: maydondagi katak bosilsa, 3x3 portlaydi.
  bool _bombMode = false;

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
    AdManager.instance.ready.then((ok) {
      if (ok && mounted) _loadBanner();
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _maybeShowDailyBonus());
  }

  @override
  void dispose() {
    _banner?.dispose();
    super.dispose();
  }

  // ---------------- Kunlik bonus ----------------

  Future<void> _maybeShowDailyBonus() async {
    final day = progress.claimableDay;
    if (day == null || !mounted) return;
    // Mukofotli reklama yuklanishiga biroz vaqt beramiz (×2 tugmasi uchun).
    await Future.delayed(const Duration(milliseconds: 600));
    if (!mounted) return;
    final multiplier = await showDialog<int>(
      context: context,
      barrierDismissible: false,
      builder: (_) => DailyBonusDialog(day: day),
    );
    if (multiplier == null || !mounted) return;
    final amount = DailyBonus.rewardFor(day);
    void give(int n) {
      if (!mounted) return;
      Sfx.instance.play(Sound.bonus);
      setState(() => progress.claimDailyBonus(day, n));
    }

    if (multiplier == 2) {
      AdManager.instance.showRewarded(
        onRewarded: () => give(amount * 2),
        onNotRewarded: () => give(amount),
      );
    } else {
      give(amount);
    }
  }

  // ---------------- Bomba ----------------

  void _onBombButton() {
    Sfx.instance.play(Sound.tap);
    if (_bombMode) {
      _exitBombMode();
      return;
    }
    if (progress.bombs > 0) {
      setState(() {
        _bombMode = true;
        gameOver = false;
      });
    } else {
      _offerBombForAd();
    }
  }

  void _exitBombMode() {
    setState(() {
      _bombMode = false;
      gameOver = game.isGameOver;
    });
  }

  void _offerBombForAd() {
    if (!AdManager.instance.rewardedReady.value) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${S.noBombs}. ${S.comeBackTomorrow}')),
      );
      return;
    }
    showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: kBoardColor,
        title: Text(S.noBombs),
        content: Text(S.watchAdForBomb),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: Text(S.cancel)),
          FilledButton(
              onPressed: () => Navigator.pop(ctx, true),
              child: Text(S.watch)),
        ],
      ),
    ).then((yes) {
      if (yes != true) return;
      AdManager.instance.showRewarded(onRewarded: () {
        if (!mounted) return;
        Sfx.instance.play(Sound.bonus);
        setState(() => progress.bombs = progress.bombs + 1);
      });
    });
  }

  void _useBomb(int r, int c) {
    final cleared = game.bomb(r, c);
    if (cleared.isEmpty) return; // Bo'sh joyga bomba sarflanmaydi
    Sfx.instance.play(Sound.bomb);
    HapticFeedback.heavyImpact();
    setState(() {
      progress.bombs = progress.bombs - 1;
      _bombMode = false;
      _flashing = cleared;
    });
    Future.delayed(const Duration(milliseconds: 250), () {
      if (mounted) setState(() => _flashing = {});
    });
    _checkGameOver();
  }

  void _checkGameOver() {
    if (!game.isGameOver) return;
    Future.delayed(const Duration(milliseconds: 450), () {
      if (mounted && game.isGameOver && !_bombMode) {
        Sfx.instance.play(Sound.gameover);
        setState(() => gameOver = true);
      }
    });
  }

  void _toggleSound() {
    setState(() {
      progress.soundOn = !progress.soundOn;
      Sfx.instance.enabled = progress.soundOn;
    });
    Sfx.instance.play(Sound.tap);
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
        _bombMode = false;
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
      Sfx.instance.play(game.combo > 1 ? Sound.combo : Sound.clear);
    } else {
      HapticFeedback.selectionClick();
      Sfx.instance.play(Sound.place);
    }

    setState(() {
      _flashing = result.clearedCells;
      if (game.score > best) {
        best = game.score;
        progress.best = best;
      }
    });

    if (result.clearedCells.isNotEmpty) {
      Future.delayed(const Duration(milliseconds: 250), () {
        if (mounted) setState(() => _flashing = {});
      });
    }
    _checkGameOver();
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
                        min(cons.maxWidth - 24, (cons.maxHeight - 40) * 0.62);
                    _cell = side / GameState.size;
                    return Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        SizedBox(
                          height: 28,
                          child: _bombMode
                              ? Text(S.bombHint,
                                  style: const TextStyle(
                                      fontSize: 16,
                                      color: Color(0xFFFFA94D),
                                      fontWeight: FontWeight.w600))
                              : null,
                        ),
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
      padding: const EdgeInsets.fromLTRB(14, 12, 4, 4),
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
                    const TextStyle(fontSize: 36, fontWeight: FontWeight.w800),
              ),
            ),
          ),
          _bombButton(),
          IconButton(
            icon: Icon(progress.soundOn ? Icons.volume_up : Icons.volume_off),
            onPressed: _toggleSound,
          ),
          IconButton(
            tooltip: S.restart,
            icon: const Icon(Icons.refresh),
            onPressed: _restart,
          ),
        ],
      ),
    );
  }

  Widget _bombButton() {
    final n = progress.bombs;
    return Material(
      color: _bombMode ? const Color(0xFFFFA94D) : kBoardColor,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: _onBombButton,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('💣', style: TextStyle(fontSize: 18)),
              const SizedBox(width: 4),
              Text(n > 0 ? '$n' : '+',
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w700)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _board(double side) {
    // Oldindan ko'rinish: shakl qayerga tushadi va qaysi qatorlar tozalanadi.
    final hoverPiece = _hoverIndex == null ? null : game.tray[_hoverIndex!];
    final validHover = hoverPiece != null &&
        game.canPlace(hoverPiece, _hoverRow, _hoverCol);
    final ghost = validHover
        ? {for (final (r, c) in hoverPiece.cells) (_hoverRow + r, _hoverCol + c)}
        : <(int, int)>{};
    final willClear = validHover
        ? game.cellsClearedIf(hoverPiece, _hoverRow, _hoverCol)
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
                        child: _bombMode
                            ? GestureDetector(
                                behavior: HitTestBehavior.opaque,
                                onTap: () => _useBomb(r, c),
                                child: _cellWidget(
                                    r, c, hoverPiece, ghost, willClear),
                              )
                            : _cellWidget(r, c, hoverPiece, ghost, willClear),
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
      maxSimultaneousDrags: fits && !gameOver && !_bombMode ? 1 : 0,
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
              Text(S.noSpace,
                  style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              Text('${S.score}: ${game.score}', style: const TextStyle(fontSize: 22)),
              Text('${S.best}: $best',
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
                            label: Text(S.watchAdToContinue),
                          ),
                        )
                      : const SizedBox.shrink(),
                ),
              if (progress.bombs > 0)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFFFFA94D),
                      minimumSize: const Size.fromHeight(52),
                    ),
                    onPressed: _onBombButton,
                    child: Text('💣 ${S.useBomb(progress.bombs)}'),
                  ),
                ),
              FilledButton(
                style: FilledButton.styleFrom(
                    minimumSize: const Size.fromHeight(52)),
                onPressed: _restart,
                child: Text(S.playAgain),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
