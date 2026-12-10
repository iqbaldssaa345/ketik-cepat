// Lazy-Loaded Rich Wordpacks, Quotes & Multi-Language Code Snippets

export const WORDS_ID = (
  'yang dan di ke dari untuk dengan pada adalah ini itu atau oleh dalam tidak akan ' +
  'juga saya kamu kita mereka dia kami bisa dapat harus ada telah sudah sedang masih ' +
  'lebih sangat semua banyak hanya karena jika bila ketika saat waktu hari tahun bulan ' +
  'baru lama besar kecil tinggi rendah cepat lambat jauh dekat baik buruk benar salah ' +
  'kerja buat jalan rumah kota dunia hidup hati mata tangan kaki kepala suara kata bahasa ' +
  'ilmu belajar baca tulis pikir rasa ingat lupa tahu paham mengerti lihat dengar bicara ' +
  'datang pergi pulang masuk keluar naik turun buka tutup mulai selesai terus berhenti ' +
  'ambil beri bawa simpan kirim terima cari temukan bangun ubah jaga bantu dukung ' +
  'teknologi digital layar tombol papan ketik cepat tepat akurat lancar ringan cerdas ' +
  'sistem jaringan server data kode program fungsi variabel kelas objek modul berkas ' +
  'cahaya bayangan warna bentuk garis ruang sudut bidang fokus irama melodi harmoni ' +
  'pagi siang sore malam fajar senja hujan angin awan langit bintang matahari bulan ' +
  'gunung laut sungai hutan pulau pantai pasir batu tanah pohon daun bunga akar ' +
  'kopi teh roti nasi buah air api udara energi gerak daya kuat tenang damai ' +
  'tujuan rencana langkah hasil proses kualitas prestasi usaha semangat yakin sabar ' +
  'kreatif inovatif modern elegan bersih rapi sederhana nyaman praktis efisien stabil ' +
  'menulis membaca mengetik menyusun merancang membangun menguji memperbaiki mengatur ' +
  'kecepatan ketepatan konsistensi ketekunan keberhasilan pengalaman pengetahuan keterampilan'
).split(' ');

export const WORDS_EN = (
  'the be to of and a in that have I it for not on with he as you do at this but ' +
  'his by from they we say her she or an will my one all would there their what so up ' +
  'out if about who get which go me when make can like time no just him know take ' +
  'people into year your good some could them see other than then now look only come ' +
  'its over think also back after use two how our work first well way even new want ' +
  'because any these give day most us great between need large often hand high place ' +
  'hold turn follow write read build create design focus rhythm speed power light ' +
  'sound space world state system number point small line home move live believe ' +
  'change house kind off picture again animal letter mother answer study learn plant ' +
  'cover food sun four thought city tree cross farm hard start might story saw far ' +
  'sea draw left late run while press close night real life few north open seem ' +
  'together next white children begin got walk example ease paper group always music ' +
  'those both mark book carry took science eat room friend idea fish mountain stop ' +
  'base hear horse cut sure watch color face wood main enough plain girl usual young ' +
  'ready above ever red list though feel talk bird soon body dog family direct pose ' +
  'leave song measure door product black short numeral class wind question happen ' +
  'complete ship area half rock order fire south problem piece told knew pass since'
).split(' ');

export const QUOTES = {
  id: [
    'Kecepatan sejati bukan lahir dari jari yang tergesa-gesa, melainkan dari pikiran yang tenang dan ketepatan yang terlatih setiap hari.',
    'Menulis dengan lancar memungkinkan gagasan mengalir langsung ke layar tanpa terhambat oleh keraguan pada tombol papan ketik.',
    'Konsistensi kecil yang dilakukan dengan penuh kesadaran akan selalu mengalahkan ledakan semangat yang hanya bertahan sesaat.',
    'Desain yang berkelas terasa sunyi dan ringan; ia tidak pernah meminta perhatian, namun membuat pekerjaan terasa jauh lebih mudah.',
    'Setiap kesalahan ketik adalah peta berharga yang menunjukkan tombol mana yang masih membutuhkan kesabaran dan ritme baru.'
  ],
  en: [
    'Amateurs practice until they get it right; professionals practice until they can no longer get it wrong under pressure.',
    'Simplicity is about subtracting the obvious and adding the meaningful, letting speed emerge naturally from clarity.',
    'Smoothness creates velocity: when every finger returns effortlessly to the home row, rhythm carries the entire sentence forward.',
    'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away from the craft.',
    'Focus on accuracy first and let your muscle memory build speed quietly in the background without forcing the pace.'
  ]
};

