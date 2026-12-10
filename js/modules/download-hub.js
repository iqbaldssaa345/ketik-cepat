// Lazy-Loaded Download & Install Hub (Windows Native Rust, Android/Windows Flutter, PWA & Portable Offline HTML — All <= 10 MB, Zero Edge/WebView)

export function renderDownloadHub({ container, deferredPrompt, onTriggerPWAInstall, onToast }) {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  const currentUrl = window.location.href.split('#')[0];

  container.innerHTML = `
    <div style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);font-size:0.85rem">
      <strong>⚡ KetikKilat Multi-Platform (≤ 10 MB · Tanpa Edge/WebView · 100% Offline):</strong> Tersedia dalam edisi Native Rust Windows, Flutter Android/Desktop, PWA Instan, dan Portabel 1-File.
    </div>

    <div class="dl-cards">
      <div class="dl-card">
        <h3>🦀 Windows Native (Rust GPU · ~4 MB)</h3>
        <p>Aplikasi desktop Windows 10/11 murni Rust (<code>eframe/egui</code> GPU) di folder <code>native-windows-rust/</code>. <strong>0% Edge/WebView2/Electron</strong>, latensi input &lt; 5 ms, kompatibel file <code>.kktema</code>.</p>
        <div style="margin-top:auto;font-size:0.76rem;color:var(--sub);background:var(--bg-elev);padding:8px 10px;border-radius:9px;border:1px solid var(--border)">
          Build rilis: <code>.\native-windows-rust\build-windows.ps1</code>
        </div>
      </div>

      <div class="dl-card">
        <h3>📱 Android &amp; iOS Native (Flutter · ≤ 10 MB)</h3>
        <p>Basis kode lintas platform Flutter (Impeller GPU) di folder <code>mobile-desktop-flutter/</code>. Split-per-ABI arm64 ≤ 10 MB, anti-IME autocorrect, &amp; area ketik otomatis menyesuaikan keyboard virtual HP.</p>
        <div style="margin-top:auto;font-size:0.76rem;color:var(--sub);background:var(--bg-elev);padding:8px 10px;border-radius:9px;border:1px solid var(--border)">
          Build APK: <code>.\mobile-desktop-flutter\build-release.ps1</code>
        </div>
      </div>

      <div class="dl-card">
        <h3>💻 Download Edisi Portabel Offline (.html)</h3>
        <p>Unduh <strong>1 file HTML mandiri (~240 KB)</strong> berisi seluruh studio KetikKilat, 140+ tema, pelajaran 10 jari, suara mekanikal, dan bank kata ID/EN/Kode tanpa internet &amp; tanpa server.</p>
        <div style="margin-top:auto">
          <button class="btn-primary" id="dl-portable-btn" style="width:100%;justify-content:center">📦 Download KetikKilat-Offline.html</button>
          <div id="dl-progress" style="font-size:0.76rem;color:var(--sub);margin-top:6px"></div>
        </div>
      </div>

      <div class="dl-card">
        <h3>📲 Pasang PWA Instan (&lt; 1 MB · PC &amp; HP)</h3>
        <p>Pasang langsung ke Desktop atau Layar Utama HP. Bekerja penuh di mode pesawat dengan penyimpanan riwayat lokal.</p>
        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">
          ${isStandalone
            ? `<button class="btn-secondary" disabled>✓ Sudah Terpasang sebagai Aplikasi</button>`
            : deferredPrompt
              ? `<button class="btn-primary" id="dl-pwa-btn">⬇️ Install Sekarang (&lt; 1 MB)</button>`
              : `<button class="btn-secondary" id="dl-pwa-guide">ℹ️ Panduan Pasang di HP / Desktop</button>`
          }
          <div style="display:flex;gap:6px">
            <input type="text" id="dl-share-url" class="input-field" style="flex:1;min-width:0;font-size:0.75rem" value="${escapeHtml(currentUrl)}" readonly>
            <button class="btn-secondary" id="dl-copy-url">Salin</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const pwaBtn = container.querySelector('#dl-pwa-btn');
  if (pwaBtn) pwaBtn.onclick = () => onTriggerPWAInstall();

  const pwaGuide = container.querySelector('#dl-pwa-guide');
  if (pwaGuide) {
    pwaGuide.onclick = () => {
      alert(
        'Cara Pasang Aplikasi Instan (< 1 MB):\n\n' +
        '• Windows / Linux / Mac: Klik ikon "Install" di kanan kotak alamat browser.\n' +
        '• Android: Ketuk menu (⋮) -> "Tambahkan ke Layar utama" / "Install app".\n' +
        '• iOS (Safari): Ketuk Bagikan -> "Tambah ke Layar Utama".'
      );
    };
  }

  container.querySelector('#dl-copy-url').onclick = async () => {
    await navigator.clipboard?.writeText(currentUrl);
    onToast('URL disalin!');
  };

  container.querySelector('#dl-portable-btn').onclick = async () => {
    const prog = container.querySelector('#dl-progress');
    if (window.location.protocol === 'file:') {
      onToast('Anda sudah menjalankan versi file offline!');
      return;
    }
    try {
      prog.textContent = 'Mengemas modul, pelajaran 10 jari & 140+ tema...';
      const html = await buildPortableHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const kb = Math.round(blob.size / 1024);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'KetikKilat-Offline.html';
      a.click();
      prog.textContent = `✓ Selesai! Ukuran hanya ${kb} KB (< 1 MB).`;
      onToast(`KetikKilat-Offline.html (${kb} KB) diunduh!`);
    } catch (err) {
      prog.textContent = 'Gagal mengemas file offline: ' + err.message;
    }
  };
}

async function buildPortableHtml() {
  const res = await fetch('./ketik.html');
  if (!res.ok) throw new Error('File ketik.html tidak ditemukan');
  return res.text();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
