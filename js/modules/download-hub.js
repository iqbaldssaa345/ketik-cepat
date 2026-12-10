// Lazy-Loaded Download & Install Hub (PWA < 1 MB + Portable Offline Single-HTML, No Edge Needed)

export function renderDownloadHub({ container, deferredPrompt, onTriggerPWAInstall, onToast }) {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  const currentUrl = window.location.href.split('#')[0];

  container.innerHTML = `
    <div style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);font-size:0.85rem">
      <strong>Super Ringan &lt; 1 MB · Tanpa Edge · 100% Offline:</strong> Pilih cara pasang paling nyaman untuk Windows, Mac, Linux, atau HP (Android / iPhone).
    </div>

    <div class="dl-cards">
      <div class="dl-card">
        <h3>📱 Install Aplikasi (Windows & HP)</h3>
        <p>Pasang sebagai aplikasi mandiri (PWA) lewat Chrome, Brave, Vivaldi, atau Safari. Berjalan offline penuh, ikon di Desktop / Home Screen, ukuran cache di bawah <strong>500 KB</strong> — tidak butuh Microsoft Edge.</p>
        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">
          ${isStandalone
            ? `<button class="btn-secondary" disabled>✓ Sudah Terpasang sebagai Aplikasi</button>`
            : deferredPrompt
              ? `<button class="btn-primary" id="dl-pwa-btn">⬇️ Install Sekarang (&lt; 1 MB)</button>`
              : `<button class="btn-secondary" id="dl-pwa-guide">ℹ️ Cara Install di Chrome / Safari HP</button>`
          }
        </div>
      </div>

      <div class="dl-card">
        <h3>💻 Download Edisi Portabel Offline (.html)</h3>
        <p>Unduh <strong>1 file HTML utuh (~120 KB)</strong> berisi seluruh aplikasi, 124+ tema, suara mekanikal, dan bank kata ID/EN/Kode. Klik 2x di Windows atau kirim ke HP untuk buka di browser apa saja tanpa internet & tanpa server!</p>
        <div style="margin-top:auto">
          <button class="btn-primary" id="dl-portable-btn" style="width:100%;justify-content:center">📦 Download KetikCepat-Offline.html</button>
          <div id="dl-progress" style="font-size:0.76rem;color:var(--sub);margin-top:6px"></div>
        </div>
      </div>

      <div class="dl-card">
        <h3>📲 Buka Langsung di HP (Wi-Fi Sama)</h3>
        <p>Jika PC & HP berada di Wi-Fi yang sama, salin alamat ini atau bagikan ke HP lalu pilih <em>"Tambahkan ke Layar Utama"</em>.</p>
        <div style="display:flex;gap:6px;margin-top:4px">
          <input type="text" id="dl-share-url" class="input-field" style="flex:1;min-width:0;font-size:0.78rem" value="${escapeHtml(currentUrl)}" readonly>
          <button class="btn-secondary" id="dl-copy-url">Salin</button>
        </div>
        ${navigator.share ? `<button class="btn-secondary" id="dl-native-share" style="margin-top:4px">📤 Bagikan ke Perangkat Lain</button>` : ''}
        <p style="font-size:0.74rem;margin-top:4px">Tips Windows AppServ: ganti <code>localhost</code> dengan IP Wi-Fi PC Anda (cek via <code>ipconfig</code>) agar bisa dibuka dari browser HP.</p>
      </div>
    </div>
  `;

  const pwaBtn = container.querySelector('#dl-pwa-btn');
  if (pwaBtn) {
    pwaBtn.onclick = () => onTriggerPWAInstall();
  }

  const pwaGuide = container.querySelector('#dl-pwa-guide');
  if (pwaGuide) {
    pwaGuide.onclick = () => {
      alert(
        'Cara Install Tanpa Edge (< 1 MB):\n\n' +
        '• Windows / Mac (Chrome / Brave): Klik ikon "Install / Layar dengan panah bawah" di ujung kanan kotak alamat URL.\n' +
        '• Android (Chrome / Brave): Ketuk menu titik tiga (⋮) -> "Tambahkan ke Layar utama" / "Install app".\n' +
        '• iPhone / iPad (Safari): Ketuk ikon Bagikan (kotak panah atas) -> "Tambah ke Layar Utama".'
      );
    };
  }

  container.querySelector('#dl-copy-url').onclick = async () => {
    await navigator.clipboard?.writeText(currentUrl);
    onToast('URL disalin!');
  };

  const shareBtn = container.querySelector('#dl-native-share');
  if (shareBtn) {
    shareBtn.onclick = () => navigator.share({ title: 'KetikCepat Pro', url: currentUrl }).catch(() => {});
  }

  container.querySelector('#dl-portable-btn').onclick = async () => {
    const prog = container.querySelector('#dl-progress');
    if (window.location.protocol === 'file:') {
      onToast('Anda sudah menjalankan versi file offline!');
      return;
    }
    try {
      prog.textContent = 'Mengemas modul & 124+ tema...';
      const html = await buildPortableHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const kb = Math.round(blob.size / 1024);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'KetikCepat-Pro-Offline.html';
      a.click();
      prog.textContent = `✓ Selesai! Ukuran hanya ${kb} KB (< 1 MB).`;
      onToast(`KetikCepat-Pro-Offline.html (${kb} KB) diunduh!`);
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
