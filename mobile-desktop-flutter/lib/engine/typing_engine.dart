// KetikKilat Pure Dart Zero-Lag Typing Engine (High-Resolution Stopwatch, Anti-IME Jank, 0 UI Dependency)
import 'dart:math';

enum CharState { pending, correct, wrong }

class CharCell {
  final String expected;
  CharState state;
  CharCell(this.expected, [this.state = CharState.pending]);
}

enum TypingMode {
  duration('Waktu'),
  words('Kata'),
  lessons('10 Jari'),
  adaptive('Adaptif'),
  daily('Harian'),
  numbers('Angka & Simbol'),
  code('Kode'),
  zen('Fokus / Zen');

  final String label;
  const TypingMode(this.label);
}

class KeyStat {
  int hits = 0;
  int errors = 0;
}

class SecondSample {
  final int sec;
  final int wpm;
  final int raw;
  const SecondSample(this.sec, this.wpm, this.raw);
}

class TestResult {
  final String modeLabel;
  final int wpm;
  final int rawWpm;
  final double accuracy;
  final int consistency;
  final int correctChars;
  final int errorChars;
  final int maxCombo;
  final double elapsedSec;
  final List<SecondSample> samples;
  final bool hardcoreFailed;

  const TestResult({
    required this.modeLabel,
    required this.wpm,
    required this.rawWpm,
    required this.accuracy,
    required this.consistency,
    required this.correctChars,
    required this.errorChars,
    required this.maxCombo,
    required this.elapsedSec,
    required this.samples,
    this.hardcoreFailed = false,
  });
}

class LessonItem {
  final String id;
  final String title;
  final String keys;
  final int targetWpm;
  final String text;
  const LessonItem(this.id, this.title, this.keys, this.targetWpm, this.text);
}

const List<LessonItem> kLessons = [
  LessonItem('L01', '1. Baris Home Telunjuk (F & J)', 'F J', 18, 'fff jjj fjf jfj ff jj fj jf fjj jff fjfj jfjf fff jjj fjf jfj'),
  LessonItem('L02', '2. Baris Home Tengah (S D K L)', 'S D F J K L', 22, 'ddd kkk sss lll fds jkl dfjk sdf lkj fdsk jklf sldf kjfd fds jkl'),
  LessonItem('L03', '3. Baris Home Penuh (ASDF GH JKL;)', 'A-L ;', 25, 'ada saja gala hal jala lada dada fajar gagal hafal salah kalah jaga asal; saja;'),
  LessonItem('L04', '4. Jangkauan Atas (E R U I)', 'E R U I', 28, 'air lari dari jari duri suri seri kikir sihir ukir rias liar arus rusa suka duka'),
  LessonItem('L05', '5. Baris Atas Penuh (QWERTYUIOP)', 'Q-P', 32, 'waktu putih kota kopi roti topi pagi sore kita mereka punya tanya karya nyata suara upaya'),
  LessonItem('L06', '6. Baris Bawah (Z X C V B N M , .)', 'Z-M , .', 35, 'zaman nama mana baca macam cabang malam makan minum namun bukan cuma nyaman, cepat, tepat.'),
  LessonItem('L07', '7. Huruf Kapital & Shift', 'Shift + A-Z', 38, 'Indonesia Nusantara Jakarta Bandung Surabaya Yogyakarta Medan Makassar Bali Papua Sumatera'),
  LessonItem('L08', '8. Angka, Simbol & Kode', '0-9 {} [] ()', 35, 'void main() { final list = [10, 25, 50]; if (list[0] < 100) print("OK"); }'),
  LessonItem('L09', '9. Ujian Master 10 Jari KetikKilat', '10 Jari Penuh', 55, 'Kecepatan sejati lahir dari akurasi yang konsisten. Setiap ketukan sepuluh jari mengalir tenang, ringan, dan presisi.'),
];

const List<String> _wordsId = [
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'ini', 'itu', 'atau', 'dalam',
  'tidak', 'akan', 'juga', 'kita', 'bisa', 'dapat', 'harus', 'ada', 'sudah', 'sedang', 'masih',
  'lebih', 'sangat', 'semua', 'hanya', 'karena', 'saat', 'waktu', 'hari', 'baru', 'cepat',
  'tepat', 'lancar', 'ringan', 'fokus', 'irama', 'kata', 'layar', 'ketik', 'kilat', 'tombol',
  'kerja', 'rumah', 'kota', 'dunia', 'cahaya', 'warna', 'garis', 'ruang', 'pagi', 'malam',
  'kopi', 'hujan', 'langit', 'bintang', 'belajar', 'program', 'sistem', 'akurasi', 'presisi',
  'nusantara', 'teknologi', 'konsisten', 'semangat', 'kualitas', 'mandiri', 'cerdas', 'tenang',
];

