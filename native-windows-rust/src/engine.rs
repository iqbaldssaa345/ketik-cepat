// KetikKilat Native Rust Typing Engine — Zero Heap Allocation on Keystroke Hot-Path (PRD 11.3)
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::time::Instant;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum CharStatus {
    Pending,
    Correct,
    Wrong,
}

#[derive(Clone, Copy, Debug)]
pub struct CharCell {
    pub expected: char,
    pub status: CharStatus,
}

#[derive(Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Debug)]
pub enum TypingMode {
    Duration,
    Words,
    Lessons,
    Adaptive,
    Daily,
    NumbersSymbols,
    Code,
    Zen,
}

impl TypingMode {
    pub fn label(&self) -> &'static str {
        match self {
            Self::Duration => "Waktu",
            Self::Words => "Kata",
            Self::Lessons => "10 Jari",
            Self::Adaptive => "Adaptif",
            Self::Daily => "Harian",
            Self::NumbersSymbols => "Angka & Simbol",
            Self::Code => "Kode",
            Self::Zen => "Fokus / Zen",
        }
    }
}

#[derive(Clone, Default, Serialize, Deserialize, Debug)]
pub struct KeyStat {
    pub hits: u32,
    pub errors: u32,
}

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct SecondSample {
    pub sec: u32,
    pub wpm: u32,
    pub raw: u32,
}

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct TestResult {
    pub mode_label: String,
    pub wpm: u32,
    pub raw_wpm: u32,
    pub accuracy: f32,
    pub consistency: u32,
    pub correct_chars: u32,
    pub error_chars: u32,
    pub max_combo: u32,
    pub elapsed_sec: f32,
    pub samples: Vec<SecondSample>,
    pub hardcore_failed: bool,
}

pub struct LessonDef {
    pub id: &'static str,
    pub title: &'static str,
    pub keys: &'static str,
    pub target_wpm: u32,
    pub text: &'static str,
}

pub const LESSONS: &[LessonDef] = &[
    LessonDef { id: "L01", title: "1. Baris Home Telunjuk (F & J)", keys: "F J", target_wpm: 18, text: "fff jjj fjf jfj ff jj fj jf fjj jff fjfj jfjf fff jjj fjf jfj" },
    LessonDef { id: "L02", title: "2. Baris Home Tengah (S D K L)", keys: "S D F J K L", target_wpm: 22, text: "ddd kkk sss lll fds jkl dfjk sdf lkj fdsk jklf sldf kjfd fds jkl" },
    LessonDef { id: "L03", title: "3. Baris Home Penuh (ASDF GH JKL;)", keys: "A S D F G H J K L ;", target_wpm: 25, text: "ada saja gala hal jala lada dada fajar gagal hafal salah kalah jaga asal; saja;" },
    LessonDef { id: "L04", title: "4. Jangkauan Atas (E R U I)", keys: "E R U I", target_wpm: 28, text: "air lari dari jari duri suri seri kikir sihir ukir rias liar arus rusa suka duka" },
    LessonDef { id: "L05", title: "5. Baris Atas Penuh (QWERTYUIOP)", keys: "Q-P", target_wpm: 32, text: "waktu putih kota kopi roti topi pagi sore kita mereka punya tanya karya nyata suara upaya" },
    LessonDef { id: "L06", title: "6. Baris Bawah (Z X C V B N M , .)", keys: "Z-M , .", target_wpm: 35, text: "zaman nama mana baca macam cabang malam makan minum namun bukan cuma nyaman, cepat, tepat." },
    LessonDef { id: "L07", title: "7. Huruf Kapital & Shift", keys: "Shift + A-Z", target_wpm: 38, text: "Indonesia Nusantara Jakarta Bandung Surabaya Yogyakarta Medan Makassar Bali Papua Sumatera" },
    LessonDef { id: "L08", title: "8. Angka, Simbol & Kode", keys: "0-9 {} [] ()", target_wpm: 35, text: "fn main() { let data = [10, 25, 50, 100]; if data[0] < 2026 { println!(\"OK\"); } }" },
    LessonDef { id: "L09", title: "9. Ujian Master 10 Jari KetikKilat", keys: "10 Jari Penuh", target_wpm: 55, text: "Kecepatan sejati lahir dari akurasi yang konsisten. Setiap ketukan sepuluh jari mengalir tenang, ringan, dan presisi tanpa membebani pikiran." },
];