export const CODE_SNIPPETS = {
  javascript: [
    'const debounce = (fn, ms = 150) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; };',
    'export async function fetchProfile(id) { const res = await fetch(`/api/users/${id}`); if (!res.ok) throw new Error("Not found"); return res.json(); }',
    'const wpm = Math.round((correctChars / 5) / Math.max(elapsedSec / 60, 0.01)); return { wpm, accuracy: Math.round((correctChars / total) * 100) };'
  ],
  python: [
    'def quick_sort(arr): if len(arr) <= 1: return arr; pivot = arr[len(arr) // 2]; return quick_sort([x for x in arr if x < pivot]) + [x for x in arr if x == pivot] + quick_sort([x for x in arr if x > pivot])',
    'async def stream_events(queue): while True: item = await queue.get(); if item is None: break; yield f"data: {item}\\n\\n"',
    'scores = {name: round(sum(vals) / len(vals), 2) for name, vals in records.items() if vals}'
  ],
  php: [
    'function formatSpeed(int $chars, float $seconds): int { $minutes = max($seconds / 60.0, 0.01); return (int) round(($chars / 5) / $minutes); }',
    '$filtered = array_values(array_filter($themes, fn($t) => str_contains(strtolower($t["name"]), $query)));',
    'header("Content-Type: application/json; charset=utf-8"); echo json_encode(["status" => "ok", "latency_ms" => 1.4]);'
  ],
  sql: [
    'SELECT user_id, ROUND(AVG(wpm), 1) AS avg_wpm, MAX(wpm) AS best_wpm FROM typing_sessions WHERE created_at >= NOW() - INTERVAL 30 DAY GROUP BY user_id ORDER BY best_wpm DESC LIMIT 20;',
    'INSERT INTO user_themes (user_id, theme_slug, custom_vars) VALUES (42, "obsidian-amber", "{}") ON CONFLICT (user_id, theme_slug) DO UPDATE SET updated_at = CURRENT_TIMESTAMP;'
  ],
  rust: [
    'pub fn calc_wpm(correct_chars: usize, secs: f64) -> u32 { let mins = (secs / 60.0).max(0.01); ((correct_chars as f64 / 5.0) / mins).round() as u32 }',
    'let top: Vec<_> = scores.iter().filter(|s| s.acc >= 95).take(5).cloned().collect();'
  ]
};

const PUNCT_END = [',', '.', ',', '.', ';', '!', '?'];

export function generateWords({ lang = 'id', count = 60, punctuation = false, numbers = false }) {
  const bank = lang === 'en' ? WORDS_EN : WORDS_ID;
  const out = [];
  for (let i = 0; i < count; i++) {
    if (numbers && i > 0 && i % 7 === 0) {
      out.push(String(Math.floor(10 + Math.random() * 989)));
      continue;
    }
    let w = bank[Math.floor(Math.random() * bank.length)];
    if (punctuation) {
      if (i === 0 || (out[i - 1] && /[.!?]$/.test(out[i - 1]))) {
        w = w[0].toUpperCase() + w.slice(1);
      } else if (Math.random() < 0.16) {
        w += PUNCT_END[Math.floor(Math.random() * PUNCT_END.length)];
      }
    }
    out.push(w);
  }
  return out;
}

export function getQuoteWords(lang = 'id') {
  const pool = QUOTES[lang] || QUOTES.id;
  const q = pool[Math.floor(Math.random() * pool.length)];
  return q.split(/\s+/);
}

export function getCodeWords(langSlug = 'javascript') {
  const pool = CODE_SNIPPETS[langSlug] || CODE_SNIPPETS.javascript;
  const snip = pool[Math.floor(Math.random() * pool.length)];
  return snip.split(/\s+/);
}