const List<String> _wordsEn = [
  'the', 'be', 'to', 'of', 'and', 'in', 'that', 'have', 'for', 'not', 'with', 'as', 'you', 'do',
  'at', 'this', 'but', 'by', 'from', 'they', 'we', 'say', 'or', 'will', 'one', 'all', 'would',
  'there', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'when', 'make',
  'speed', 'focus', 'clean', 'light', 'native', 'frame', 'input', 'craft', 'rhythm', 'smooth',
];

const List<String> _codeSnippets = [
  'int calcWpm(int chars, double sec) => ((chars / 5.0) / (sec / 60.0)).round();',
  'final themes = catalog.where((t) => t.contrastRatio >= 4.5).toList();',
  'SELECT mode, MAX(wpm) AS best_wpm FROM sessions GROUP BY mode ORDER BY best_wpm DESC;',
];

String fingerNameForChar(String ch) {
  switch (ch.toLowerCase()) {
    case 'q': case 'a': case 'z': case '1': return 'Kelingking Kiri';
    case 'w': case 's': case 'x': case '2': return 'Manis Kiri';
    case 'e': case 'd': case 'c': case '3': return 'Tengah Kiri';
    case 'r': case 'f': case 'v': case 't': case 'g': case 'b': case '4': case '5': return 'Telunjuk Kiri';
    case ' ': return 'Jempol (Spasi)';
    case 'y': case 'h': case 'n': case 'u': case 'j': case 'm': case '6': case '7': return 'Telunjuk Kanan';
    case 'i': case 'k': case ',': case '8': return 'Tengah Kanan';
    case 'o': case 'l': case '.': case '9': return 'Manis Kanan';
    default: return 'Kelingking Kanan';
  }
}

class TypingEngine {
  final List<CharCell> cells = [];
  int cursor = 0;
  TypingMode mode = TypingMode.duration;
  int durationLimit = 30;
  int wordTarget = 25;
  int lessonIdx = 0;
  bool langId = true;
  bool hardcore = false;

  final Stopwatch _stopwatch = Stopwatch();
  bool finished = false;
  bool hardcoreFailed = false;
  int totalKeystrokes = 0;
  int correctKeystrokes = 0;
  int errorKeystrokes = 0;
  int combo = 0;
  int maxCombo = 0;
  int _lastSampledSec = 0;
  final List<SecondSample> samples = [];
  final Map<String, KeyStat> sessionKeyStats = {};
  TestResult? lastResult;
  final Random _rng = Random();

  bool get isRunning => _stopwatch.isRunning && !finished;

  void reset(Map<String, KeyStat> aggKeys, String todayKey) {
    cells.clear();
    cursor = 0;
    _stopwatch
      ..stop()
      ..reset();
    finished = false;
    hardcoreFailed = false;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    errorKeystrokes = 0;
    combo = 0;
    maxCombo = 0;
    _lastSampledSec = 0;
    samples.clear();
    sessionKeyStats.clear();
    lastResult = null;

    final passage = _buildPassage(aggKeys, todayKey);
    for (int i = 0; i < passage.length; i++) {
      cells.add(CharCell(passage[i]));
    }
  }

  String _buildPassage(Map<String, KeyStat> aggKeys, String todayKey) {
    final bank = langId ? _wordsId : _wordsEn;
    switch (mode) {
      case TypingMode.lessons:
        return kLessons[lessonIdx.clamp(0, kLessons.length - 1)].text;
      case TypingMode.code:
        return '${_codeSnippets[_rng.nextInt(_codeSnippets.length)]} ${_codeSnippets[_rng.nextInt(_codeSnippets.length)]}';
      case TypingMode.numbers:
        const nums = ['2026', '1945', '100%', '#42', 'Rp50.000', '(15+30)=45', '[8080]', '99.7%', '4.5:1', '<=10MB', '120Hz'];
        return List.generate(26, (_) => nums[_rng.nextInt(nums.length)]).join(' ');
      case TypingMode.daily:
        int hash = 2166136261;
        for (final code in todayKey.codeUnits) {
          hash = ((hash ^ code) * 16777619) & 0x7FFFFFFF;
        }
        const dailyTexts = [
          'Kecepatan mengetik yang sesungguhnya berasal dari ketenangan pikiran dan ketepatan sepuluh jari yang bergerak seirama di atas tombol.',
          'Aplikasi native yang ringan menghargai setiap milidetik waktu pengguna sehingga setiap ketukan tombol terasa langsung dan mulus.',
          'Latihan harian lima belas menit setiap pagi akan membangun memori otot yang presisi, nyaman, dan tahan lama.',
        ];
        return dailyTexts[hash % dailyTexts.length];
      case TypingMode.adaptive:
        final weak = aggKeys.entries
            .where((e) => e.value.hits >= 2 && e.value.errors > 0)
            .toList()
          ..sort((a, b) => (b.value.errors / b.value.hits).compareTo(a.value.errors / a.value.hits));
        final topKeys = weak.take(4).map((e) => e.key).toList();
        final pool = topKeys.isEmpty
            ? bank
            : bank.where((w) => topKeys.any(w.contains)).toList();
        final effective = pool.length >= 5 ? pool : bank;
        return List.generate(38, (_) => effective[_rng.nextInt(effective.length)]).join(' ');
      case TypingMode.words:
        return List.generate(wordTarget.clamp(5, 200), (_) => bank[_rng.nextInt(bank.length)]).join(' ');
      case TypingMode.duration:
      case TypingMode.zen:
        final cnt = (durationLimit * 2).clamp(50, 180);
        return List.generate(cnt, (_) => bank[_rng.nextInt(bank.length)]).join(' ');
    }
  }