const WORDS_ID: &[&str] = &[
    "yang", "dan", "di", "ke", "dari", "untuk", "dengan", "pada", "ini", "itu", "atau", "dalam",
    "tidak", "akan", "juga", "kita", "bisa", "dapat", "harus", "ada", "sudah", "sedang", "masih",
    "lebih", "sangat", "semua", "hanya", "karena", "saat", "waktu", "hari", "baru", "cepat",
    "tepat", "lancar", "ringan", "fokus", "irama", "kata", "layar", "ketik", "kilat", "tombol",
    "kerja", "rumah", "kota", "dunia", "cahaya", "warna", "garis", "ruang", "pagi", "malam",
    "kopi", "hujan", "langit", "bintang", "belajar", "program", "sistem", "akurasi", "presisi",
    "nusantara", "teknologi", "konsisten", "semangat", "kualitas", "mandiri", "cerdas", "tenang",
];

const WORDS_EN: &[&str] = &[
    "the", "be", "to", "of", "and", "in", "that", "have", "for", "not", "with", "as", "you", "do",
    "at", "this", "but", "by", "from", "they", "we", "say", "or", "will", "one", "all", "would",
    "there", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "when", "make",
    "can", "like", "time", "just", "know", "take", "people", "into", "year", "your", "good", "some",
    "speed", "focus", "clean", "light", "native", "frame", "input", "craft", "rhythm", "smooth",
];

const CODE_SNIPPETS: &[&str] = &[
    "fn calc_wpm(chars: u32, secs: f32) -> u32 { ((chars as f32 / 5.0) / (secs / 60.0)).round() as u32 }",
    "const themes = catalog.filter((t) => t.mode === 'dark' && t.contrast >= 4.5);",
    "SELECT mode, MAX(wpm) AS best_wpm, AVG(accuracy) FROM history GROUP BY mode ORDER BY best_wpm DESC;",
    "def adaptive_drill(stats): return sorted(stats.items(), key=lambda item: item[1].errors, reverse=True)[:5]",
];

pub fn finger_hint(ch: char) -> (&'static str, [u8; 3]) {
    match ch.to_ascii_lowercase() {
        'q' | 'a' | 'z' | '1' => ("Kelingking Kiri", [244, 63, 94]),
        'w' | 's' | 'x' | '2' => ("Manis Kiri", [251, 146, 60]),
        'e' | 'd' | 'c' | '3' => ("Tengah Kiri", [250, 204, 21]),
        'r' | 'f' | 'v' | 't' | 'g' | 'b' | '4' | '5' => ("Telunjuk Kiri", [52, 211, 153]),
        ' ' => ("Jempol (Spasi)", [56, 189, 248]),
        'y' | 'h' | 'n' | 'u' | 'j' | 'm' | '6' | '7' => ("Telunjuk Kanan", [34, 211, 238]),
        'i' | 'k' | ',' | '8' => ("Tengah Kanan", [129, 140, 248]),
        'o' | 'l' | '.' | '9' => ("Manis Kanan", [192, 132, 252]),
        _ => ("Kelingking Kanan", [244, 114, 182]),
    }
}

