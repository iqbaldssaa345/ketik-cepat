// KetikKilat — Structured 10-Finger Lessons (F-010), Adaptive Weakness Drill (F-009),
// Daily Challenge (F-014), Daily Streak (F-025) & XP/Badges Gamification (F-026)

export const LESSONS = [
  {
    id: 'L01',
    level: 'Dasar 1',
    title: 'Baris Home: Telunjuk (F & J)',
    keys: 'F J',
    targetWpm: 18,
    desc: 'Letakkan telunjuk kiri di tonjolan F dan telunjuk kanan di tonjolan J.',
    text: 'fff jjj fjf jfj ff jj fj jf fff jjj fjf jfj fjj jff fjfj jfjf fff jjj fj jf fjf jfj'
  },
  {
    id: 'L02',
    level: 'Dasar 2',
    title: 'Baris Home Tengah (D, K, S, L)',
    keys: 'S D F J K L',
    targetWpm: 22,
    desc: 'Gunakan jari tengah (D, K) dan jari manis (S, L) tanpa melihat papan ketik.',
    text: 'ddd kkk sss lll fds jkl dfjk sdf lkj fdsk jklf sldf kjfd fds jkl skdl fjdk sldf'
  },
  {
    id: 'L03',
    level: 'Dasar 3',
    title: 'Baris Home Penuh (A S D F G H J K L ;)',
    keys: 'A S D F G H J K L ;',
    targetWpm: 25,
    desc: 'Kelingking menjaga A dan titik-koma (;), telunjuk menjangkau G dan H.',
    text: 'ada saja gala hal jala kaca lada dada fajar gagal hafal salah kalah jaga asal dahaga; saja; gala;'
  },
  {
    id: 'L04',
    level: 'Menengah 1',
    title: 'Jangkauan Atas: E, I, R, U',
    keys: 'E R U I',
    targetWpm: 28,
    desc: 'Naikkan jari tengah ke E & I, serta telunjuk ke R & U lalu kembali ke baris home.',
    text: 'air lari dari jari duri suri seri kikir sihir ukir rias liar arus rusa suka duka'
  },
  {
    id: 'L05',
    level: 'Menengah 2',
    title: 'Baris Atas Lengkap (Q W E R T Y U I O P)',
    keys: 'Q W T Y O P',
    targetWpm: 32,
    desc: 'Kuasai seluruh baris atas untuk membentuk kosakata Indonesia sehari-hari.',
    text: 'waktu putih kota kopi roti topi pagi sore kita mereka punya tanya karya nyata suara upaya'
  },
  {
    id: 'L06',
    level: 'Menengah 3',
    title: 'Baris Bawah: C, V, M, N, B',
    keys: 'V B N M C',
    targetWpm: 34,
    desc: 'Turunkan telunjuk dan jari tengah ke baris bawah dengan pergelangan tetap rileks.',
    text: 'nama mana baca macam cabang malam makan minum namun bukan belum cuma warna makna nyaman'
  },
  {
    id: 'L07',
    level: 'Menengah 4',
    title: 'Baris Bawah Penuh (Z X C V B N M , . /)',
    keys: 'Z X , . /',
    targetWpm: 36,
    desc: 'Latih kelingking & jari manis untuk Z, X, koma, dan titik.',
    text: 'zaman zat ekstra teks, titik. cepat, tepat. fokus, tenang, lancar. setiap kata punya irama.'
  },
  {
    id: 'L08',
    level: 'Mahir 1',
    title: 'Huruf Kapital & Tombol Shift',
    keys: 'SHIFT + A-Z',
    targetWpm: 38,
    desc: 'Tekan Shift dengan kelingking tangan yang berlawanan dari huruf yang diketik.',
    text: 'Indonesia Nusantara Jakarta Bandung Surabaya Yogyakarta Medan Makassar Bali Papua Kalimantan Sumatera'
  },
  {
    id: 'L09',
    level: 'Mahir 2',
    title: 'Baris Angka & Data Kantor',
    keys: '1 2 3 4 5 6 7 8 9 0',
    targetWpm: 35,
    desc: 'Latihan input angka presisi untuk administrasi, tabel, dan laporan.',
    text: '10 25 50 100 2026 1945 1708 365 24 60 1280 1920 4096 8080 99 75 42 314 271 500'
  },
  {
    id: 'L10',
    level: 'Mahir 3',
    title: 'Simbol, Kurung & Sintaks Kode',
    keys: '{} [] () <> = + - * / ;',
    targetWpm: 32,
    desc: 'Presisi simbol untuk pemrograman, rumus, dan penulisan teknis.',
    text: 'fn main() { let x = [10, 20, 30]; if x[0] <= 15 { return true; } } const sum = (a, b) => a + b;'
  },
  {
    id: 'L11',
    level: 'Master 1',
    title: 'Irama Kalimat Nusantara 10 Jari',
    keys: '10 Jari Penuh',
    targetWpm: 48,
    desc: 'Gabungkan seluruh baris huruf, kapital, koma, dan titik dalam paragraf mengalir.',
    text: 'Mengetik sepuluh jari dengan tenang membuat pikiran tetap jernih. Setiap ketukan mengalir ringan, akurat, dan stabil dari awal hingga akhir kalimat.'
  },
  {
    id: 'L12',
    level: 'Master 2',
    title: 'Ujian Kecepatan KetikKilat Pro',
    keys: 'Ujian Akhir 60+ WPM',
    targetWpm: 60,
    desc: 'Tantangan kelulusan 10 jari lengkap dengan angka, tanda baca, dan kosakata panjang.',
    text: 'Kecepatan sejati lahir dari akurasi yang konsisten. Pada tahun 2026, latihan rutin 15 menit setiap hari mampu meningkatkan produktivitas kerja hingga 40 persen tanpa kelelahan jari.'
  }
];

