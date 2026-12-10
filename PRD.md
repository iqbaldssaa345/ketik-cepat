# Product Requirements Document (PRD)
## KetikKilat — Aplikasi Latihan Ketik Cepat Premium

| | |
|---|---|
| **Versi dokumen** | 1.0 |
| **Tanggal** | 10 Desember 2026 |
| **Nama kerja produk** | KetikKilat |
| **Platform** | Windows Native (Rust), Android/iOS/Windows (Flutter), Web/PWA Portabel Offline |
| **Target ukuran instalasi awal** | ≤ 10 MB |
| **Status** | Aktif — Diimplementasikan dalam 3 Target (`Web/PWA`, `Rust Native`, `Flutter`) |

---

## Pemetaan Implementasi di Repositori Ini

1. **Web / PWA & Single-File Portabel (`index.html`, `ketik.html`, `js/`, `css/`)**: Berjalan langsung offline (< 1 MB), mendukung 136+ tema (termasuk Nusantara, Musiman, Aksesibilitas WCAG), Editor Tema `.kktema` dengan cek kontras WCAG otomatis, kompresi background foto otomatis (maks 1920px), Pelajaran Terstruktur 10 Jari + Peta Jari, Mode Adaptif Kelemahan, Tantangan Harian, Streak/XP, serta Kartu Hasil PNG.
2. **Windows Native Rust (`native-windows-rust/`)**: Klien desktop native murni Rust + `eframe`/`egui` (GPU-accelerated, **0% Edge/WebView2/Electron**, target biner rilis ~3–5 MB ≤ 10 MB) dengan hot-path zero-allocation, timestamp input `Instant`, pelajaran 10 jari, heatmap keyboard, dan kompatibilitas `.kktema`.
3. **Flutter Cross-Platform (`mobile-desktop-flutter/`)**: Aplikasi satu basis kode untuk Android (split-per-ABI ≤ 10 MB), iOS, dan Windows dengan adaptive quality FPS monitor, penyesuaian keyboard virtual anti-tertutup (`viewInsets`), penanganan komposisi IME mobile, background prosedural `CustomPainter`, dan lazy-loading paket konten.
4. **Paket Data & Tema Bersama (`shared-packs/themes-120.json`)**: Katalog 136 tema format JSON design-token standar KetikKilat (< 45 KB) yang dapat di-lazy-load oleh ketiga platform.

---

## 1. Ringkasan Eksekutif

KetikKilat adalah aplikasi latihan mengetik cepat yang **ringan, sangat responsif, dan tampil berkelas**. Pengguna bisa berlatih mengetik di Windows maupun HP dengan pengalaman yang mulus tanpa lag, memilih dari **100+ tema** yang bisa dikustomisasi penuh (warna, font, background, suara, kursor), serta melacak perkembangan lewat statistik yang jelas.

Tiga janji utama produk:

1. **Ringan**: installer awal ≤ 10 MB. Konten berat (tema tambahan, background gambar, paket bahasa, suara) diunduh *hanya saat dibutuhkan* (lazy loading).
2. **Zero lag**: setiap ketukan tombol langsung terlihat di layar (target ≤ 8 ms dari input ke render), stabil di 60 FPS, dan 120 FPS di perangkat yang mendukung.
3. **Berkelas**: UI/UX modern, animasi halus, tema dan personalisasi yang dalam, tanpa iklan yang mengganggu saat mengetik.

---

## 2. Latar Belakang dan Masalah

### 2.1 Masalah pengguna

| # | Masalah | Dampak |
|---|---|---|
| 1 | Aplikasi/website ketik yang ada berat, memakai browser tertanam (Electron/WebView), ukurannya ratusan MB | Lambat dibuka, boros RAM, tidak cocok untuk laptop spek rendah |
| 2 | Terjadi lag saat mengetik, terutama saat animasi atau tema berat aktif | Latihan tidak akurat, hasil WPM tidak adil, pengalaman buruk |
| 3 | Pilihan tema sedikit dan kustomisasi terbatas | Pengguna cepat bosan, tidak ada rasa kepemilikan |
| 4 | Versi HP biasanya jelek, keyboard virtual menutupi teks | Latihan di HP tidak nyaman |
| 5 | Terlalu banyak iklan, pop-up, dan akun wajib | Konsentrasi terganggu |
| 6 | Sedikit dukungan Bahasa Indonesia | Teks latihan tidak relevan bagi pelajar dan pekerja Indonesia |

### 2.2 Peluang

Pasar pelajar, mahasiswa, admin kantor, penulis, programmer, dan gamer di Indonesia butuh alat latihan mengetik yang cepat, offline, dan menyenangkan, dengan konten Bahasa Indonesia yang kuat.