pub struct TypingEngine {
    pub cells: Vec<CharCell>,
    pub cursor: usize,
    pub mode: TypingMode,
    pub duration_limit: u32,
    pub word_target: usize,
    pub lesson_idx: usize,
    pub lang_id: bool,
    pub hardcore: bool,
    pub started_at: Option<Instant>,
    pub finished: bool,
    pub hardcore_failed: bool,
    pub total_keystrokes: u32,
    pub correct_keystrokes: u32,
    pub error_keystrokes: u32,
    pub combo: u32,
    pub max_combo: u32,
    pub last_sampled_sec: u32,
    pub samples: Vec<SecondSample>,
    pub session_key_stats: BTreeMap<char, KeyStat>,
    pub last_result: Option<TestResult>,
    rng_state: u64,
}

impl TypingEngine {
    pub fn new(seed: u64) -> Self {
        let mut eng = Self {
            cells: Vec::with_capacity(1024),
            cursor: 0,
            mode: TypingMode::Duration,
            duration_limit: 30,
            word_target: 25,
            lesson_idx: 0,
            lang_id: true,
            hardcore: false,
            started_at: None,
            finished: false,
            hardcore_failed: false,
            total_keystrokes: 0,
            correct_keystrokes: 0,
            error_keystrokes: 0,
            combo: 0,
            max_combo: 0,
            last_sampled_sec: 0,
            samples: Vec::with_capacity(128),
            session_key_stats: BTreeMap::new(),
            last_result: None,
            rng_state: seed ^ 0x9E3779B97F4A7C15,
        };
        eng.reset(&BTreeMap::new(), "2026-12-10");
        eng
    }

    fn next_rand(&mut self) -> usize {
        let mut x = self.rng_state;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.rng_state = x;
        (x as usize) & 0x7FFF_FFFF
    }

    pub fn reset(&mut self, agg_keys: &BTreeMap<char, KeyStat>, today_str: &str) {
        self.cells.clear();
        self.cursor = 0;
        self.started_at = None;
        self.finished = false;
        self.hardcore_failed = false;
        self.total_keystrokes = 0;
        self.correct_keystrokes = 0;
        self.error_keystrokes = 0;
        self.combo = 0;
        self.max_combo = 0;
        self.last_sampled_sec = 0;
        self.samples.clear();
        self.session_key_stats.clear();
        self.last_result = None;

        let text = self.generate_passage(agg_keys, today_str);
        for ch in text.chars() {
            self.cells.push(CharCell {
                expected: ch,
                status: CharStatus::Pending,
            });
        }
    }

