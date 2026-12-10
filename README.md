# KetikKilat

Aplikasi latihan mengetik cepat berlatensi sub-1 ms yang dibangun 100% menggunakan **Konsta UI React v5.6.0 (2026 iOS 26 Liquid Glass Theme) + Tailwind CSS v4 + Vite 8 + TypeScript 7**, dilengkapi 140+ tema `.kktema`, kurikulum sepuluh jari, dan mode *offline* penuh.

## 1. Web & PWA — Konsta UI React iOS Theme (v5.6.0 · 2026)
- **Komponen 100% Konsta UI iOS**: `<App theme="ios">`, `<Page>`, `<Navbar>` + `<Link>` (kapsul *Liquid Glass*), `<Tabbar>` + `<ToolbarPane>` + `<TabbarLink>` (*sliding glass thumb*), `<Searchbar>`, `<Segmented>`, `<Card>`, `<Chip>`, `<Badge>`, `<List strongIos insetIos outlineIos>`, `<ListInput>`, `<ListButton>`, `<Stepper>`, `<Range>`, `<Toggle>`, `<Progressbar>`, `<Popup>`, `<Actions>`, `<Dialog>`, dan `<Toast>`.
- **Zero-Lag Typing Engine**: Posisi karakter dibaca satu kali ke tabel `Float32Array` melalui `ResizeObserver`, sehingga setiap ketukan tombol memiliki `0` re-render React dan `0` pembacaan layout sinkron.
- **Menjalankan & Membangun**:
  - Langsung buka melalui Apache (`http://localhost/ketik%20cepat/`) — bundel produksi tersinkron otomatis ke [index.html](file:///c:/AppServ/www/ketik%20cepat/index.html) dan [ketik.html](file:///c:/AppServ/www/ketik%20cepat/ketik.html).
  - Mode pengembangan HMR: `pnpm dev`
  - Build produksi: `pnpm build`

## 2. Windows Native — Rust GPU (`native-windows-rust/`, ≤ 10 MB, 0% WebView)
```powershell
.\native-windows-rust\build-windows.ps1
```

## 3. Android & iOS — Flutter (`mobile-desktop-flutter/`, Split-ABI ≤ 10 MB)
```powershell
cd .\mobile-desktop-flutter
flutter create --platforms=android,ios,windows .
.\build-release.ps1
```