---

## 3. Tujuan dan Non-Tujuan

### 3.1 Tujuan (Goals)

- **G1**: Menyediakan pengalaman mengetik tanpa lag di perangkat low-end sekalipun.
- **G2**: Ukuran unduhan awal ≤ 10 MB di semua platform utama.
- **G3**: Menyediakan **100+ tema** siap pakai dan **editor tema** untuk membuat tema sendiri.
- **G4**: Mendukung background kustom (warna, gradien, pola, gambar, animasi ringan).
- **G5**: Berfungsi penuh **offline** setelah instalasi.
- **G6**: UI/UX modern, konsisten antar platform, dan mudah dipakai dalam < 1 menit tanpa tutorial.
- **G7**: Menyediakan statistik dan progres yang memotivasi pengguna kembali berlatih.

### 3.2 Non-Tujuan (Out of Scope untuk v1.0)

- Mode multiplayer real-time kompetitif skala besar (masuk fase 2).
- Marketplace tema berbayar antar kreator.
- Pengenalan suara atau mengetik dengan dikte.
- Aplikasi untuk smartwatch atau TV.

---

## 4. Target Pengguna dan Persona

| Persona | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Rina, 17, pelajar SMA** | Laptop spek rendah, HP Android entry-level | Aplikasi ringan, gratis, teks Bahasa Indonesia, tampilan keren |
| **Dimas, 21, mahasiswa** | Mengetik skripsi, ingin lebih cepat | Statistik jelas, target harian, mode teks panjang |
| **Sari, 28, admin kantor** | Pekerjaan banyak input data | Latihan angka, simbol, dan tabel; mode fokus |
| **Bayu, 24, programmer** | Ingin cepat mengetik kode | Mode kode (simbol, bracket), tema gelap, font monospace |
| **Kevin, 19, gamer/enthusiast keyboard** | Suka kustomisasi dan kompetisi | Tema neon, suara keyboard mekanik, leaderboard, ranking |

---

## 5. Platform, Distribusi, dan Anggaran Ukuran

### 5.1 Platform yang didukung

| Platform | Versi minimum | Bentuk distribusi | Prioritas |
|---|---|---|---|
| Windows | Windows 10 (64-bit) | Installer `.exe`/`.msi` dan versi portable `.zip` | P0 |
| Android | Android 8.0 (API 26) | Google Play (AAB) dan `.apk` langsung | P0 |
| iOS | iOS 14 | App Store | P1 |
| Linux | Ubuntu 20.04+ | AppImage | P2 |
| macOS | macOS 11+ | `.dmg` | P2 |

### 5.2 Aturan penting: tanpa Edge/WebView

Aplikasi **tidak boleh bergantung pada Microsoft Edge/WebView2, Chromium, atau Electron**. Alasannya: menambah ukuran, memori, dan latensi input. Antarmuka harus dirender oleh **engine grafis native** (GPU-accelerated), bukan browser tertanam.

### 5.3 Anggaran ukuran (budget) unduhan awal ≤ 10 MB

| Komponen | Target |
|---|---|
| Runtime/engine aplikasi (terkompresi, per arsitektur) | ≤ 5,5 MB |
| Kode aplikasi (AOT, di-strip) | ≤ 1,5 MB |
| Font inti (1 sans-serif + 1 monospace, subset Latin) | ≤ 0,6 MB |
| Tema inti (**10 tema bawaan**, format JSON) | ≤ 0,05 MB |
| Kamus teks latihan dasar (Indonesia + Inggris, terkompresi) | ≤ 0,8 MB |
| Ikon, ilustrasi vektor, dan aset UI | ≤ 0,5 MB |
| Cadangan (buffer) | ≥ 1 MB |
| **Total** | **≤ 10 MB** |

---

## 6. Ruang Lingkup Fitur

Prioritas: **P0** = wajib rilis v1.0, **P1** = rilis v1.x awal, **P2** = fase berikutnya.