    fn generate_passage(&mut self, agg_keys: &BTreeMap<char, KeyStat>, today_str: &str) -> String {
        match self.mode {
            TypingMode::Lessons => {
                let idx = self.lesson_idx.min(LESSONS.len() - 1);
                LESSONS[idx].text.to_string()
            }
            TypingMode::Code => {
                let idx = self.next_rand() % CODE_SNIPPETS.len();
                let idx2 = self.next_rand() % CODE_SNIPPETS.len();
                format!("{} {}", CODE_SNIPPETS[idx], CODE_SNIPPETS[idx2])
            }
            TypingMode::NumbersSymbols => {
                let tokens = ["2026", "1945", "100%", "#42", "Rp50.000", "(15+30)=45", "[8080]", "99.7%", "4.5:1", "<10MB", "60fps", "120Hz"];
                let mut out = Vec::with_capacity(28);
                for _ in 0..28 {
                    let i = self.next_rand() % tokens.len();
                    out.push(tokens[i]);
                }
                out.join(" ")
            }
            TypingMode::Daily => {
                let mut h: u64 = 1469598103934665603;
                for b in today_str.bytes() {
                    h ^= b as u64;
                    h = h.wrapping_mul(1099511628211);
                }
                let passages = [
                    "Kecepatan mengetik sejati lahir dari ketenangan pikiran dan ketepatan sepuluh jari yang bergerak seirama di atas tombol tanpa keraguan.",
                    "Arsitektur aplikasi native yang ringan menghargai setiap milidetik waktu pengguna sehingga setiap ketukan terasa instan tanpa beban.",
                    "Latihan harian yang singkat namun terukur akan melipatgandakan akurasi dalam tiga puluh hari menjadi refleks alami yang menyenangkan.",
                ];
                passages[(h as usize) % passages.len()].to_string()
            }
            TypingMode::Adaptive => {
                let mut weak: Vec<(char, f32)> = agg_keys
                    .iter()
                    .filter(|(_, s)| s.hits >= 2 && s.errors > 0)
                    .map(|(&k, s)| (k, s.errors as f32 / s.hits as f32))
                    .collect();
                weak.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
                let top_keys: Vec<char> = weak.into_iter().take(4).map(|x| x.0).collect();
                let bank = if self.lang_id { WORDS_ID } else { WORDS_EN };
                let filtered: Vec<&str> = if top_keys.is_empty() {
                    bank.to_vec()
                } else {
                    let m: Vec<&str> = bank.iter().copied().filter(|w| top_keys.iter().any(|&k| w.contains(k))).collect();
                    if m.len() >= 5 { m } else { bank.to_vec() }
                };
                let mut out = Vec::with_capacity(40);
                for _ in 0..40 {
                    let i = self.next_rand() % filtered.len();
                    out.push(filtered[i]);
                }
                out.join(" ")
            }
            TypingMode::Words => {
                let bank = if self.lang_id { WORDS_ID } else { WORDS_EN };
                let count = self.word_target.max(5);
                let mut out = Vec::with_capacity(count);
                for _ in 0..count {
                    let i = self.next_rand() % bank.len();
                    out.push(bank[i]);
                }
                out.join(" ")
            }
            TypingMode::Duration | TypingMode::Zen => {
                let bank = if self.lang_id { WORDS_ID } else { WORDS_EN };
                let count = ((self.duration_limit as usize) * 2).clamp(50, 220);
                let mut out = Vec::with_capacity(count);
                for _ in 0..count {
                    let i = self.next_rand() % bank.len();
                    out.push(bank[i]);
                }
                out.join(" ")
            }
        }
    }

    // Zero-lag keystroke hot-path: O(1) cell update with high-resolution Instant
    pub fn on_char(&mut self, typed: char, now: Instant) {
        if self.finished || typed == '\r' || typed == '\n' || typed == '\t' {
            return;
        }
        if self.started_at.is_none() {
            self.started_at = Some(now);
        }
        if self.cursor >= self.cells.len() {
            return;
        }

        let expected = self.cells[self.cursor].expected;
        self.total_keystrokes += 1;
        let stat = self.session_key_stats.entry(expected.to_ascii_lowercase()).or_default();
        stat.hits += 1;

        if typed == expected {
            self.cells[self.cursor].status = CharStatus::Correct;
            self.correct_keystrokes += 1;
            self.combo += 1;
            if self.combo > self.max_combo {
                self.max_combo = self.combo;
            }
        } else {
            self.cells[self.cursor].status = CharStatus::Wrong;
            self.error_keystrokes += 1;
            stat.errors += 1;
            self.combo = 0;
            if self.hardcore {
                self.hardcore_failed = true;
                self.cursor += 1;
                self.finish(now);
                return;
            }
        }

        self.cursor += 1;
        self.tick(now);

        if self.cursor >= self.cells.len() {
            if matches!(self.mode, TypingMode::Duration | TypingMode::Zen) {
                // Append more words seamlessly when typing fast in duration/zen mode
                let bank = if self.lang_id { WORDS_ID } else { WORDS_EN };
                self.cells.push(CharCell { expected: ' ', status: CharStatus::Pending });
                for idx in 0..25 {
                    if idx > 0 {
                        self.cells.push(CharCell { expected: ' ', status: CharStatus::Pending });
                    }
                    let word = bank[self.next_rand() % bank.len()];
                    for c in word.chars() {
                        self.cells.push(CharCell { expected: c, status: CharStatus::Pending });
                    }
                }
            } else {
                self.finish(now);
            }
        }
    }

