// KetikKilat Zero-Lag Imperative Typing Engine & Corpus Orchestrator
// Designed for 0 React re-renders during typing, 0 synchronous layout reads on keystroke,
// and microsecond performance.now() timestamps decoupled from frame rendering.

export type DrillMode =
  | 'time'
  | 'words'
  | 'lessons'
  | 'adaptive'
  | 'daily'
  | 'topics'
  | 'quote'
  | 'code'
  | 'zen'
  | 'custom';

export type TimerDirection = 'countdown' | 'countup' | 'free';

export interface KeyAggregateStat {
  hits: number;
  errors: number;
  totalMs: number;
}

export interface SecondSample {
  sec: number;
  wpm: number;
  raw: number;
}

export interface SessionResult {
  id?: number;
  ts: number;
  modeKey: string;
  modeLabel: string;
  wpm: number;
  raw: number;
  acc: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  maxCombo: number;
  elapsedSec: number;
  reason: 'complete' | 'hardcore' | 'zen';
  samples: SecondSample[];
  keyStats: Record<string, KeyAggregateStat>;
}

export interface LiveTelemetry {
  wpm: number;
  raw: number;
  acc: number;
  combo: number;
  elapsed: number;
  remaining: number;
  progress: number;
  wordIdx: number;
  totalWords: number;
}

// Web Audio Mechanical Switch Synthesizer — Zero External MP3, Zero Decode Latency
class SoundSynth {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private ensure() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        const len = Math.floor(this.ctx.sampleRate * 0.035);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playKey(ok: boolean, profile: 'thock' | 'tactile' | 'clicky' | 'soft', volume: number) {
    if (volume <= 0.01) return;
    this.ensure();
    if (!this.ctx || !this.noiseBuf) return;

    const now = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    if (!ok) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
      gain.gain.setValueAtTime(volume * 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.062);
      return;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    filter.type = 'bandpass';
    const freqMap = { thock: 380, tactile: 760, clicky: 1650, soft: 290 };
    filter.frequency.setValueAtTime(freqMap[profile] * (0.96 + Math.random() * 0.08), now);
    filter.Q.setValueAtTime(profile === 'clicky' ? 2.4 : 1.3, now);