### 6.1 Inti latihan mengetik

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| F-001 | Tes mengetik cepat | Pengguna mengetik teks yang ditampilkan; karakter benar/salah diberi warna langsung | P0 |
| F-002 | Mode durasi | 15 / 30 / 60 / 120 detik dan durasi kustom | P0 |
| F-003 | Mode jumlah kata | 10 / 25 / 50 / 100 kata dan kustom | P0 |
| F-004 | Mode teks panjang | Paragraf/artikel utuh tanpa batas waktu | P0 |
| F-005 | Mode kata acak | Kata umum diacak dari daftar frekuensi | P0 |
| F-006 | Mode kutipan | Kutipan pendek (Indonesia dan Inggris) | P1 |
| F-007 | Mode angka dan simbol | Latihan baris angka, tanda baca, simbol | P0 |
| F-008 | Mode kode | Cuplikan kode (JS, Python, HTML, Rust, SQL) dengan simbol dan indentasi | P1 |
| F-009 | Mode kelemahan (adaptif) | Aplikasi mendeteksi tombol yang sering salah dan menyusun latihan fokus ke sana | P1 |
| F-010 | Pelajaran terstruktur | Kurikulum dari baris home (ASDF JKL;) hingga mengetik 10 jari penuh, lengkap dengan peta jari | P0 |
| F-011 | Mode fokus/zen | Semua UI disembunyikan kecuali teks | P1 |
| F-012 | Mode hardcore | Tes gagal jika salah satu karakter keliru (opsional) | P1 |
| F-013 | Impor teks sendiri | Tempel teks atau buka file `.txt` sebagai bahan latihan | P1 |
| F-014 | Tantangan harian | Satu tes yang sama untuk semua pengguna setiap hari | P1 |
| F-015 | Mode lawan bayangan (ghost) | Berlomba melawan rekor terbaik sendiri | P2 |

### 6.2 Aturan perhitungan hasil

- **WPM** = (jumlah karakter benar ÷ 5) ÷ menit.
- **Raw WPM** = (semua karakter diketik ÷ 5) ÷ menit.
- **Akurasi** = karakter benar ÷ total karakter diketik × 100%.
- **Konsistensi** = ukuran kestabilan kecepatan antar detik (semakin stabil, semakin tinggi).
- Penghitungan memakai timestamp resolusi tinggi dari event input, **bukan** dari frame render, agar hasil tidak terpengaruh FPS.

### 6.3 Statistik dan progres

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| F-020 | Layar hasil | WPM, raw, akurasi, konsistensi, grafik kecepatan per detik, karakter salah | P0 |
| F-021 | Riwayat tes | Daftar semua tes dengan filter mode dan tanggal | P0 |
| F-022 | Grafik perkembangan | Tren WPM dan akurasi harian/mingguan/bulanan | P0 |
| F-023 | Heatmap keyboard | Warna tombol berdasarkan tingkat kesalahan/kecepatan | P1 |
| F-024 | Rekor pribadi | Rekor per mode | P0 |
| F-025 | Target harian dan streak | Target menit/tes per hari, penghitung hari beruntun | P1 |
| F-026 | Lencana (badge) dan level | Pencapaian, XP, level | P1 |
| F-027 | Ekspor data | CSV/JSON | P1 |
| F-028 | Kartu hasil untuk dibagikan | Gambar hasil bertema untuk dibagikan ke media sosial | P1 |
| F-029 | Papan peringkat | Peringkat global dan teman (opsional, butuh akun) | P2 |

---

## 7. Sistem Tema (100+ Tema)

1. **Tema = data, bukan kode.** Setiap tema berupa file JSON kecil (± 1–3 KB) berisi *design token*.
2. **10+ tema bawaan** ada di dalam installer; **110+ tema lainnya** dimuat sesuai kebutuhan (lazy loading).
3. **Pratinjau langsung** (live preview) saat menyentuh/hover kartu tema.
4. **Editor tema kustom**: color picker + HEX, pilihan font & ukuran, gaya kursor, background, pemeriksaan kontras WCAG otomatis (≥ 4.5:1), dan ekspor/impor file `.kktema`.

---

## 8. Sistem Background

- **Warna solid**, **Gradien**, **Pola prosedural** (Grid, Dot Matrix, Garis, Hexagon, Gelombang — 0 KB), **Pola Nusantara SVG** (Batik Kawung — ≤ 2 KB).
- **Gambar dari galeri pengguna**: otomatis di-resize (maks 1920 px) dan dikompresi agar ringan.
- **Efek penyesuaian & keterbacaan**: Blur, Dim/Overlay otomatis untuk menjaga rasio kontras teks ≥ 4,5:1.

---

## 9–17. Prinsip Zero-Lag, Lazy Loading & Kriteria Penerimaan

- **Hot path O(1)**: pembaruan hanya pada karakter yang berubah tanpa alokasi berat atau pembacaan disk saat mengetik.
- **Adaptive Quality**: menurunkan efek visual otomatis bila frame melampaui anggaran 16,6 ms.
- **Mobile-first**: keyboard virtual tidak menutupi area ketik, penanganan komposisi IME anti-autocorrect.
- **Privasi 100% lokal**: bekerja penuh offline tanpa akun dan tidak pernah mengirim isi ketikan ke server.