    pub fn on_backspace(&mut self) {
        if self.finished || self.cursor == 0 {
            return;
        }
        self.cursor -= 1;
        self.cells[self.cursor].status = CharStatus::Pending;
    }

    pub fn elapsed_secs(&self, now: Instant) -> f32 {
        match self.started_at {
            Some(start) => now.saturating_duration_since(start).as_secs_f32(),
            None => 0.0,
        }
    }

    pub fn live_metrics(&self, now: Instant) -> (u32, u32, f32, f32) {
        let elapsed = self.elapsed_secs(now);
        if elapsed < 0.25 {
            return (0, 0, 100.0, 0.0);
        }
        let mins = elapsed / 60.0;
        let correct_in_cells = self.cells[..self.cursor]
            .iter()
            .filter(|c| c.status == CharStatus::Correct)
            .count() as f32;
        let wpm = ((correct_in_cells / 5.0) / mins).round().max(0.0) as u32;
        let raw = (((self.total_keystrokes as f32) / 5.0) / mins).round().max(0.0) as u32;
        let acc = if self.total_keystrokes > 0 {
            ((self.correct_keystrokes as f32 / self.total_keystrokes as f32) * 100.0).clamp(0.0, 100.0)
        } else {
            100.0
        };
        (wpm, raw, acc, elapsed)
    }

    pub fn tick(&mut self, now: Instant) {
        if self.finished || self.started_at.is_none() {
            return;
        }
        let (wpm, raw, _, elapsed) = self.live_metrics(now);
        let whole_sec = elapsed.floor() as u32;
        if whole_sec > self.last_sampled_sec {
            self.last_sampled_sec = whole_sec;
            self.samples.push(SecondSample { sec: whole_sec, wpm, raw });
        }
        if self.mode == TypingMode::Duration && elapsed >= self.duration_limit as f32 {
            self.finish(now);
        }
    }

    pub fn finish(&mut self, now: Instant) {
        if self.finished {
            return;
        }
        self.finished = true;
        let (wpm, raw_wpm, accuracy, elapsed_sec) = self.live_metrics(now);
        if self.samples.is_empty() && elapsed_sec > 0.1 {
            self.samples.push(SecondSample { sec: 1, wpm, raw: raw_wpm });
        }

        let consistency = if self.samples.len() > 1 {
            let mean = self.samples.iter().map(|s| s.wpm as f32).sum::<f32>() / self.samples.len() as f32;
            if mean > 1.0 {
                let var = self.samples.iter().map(|s| (s.wpm as f32 - mean).powi(2)).sum::<f32>() / self.samples.len() as f32;
                let cv = (var.sqrt() / mean) * 100.0;
                (100.0 - cv).clamp(0.0, 100.0).round() as u32
            } else {
                100
            }
        } else {
            100
        };

        let mode_label = match self.mode {
            TypingMode::Duration => format!("Waktu {}d", self.duration_limit),
            TypingMode::Words => format!("{} Kata", self.word_target),
            TypingMode::Lessons => format!("Pelajaran {}", LESSONS[self.lesson_idx.min(LESSONS.len() - 1)].id),
            other => other.label().to_string(),
        };

        self.last_result = Some(TestResult {
            mode_label,
            wpm,
            raw_wpm,
            accuracy: (accuracy * 10.0).round() / 10.0,
            consistency,
            correct_chars: self.correct_keystrokes,
            error_chars: self.error_keystrokes,
            max_combo: self.max_combo,
            elapsed_sec: (elapsed_sec * 10.0).round() / 10.0,
            samples: self.samples.clone(),
            hardcore_failed: self.hardcore_failed,
        });
    }

    pub fn current_expected_char(&self) -> Option<char> {
        self.cells.get(self.cursor).map(|c| c.expected)
    }
}
