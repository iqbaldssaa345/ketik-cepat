// Lazy-Loaded Settings, Custom Duration/Words & Custom Text Modal
import { SOUND_PROFILES } from './sound-engine.js';

export function renderCustomDrillModal({ container, prefs, initialTab = 'time', onApplyDrill, onToast }) {
  const timePresets = [
    [10, '10 detik'],
    [15, '15 detik'],
    [30, '30 detik'],
    [45, '45 detik'],
    [60, '1 menit'],
    [90, '1.5 menit'],
    [120, '2 menit'],
    [180, '3 menit'],
    [300, '5 menit'],
    [600, '10 menit']
  ];
  const wordPresets = [5, 10, 15, 25, 50, 75, 100, 150, 200, 300, 500];

  const isMinDefault = (prefs.customTimeSec || 60) >= 60 && (prefs.customTimeSec % 60 === 0);
  const initVal = isMinDefault ? prefs.customTimeSec / 60 : (prefs.customTimeSec || 60);
  const curDir = prefs.timerDirection || 'countdown';

  container.innerHTML = `
    <div class="chart-box" style="margin-bottom:14px">
      <div style="font-weight:700;margin-bottom:8px">🧭 Mode Waktu (Terhubung ke Topik 100+, Kode, Kutipan, Kata &amp; Teks Kustom)</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap" id="cd-dir-group">
        <button class="tab-btn ${curDir === 'countdown' ? 'active' : ''}" data-dir="countdown">⏬ Hitung Mundur</button>
        <button class="tab-btn ${curDir === 'countup' ? 'active' : ''}" data-dir="countup">⏫ Hitung Maju (Stopwatch)</button>
        <button class="tab-btn ${curDir === 'free' ? 'active' : ''}" data-dir="free">∞ Bebas (Tanpa Batas)</button>
      </div>
      <div style="font-size:0.78rem;color:var(--sub);margin-top:8px">
        Tip: Pada mode <strong>Topik 100+</strong> dengan <strong>Hitung Mundur</strong>, jika satu topik selesai sebelum waktu habis, sistem otomatis menyambung ke topik berikutnya!
      </div>
    </div>

    <div class="grid-2">
      <div class="chart-box" style="margin:0">
        <div style="font-weight:700;margin-bottom:10px">⏱️ Custom Durasi Hitung Mundur</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px" id="cd-time-presets"></div>
        <div class="form-row">
          <label>Masukkan Durasi Bebas (5 detik – 60 menit)</label>
          <div style="display:flex;gap:8px">
            <input type="number" id="cd-time-num" class="input-field" style="flex:1;min-width:80px" min="1" max="3600" value="${initVal}">
            <select id="cd-time-unit" class="select-field">
              <option value="sec" ${!isMinDefault ? 'selected' : ''}>Detik</option>
              <option value="min" ${isMinDefault ? 'selected' : ''}>Menit</option>
            </select>
            <button class="btn-primary" id="cd-apply-time">Pakai</button>
          </div>
        </div>
      </div>

      <div class="chart-box" style="margin:0">
        <div style="font-weight:700;margin-bottom:10px">📝 Custom Jumlah Kata</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px" id="cd-word-presets"></div>
        <div class="form-row">
          <label>Masukkan Jumlah Kata Bebas (5 – 1000 kata)</label>
          <div style="display:flex;gap:8px">
            <input type="number" id="cd-words-num" class="input-field" style="flex:1;min-width:80px" min="5" max="1000" value="${prefs.customWordsCount || 75}">
            <button class="btn-primary" id="cd-apply-words">Pakai</button>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-box" style="margin-top:14px;margin-bottom:0">
      <div style="font-weight:700;margin-bottom:10px">🎯 Target Kecepatan &amp; Aturan Tambahan</div>
      <div class="grid-2">
        <div class="form-row">
          <label>Target WPM (0 = Mati, misal 60 atau 80 WPM)</label>
          <input type="number" id="cd-target-wpm" class="input-field" min="0" max="250" value="${prefs.targetWpm || 0}">
        </div>
        <div class="form-row" style="justify-content:flex-end">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem;color:var(--text)">
            <input type="checkbox" id="cd-no-bs" ${prefs.noBackspace ? 'checked' : ''}> Mode Tanpa Backspace (Latih Presisi)
          </label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem;color:var(--text);margin-top:6px">
            <input type="checkbox" id="cd-hardcore" ${prefs.hardcore ? 'checked' : ''}> Mode Hardcore (1 salah langsung selesai)
          </label>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-secondary" id="cd-save-rules">💾 Simpan Target &amp; Aturan</button>
      </div>
    </div>
  `;

  container.querySelectorAll('#cd-dir-group .tab-btn').forEach((btn) => {
    btn.onclick = () => {
      const dir = btn.dataset.dir;
      const patch = { timerDirection: dir };
      if (prefs.mode === 'zen' && dir !== 'free') patch.mode = 'topics';
      onApplyDrill(patch);
      onToast(dir === 'countdown' ? 'Mode Waktu: Hitung Mundur' : dir === 'countup' ? 'Mode Waktu: Hitung Maju' : 'Mode Waktu: Bebas');
    };
  });

  const tpWrap = container.querySelector('#cd-time-presets');
  const activeSec = prefs.mode === 'time' ? Number(prefs.subMode) : Number(prefs.customTimeSec || 60);
  timePresets.forEach(([sec, label]) => {
    const b = document.createElement('button');
    b.className = 'cat-pill' + (activeSec === sec ? ' active' : '');
    b.textContent = label;
    b.onclick = () => {
      const patch = { timerDirection: 'countdown', customTimeSec: sec };
      if (prefs.mode === 'time') patch.subMode = sec;
      onApplyDrill(patch);
      onToast(`Hitung mundur ${label} aktif`);
    };
    tpWrap.appendChild(b);
  });

  const wpWrap = container.querySelector('#cd-word-presets');
  wordPresets.forEach((cnt) => {
    const b = document.createElement('button');
    b.className = 'cat-pill' + (prefs.mode === 'words' && Number(prefs.subMode) === cnt ? ' active' : '');
    b.textContent = `${cnt} kata`;
    b.onclick = () => {
      onApplyDrill({ mode: 'words', subMode: cnt, customWordsCount: cnt });
      onToast(`Target diatur ke ${cnt} kata`);
    };
    wpWrap.appendChild(b);
  });

  container.querySelector('#cd-apply-time').onclick = () => {
    const raw = Number(container.querySelector('#cd-time-num').value);
    const unit = container.querySelector('#cd-time-unit').value;
    if (!Number.isFinite(raw) || raw <= 0) return onToast('Masukkan angka durasi yang valid');
    const secs = Math.max(5, Math.min(3600, Math.round(unit === 'min' ? raw * 60 : raw)));
    const patch = { timerDirection: 'countdown', customTimeSec: secs };
    if (prefs.mode === 'time') patch.subMode = secs;
    onApplyDrill(patch);
    onToast(`Hitung mundur ${secs >= 60 ? (secs / 60).toFixed(secs % 60 ? 1 : 0) + ' menit' : secs + ' detik'} diterapkan!`);
  };

  container.querySelector('#cd-apply-words').onclick = () => {
    const cnt = Math.round(Number(container.querySelector('#cd-words-num').value));
    if (!Number.isFinite(cnt) || cnt < 5 || cnt > 1000) return onToast('Masukkan jumlah kata antara 5 – 1000');
    onApplyDrill({ mode: 'words', subMode: cnt, customWordsCount: cnt });
    onToast(`Jumlah kata custom (${cnt} kata) diterapkan!`);
  };

  container.querySelector('#cd-save-rules').onclick = () => {
    const tw = Math.max(0, Math.min(250, Math.round(Number(container.querySelector('#cd-target-wpm').value) || 0)));
    const noBs = container.querySelector('#cd-no-bs').checked;
    const hc = container.querySelector('#cd-hardcore').checked;
    onApplyDrill({ targetWpm: tw, noBackspace: noBs, hardcore: hc });
    onToast('Target WPM & aturan latihan disimpan!');
  };

  if (initialTab === 'words') {
    setTimeout(() => container.querySelector('#cd-words-num')?.focus(), 50);
  } else {
    setTimeout(() => container.querySelector('#cd-time-num')?.focus(), 50);
  }
}