    gain.gain.setValueAtTime(volume * (profile === 'soft' ? 0.24 : 0.38), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }
}

export const soundSynth = new SoundSynth();

const WORDS_ID = [
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'ini', 'itu', 'atau', 'dalam',
  'tidak', 'akan', 'juga', 'kita', 'bisa', 'dapat', 'harus', 'ada', 'sudah', 'sedang', 'masih',
  'lebih', 'sangat', 'semua', 'hanya', 'karena', 'saat', 'waktu', 'hari', 'baru', 'cepat',
  'tepat', 'lancar', 'ringan', 'fokus', 'irama', 'kata', 'layar', 'ketik', 'kilat', 'tombol',
  'kerja', 'rumah', 'kota', 'dunia', 'cahaya', 'warna', 'garis', 'ruang', 'pagi', 'siang',
  'malam', 'kopi', 'teh', 'hujan', 'langit', 'bintang', 'belajar', 'program', 'sistem', 'data',
  'jaringan', 'kualitas', 'presisi', 'akurasi', 'konsisten', 'langkah', 'pikiran', 'tenang',
  'mandiri', 'karya', 'nusantara', 'budaya', 'bahasa', 'kalimat', 'paragraf', 'catatan', 'tujuan',
  'proses', 'hasil', 'latihan', 'kebiasaan', 'energi', 'suara', 'tangan', 'jari', 'gerakan'
];

const WORDS_EN = [
  'the', 'be', 'to', 'of', 'and', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with', 'as',
  'you', 'do', 'at', 'this', 'but', 'by', 'from', 'they', 'we', 'say', 'or', 'an', 'will', 'one',
  'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get',
  'which', 'go', 'when', 'make', 'can', 'like', 'time', 'just', 'know', 'take', 'people', 'into',
  'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look',
  'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'work', 'first', 'well',
  'way', 'even', 'new', 'want', 'clean', 'focus', 'craft', 'frame', 'light', 'steady', 'rhythm'
];

const QUOTES_ID = [
  'Kecepatan mengetik yang sesungguhnya lahir dari akurasi yang tenang; ketika jari tidak lagi ragu, kata mengalir tanpa hambatan.',
  'Perangkat lunak yang menghormati penggunanya selalu terasa ringan, jujur dalam desain, dan bereaksi seketika pada setiap sentuhan.',
  'Latihan singkat lima belas menit setiap hari membangun ingatan otot jauh lebih kuat dibandingkan berjam-jam latihan yang terburu-buru.',
  'Kesederhanaan bukanlah ketiadaan fitur, melainkan keberanian menyingkirkan gangguan agar inti pekerjaan tampil jernih.'
];

const QUOTES_EN = [
  'Simplicity is about subtracting the obvious and adding the meaningful so every interaction feels effortless.',
  'True typing speed comes from steady accuracy; relax your shoulders and let rhythm guide each keystroke.',
  'Fast software is not an accident. It comes from respecting frame budgets and keeping the critical path free of noise.'
];

const CODE_PASSAGES: Record<string, string[]> = {
  typescript: [
    'export function calcWpm(chars: number, sec: number): number { return Math.round((chars / 5) / (sec / 60)); }',
    'const visible = themes.filter((t) => t.contrast >= 4.5 && t.category === activeCategory);'
  ],
  rust: [
    'pub fn on_key(&mut self, ch: char, now: Instant) -> bool { self.cursor += 1; ch == self.expected }',
    'let ratio = (bright + 0.05) / (dark + 0.05); assert!(ratio >= 4.5);'
  ],
  python: [
    'def weak_keys(stats: dict, limit: int = 5) -> list[str]: return sorted(stats, key=lambda k: stats[k]["err"], reverse=True)[:limit]',
    'samples = [round((ok / 5) / (sec / 60)) for sec, ok in timeline if sec > 0]'
  ],
  sql: [
    'SELECT mode_key, MAX(wpm) AS best_wpm, ROUND(AVG(acc), 1) AS avg_acc FROM history GROUP BY mode_key ORDER BY best_wpm DESC;',
    'CREATE INDEX idx_history_ts ON history (ts DESC) WHERE wpm > 0;'
  ]
};

export interface LessonItem {
  id: string;
  stage: string;
  title: string;
  keys: string;
  targetWpm: number;
  summary: string;
  text: string;
}

export const LESSONS_CURRICULUM: LessonItem[] = [
  {
    id: 'L01',
    stage: 'Dasar 1',
    title: 'Baris Home: Telunjuk F & J',
    keys: 'F · J',
    targetWpm: 18,
    summary: 'Rasakan tonjolan kecil pada tombol F dan J sebagai jangkar telunjuk kiri dan kanan.',
    text: 'fff jjj fjf jfj ff jj fj jf fff jjj fjf jfj fjj jff fjfj jfjf fff jjj fjf jfj'
  },
  {
    id: 'L02',
    stage: 'Dasar 2',
    title: 'Baris Home Tengah: S D K L',
    keys: 'S · D · F · J · K · L',
    targetWpm: 22,
    summary: 'Jari tengah menekan D dan K, jari manis menekan S dan L tanpa melirik keyboard.',
    text: 'ddd kkk sss lll fds jkl dfjk sdf lkj fdsk jklf sldf kjfd fds jkl skdl fjdk sldf'
  },
  {
    id: 'L03',
    stage: 'Dasar 3',
    title: 'Baris Home Penuh: A–L & Titik Koma',
    keys: 'A S D F G H J K L ;',
    targetWpm: 25,
    summary: 'Kelingking menjaga A dan ; sementara telunjuk bergeser satu kolom ke G dan H.',
    text: 'ada saja gala hal jala lada dada fajar gagal hafal salah kalah jaga asal dahaga; saja; gala;'
  },
  {
    id: 'L04',
    stage: 'Menengah 1',
    title: 'Jangkauan Atas: E R U I',
    keys: 'E · R · U · I',
    targetWpm: 28,
    summary: 'Angkat telunjuk dan jari tengah ke baris atas, lalu segera kembali ke posisi home.',
    text: 'air lari dari jari duri suri seri kikir sihir ukir rias liar arus rusa suka duka'
  },
  {
    id: 'L05',
    stage: 'Menengah 2',
    title: 'Baris Atas Lengkap: Q–P',
    keys: 'Q W E R T Y U I O P',
    targetWpm: 32,
    summary: 'Membentuk kosakata harian Indonesia menggunakan kombinasi baris atas dan home.',
    text: 'waktu putih kota kopi roti topi pagi sore kita mereka punya tanya karya nyata suara upaya'
  },
  {
    id: 'L06',
    stage: 'Menengah 3',
    title: 'Baris Bawah: C V B N M',
    keys: 'C · V · B · N · M',
    targetWpm: 34,
    summary: 'Turunkan jari ke baris bawah dengan pergelangan tangan tetap sejajar dan rileks.',
    text: 'nama mana baca macam cabang malam makan minum namun bukan belum cuma warna makna nyaman'
  },
  {
    id: 'L07',
    stage: 'Menengah 4',
    title: 'Baris Bawah Penuh & Tanda Baca',
    keys: 'Z X , . /',
    targetWpm: 36,
    summary: 'Melatih ketepatan kelingking dan jari manis pada Z, X, koma, serta titik.',
    text: 'zaman zat ekstra teks, titik. cepat, tepat. fokus, tenang, lancar. setiap kata punya irama.'
  },
  {
    id: 'L08',
    stage: 'Mahir 1',
    title: 'Huruf Kapital & Shift Silang',
    keys: 'Shift + A–Z',
    targetWpm: 38,
    summary: 'Gunakan tombol Shift pada tangan yang berlawanan dengan huruf yang sedang diketik.',
    text: 'Indonesia Nusantara Jakarta Bandung Surabaya Yogyakarta Medan Makassar Bali Papua Kalimantan Sumatera'
  },
  {
    id: 'L09',
    stage: 'Mahir 2',
    title: 'Baris Angka & Data',
    keys: '1 2 3 4 5 6 7 8 9 0',
    targetWpm: 35,
    summary: 'Input angka presisi untuk laporan, tabel, dan penulisan dokumen kerja.',
    text: '10 25 50 100 2026 1945 1708 365 24 60 1280 1920 4096 8080 99 75 42 314 271 500'
  },
  {
    id: 'L10',
    stage: 'Mahir 3',
    title: 'Simbol & Sintaks Kode',
    keys: '{} [] () => ;',
    targetWpm: 33,
    summary: 'Kurung kurawal, siku, operator perbandingan, dan titik koma untuk pemrograman.',
    text: 'const clamp = (n, min, max) => Math.max(min, Math.min(max, n)); if (arr[0] <= 10) { return true; }'
  },
  {
    id: 'L11',
    stage: 'Master 1',
    title: 'Paragraf Mengalir 10 Jari',
    keys: '10 Jari Penuh',
    targetWpm: 48,
    summary: 'Menyatukan seluruh baris huruf, kapital, dan tanda baca dalam kalimat panjang.',
    text: 'Mengetik sepuluh jari dengan tenang membuat pikiran tetap jernih. Setiap ketukan mengalir ringan, akurat, dan stabil dari awal hingga akhir kalimat.'
  },
  {
    id: 'L12',
    stage: 'Master 2',
    title: 'Ujian Kelulusan KetikKilat 60+ WPM',
    keys: 'Ujian Akhir',
    targetWpm: 60,
    summary: 'Ujian komprehensif kosakata Indonesia, angka, dan tanda baca dengan target 60 WPM.',
    text: 'Kecepatan sejati lahir dari akurasi yang konsisten. Pada tahun 2026, latihan terukur lima belas menit setiap pagi meningkatkan produktivitas kerja hingga 40 persen tanpa kelelahan jari.'
  }
];

export const FINGER_ZONES: Record<string, { name: string; color: string; hand: 'L' | 'R' | 'T' }> = {
  '1': { name: 'Kelingking Kiri', color: '#f43f5e', hand: 'L' },
  q: { name: 'Kelingking Kiri', color: '#f43f5e', hand: 'L' },
  a: { name: 'Kelingking Kiri', color: '#f43f5e', hand: 'L' },
  z: { name: 'Kelingking Kiri', color: '#f43f5e', hand: 'L' },
  '2': { name: 'Jari Manis Kiri', color: '#fb923c', hand: 'L' },
  w: { name: 'Jari Manis Kiri', color: '#fb923c', hand: 'L' },
  s: { name: 'Jari Manis Kiri', color: '#fb923c', hand: 'L' },
  x: { name: 'Jari Manis Kiri', color: '#fb923c', hand: 'L' },
  '3': { name: 'Jari Tengah Kiri', color: '#eab308', hand: 'L' },
  e: { name: 'Jari Tengah Kiri', color: '#eab308', hand: 'L' },
  d: { name: 'Jari Tengah Kiri', color: '#eab308', hand: 'L' },
  c: { name: 'Jari Tengah Kiri', color: '#eab308', hand: 'L' },
  '4': { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  '5': { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  r: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  t: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  f: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  g: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  v: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  b: { name: 'Telunjuk Kiri', color: '#10b981', hand: 'L' },
  ' ': { name: 'Ibu Jari (Spasi)', color: '#38bdf8', hand: 'T' },
  '6': { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  '7': { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  y: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  u: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  h: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  j: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  n: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  m: { name: 'Telunjuk Kanan', color: '#06b6d4', hand: 'R' },
  '8': { name: 'Jari Tengah Kanan', color: '#6366f1', hand: 'R' },
  i: { name: 'Jari Tengah Kanan', color: '#6366f1', hand: 'R' },
  k: { name: 'Jari Tengah Kanan', color: '#6366f1', hand: 'R' },
  ',': { name: 'Jari Tengah Kanan', color: '#6366f1', hand: 'R' },
  '9': { name: 'Jari Manis Kanan', color: '#a855f7', hand: 'R' },
  o: { name: 'Jari Manis Kanan', color: '#a855f7', hand: 'R' },
  l: { name: 'Jari Manis Kanan', color: '#a855f7', hand: 'R' },
  '.': { name: 'Jari Manis Kanan', color: '#a855f7', hand: 'R' },
  '0': { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  p: { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  ';': { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  '/': { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  "'": { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  '[': { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' },
  ']': { name: 'Kelingking Kanan', color: '#ec4899', hand: 'R' }
};

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function generateWordsForSession(opts: {
  mode: DrillMode;
  subMode: string | number;
  lang: 'id' | 'en';
  punctuation: boolean;
  numbers: boolean;
  lessonId: string;
  customText: string;
  keyStats: Record<string, KeyAggregateStat>;
  topicText?: string;
}): { words: string[]; subtitle?: string } {
  const bank = opts.lang === 'en' ? WORDS_EN : WORDS_ID;

  if (opts.mode === 'lessons') {
    const lesson = LESSONS_CURRICULUM.find((l) => l.id === opts.lessonId) || LESSONS_CURRICULUM[0];
    return {
      words: lesson.text.split(/\s+/).filter(Boolean),
      subtitle: `${lesson.stage} · ${lesson.title}`
    };
  }

  if (opts.mode === 'topics' && opts.topicText) {
    return { words: opts.topicText.split(/\s+/).filter(Boolean) };
  }

  if (opts.mode === 'daily') {
    const today = getTodayKey();
    let h = 2166136261;
    for (let i = 0; i < today.length; i++) {
      h ^= today.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const q1 = QUOTES_ID[Math.abs(h) % QUOTES_ID.length];
    const q2 = QUOTES_ID[Math.abs(h >> 4) % QUOTES_ID.length];
    const txt = q1 === q2 ? q1 : `${q1} ${q2}`;
    return {
      words: txt.split(/\s+/).filter(Boolean),
      subtitle: `Tantangan Harian · ${today}`
    };
  }

  if (opts.mode === 'adaptive') {
    const weak = Object.entries(opts.keyStats || {})
      .filter(([k, v]) => /^[a-z0-9]$/.test(k) && v.hits >= 2 && v.errors > 0)
      .sort((a, b) => b[1].errors / b[1].hits - a[1].errors / a[1].hits)
      .slice(0, 5)
      .map(([k]) => k);

    const filtered = weak.length ? bank.filter((w) => weak.some((k) => w.includes(k))) : bank;
    const pool = filtered.length >= 6 ? filtered : bank;
    const out: string[] = [];
    for (let i = 0; i < 42; i++) {
      out.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return {
      words: out,
      subtitle: weak.length
        ? `Fokus tombol: ${weak.map((k) => k.toUpperCase()).join(' · ')}`
        : 'Kalibrasi sepuluh jari (belum ada tombol lemah)'
    };
  }

  if (opts.mode === 'quote') {
    const pool = opts.lang === 'en' ? QUOTES_EN : QUOTES_ID;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { words: pick.split(/\s+/).filter(Boolean) };
  }

  if (opts.mode === 'code') {
    const langKey = String(opts.subMode || 'typescript').toLowerCase();
    const pool = CODE_PASSAGES[langKey] || CODE_PASSAGES.typescript;
    const p1 = pool[Math.floor(Math.random() * pool.length)];
    const p2 = pool[Math.floor(Math.random() * pool.length)];
    return { words: `${p1} ${p2}`.split(/\s+/).filter(Boolean), subtitle: `Sintaks ${langKey}` };
  }

  if (opts.mode === 'custom') {
    const w = (opts.customText || '').trim().split(/\s+/).filter(Boolean);
    return { words: w.length ? w : ['Masukkan', 'teks', 'latihan', 'Anda', 'melalui', 'pengaturan.'] };
  }

  const count = opts.mode === 'words' ? Math.max(5, Number(opts.subMode) || 25) : 75;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let w = bank[Math.floor(Math.random() * bank.length)];
    if (opts.numbers && i % 7 === 4) {
      w = String(Math.floor(10 + Math.random() * 990));
    }
    if (opts.punctuation) {
      if (i % 9 === 0) w = w.charAt(0).toUpperCase() + w.slice(1);
      if (i % 8 === 7) w += '.';
      else if (i % 6 === 3) w += ',';
    }
    out.push(w);
  }
  return { words: out };
}
