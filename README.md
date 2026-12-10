# ⚡ KetikKilat — Aplikasi Latihan Ketik Cepat Premium

Implementasi lengkap **PRD KetikKilat v1.0** (`≤ 10 MB`, **Zero-Lag**, **140+ Tema `.kktema`**, **Tanpa Edge/WebView2**, **100% Offline**) dalam **3 target platform** yang saling kompatibel:

## 1. Web / PWA & Single-File Portabel (`< 300 KB`, Siap Pakai Sekarang)
- **Beranda & Konsol Pemanasan**: [index.html](file:///c:/AppServ/www/ketik%20cepat/index.html)
- **Arena Studio Mandiri (1 File Offline)**: [ketik.html](file:///c:/AppServ/www/ketik%20cepat/ketik.html) (klik 2x langsung jalan tanpa server & tanpa internet, atau buka lewat `http://localhost/ketik%20cepat/`).
- **Kemas ulang `ketik.html` setelah edit modul `js/`**:
  ```powershell
  .\build-portable-web.ps1
  ```

## 2. Windows Native — Rust GPU (`native-windows-rust/`, Opsi B PRD · ~4 MB · 0% WebView/Edge)
- Menggunakan `eframe` / `egui` (`glow` OpenGL/GPU native), tanpa Microsoft Edge WebView2 maupun Electron.
- Cara build & verifikasi ukuran `≤ 10 MB`:
  ```powershell
  .\native-windows-rust\build-windows.ps1
  ```
  *(Jika `rustc` belum aktif penuh di `rustup`, skrip otomatis melengkapi toolchain `stable` minimal lalu menghasilkan `native-windows-rust\dist-portable\KetikKilat.exe` beserta paket `themes-120.json`.)*

## 3. Android, iOS & Windows — Flutter (`mobile-desktop-flutter/`, Opsi A PRD · Split-ABI ≤ 10 MB)
- Satu basis kode Dart/Flutter bebas plugin berat, dilengkapi anti-IME autocorrect, penyesuaian otomatis tinggi keyboard virtual HP (`AC-12`), adaptive quality FPS monitor (`AC-05`), dan background prosedural `CustomPainter`.
- Cara build APK `arm64-v8a` (`≤ 10 MB`) & Windows setelah Flutter SDK terpasang:
  ```powershell
  cd .\mobile-desktop-flutter
  flutter create --platforms=android,ios,windows .
  .\build-release.ps1
  ```

## 4. Paket Tema Bersama (`shared-packs/themes-120.json` & `.kktema`)
- Berisi **140 tema** terkurasi (termasuk kategori **Nusantara**: Batik Parang, Songket Palembang, Wayang Purwa, Bromo Senja, Raja Ampat, Borobudur, Tenun Sumba; **Aksesibilitas WCAG AAA**; **Neon & Cyber**; **Coding IDE**).
- File tema kustom `.kktema` yang diekspor dari Web dapat dibuka di versi Rust Windows maupun Flutter.
