import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import '../ads/ad_manager.dart';
import '../game/daily_bonus.dart';
import '../game/game_logic.dart';
import '../services/progress.dart';
import '../services/sound.dart';
import '../strings.dart';
import 'board_painter.dart';
import 'daily_bonus_dialog.dart';
import 'widgets.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen>
    with SingleTickerProviderStateMixin {
  final GameState game = GameState();
  final Progress progress = Progress.instance;
  late int best = progress.best;

  late final Ticker _ticker;
  late final AppLifecycleListener _lifecycle;
  Duration _lastTick = Duration.zero;
  double _fallAcc = 0;

  bool _userPaused = false;
  bool _adPaused = false;
  bool _dialogOpen = false;
  bool _bombMode = false;
  bool _showGameOver = false;

  /// Board katagining o'lchami (px), layout paytida hisoblanadi.
  double _cell = 20;

  // Barmoq bilan surish
  double _dragDx = 0;
  double _dragDy = 0;
  bool _dragLanded = false;

  // Effektlar
  Set<int> _flashRows = {};
  Set<(int, int)> _flashCells = {};
  String? _toast;
  Timer? _toastTimer;

  BannerAd? _banner;
  bool _bannerLoaded = false;

  /// Shakl hozir tushib turibdimi (pauza, reklama, oyna yo'q).
  bool get _running =>
      !game.gameOver &&
      !_userPaused &&
      !_adPaused &&
      !_dialogOpen &&
      !_bombMode;

  @override
  void initState() {
    super.initState();
    _ticker = createTicker(_onTick)..start();
    _lifecycle = AppLifecycleListener(onInactive: _onAppInactive);
    AdManager.instance.ready.then((ok) {
      if (ok && mounted) _loadBanner();
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _maybeShowDailyBonus());
  }

  @override
  void dispose() {
    _ticker.dispose();
    _lifecycle.dispose();
    _toastTimer?.cancel();
    _banner?.dispose();
    super.dispose();
  }

  /// Telefon qulflansa yoki boshqa ilovaga o'tilsa, o'yin pauzaga tushadi.
  void _onAppInactive() {
    if (!_adPaused && !game.gameOver && !_dialogOpen && mounted) {
      setState(() => _userPaused = true);
    }
  }

  // ---------------- O'yin sikli ----------------

  void _onTick(Duration elapsed) {
    final dtMs = (elapsed - _lastTick).inMicroseconds / 1000.0;
    _lastTick = elapsed;
    if (!_running) return;
    _fallAcc += dtMs;
    if (_fallAcc >= game.fallInterval.inMilliseconds) {
      _fallAcc = 0;
      _apply(game.step());
    }
  }

  void _apply(StepResult r) {
    if (r.landed) {
      _fallAcc = 0;
      if (r.lines > 0) {
        Sfx.instance.play(r.lines >= 3 ? Sound.combo : Sound.clear);
        HapticFeedback.mediumImpact();
        _flash(rows: r.clearedRows.toSet());
      } else {
        Sfx.instance.play(Sound.place);
      }
      if (r.levelUp) {
        Sfx.instance.play(Sound.bonus);
        _showToast(S.levelUp(game.level));
      }
      if (game.score > best) {
        best = game.score;
        progress.best = best;
      }
    }
    if (game.score > best) best = game.score;
    if (r.gameOver) _onGameOver();
    setState(() {});
  }

  void _onGameOver() {
    progress.best = best;
    Sfx.instance.play(Sound.gameover);
    HapticFeedback.heavyImpact();
    Future.delayed(const Duration(milliseconds: 500), () {
      if (mounted && game.gameOver) setState(() => _showGameOver = true);
    });
  }

  void _flash({Set<int> rows = const {}, Set<(int, int)> cells = const {}}) {
    _flashRows = rows;
    _flashCells = cells;
    Future.delayed(const Duration(milliseconds: 200), () {
      if (mounted) {
        setState(() {
          _flashRows = {};
          _flashCells = {};
        });
      }
    });
  }

  void _showToast(String text) {
    _toastTimer?.cancel();
    setState(() => _toast = text);
    _toastTimer = Timer(const Duration(milliseconds: 1400), () {
      if (mounted) setState(() => _toast = null);
    });
  }

  // ---------------- Boshqaruv ----------------

  void _left() {
    if (_running && game.moveLeft()) setState(() {});
  }

  void _right() {
    if (_running && game.moveRight()) setState(() {});
  }

  void _rotate() {
    if (_running && game.rotate()) {
      Sfx.instance.play(Sound.tap);
      setState(() {});
    }
  }

  StepResult? _softDrop() {
    if (!_running) return null;
    _fallAcc = 0;
    final r = game.softDrop();
    _apply(r);
    return r;
  }

  void _hardDrop() {
    if (!_running) return;
    HapticFeedback.lightImpact();
    _apply(game.hardDrop());
  }

  void _onPanUpdate(DragUpdateDetails d) {
    if (_bombMode) return;
    _dragDx += d.delta.dx;
    while (_dragDx > _cell) {
      _dragDx -= _cell;
      _right();
    }
    while (_dragDx < -_cell) {
      _dragDx += _cell;
      _left();
    }
    if (_dragLanded) return;
    _dragDy = max(0, _dragDy + d.delta.dy);
    while (_dragDy > _cell) {
      _dragDy -= _cell;
      final r = _softDrop();
      if (r == null || r.landed) {
        _dragLanded = true; // Keyingi shakl shu harakat bilan tushib ketmasin
        break;
      }
    }
  }

  void _onPanEnd(DragEndDetails d) {
    final v = d.velocity.pixelsPerSecond;
    if (!_dragLanded && v.dy > 1500 && v.dy > v.dx.abs() * 2) _hardDrop();
  }

  void _restart() {
    AdManager.instance.onGameFinished(() {
      if (!mounted) return;
      setState(() {
        game.reset();
        _showGameOver = false;
        _userPaused = false;
        _bombMode = false;
        _fallAcc = 0;
      });
    });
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

  /// O'yin davomida: o'yinchi o'zi xohlasa, reklama ko'rib pastki 4 qatorni tozalaydi.
  Future<void> _askClearRows() async {
    if (!AdManager.instance.rewardedReady.value || game.gameOver) return;
    setState(() => _dialogOpen = true);
    final yes = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: kBoardColor,
        title: Text('📺 ${S.clearRowsAd}'),
        content: Text(S.clearRowsQuestion),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: Text(S.cancel)),
          FilledButton(
              onPressed: () => Navigator.pop(ctx, true),
              child: Text(S.watch)),
        ],
      ),
    );
    if (!mounted) return;
    setState(() => _dialogOpen = false);
    if (yes == true) _watchAdClearRows();
  }

  void _watchAdClearRows() {
    setState(() => _adPaused = true);
    AdManager.instance.showRewarded(
      onRewarded: () {
        if (!mounted) return;
        Sfx.instance.play(Sound.bomb);
        HapticFeedback.heavyImpact();
        setState(() {
          game.clearBottomRows(4);
          _adPaused = false;
          _userPaused = false;
          _showGameOver = game.gameOver;
          _fallAcc = 0;
          _flash(rows: {
            for (var r = GameState.height - 4; r < GameState.height; r++) r
          });
        });
      },
      onNotRewarded: () {
        if (mounted) setState(() => _adPaused = false);
      },
    );
  }

  // ---------------- Kunlik bonus ----------------

  Future<void> _maybeShowDailyBonus() async {
    final day = progress.claimableDay;
    if (day == null || !mounted) return;
    setState(() => _dialogOpen = true);
    // Mukofotli reklama yuklanishiga biroz vaqt beramiz (×2 tugmasi uchun).
    await Future.delayed(const Duration(milliseconds: 600));
    if (!mounted) return;
    final multiplier = await showDialog<int>(
      context: context,
      barrierDismissible: false,
      builder: (_) => DailyBonusDialog(day: day),
    );
    if (!mounted) return;
    setState(() => _dialogOpen = false);
    if (multiplier == null) return;
    final amount = DailyBonus.rewardFor(day);
    void give(int n) {
      if (!mounted) return;
      Sfx.instance.play(Sound.bonus);
      setState(() {
        progress.claimDailyBonus(day, n);
        _adPaused = false;
      });
    }

    if (multiplier == 2) {
      setState(() => _adPaused = true);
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
    if (game.gameOver) return;
    Sfx.instance.play(Sound.tap);
    if (_bombMode) {
      setState(() => _bombMode = false);
    } else if (progress.bombs > 0) {
      setState(() => _bombMode = true);
    } else {
      _offerBombForAd();
    }
  }

  Future<void> _offerBombForAd() async {
    if (!AdManager.instance.rewardedReady.value) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${S.noBombs}. ${S.comeBackTomorrow}')),
      );
      return;
    }
    setState(() => _dialogOpen = true);
    final yes = await showDialog<bool>(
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
    );
    if (!mounted) return;
    setState(() => _dialogOpen = false);
    if (yes != true) return;
    setState(() => _adPaused = true);
    AdManager.instance.showRewarded(
      onRewarded: () {
        if (!mounted) return;
        Sfx.instance.play(Sound.bonus);
        setState(() {
          progress.bombs = progress.bombs + 1;
          _adPaused = false;
        });
      },
      onNotRewarded: () {
        if (mounted) setState(() => _adPaused = false);
      },
    );
  }

  void _bombAt(Offset local) {
    final r = (local.dy / _cell).floor();
    final c = (local.dx / _cell).floor();
    final cleared = game.bomb(r, c);
    if (cleared.isEmpty) return; // Bo'sh joyga bomba sarflanmaydi
    Sfx.instance.play(Sound.bomb);
    HapticFeedback.heavyImpact();
    setState(() {
      progress.bombs = progress.bombs - 1;
      _bombMode = false;
      _flash(cells: cleared);
    });
  }

  void _toggleSound() {
    setState(() {
      progress.soundOn = !progress.soundOn;
      Sfx.instance.enabled = progress.soundOn;
    });
    Sfx.instance.play(Sound.tap);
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
                _toolbar(),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    child: LayoutBuilder(builder: (context, cons) {
                      _cell = min(cons.maxWidth / GameState.width,
                          cons.maxHeight / GameState.height);
                      return Center(child: _board());
                    }),
                  ),
                ),
                _controls(),
                if (_banner != null && _bannerLoaded)
                  SizedBox(
                    width: _banner!.size.width.toDouble(),
                    height: _banner!.size.height.toDouble(),
                    child: AdWidget(ad: _banner!),
                  ),
              ],
            ),
            if (_userPaused && !game.gameOver) _pauseOverlay(),
            if (_showGameOver) _gameOverOverlay(),
          ],
        ),
      ),
    );
  }

  Widget _header() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 6, 4, 0),
      child: Row(
        children: [
          const Icon(Icons.emoji_events, color: Color(0xFFFFD43B)),
          const SizedBox(width: 6),
          Text('$best',
              style:
                  const TextStyle(fontSize: 20, fontWeight: FontWeight.w600)),
          Expanded(
            child: Center(
              child: Text('${game.score}',
                  style: const TextStyle(
                      fontSize: 34, fontWeight: FontWeight.w800)),
            ),
          ),
          IconButton(
            icon: Icon(progress.soundOn ? Icons.volume_up : Icons.volume_off),
            onPressed: _toggleSound,
          ),
          IconButton(
            icon: const Icon(Icons.pause_rounded),
            onPressed: game.gameOver
                ? null
                : () => setState(() => _userPaused = true),
          ),
        ],
      ),
    );
  }

  Widget _toolbar() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
      child: Row(
        children: [
          _pill(
            onTap: _onBombButton,
            color: _bombMode ? const Color(0xFFFFA94D) : kBoardColor,
            child: Text('💣 ${progress.bombs > 0 ? progress.bombs : '+'}',
                style: const TextStyle(
                    fontSize: 16, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(width: 8),
          _pill(
            color: kBoardColor,
            child: Text('${S.level} ${game.level}',
                style: const TextStyle(
                    fontSize: 15, fontWeight: FontWeight.w600)),
          ),
          const Spacer(),
          ValueListenableBuilder<bool>(
            valueListenable: AdManager.instance.rewardedReady,
            builder: (context, ready, _) => _pill(
              onTap: ready && !game.gameOver ? _askClearRows : null,
              color: ready ? const Color(0xFF2F9E44) : kBoardColor,
              child: Text('📺 ${S.clearRowsAd}',
                  style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: ready ? Colors.white : Colors.white38)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _pill(
      {required Widget child, required Color color, VoidCallback? onTap}) {
    return Material(
      color: color,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
          child: child,
        ),
      ),
    );
  }

  Widget _board() {
    final w = _cell * GameState.width;
    final h = _cell * GameState.height;
    return Stack(
      alignment: Alignment.topCenter,
      children: [
        Container(
          decoration: BoxDecoration(
            color: kBoardColor,
            borderRadius: BorderRadius.circular(_cell * 0.3),
            border: _bombMode
                ? Border.all(color: const Color(0xFFFFA94D), width: 2)
                : null,
          ),
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTapUp: (d) {
              if (_bombMode) {
                _bombAt(d.localPosition);
              } else {
                _rotate();
              }
            },
            onPanStart: (_) {
              _dragDx = 0;
              _dragDy = 0;
              _dragLanded = false;
            },
            onPanUpdate: _onPanUpdate,
            onPanEnd: _onPanEnd,
            child: CustomPaint(
              size: Size(w, h),
              painter: BoardPainter(
                game: game,
                flashRows: _flashRows,
                flashCells: _flashCells,
              ),
            ),
          ),
        ),
        if (_bombMode)
          Positioned(
            top: 8,
            child: _label(S.bombHint, const Color(0xFFFFA94D)),
          ),
        if (_toast != null)
          Positioned(
            top: h * 0.3,
            child: _label(_toast!, const Color(0xFF6C5CE7)),
          ),
      ],
    );
  }

  Widget _label(String text, Color color) {
    return IgnorePointer(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(14),
        ),
        child: Text(text,
            style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: Colors.white)),
      ),
    );
  }

  Widget _controls() {
    return Padding(
      padding: const EdgeInsets.all(10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          HoldButton(
              icon: Icons.arrow_back_rounded, onPressed: _left, repeat: true),
          HoldButton(
              icon: Icons.arrow_forward_rounded,
              onPressed: _right,
              repeat: true),
          HoldButton(
              icon: Icons.keyboard_arrow_down_rounded,
              onPressed: _softDrop,
              repeat: true),
          HoldButton(
              icon: Icons.vertical_align_bottom_rounded, onPressed: _hardDrop),
          HoldButton(
              icon: Icons.rotate_right_rounded,
              onPressed: _rotate,
              color: const Color(0xFF6C5CE7)),
        ],
      ),
    );
  }

  Widget _overlayCard(List<Widget> children) {
    return Positioned.fill(
      child: Container(
        color: Colors.black.withValues(alpha: 0.7),
        alignment: Alignment.center,
        child: Container(
          margin: const EdgeInsets.all(28),
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: kBoardColor,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Column(mainAxisSize: MainAxisSize.min, children: children),
        ),
      ),
    );
  }

  Widget _pauseOverlay() {
    return _overlayCard([
      Text(S.paused,
          style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
      const SizedBox(height: 24),
      FilledButton.icon(
        style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(52)),
        onPressed: () => setState(() {
          _userPaused = false;
          _fallAcc = 0;
        }),
        icon: const Icon(Icons.play_arrow_rounded),
        label: Text(S.resume),
      ),
      const SizedBox(height: 12),
      OutlinedButton.icon(
        style:
            OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(52)),
        onPressed: _restart,
        icon: const Icon(Icons.refresh),
        label: Text(S.restart),
      ),
    ]);
  }

  Widget _gameOverOverlay() {
    return _overlayCard([
      Text(S.gameOver,
          style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
      const SizedBox(height: 12),
      Text('${S.score}: ${game.score}', style: const TextStyle(fontSize: 22)),
      Text('${S.best}: $best',
          style: const TextStyle(fontSize: 16, color: Colors.white70)),
      Text('${S.level} ${game.level}',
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
                    onPressed: _watchAdClearRows,
                    icon: const Icon(Icons.play_circle_fill),
                    label:
                        Text(S.watchAdToContinue, textAlign: TextAlign.center),
                  ),
                )
              : const SizedBox.shrink(),
        ),
      FilledButton(
        style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(52)),
        onPressed: _restart,
        child: Text(S.playAgain),
      ),
    ]);
  }
}
