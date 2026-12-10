// KetikKilat Cross-Platform App (Android, iOS & Windows — Zero-Lag, Mobile Virtual Keyboard Safe, <= 10 MB)
import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'engine/typing_engine.dart';
import 'themes/theme_engine.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const KetikKilatApp());
}

class KetikKilatApp extends StatefulWidget {
  const KetikKilatApp({super.key});

  @override
  State<KetikKilatApp> createState() => _KetikKilatAppState();
}

class _KetikKilatAppState extends State<KetikKilatApp> {
  final TypingEngine _engine = TypingEngine();
  final TextEditingController _inputCtrl = TextEditingController();
  final FocusNode _inputFocus = FocusNode();
  String _prevInputText = '';

  List<KkTheme> _themes = buildCoreThemes();
  bool _catalogLoaded = false;
  late KkTheme _activeTheme = _themes.first;
  ProceduralPattern _bgPattern = ProceduralPattern.aurora;
  bool _adaptiveZeroFx = false;
  int _slowFrames = 0;

  int _navIndex = 0; // 0: Latihan, 1: 10 Jari, 2: Galeri Tema, 3: Statistik
  String _themeSearch = '';
  bool _showOnScreenKeyboard = true;
  bool _hapticEnabled = true;

  final Map<String, KeyStat> _aggKeyStats = {};
  final List<TestResult> _history = [];
  final Map<String, int> _personalBests = {};
  int _streakDays = 1;
  int _xp = 0;
  Timer? _hudTimer;

  String get _todayKey {
    final now = DateTime.now();
    return '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
  }

  @override
  void initState() {
    super.initState();
    _engine.reset(_aggKeyStats, _todayKey);

    // Adaptive Quality Frame Budget Monitor (PRD 11.3.4 & AC-05: 16.6ms frame budget)
    SchedulerBinding.instance.addTimingsCallback((timings) {
      if (!_engine.isRunning || _adaptiveZeroFx) return;
      for (final t in timings) {
        if (t.totalSpan.inMilliseconds > 24) {
          _slowFrames++;
          if (_slowFrames >= 12) {
            setState(() => _adaptiveZeroFx = true);
            break;
          }
        } else if (_slowFrames > 0) {
          _slowFrames--;
        }
      }
    });

    _hudTimer = Timer.periodic(const Duration(milliseconds: 200), (_) {
      if (_engine.isRunning) {
        final wasFinished = _engine.finished;
        _engine.tick();
        if (!wasFinished && _engine.finished) _onSessionFinished();
        if (mounted) setState(() {});
      }
    });
  }

  @override
  void dispose() {
    _hudTimer?.cancel();
    _inputCtrl.dispose();
    _inputFocus.dispose();
    super.dispose();
  }

  Future<void> _ensureThemeCatalog() async {
    if (_catalogLoaded) return;
    _catalogLoaded = true;
    final loaded = await lazyLoadThemeCatalog();
    if (mounted && loaded.isNotEmpty) {
      setState(() => _themes = loaded);
    }
  }

  void _restartSession() {
    setState(() {
      _engine.reset(_aggKeyStats, _todayKey);
      _inputCtrl.clear();
      _prevInputText = '';
    });
    Future.microtask(() => _inputFocus.requestFocus());
  }

  // Anti-IME / Mobile Virtual Keyboard Diff Handler (PRD 9.4 & R4)
  void _handleTextChanged(String val) {
    if (_engine.finished) return;
    final wasFinished = _engine.finished;

    if (val.length < _prevInputText.length) {
      final diff = _prevInputText.length - val.length;
      for (int i = 0; i < diff; i++) {
        _engine.onBackspace();
      }
    } else if (val.length > _prevInputText.length) {
      // Handle both single keystroke and IME multi-char composition cleanly
      int common = 0;
      while (common < _prevInputText.length &&
          common < val.length &&
          _prevInputText[common] == val[common]) {
        common++;
      }
      for (int i = common; i < _prevInputText.length; i++) {
        _engine.onBackspace();
      }
      for (int i = common; i < val.length; i++) {
        final ok = _engine.onChar(val[i]);
        if (!ok && _hapticEnabled) {
          HapticFeedback.lightImpact();
        }
      }
    }

    _prevInputText = val;
    if (!wasFinished && _engine.finished) {
      _onSessionFinished();
    }
    // Keep hidden controller buffer short to prevent memory growth on long tests
    if (val.length > 120 && val.endsWith(' ')) {
      _inputCtrl.clear();
      _prevInputText = '';
    }
    setState(() {});
  }