  // Handles single character input in O(1) — returns false on error for optional haptic trigger
  bool onChar(String ch) {
    if (finished || ch.isEmpty || ch == '\n' || ch == '\r') return true;
    if (!_stopwatch.isRunning) _stopwatch.start();
    if (cursor >= cells.length) return true;

    final expected = cells[cursor].expected;
    totalKeystrokes++;
    final stat = sessionKeyStats.putIfAbsent(expected.toLowerCase(), KeyStat.new);
    stat.hits++;

    bool isCorrect = ch == expected;
    if (isCorrect) {
      cells[cursor].state = CharState.correct;
      correctKeystrokes++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
    } else {
      cells[cursor].state = CharState.wrong;
      errorKeystrokes++;
      stat.errors++;
      combo = 0;
      if (hardcore) {
        hardcoreFailed = true;
        cursor++;
        finish();
        return false;
      }
    }

    cursor++;
    tick();

    if (cursor >= cells.length) {
      if (mode == TypingMode.duration || mode == TypingMode.zen) {
        final bank = langId ? _wordsId : _wordsEn;
        final extra = ' ${List.generate(22, (_) => bank[_rng.nextInt(bank.length)]).join(' ')}';
        for (int i = 0; i < extra.length; i++) {
          cells.add(CharCell(extra[i]));
        }
      } else {
        finish();
      }
    }
    return isCorrect;
  }

  void onBackspace() {
    if (finished || cursor <= 0) return;
    cursor--;
    cells[cursor].state = CharState.pending;
  }

  double get elapsedSeconds => _stopwatch.elapsedMicroseconds / 1e6;

  ({int wpm, int raw, double acc, double elapsed}) liveMetrics() {
    final el = elapsedSeconds;
    if (el < 0.25) return (wpm: 0, raw: 0, acc: 100.0, elapsed: el);
    final mins = el / 60.0;
    int okInCells = 0;
    for (int i = 0; i < cursor; i++) {
      if (cells[i].state == CharState.correct) okInCells++;
    }
    final wpm = ((okInCells / 5.0) / mins).round().clamp(0, 400);
    final raw = ((totalKeystrokes / 5.0) / mins).round().clamp(0, 450);
    final acc = totalKeystrokes > 0
        ? ((correctKeystrokes / totalKeystrokes) * 100.0).clamp(0.0, 100.0)
        : 100.0;
    return (wpm: wpm, raw: raw, acc: acc, elapsed: el);
  }

  void tick() {
    if (finished || !_stopwatch.isRunning) return;
    final m = liveMetrics();
    final sec = m.elapsed.floor();
    if (sec > _lastSampledSec) {
      _lastSampledSec = sec;
      samples.add(SecondSample(sec, m.wpm, m.raw));
    }
    if (mode == TypingMode.duration && m.elapsed >= durationLimit) {
      finish();
    }
  }

  void finish() {
    if (finished) return;
    finished = true;
    _stopwatch.stop();
    final m = liveMetrics();
    if (samples.isEmpty && m.elapsed > 0.1) {
      samples.add(SecondSample(1, m.wpm, m.raw));
    }

    int consistency = 100;
    if (samples.length > 1) {
      final mean = samples.map((s) => s.wpm).reduce((a, b) => a + b) / samples.length;
      if (mean > 1.0) {
        final variance = samples
                .map((s) => pow(s.wpm - mean, 2))
                .reduce((a, b) => a + b) /
            samples.length;
        final cv = (sqrt(variance) / mean) * 100.0;
        consistency = (100.0 - cv).clamp(0.0, 100.0).round();
      }
    }

    final label = switch (mode) {
      TypingMode.duration => 'Waktu ${durationLimit}d',
      TypingMode.words => '$wordTarget Kata',
      TypingMode.lessons => 'Pelajaran ${kLessons[lessonIdx.clamp(0, kLessons.length - 1)].id}',
      _ => mode.label,
    };

    lastResult = TestResult(
      modeLabel: label,
      wpm: m.wpm,
      rawWpm: m.raw,
      accuracy: (m.acc * 10).round() / 10.0,
      consistency: consistency,
      correctChars: correctKeystrokes,
      errorChars: errorKeystrokes,
      maxCombo: maxCombo,
      elapsedSec: (m.elapsed * 10).round() / 10.0,
      samples: List.unmodifiable(samples),
      hardcoreFailed: hardcoreFailed,
    );
  }

  String? get currentExpectedChar => cursor < cells.length ? cells[cursor].expected : null;
}
