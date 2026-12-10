// Lazy-Loaded Theme Studio (124+ Themes, Lazy Card Hydration, Custom Theme Builder & Background Studio)
import { getAllThemes, THEME_CATEGORIES } from '../themes/catalog.js';
import { idbGet, idbSet, idbDel } from './storage.js';

export const BG_PATTERNS = [
  { id: 'none', name: 'Polos Bersih' },
  { id: 'aurora', name: 'Aurora Lembut' },
  { id: 'dots', name: 'Dot Matrix' },
  { id: 'grid', name: 'Grid Studio' },
  { id: 'diagonal', name: 'Garis Sutra' },
  { id: 'radial', name: 'Spotlight Halus' }
];

export async function renderThemeStudio({ container, prefs, applyTheme, applyBgSettings, onToast }) {
  let customThemes = (await idbGet('custom_themes')) || [];
  let activeTab = 'gallery';
  let selectedCat = 'Semua';
  let searchQuery = '';
  let observer = null;

  container.innerHTML = `
    <div class="tabs-row">
      <button class="tab-btn active" data-tab="gallery">🎨 Galeri 120+ Tema</button>
      <button class="tab-btn" data-tab="custom">✨ Buat Tema Kustom</button>
      <button class="tab-btn" data-tab="background">🖼️ Background & Transparansi</button>
    </div>
    <div id="studio-pane"></div>
  `;

  const pane = container.querySelector('#studio-pane');
  container.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      activeTab = btn.dataset.tab;
      if (observer) { observer.disconnect(); observer = null; }
      renderActiveTab();
    });
  });

  function renderActiveTab() {
    if (activeTab === 'gallery') renderGallery();
    else if (activeTab === 'custom') renderCustomEditor();
    else renderBackgroundStudio();
  }

  function renderGallery() {
    const allThemes = [...customThemes, ...getAllThemes()];
    pane.innerHTML = `
      <div class="studio-toolbar">
        <input type="search" id="theme-search" class="input-field" style="flex:1;min-width:190px" placeholder="Cari tema (misal: Dracula, Gold, Sakura, Cyber...)" value="${escapeHtml(searchQuery)}">
        <button class="btn-secondary" id="btn-random-theme">🎲 Acak Tema</button>
        <span style="font-size:0.78rem;color:var(--sub)" id="theme-count"></span>
      </div>
      <div class="cat-pills" id="theme-cats"></div>
      <div class="themes-grid" id="themes-grid"></div>
      <div id="themes-sentinel" style="height:16px"></div>
    `;

    const catsEl = pane.querySelector('#theme-cats');
    THEME_CATEGORIES.forEach((cat) => {
      const b = document.createElement('button');
      b.className = 'cat-pill' + (selectedCat === cat ? ' active' : '');
      b.textContent = cat;
      b.onclick = () => {
        selectedCat = cat;
        catsEl.querySelectorAll('.cat-pill').forEach((x) => x.classList.toggle('active', x === b));
        drawGrid();
      };
      catsEl.appendChild(b);
    });

    const searchInput = pane.querySelector('#theme-search');
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      drawGrid();
    });

    pane.querySelector('#btn-random-theme').onclick = () => {
      const pool = getFiltered();
      if (!pool.length) return;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      applyTheme(pick);
      drawGrid();
      onToast(`Tema "${pick.name}" diterapkan`);
    };

    function getFiltered() {
      const list = [...customThemes, ...getAllThemes()];
      return list.filter((t) => {
        const matchCat = selectedCat === 'Semua' || (selectedCat === 'Kustom Saya' ? t.isCustom : t.category === selectedCat);
        const matchQ = !searchQuery || t.name.toLowerCase().includes(searchQuery) || t.category.toLowerCase().includes(searchQuery);
        return matchCat && matchQ;
      });
    }

    function drawGrid() {
      if (observer) observer.disconnect();
      const grid = pane.querySelector('#themes-grid');
      const sentinel = pane.querySelector('#themes-sentinel');
      const list = getFiltered();
      pane.querySelector('#theme-count').textContent = `${list.length} tema`;
      grid.textContent = '';

      if (!list.length) {
        grid.innerHTML = `<p style="color:var(--sub);grid-column:1/-1">Tidak ada tema yang cocok.</p>`;
        return;
      }

      // Lazy Chunked Rendering via IntersectionObserver (Zero Lag for 120+ themes)
      let rendered = 0;
      const BATCH = 24;

      const appendBatch = () => {
        if (rendered >= list.length) return;
        const frag = document.createDocumentFragment();
        const end = Math.min(list.length, rendered + BATCH);
        for (let i = rendered; i < end; i++) {
          const t = list[i];
          const card = document.createElement('button');
          card.className = 'theme-card' + (prefs.themeId === t.id ? ' active' : '');
          card.style.background = t.vars['--bg-elev'];
          card.style.color = t.vars['--text'];
          card.style.borderColor = t.vars['--border'];
          card.innerHTML = `
            <span class="theme-card-name">${escapeHtml(t.name)}</span>
            <span class="theme-card-cat">${escapeHtml(t.category)}</span>
            <div class="theme-swatches">
              <span class="theme-swatch" style="background:${t.vars['--bg']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--accent']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--ok']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--error']}"></span>
            </div>
          `;
          card.onclick = () => {
            applyTheme(t);
            grid.querySelectorAll('.theme-card').forEach((c) => c.classList.remove('active'));
            card.classList.add('active');
          };
          frag.appendChild(card);
        }
        grid.appendChild(frag);
        rendered = end;
      };

      appendBatch();
      observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) appendBatch();
      }, { root: container.closest('.modal-body'), rootMargin: '160px' });
      observer.observe(sentinel);
    }

    drawGrid();
  }

  function renderCustomEditor() {
    const cs = getComputedStyle(document.documentElement);
    const val = (k, fb) => {
      const v = cs.getPropertyValue(k).trim();
      return /^#[0-9a-f]{6}$/i.test(v) ? v : fb;
    };

    const draft = {
      name: 'Tema Kustomku',
      bg: val('--bg', '#0c0e14'),
      bgElev: val('--bg-elev', '#131722'),
      surface: val('--surface', '#191f2e'),
      text: val('--text', '#eef2ff'),
      sub: val('--sub', '#64748b'),
      accent: val('--accent', '#f59e0b'),
      ok: val('--ok', '#e2e8f0'),
      error: val('--error', '#f43f5e')
    };

    const fields = [
      ['bg', 'Latar Belakang Utama'],
      ['bgElev', 'Kartu Arena Ketik'],
      ['surface', 'Tombol & Permukaan'],
      ['text', 'Teks Utama UI'],
      ['sub', 'Huruf Belum Diketik'],
      ['accent', 'Aksen & Kursor'],
      ['ok', 'Huruf Benar'],
      ['error', 'Huruf Salah']
    ];

    pane.innerHTML = `
      <div class="form-row" style="margin-bottom:14px">
        <label>Nama Tema Kustom</label>
        <input type="text" id="ct-name" class="input-field" value="${escapeHtml(draft.name)}">
      </div>
      <div class="grid-2" id="ct-pickers"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
        <button class="btn-primary" id="ct-save">💾 Simpan & Terapkan</button>
        <button class="btn-secondary" id="ct-export">📤 Ekspor JSON</button>
        <button class="btn-secondary" id="ct-import">📥 Impor JSON</button>
      </div>
      ${customThemes.length ? `<div style="margin-top:18px"><h4 style="margin:0 0 8px">Tema Kustom Tersimpan (${customThemes.length})</h4><div id="ct-saved-list" style="display:flex;gap:8px;flex-wrap:wrap"></div></div>` : ''}
    `;

    const pickersEl = pane.querySelector('#ct-pickers');
    const buildThemeObj = () => ({
      id: 'custom-' + draft.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36),
      name: pane.querySelector('#ct-name').value.trim() || 'Tema Kustom',
      category: 'Kustom Saya',
      isCustom: true,
      vars: {
        '--bg': draft.bg,
        '--bg-elev': draft.bgElev,
        '--surface': draft.surface,
        '--surface-hover': draft.surface,
        '--text': draft.text,
        '--sub': draft.sub,
        '--caret': draft.accent,
        '--accent': draft.accent,
        '--accent-text': '#0b0d12',
        '--ok': draft.ok,
        '--error': draft.error,
        '--error-extra': draft.error,
        '--border': 'rgba(255,255,255,0.1)'
      }
    });

    fields.forEach(([key, label]) => {
      const row = document.createElement('div');
      row.className = 'form-row';
      row.innerHTML = `
        <label>${label}</label>
        <div class="color-pick-row">
          <input type="color" value="${draft[key]}" data-k="${key}">
          <code>${draft[key]}</code>
        </div>
      `;
      const inp = row.querySelector('input');
      const code = row.querySelector('code');
      inp.addEventListener('input', () => {
        draft[key] = inp.value;
        code.textContent = inp.value;
        applyTheme(buildThemeObj(), false); // Live preview without saving yet
      });
      pickersEl.appendChild(row);
    });

    pane.querySelector('#ct-save').onclick = async () => {
      const themeObj = buildThemeObj();
      customThemes = [themeObj, ...customThemes.filter((x) => x.name !== themeObj.name)];
      await idbSet('custom_themes', customThemes);
      applyTheme(themeObj, true);
      onToast(`Tema "${themeObj.name}" disimpan!`);
      renderCustomEditor();
    };

    pane.querySelector('#ct-export').onclick = () => {
      const json = JSON.stringify(buildThemeObj(), null, 2);
      navigator.clipboard?.writeText(json);
      onToast('JSON tema disalin ke clipboard!');
    };

    pane.querySelector('#ct-import').onclick = async () => {
      const raw = prompt('Tempel JSON tema di sini:');
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.vars || !parsed.vars['--bg']) throw new Error('Format tidak valid');
        parsed.id = 'custom-' + Date.now().toString(36);
        parsed.category = 'Kustom Saya';
        parsed.isCustom = true;
        customThemes = [parsed, ...customThemes];
        await idbSet('custom_themes', customThemes);
        applyTheme(parsed, true);
        onToast(`Tema "${parsed.name}" berhasil diimpor!`);
        renderCustomEditor();
      } catch {
        onToast('Gagal mengimpor: JSON tema tidak valid.');
      }
    };

    const savedWrap = pane.querySelector('#ct-saved-list');
    if (savedWrap) {
      customThemes.forEach((ct) => {
        const chip = document.createElement('div');
        chip.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:var(--surface);border:1px solid var(--border);font-size:0.8rem;';
        chip.innerHTML = `<span style="cursor:pointer;font-weight:600">${escapeHtml(ct.name)}</span><button style="background:none;border:0;color:var(--error);cursor:pointer;font-weight:700" title="Hapus">✕</button>`;
        chip.firstChild.onclick = () => { applyTheme(ct, true); onToast(`Tema "${ct.name}" aktif`); };
        chip.lastChild.onclick = async () => {
          customThemes = customThemes.filter((x) => x.id !== ct.id);
          await idbSet('custom_themes', customThemes);
          renderCustomEditor();
        };
        savedWrap.appendChild(chip);
      });
    }
  }

  function renderBackgroundStudio() {
    pane.innerHTML = `
      <div class="form-row" style="margin-bottom:14px">
        <label>Pola Latar Bawaan (0 KB · Zero-Lag GPU)</label>
        <div class="preset-bg-grid" id="bg-presets"></div>
      </div>

      <div class="grid-2" style="margin-top:14px">
        <div class="form-row">
          <label>Upload Gambar / GIF Wallpaper (Tersimpan di IndexedDB)</label>
          <input type="file" id="bg-file" accept="image/*" class="input-field">
        </div>
        <div class="form-row">
          <label>Atau Pakai URL Gambar</label>
          <div style="display:flex;gap:6px">
            <input type="url" id="bg-url" class="input-field" style="flex:1" placeholder="https://.../wallpaper.jpg">
            <button class="btn-secondary" id="bg-url-apply">Pakai</button>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <div class="form-row">
          <label>Blur Background <span id="lbl-blur">${prefs.bgBlur}px</span></label>
          <input type="range" id="rng-blur" min="0" max="24" value="${prefs.bgBlur}">
        </div>
        <div class="form-row">
          <label>Gelapkan / Dimming Latar <span id="lbl-dim">${Math.round(prefs.bgDim * 100)}%</span></label>
          <input type="range" id="rng-dim" min="0" max="90" value="${Math.round(prefs.bgDim * 100)}">
        </div>
        <div class="form-row">
          <label>Opasitas Kartu Ketik <span id="lbl-alpha">${Math.round(prefs.cardAlpha * 100)}%</span></label>
          <input type="range" id="rng-alpha" min="25" max="100" value="${Math.round(prefs.cardAlpha * 100)}">
        </div>
      </div>

      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn-danger" id="bg-clear-img">🗑️ Hapus Gambar Background</button>
      </div>
    `;

    const presetsEl = pane.querySelector('#bg-presets');
    BG_PATTERNS.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-bg-item' + (prefs.bgPattern === p.id ? ' active' : '');
      btn.textContent = p.name;
      btn.onclick = () => {
        prefs.bgPattern = p.id;
        presetsEl.querySelectorAll('.preset-bg-item').forEach((x) => x.classList.toggle('active', x === btn));
        applyBgSettings({ bgPattern: p.id });
      };
      presetsEl.appendChild(btn);
    });

    pane.querySelector('#bg-file').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        await idbSet('custom_bg_dataurl', reader.result);
        applyBgSettings({ customBg: reader.result });
        onToast('Background kustom berhasil diterapkan!');
      };
      reader.readAsDataURL(file);
    });

    pane.querySelector('#bg-url-apply').onclick = async () => {
      const url = pane.querySelector('#bg-url').value.trim();
      if (!url) return;
      await idbSet('custom_bg_dataurl', url);
      applyBgSettings({ customBg: url });
      onToast('Background URL diterapkan!');
    };

    pane.querySelector('#bg-clear-img').onclick = async () => {
      await idbDel('custom_bg_dataurl');
      applyBgSettings({ customBg: '' });
      onToast('Gambar background dihapus');
    };

    const bindRange = (id, lblId, suffix, transform, key) => {
      const el = pane.querySelector(id);
      const lbl = pane.querySelector(lblId);
      el.addEventListener('input', () => {
        const v = Number(el.value);
        lbl.textContent = v + suffix;
        applyBgSettings({ [key]: transform(v) });
      });
    };
    bindRange('#rng-blur', '#lbl-blur', 'px', (v) => v, 'bgBlur');
    bindRange('#rng-dim', '#lbl-dim', '%', (v) => v / 100, 'bgDim');
    bindRange('#rng-alpha', '#lbl-alpha', '%', (v) => v / 100, 'cardAlpha');
  }

  renderActiveTab();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