  void _onSessionFinished() {
    final res = _engine.lastResult;
    if (res == null) return;
    _history.insert(0, res);
    final prevPb = _personalBests[res.modeLabel] ?? 0;
    if (!res.hardcoreFailed && res.wpm > prevPb) {
      _personalBests[res.modeLabel] = res.wpm;
    }
    _engine.sessionKeyStats.forEach((k, v) {
      final agg = _aggKeyStats.putIfAbsent(k, KeyStat.new);
      agg.hits += v.hits;
      agg.errors += v.errors;
    });
    _xp += (res.wpm * (res.accuracy / 100.0)).round() + 15;
  }

  @override
  Widget build(BuildContext context) {
    final t = _activeTheme;
    return MaterialApp(
      title: 'KetikKilat',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: t.isLight ? Brightness.light : Brightness.dark,
        scaffoldBackgroundColor: t.bg,
        colorScheme: ColorScheme.fromSeed(
          seedColor: t.accent,
          brightness: t.isLight ? Brightness.light : Brightness.dark,
          surface: t.bgElev,
        ),
        useMaterial3: true,
      ),
      home: CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.escape): _restartSession,
          const SingleActivator(LogicalKeyboardKey.keyK, control: true): () {
            _ensureThemeCatalog();
            setState(() => _navIndex = 2);
          },
        },
        child: Builder(
          builder: (ctx) {
            // Mobile Virtual Keyboard Anti-Occlusion (PRD 9.4 & AC-12)
            final kbInset = MediaQuery.viewInsetsOf(ctx).bottom;
            final isSoftKbOpen = kbInset > 100;
            final zenRunning = _engine.mode == TypingMode.zen && _engine.isRunning;

            return Scaffold(
              resizeToAvoidBottomInset: true,
              backgroundColor: t.bg,
              appBar: (zenRunning || isSoftKbOpen)
                  ? null
                  : AppBar(
                      backgroundColor: t.bgElev,
                      title: Row(
                        children: [
                          Text('⚡ KetikKilat', style: TextStyle(color: t.accent, fontWeight: FontWeight.w800)),
                          const SizedBox(width: 10),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: t.accent.withOpacity(0.15),
                              borderRadius: BorderRadius.circular(99),
                            ),
                            child: Text(
                              _adaptiveZeroFx ? 'Adaptive Zero-FX' : 'Zero-Lag · ≤10MB',
                              style: TextStyle(fontSize: 11, color: t.accent, fontWeight: FontWeight.w700),
                            ),
                          ),
                        ],
                      ),
                      actions: [
                        Padding(
                          padding: const EdgeInsets.only(right: 14),
                          child: Center(
                            child: Text(
                              '🔥 $_streakDays hr · $_xp XP',
                              style: TextStyle(color: t.textSub, fontWeight: FontWeight.w600, fontSize: 13),
                            ),
                          ),
                        ),
                      ],
                    ),
              body: Stack(
                children: [
                  if (!_adaptiveZeroFx)
                    Positioned.fill(
                      child: CustomPaint(
                        painter: ProceduralBgPainter(
                          pattern: _bgPattern,
                          accent: t.accent,
                          sub: t.textSub,
                        ),
                      ),
                    ),
                  SafeArea(
                    child: IndexedStack(
                      index: _navIndex,
                      children: [
                        _buildArenaView(t, isSoftKbOpen),
                        _buildLessonsView(t),
                        _buildThemesView(t),
                        _buildStatsView(t),
                      ],
                    ),
                  ),
                ],
              ),
              bottomNavigationBar: (zenRunning || isSoftKbOpen)
                  ? null
                  : NavigationBar(
                      backgroundColor: t.bgElev,
                      selectedIndex: _navIndex,
                      onDestinationSelected: (idx) {
                        if (idx == 2) _ensureThemeCatalog();
                        setState(() => _navIndex = idx);
                        if (idx == 0) _inputFocus.requestFocus();
                      },
                      destinations: const [
                        NavigationDestination(icon: Icon(Icons.keyboard_alt_outlined), label: 'Latihan'),
                        NavigationDestination(icon: Icon(Icons.school_outlined), label: '10 Jari'),
                        NavigationDestination(icon: Icon(Icons.palette_outlined), label: '140+ Tema'),
                        NavigationDestination(icon: Icon(Icons.insights_outlined), label: 'Statistik'),
                      ],
                    ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildArenaView(KkTheme t, bool isSoftKbOpen) {
    final m = _engine.liveMetrics();
    final timeStr = _engine.mode == TypingMode.duration
        ? '${(_engine.durationLimit - m.elapsed).clamp(0, 3600).ceil()}d'
        : '${m.elapsed.floor()}d';

    return GestureDetector(
      onTap: () => _inputFocus.requestFocus(),
      child: ListView(
        padding: EdgeInsets.fromLTRB(16, isSoftKbOpen ? 8 : 14, 16, 16),
        children: [
          if (!isSoftKbOpen) ...[
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  for (final mode in TypingMode.values)
                    Padding(
                      padding: const EdgeInsets.only(right: 6),
                      child: ChoiceChip(
                        label: Text(mode.label),
                        selected: _engine.mode == mode,
                        onSelected: (_) {
                          _engine.mode = mode;
                          _restartSession();
                        },
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            if (_engine.mode == TypingMode.duration || _engine.mode == TypingMode.words)
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: _engine.mode == TypingMode.duration
                      ? [15, 30, 60, 120]
                          .map((sec) => Padding(
                                padding: const EdgeInsets.only(right: 6),
                                child: ActionChip(
                                  label: Text('${sec}d'),
                                  backgroundColor: _engine.durationLimit == sec ? t.accent.withOpacity(0.22) : t.surface,
                                  onPressed: () {
                                    _engine.durationLimit = sec;
                                    _restartSession();
                                  },
                                ),
                              ))
                          .toList()
                      : [10, 25, 50, 100]
                          .map((cnt) => Padding(
                                padding: const EdgeInsets.only(right: 6),
                                child: ActionChip(
                                  label: Text('$cnt kata'),
                                  backgroundColor: _engine.wordTarget == cnt ? t.accent.withOpacity(0.22) : t.surface,
                                  onPressed: () {
                                    _engine.wordTarget = cnt;
                                    _restartSession();
                                  },
                                ),
                              ))
                          .toList(),
                ),
              ),
            const SizedBox(height: 10),
          ],

          // Compact HUD Row (stays visible above virtual keyboard on mobile!)
          Row(
            children: [
              _hudCard(t, 'WAKTU', timeStr, true),
              const SizedBox(width: 8),
              _hudCard(t, 'WPM', '${m.wpm}', true),
              const SizedBox(width: 8),
              _hudCard(t, 'AKURASI', '${m.acc.round()}%', false),
              const SizedBox(width: 8),
              _hudCard(t, 'STREAK', '${_engine.combo}', false),
            ],
          ),
          const SizedBox(height: 12),

          // Hidden anti-autocorrect input field for mobile & desktop
          SizedBox(
            height: 1,
            width: 1,
            child: Opacity(
              opacity: 0.0,
              child: TextField(
                controller: _inputCtrl,
                focusNode: _inputFocus,
                autofocus: true,
                autocorrect: false,
                enableSuggestions: false,
                keyboardType: TextInputType.visiblePassword,
                textCapitalization: TextCapitalization.none,
                onChanged: _handleTextChanged,
              ),
            ),
          ),

          if (_engine.lastResult != null)
            _buildResultCard(t, _engine.lastResult!)
          else
            _buildTypingViewport(t),

          const SizedBox(height: 10),
          Row(
            children: [
              FilledButton.tonalIcon(
                onPressed: _restartSession,
                icon: const Icon(Icons.refresh, size: 18),
                label: const Text('Ulangi'),
              ),
              const SizedBox(width: 8),
              OutlinedButton(
                onPressed: () {
                  _engine.langId = !_engine.langId;
                  _restartSession();
                },
                child: Text(_engine.langId ? '🇮🇩 Indonesia' : '🇬🇧 English'),
              ),
              const Spacer(),
              if (!isSoftKbOpen)
                IconButton(
                  tooltip: 'Tampilkan Panduan 10 Jari',
                  onPressed: () => setState(() => _showOnScreenKeyboard = !_showOnScreenKeyboard),
                  icon: Icon(Icons.keyboard, color: _showOnScreenKeyboard ? t.accent : t.textSub),
                ),
            ],
          ),

          if (_showOnScreenKeyboard && !isSoftKbOpen && !_engine.finished) ...[
            const SizedBox(height: 10),
            _buildFingerGuideCard(t),
          ],
        ],
      ),
    );
  }

  Widget _hudCard(KkTheme t, String label, String value, bool highlight) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
        decoration: BoxDecoration(
          color: t.bgElev,
          borderRadius: BorderRadius.circular(13),
          border: Border.all(color: t.textSub.withOpacity(0.18)),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                fontFamily: 'monospace',
                color: highlight ? t.accent : t.textUi,
              ),
            ),
            const SizedBox(height: 2),
            Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: t.textSub)),
          ],
        ),
      ),
    );
  }

  Widget _buildTypingViewport(KkTheme t) {
    // Windowed character spans around cursor for O(1) 120Hz smooth rendering
    final start = (_engine.cursor - 85).clamp(0, _engine.cells.length);
    final end = (_engine.cursor + 185).clamp(0, _engine.cells.length);
    final spans = <InlineSpan>[];

    for (int i = start; i < end; i++) {
      final cell = _engine.cells[i];
      final isCaret = i == _engine.cursor;
      final fg = switch (cell.state) {
        CharState.pending => t.textSub,
        CharState.correct => t.textTyped,
        CharState.wrong => t.textError,
      };
      spans.add(
        TextSpan(
          text: cell.expected,
          style: TextStyle(
            color: isCaret ? t.textUi : fg,
            backgroundColor: isCaret ? t.accent.withOpacity(0.32) : null,
            decoration: isCaret || cell.state == CharState.wrong ? TextDecoration.underline : TextDecoration.none,
            decorationColor: isCaret ? t.accent : t.textError,
            decorationThickness: 2.4,
          ),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: t.bgElev.withOpacity(0.94),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: t.accent.withOpacity(0.28)),
      ),
      child: RichText(
        text: TextSpan(
          style: const TextStyle(fontSize: 23, height: 1.65, fontFamily: 'monospace'),
          children: spans,
        ),
      ),
    );
  }

  Widget _buildResultCard(KkTheme t, TestResult res) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: t.bgElev,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: t.accent, width: 1.5),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('✨ Hasil ${res.modeLabel}', style: TextStyle(color: t.textSub, fontWeight: FontWeight.w700)),
          const SizedBox(height: 6),
          Text('${res.wpm} WPM · Akurasi ${res.accuracy}%',
              style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: t.accent)),
          const SizedBox(height: 8),
          Text(
            'Raw: ${res.rawWpm} WPM  •  Konsistensi: ${res.consistency}%  •  Max Streak: ${res.maxCombo}',
            style: TextStyle(color: t.textUi),
          ),
        ],
      ),
    );
  }

  Widget _buildFingerGuideCard(KkTheme t) {
    final target = _engine.currentExpectedChar;
    final hint = target != null ? fingerNameForChar(target) : 'Siap';
    final keyLbl = target == ' ' ? 'SPASI' : (target?.toUpperCase() ?? '—');

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: t.bgElev,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Icon(Icons.pan_tool_alt_outlined, color: t.accent, size: 20),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Gunakan $hint untuk tombol [$keyLbl]',
              style: TextStyle(color: t.textUi, fontWeight: FontWeight.w700, fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLessonsView(KkTheme t) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: kLessons.length,
      separatorBuilder: (_, __) => const SizedBox(height: 10),
      itemBuilder: (_, idx) {
        final l = kLessons[idx];
        return ListTile(
          tileColor: t.bgElev,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          title: Text(l.title, style: TextStyle(color: t.textUi, fontWeight: FontWeight.w700)),
          subtitle: Text('Tombol: ${l.keys} · Target ${l.targetWpm} WPM', style: TextStyle(color: t.textSub)),
          trailing: FilledButton(
            onPressed: () {
              setState(() {
                _engine.mode = TypingMode.lessons;
                _engine.lessonIdx = idx;
                _navIndex = 0;
              });
              _restartSession();
            },
            child: const Text('Mulai'),
          ),
        );
      },
    );
  }

  Widget _buildThemesView(KkTheme t) {
    final q = _themeSearch.toLowerCase();
    final filtered = _themes
        .where((item) =>
            q.isEmpty || item.name.toLowerCase().contains(q) || item.category.toLowerCase().contains(q))
        .toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  decoration: InputDecoration(
                    hintText: 'Cari dari ${_themes.length} tema (Batik, Neon, Dracula, WCAG)...',
                    isDense: true,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  onChanged: (v) => setState(() => _themeSearch = v),
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                tooltip: 'Salin JSON .kktema Aktif',
                onPressed: () {
                  final jsonStr = const JsonEncoder.withIndent('  ').convert(_activeTheme.toKkTemaJson());
                  Clipboard.setData(ClipboardData(text: jsonStr));
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('JSON .kktema disalin ke clipboard!')),
                  );
                },
                icon: const Icon(Icons.download_outlined),
              ),
            ],
          ),
        ),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              for (final pat in ProceduralPattern.values)
                Padding(
                  padding: const EdgeInsets.only(right: 6),
                  child: ChoiceChip(
                    label: Text('BG: ${pat.label}'),
                    selected: _bgPattern == pat,
                    onSelected: (_) => setState(() => _bgPattern = pat),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        Expanded(
          child: GridView.builder(
            padding: const EdgeInsets.all(16),
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 220,
              mainAxisExtent: 98,
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
            ),
            itemCount: filtered.length,
            itemBuilder: (_, idx) {
              final item = filtered[idx];
              final ratio = item.wcagContrast.toStringAsFixed(1);
              final selected = item.id == _activeTheme.id;
              return InkWell(
                onTap: () => setState(() => _activeTheme = item),
                borderRadius: BorderRadius.circular(14),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: item.bgElev,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: selected ? item.accent : item.textSub.withOpacity(0.25), width: selected ? 2.2 : 1),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(color: item.textTyped, fontWeight: FontWeight.w700, fontSize: 13)),
                      Text('${item.category} · $ratio:1',
                          maxLines: 1, style: TextStyle(color: item.textSub, fontSize: 11)),
                      const Spacer(),
                      Row(
                        children: [
                          for (final c in [item.bg, item.accent, item.textTyped, item.textError])
                            Container(
                              width: 14,
                              height: 14,
                              margin: const EdgeInsets.only(right: 5),
                              decoration: BoxDecoration(color: c, shape: BoxShape.circle),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildStatsView(KkTheme t) {
    final best = _history.isEmpty ? 0 : _history.map((e) => e.wpm).reduce((a, b) => a > b ? a : b);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('📊 Statistik & Riwayat Latihan',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: t.accent)),
        const SizedBox(height: 8),
        Text('Rekor WPM: $best  •  Total Sesi: ${_history.length}  •  XP: $_xp',
            style: TextStyle(color: t.textUi)),
        const SizedBox(height: 16),
        for (final h in _history.take(30))
          Card(
            color: t.bgElev,
            child: ListTile(
              title: Text('${h.modeLabel} — ${h.wpm} WPM',
                  style: TextStyle(color: t.accent, fontWeight: FontWeight.w700)),
              subtitle: Text('Akurasi ${h.accuracy}% · Raw ${h.rawWpm} · Konsistensi ${h.consistency}%',
                  style: TextStyle(color: t.textSub)),
            ),
          ),
      ],
    );
  }
}