export function renderSettingsModal({ container, prefs, onUpdatePrefs, onToast }) {
  container.innerHTML = `
    <div class="grid-2">
      <div class="form-row">
        <label>Mode Performa (Zero-Lag)</label>
        <select id="set-perf" class="select-field">
          <option value="balanced" ${prefs.perfMode === 'balanced' ? 'selected' : ''}>Seimbang (Animasi GPU Halus)</option>
          <option value="ultra" ${prefs.perfMode === 'ultra' ? 'selected' : ''}>Ultra-Fast / Zero-FX (HP Kentang / Hemat Baterai)</option>
        </select>
      </div>

      <div class="form-row">
        <label>Jenis Font Ketik</label>
        <select id="set-font" class="select-field">
          <option value="mono" ${prefs.fontType === 'mono' ? 'selected' : ''}>Monospace Studio (JetBrains / Consolas)</option>
          <option value="sans" ${prefs.fontType === 'sans' ? 'selected' : ''}>Sans Modern (Inter / System UI)</option>
          <option value="serif" ${prefs.fontType === 'serif' ? 'selected' : ''}>Editorial Serif (Georgia / Classic)</option>
        </select>
      </div>

      <div class="form-row">
        <label>Ukuran Huruf Ketik <span id="lbl-fsize">${prefs.fontSize}px</span></label>
        <input type="range" id="set-fsize" min="18" max="38" value="${prefs.fontSize}">
      </div>

      <div class="form-row">
        <label>Gaya Kursor (Caret)</label>
        <select id="set-caret" class="select-field">
          <option value="line" ${prefs.caretStyle === 'line' ? 'selected' : ''}>Garis Studio</option>
          <option value="block" ${prefs.caretStyle === 'block' ? 'selected' : ''}>Blok Transparan</option>
          <option value="underline" ${prefs.caretStyle === 'underline' ? 'selected' : ''}>Garis Bawah</option>
          <option value="off" ${prefs.caretStyle === 'off' ? 'selected' : ''}>Sembunyikan</option>
        </select>
      </div>

      <div class="form-row">
        <label>Profil Suara Mekanikal</label>
        <select id="set-sound-prof" class="select-field">
          ${Object.entries(SOUND_PROFILES).map(([id, p]) => `<option value="${id}" ${prefs.soundProfile === id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
      </div>

      <div class="form-row">
        <label>Volume Suara <span id="lbl-vol">${Math.round(prefs.soundVolume * 100)}%</span></label>
        <input type="range" id="set-vol" min="5" max="100" value="${Math.round(prefs.soundVolume * 100)}">
      </div>

      <div class="form-row">
        <label>Target WPM (0 = Nonaktif)</label>
        <input type="number" id="set-target-wpm" class="input-field" min="0" max="250" value="${prefs.targetWpm || 0}">
      </div>
    </div>

    <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem">
        <input type="checkbox" id="set-smooth" ${prefs.smoothCaret ? 'checked' : ''}> Kursor Meluncur Halus (GPU)
      </label>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem">
        <input type="checkbox" id="set-ghost" ${prefs.ghostCaret ? 'checked' : ''}> Ghost Caret (Balapan vs Rekor PB)
      </label>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem">
        <input type="checkbox" id="set-nobs" ${prefs.noBackspace ? 'checked' : ''}> Tanpa Backspace (Confidence Mode)
      </label>
    </div>

    <div class="form-row" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border)">
      <label>Teks Kustom (Untuk Mode "Teks Kustom")</label>
      <textarea id="set-custom-text" class="textarea-field">${escapeHtml(prefs.customText)}</textarea>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn-primary" id="btn-save-custom-text">💾 Simpan &amp; Pakai Teks Kustom</button>
      </div>
    </div>
  `;

  container.querySelector('#set-perf').onchange = (e) => {
    onUpdatePrefs({ perfMode: e.target.value });
    onToast(e.target.value === 'ultra' ? 'Mode Ultra-Fast Zero-FX aktif' : 'Mode Seimbang aktif');
  };
  container.querySelector('#set-font').onchange = (e) => onUpdatePrefs({ fontType: e.target.value });
  container.querySelector('#set-caret').onchange = (e) => onUpdatePrefs({ caretStyle: e.target.value });
  container.querySelector('#set-sound-prof').onchange = (e) => onUpdatePrefs({ soundProfile: e.target.value });
  container.querySelector('#set-smooth').onchange = (e) => onUpdatePrefs({ smoothCaret: e.target.checked });
  container.querySelector('#set-ghost').onchange = (e) => onUpdatePrefs({ ghostCaret: e.target.checked });
  container.querySelector('#set-nobs').onchange = (e) => onUpdatePrefs({ noBackspace: e.target.checked }, true);
  container.querySelector('#set-target-wpm').onchange = (e) => onUpdatePrefs({ targetWpm: Math.max(0, Math.min(250, Number(e.target.value) || 0)) }, true);

  const fsInp = container.querySelector('#set-fsize');
  const fsLbl = container.querySelector('#lbl-fsize');
  fsInp.oninput = () => {
    fsLbl.textContent = fsInp.value + 'px';
    onUpdatePrefs({ fontSize: Number(fsInp.value) });
  };

  const volInp = container.querySelector('#set-vol');
  const volLbl = container.querySelector('#lbl-vol');
  volInp.oninput = () => {
    volLbl.textContent = volInp.value + '%';
    onUpdatePrefs({ soundVolume: Number(volInp.value) / 100 });
  };

  container.querySelector('#btn-save-custom-text').onclick = () => {
    const txt = container.querySelector('#set-custom-text').value.trim();
    if (!txt) return onToast('Teks kustom tidak boleh kosong');
    onUpdatePrefs({ customText: txt, mode: 'custom' }, true);
    onToast('Teks kustom diterapkan!');
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