const LESSON_PROGRESS_KEY = 'kk_lessons_v1';
const GAMIFY_KEY = 'kk_gamify_v1';

export function loadLessonProgress() {
  try {
    return JSON.parse(localStorage.getItem(LESSON_PROGRESS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveLessonResult(lessonId, wpm, acc) {
  const prog = loadLessonProgress();
  const prev = prog[lessonId] || { bestWpm: 0, bestAcc: 0, stars: 0, runs: 0 };
  const lesson = LESSONS.find((l) => l.id === lessonId) || LESSONS[0];
  let stars = 1;
  if (acc >= 94 && wpm >= lesson.targetWpm * 0.85) stars = 2;
  if (acc >= 97 && wpm >= lesson.targetWpm) stars = 3;

  prog[lessonId] = {
    bestWpm: Math.max(prev.bestWpm, wpm),
    bestAcc: Math.max(prev.bestAcc, acc),
    stars: Math.max(prev.stars, stars),
    runs: (prev.runs || 0) + 1
  };
  try {
    localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(prog));
  } catch {}
  return prog[lessonId];
}

export function getLessonById(id) {
  return LESSONS.find((l) => l.id === id) || LESSONS[0];
}

// Adaptive Weakness Generator (PRD F-009)
const ADAPTIVE_CORPUS_ID = [
  'ketik', 'kilat', 'fokus', 'presisi', 'irama', 'layar', 'cepat', 'tepat', 'ringan', 'lancar',
  'belajar', 'teknologi', 'program', 'sistem', 'jaringan', 'kualitas', 'akselerasi', 'eksplorasi',
  'nusantara', 'khatulistiwa', 'komputer', 'algoritma', 'struktur', 'variabel', 'fungsi', 'objek',
  'dokumen', 'statistik', 'analisis', 'progres', 'konsisten', 'karakter', 'akurasi', 'kecepatan',
  'zaman', 'xilofon', 'syarat', 'khusus', 'jadwal', 'nyaman', 'ngarai', 'wujud', 'fajar', 'qari',
  'vokal', 'visual', 'virtual', 'memori', 'prosesor', 'aplikasi', 'inovasi', 'kreasi', 'inspirasi'
];

export function buildAdaptiveWords(keyAggStats, count = 45) {
  const entries = Object.entries(keyAggStats || {})
    .filter(([k, v]) => /^[a-z0-9]$/.test(k) && v && v.hits >= 2 && v.errors > 0)
    .map(([k, v]) => ({
      key: k,
      score: (v.errors / v.hits) * 100 + Math.min(25, (v.totalMs / v.hits) / 18)
    }))
    .sort((a, b) => b.score - a.score);

  const weakKeys = entries.slice(0, 5).map((e) => e.key);
  if (!weakKeys.length) {
    // Fallback balanced 10-finger drill if user has no weak keys yet
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push(ADAPTIVE_CORPUS_ID[Math.floor(Math.random() * ADAPTIVE_CORPUS_ID.length)]);
    }
    return { weakKeys: [], words: out };
  }

  const matching = ADAPTIVE_CORPUS_ID.filter((w) => weakKeys.some((k) => w.includes(k)));
  const pool = matching.length >= 6 ? matching : ADAPTIVE_CORPUS_ID;
  const words = [];
  for (let i = 0; i < count; i++) {
    if (i % 5 === 0 && weakKeys.length >= 2) {
      // Inject concentrated finger drill pattern every 5th word
      const a = weakKeys[i % weakKeys.length];
      const b = weakKeys[(i + 1) % weakKeys.length];
      words.push(`${a}${b}${a}${b}`);
    } else {
      words.push(pool[Math.floor(Math.random() * pool.length)]);
    }
  }
  return { weakKeys, words };
}

// Deterministic Daily Challenge (PRD F-014 — same text for everyone on the same date)
const DAILY_PASSAGES = [
  'Kecepatan mengetik yang sesungguhnya berasal dari ketenangan pikiran dan ketepatan sepuluh jari yang bergerak seirama di atas tombol tanpa keraguan.',
  'Di pagi yang cerah, secangkir kopi hangat menemani latihan fokus lima belas menit untuk membangun kebiasaan produktif sepanjang hari kerja.',
  'Arsitektur perangkat lunak yang ringan menghargai setiap milidetik waktu pengguna, memangkas beban berlebih agar setiap ketukan terasa instan.',
  'Dari Sabang sampai Merauke, generasi pembelajar Indonesia mengasah keterampilan digital dengan tekun, kreatif, dan penuh semangat kolaborasi.',
  'Konsistensi jauh lebih berharga daripada ledakan kecepatan sesaat yang penuh salah ketik; jaga ritme napas dan biarkan jari menemukan jalurnya.',
  'Seorang penulis maupun pemrogram yang menguasai papan ketik dapat menuangkan gagasan kompleks langsung ke layar tanpa kehilangan arus imajinasi.',
  'Latihan harian yang singkat namun terukur akan melipatgandakan akurasi dalam tiga puluh hari, mengubah gerakan sadar menjadi refleks alami.'
];

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallenge() {
  const dateKey = getTodayKey();
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = Math.abs(hash) % DAILY_PASSAGES.length;
  const extraIdx = Math.abs(hash >> 3) % DAILY_PASSAGES.length;
  const text = idx === extraIdx
    ? DAILY_PASSAGES[idx]
    : `${DAILY_PASSAGES[idx]} ${DAILY_PASSAGES[extraIdx]}`;
  return {
    dateKey,
    title: `Tantangan Harian · ${dateKey}`,
    words: text.split(/\s+/).filter(Boolean)
  };
}

// Daily Streak, XP, Level & Badges (PRD F-025 & F-026)
export function loadGamification() {
  const def = {
    xp: 0,
    streakDays: 0,
    lastActiveDate: '',
    todayTests: 0,
    dailyGoalTests: 5,
    dailyBestWpm: {},
    badges: []
  };
  try {
    const raw = localStorage.getItem(GAMIFY_KEY);
    if (!raw) return def;
    const data = { ...def, ...JSON.parse(raw) };
    const today = getTodayKey();
    if (data.lastActiveDate && data.lastActiveDate !== today) {
      const diffDays = Math.round((new Date(today) - new Date(data.lastActiveDate)) / 86400000);
      if (diffDays > 1) data.streakDays = 0;
      data.todayTests = 0;
    }
    return data;
  } catch {
    return def;
  }
}

export function recordSessionGamification({ wpm, acc, elapsedSec, isDaily = false }) {
  const g = loadGamification();
  const today = getTodayKey();

  if (g.lastActiveDate !== today) {
    const diffDays = g.lastActiveDate
      ? Math.round((new Date(today) - new Date(g.lastActiveDate)) / 86400000)
      : 0;
    g.streakDays = diffDays === 1 ? g.streakDays + 1 : 1;
    g.todayTests = 1;
    g.lastActiveDate = today;
  } else {
    g.todayTests = (g.todayTests || 0) + 1;
  }

  const gainedXp = Math.max(10, Math.round((wpm * (acc / 100)) * 0.8 + Math.min(60, elapsedSec * 0.5) + (isDaily ? 35 : 0)));
  g.xp = (g.xp || 0) + gainedXp;

  if (isDaily) {
    const prev = g.dailyBestWpm[today] || 0;
    if (wpm > prev) g.dailyBestWpm[today] = wpm;
  }

  const badgeSet = new Set(g.badges || []);
  const newlyUnlocked = [];
  const checkBadge = (id, cond) => {
    if (cond && !badgeSet.has(id)) {
      badgeSet.add(id);
      newlyUnlocked.push(id);
    }
  };

  checkBadge('Langkah Pertama', g.xp >= 10);
  checkBadge('Pengetik Cepat 60+', wpm >= 60);
  checkBadge('Kilat 90+ WPM', wpm >= 90);
  checkBadge('Grandmaster 110+', wpm >= 110);
  checkBadge('Presisi Sempurna 100%', acc >= 100 && wpm >= 30);
  checkBadge('Target Harian Tercapai', g.todayTests >= (g.dailyGoalTests || 5));
  checkBadge('Streak 3 Hari', g.streakDays >= 3);
  checkBadge('Streak 7 Hari', g.streakDays >= 7);
  checkBadge('Juara Tantangan Harian', isDaily && wpm >= 45);

  g.badges = Array.from(badgeSet);
  try {
    localStorage.setItem(GAMIFY_KEY, JSON.stringify(g));
  } catch {}

  const level = Math.floor(Math.sqrt(g.xp / 50)) + 1;
  return { ...g, level, gainedXp, newlyUnlocked };
}

export function getLevelFromXp(xp) {
  const level = Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
  const nextXp = Math.pow(level, 2) * 50;
  return { level, nextXp };
}

// Finger Map Lookup for 10-Finger Curriculum UI
export const FINGER_MAP = {
  q: ['Kelingking Kiri', '#f43f5e'], a: ['Kelingking Kiri', '#f43f5e'], z: ['Kelingking Kiri', '#f43f5e'], '1': ['Kelingking Kiri', '#f43f5e'],
  w: ['Manis Kiri', '#fb923c'], s: ['Manis Kiri', '#fb923c'], x: ['Manis Kiri', '#fb923c'], '2': ['Manis Kiri', '#fb923c'],
  e: ['Tengah Kiri', '#facc15'], d: ['Tengah Kiri', '#facc15'], c: ['Tengah Kiri', '#facc15'], '3': ['Tengah Kiri', '#facc15'],
  r: ['Telunjuk Kiri', '#34d399'], f: ['Telunjuk Kiri', '#34d399'], v: ['Telunjuk Kiri', '#34d399'], t: ['Telunjuk Kiri', '#34d399'], g: ['Telunjuk Kiri', '#34d399'], b: ['Telunjuk Kiri', '#34d399'], '4': ['Telunjuk Kiri', '#34d399'], '5': ['Telunjuk Kiri', '#34d399'],
  ' ': ['Jempol (Spasi)', '#38bdf8'],
  y: ['Telunjuk Kanan', '#22d3ee'], h: ['Telunjuk Kanan', '#22d3ee'], n: ['Telunjuk Kanan', '#22d3ee'], u: ['Telunjuk Kanan', '#22d3ee'], j: ['Telunjuk Kanan', '#22d3ee'], m: ['Telunjuk Kanan', '#22d3ee'], '6': ['Telunjuk Kanan', '#22d3ee'], '7': ['Telunjuk Kanan', '#22d3ee'],
  i: ['Tengah Kanan', '#818cf8'], k: ['Tengah Kanan', '#818cf8'], ',': ['Tengah Kanan', '#818cf8'], '8': ['Tengah Kanan', '#818cf8'],
  o: ['Manis Kanan', '#c084fc'], l: ['Manis Kanan', '#c084fc'], '.': ['Manis Kanan', '#c084fc'], '9': ['Manis Kanan', '#c084fc'],
  p: ['Kelingking Kanan', '#f472b6'], ';': ['Kelingking Kanan', '#f472b6'], '/': ['Kelingking Kanan', '#f472b6'], "'": ['Kelingking Kanan', '#f472b6'], '[': ['Kelingking Kanan', '#f472b6'], ']': ['Kelingking Kanan', '#f472b6'], '0': ['Kelingking Kanan', '#f472b6']
};

export function renderLessonsModal({ container, activeLessonId, onSelectLesson }) {
  const prog = loadLessonProgress();
  const completedCount = Object.values(prog).filter((p) => p.stars >= 2).length;

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;padding:12px 15px;border-radius:14px;background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 32%,transparent)">
      <div>
        <div style="font-weight:800;font-size:0.95rem">🎓 Kurikulum Mengetik 10 Jari KetikKilat (F-010)</div>
        <div style="font-size:0.79rem;color:var(--sub);margin-top:2px">Mulai dari Baris Home (ASDF JKL;) hingga ujian 60+ WPM. Peta jari aktif otomatis di bawah layar ketik!</div>
      </div>
      <div style="font-weight:800;font-size:0.86rem;color:var(--accent)">Lulus: ${completedCount} / ${LESSONS.length}</div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:12px" id="lessons-grid"></div>
  `;

  const grid = container.querySelector('#lessons-grid');
  LESSONS.forEach((l, idx) => {
    const p = prog[l.id] || { bestWpm: 0, bestAcc: 0, stars: 0 };
    const starStr = '★'.repeat(p.stars) + '☆'.repeat(3 - p.stars);
    const card = document.createElement('button');
    card.className = 'dl-card';
    card.style.cssText = `text-align:left;cursor:pointer;border-color:${activeLessonId === l.id ? 'var(--accent)' : 'var(--border)'};transition:transform .12s ease,border-color .12s ease`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%">
        <span style="font-size:0.72rem;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:0.06em">${idx + 1}. ${escapeHtml(l.level)}</span>
        <span style="color:#f59e0b;font-size:0.92rem;letter-spacing:2px">${starStr}</span>
      </div>
      <h3 style="margin:2px 0;font-size:0.95rem;color:var(--text)">${escapeHtml(l.title)}</h3>
      <p style="font-size:0.78rem;margin:0">${escapeHtml(l.desc)}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;margin-top:auto;padding-top:8px;border-top:1px solid var(--border);font-size:0.74rem;color:var(--sub)">
        <span>Tombol: <strong style="color:var(--text)">${escapeHtml(l.keys)}</strong></span>
        <span>${p.bestWpm ? `Rekor: ${p.bestWpm} WPM (${p.bestAcc}%)` : `Target: ${l.targetWpm} WPM`}</span>
      </div>
    `;
    card.onclick = () => onSelectLesson(l);
    grid.appendChild(card);
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
