// Lazy-Loaded Theme Studio (140+ Themes, Live Hover Preview, WCAG Contrast Checker, .kktema Export/Import & Auto-Compressed Background Studio)
import {
  getAllThemes, THEME_CATEGORIES, getContrastRatio, toKkTemaObject, fromKkTemaObject, findThemeById
} from '../themes/catalog.js';
import { idbGet, idbSet, idbDel } from './storage.js';

export const BG_PATTERNS = [
  { id: 'none', name: 'Polos Bersih' },
  { id: 'aurora', name: 'Aurora Lembut' },
  { id: 'dots', name: 'Dot Matrix' },
  { id: 'grid', name: 'Grid Studio' },
  { id: 'diagonal', name: 'Garis Sutra' },
  { id: 'radial', name: 'Spotlight Halus' },
  { id: 'hexagon', name: 'Hexagon Cyber' },
  { id: 'batik', name: 'Batik Kawung (SVG)' }
];

const FAV_KEY = 'kk_fav_themes_v1';

function loadFavIds() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
}

function saveFavIds(ids) {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(ids)); } catch {}
}

export async function renderThemeStudio({ container, prefs, applyTheme, applyBgSettings, onToast }) {
  let customThemes = (await idbGet('custom_themes')) || [];
  let favIds = loadFavIds();
  let activeTab = 'gallery';
  let selectedCat = 'Semua';
  let searchQuery = '';
  let observer = null;

  container.innerHTML = `
    <div class="tabs-row">
      <button class="tab-btn active" data-tab="gallery">🎨 Galeri 140+ Tema</button>
      <button class="tab-btn" data-tab="custom">✨ Editor Tema (.kktema &amp; WCAG)</button>
      <button class="tab-btn" data-tab="background">🖼️ Background &amp; Pola Nusantara</button>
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

  function revertToCommittedTheme() {
    const committed = findThemeById(prefs.themeId, customThemes);
    applyTheme(committed, false);
  }

  function renderActiveTab() {
    if (activeTab === 'gallery') renderGallery();
    else if (activeTab === 'custom') renderCustomEditor();
    else renderBackgroundStudio();
  }

  function renderGallery() {
    const categories = ['Semua', '★ Favorit', ...THEME_CATEGORIES.filter((c) => c !== 'Semua')];
    pane.innerHTML = `
      <div class="studio-toolbar">
        <input type="search" id="theme-search" class="input-field" style="flex:1;min-width:190px" placeholder="Cari tema (misal: Batik, Raja Ampat, Dracula, Neon, WCAG...)" value="${escapeHtml(searchQuery)}">
        <button class="btn-secondary" id="btn-random-theme">🎲 Acak Tema</button>
        <span style="font-size:0.78rem;color:var(--sub)" id="theme-count"></span>
      </div>
      <div class="cat-pills" id="theme-cats"></div>
      <div class="themes-grid" id="themes-grid"></div>
      <div id="themes-sentinel" style="height:16px"></div>
    `;

    const catsEl = pane.querySelector('#theme-cats');
    categories.forEach((cat) => {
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
      applyTheme(pick, true);
      drawGrid();
      onToast(`Tema "${pick.name}" diterapkan`);
    };

    function getFiltered() {
      const list = [...customThemes, ...getAllThemes()];
      return list.filter((t) => {
        let matchCat = true;
        if (selectedCat === '★ Favorit') matchCat = favIds.includes(t.id);
        else if (selectedCat === 'Kustom Saya') matchCat = !!t.isCustom;
        else if (selectedCat !== 'Semua') matchCat = t.category === selectedCat;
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
        grid.innerHTML = `<p style="color:var(--sub);grid-column:1/-1">Tidak ada tema di kategori/pencarian ini.</p>`;
        return;
      }

      grid.onmouseleave = () => revertToCommittedTheme();

      let rendered = 0;
      const BATCH = 28;

      const appendBatch = () => {
        if (rendered >= list.length) return;
        const frag = document.createDocumentFragment();
        const end = Math.min(list.length, rendered + BATCH);
        for (let i = rendered; i < end; i++) {
          const t = list[i];
          const isFav = favIds.includes(t.id);
          const ratio = getContrastRatio(t.vars['--ok'], t.vars['--bg-elev']);
          const card = document.createElement('button');
          card.className = 'theme-card' + (prefs.themeId === t.id ? ' active' : '');
          card.style.background = t.vars['--bg-elev'];
          card.style.color = t.vars['--text'];
          card.style.borderColor = t.vars['--border'];
          card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;width:100%">
              <span class="theme-card-name">${escapeHtml(t.name)}</span>
              <span class="fav-star" data-fav="${t.id}" title="Favorit" style="font-size:0.9rem;color:${isFav ? '#f59e0b' : 'inherit'};opacity:${isFav ? '1' : '0.4'}">${isFav ? '★' : '☆'}</span>
            </div>
            <span class="theme-card-cat">${escapeHtml(t.category)} · ${ratio}:1</span>
            <div class="theme-swatches">
              <span class="theme-swatch" style="background:${t.vars['--bg']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--accent']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--ok']}"></span>
              <span class="theme-swatch" style="background:${t.vars['--error']}"></span>
            </div>
          `;
          // Live preview on hover (PRD 7.1.3)
          card.onmouseenter = () => applyTheme(t, false);
          card.onclick = (ev) => {
            const star = ev.target.closest('.fav-star');
            if (star) {
              ev.stopPropagation();
              if (favIds.includes(t.id)) favIds = favIds.filter((x) => x !== t.id);
              else favIds.push(t.id);
              saveFavIds(favIds);
              drawGrid();
              return;
            }
            applyTheme(t, true);
            grid.querySelectorAll('.theme-card').forEach((c) => c.classList.remove('active'));
            card.classList.add('active');
            onToast(`Tema "${t.name}" aktif`);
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
      name: 'Tema KetikKilatku',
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
      ['ok', 'Huruf Benar (Diketik)'],
      ['error', 'Huruf Salah']
    ];

    pane.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
        <div class="form-row" style="flex:1;min-width:200px">
          <label>Nama Tema Kustom</label>
          <input type="text" id="ct-name" class="input-field" value="${escapeHtml(draft.name)}">
        </div>
        <div id="wcag-badge" style="padding:10px 14px;border-radius:12px;border:1px solid var(--border);background:var(--surface);font-size:0.8rem;font-weight:700"></div>
      </div>
      <div class="grid-2" id="ct-pickers"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
        <button class="btn-primary" id="ct-save">💾 Simpan &amp; Terapkan</button>
        <button class="btn-secondary" id="ct-dl-kktema">📦 Unduh File .kktema</button>
        <label class="btn-secondary" style="cursor:pointer">📂 Buka File .kktema<input type="file" id="ct-up-kktema" accept=".kktema,.json,application/json" hidden></label>
        <button class="btn-secondary" id="ct-export">📋 Salin JSON</button>
        <button class="btn-secondary" id="ct-import">📥 Tempel JSON</button>
      </div>
      ${customThemes.length ? `<div style="margin-top:18px"><h4 style="margin:0 0 8px">Tema Kustom Tersimpan (${customThemes.length})</h4><div id="ct-saved-list" style="display:flex;gap:8px;flex-wrap:wrap"></div></div>` : ''}
    `;

    const wcagBadge = pane.querySelector('#wcag-badge');
    const updateWcagBadge = () => {
      const ratioTyped = getContrastRatio(draft.ok, draft.bgElev);
      const ratioUntyped = getContrastRatio(draft.sub, draft.bgElev);
      if (ratioTyped >= 7 && ratioUntyped >= 3) {
        wcagBadge.style.borderColor = '#10b981';
        wcagBadge.style.color = '#10b981';
        wcagBadge.textContent = `✓ Kontras WCAG AAA (${ratioTyped}:1 · Teks awal ${ratioUntyped}:1)`;
      } else if (ratioTyped >= 4.5 && ratioUntyped >= 2.4) {
        wcagBadge.style.borderColor = 'var(--accent)';
        wcagBadge.style.color = 'var(--text)';
        wcagBadge.textContent = `✓ Kontras WCAG AA (${ratioTyped}:1 · Teks awal ${ratioUntyped}:1)`;
      } else {
        wcagBadge.style.borderColor = 'var(--error)';
        wcagBadge.style.color = 'var(--error)';
        wcagBadge.textContent = `⚠️ Kontras Rendah (${ratioTyped}:1 < 4.5:1) — Teks sulit dibaca`;
      }
    };

    const pickersEl = pane.querySelector('#ct-pickers');
    const buildThemeObj = () => ({
      id: 'custom-' + (pane.querySelector('#ct-name').value.trim() || 'tema').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36),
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
          <input type="text" class="hex-inp" value="${draft[key]}" maxlength="7" style="background:transparent;border:0;color:var(--text);font-family:var(--font-type);font-size:0.82rem;width:82px;outline:none">
        </div>
      `;
      const colorInp = row.querySelector('input[type="color"]');
      const hexInp = row.querySelector('.hex-inp');
      colorInp.addEventListener('input', () => {
        draft[key] = colorInp.value;
        hexInp.value = colorInp.value;
        updateWcagBadge();
        applyTheme(buildThemeObj(), false);
      });
      hexInp.addEventListener('input', () => {
        const v = hexInp.value.trim();
        if (/^#[0-9a-f]{6}$/i.test(v)) {
          draft[key] = v;
          colorInp.value = v;
          updateWcagBadge();
          applyTheme(buildThemeObj(), false);
        }
      });
      pickersEl.appendChild(row);
    });

    updateWcagBadge();

    pane.querySelector('#ct-save').onclick = async () => {
      const themeObj = buildThemeObj();
      customThemes = [themeObj, ...customThemes.filter((x) => x.name !== themeObj.name)];
      await idbSet('custom_themes', customThemes);
      applyTheme(themeObj, true);
      onToast(`Tema "${themeObj.name}" disimpan!`);
      renderCustomEditor();
    };

    pane.querySelector('#ct-dl-kktema').onclick = () => {
      const themeObj = buildThemeObj();
      const kk = toKkTemaObject(themeObj, prefs);
      const blob = new Blob([JSON.stringify(kk, null, 2)], { type: 'application/json;charset=utf-8' });
      const slug = themeObj.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tema';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${slug}.kktema`;
      a.click();
      onToast(`File ${slug}.kktema diunduh!`);
    };

    pane.querySelector('#ct-up-kktema').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        const themeObj = fromKkTemaObject(JSON.parse(txt));
        customThemes = [themeObj, ...customThemes];
        await idbSet('custom_themes', customThemes);
        applyTheme(themeObj, true);
        onToast(`Tema "${themeObj.name}" (.kktema) berhasil dimuat!`);
        renderCustomEditor();
      } catch (err) {
        onToast('Gagal memuat .kktema: ' + err.message);
      }
    });

    pane.querySelector('#ct-export').onclick = () => {
      const kk = toKkTemaObject(buildThemeObj(), prefs);
      navigator.clipboard?.writeText(JSON.stringify(kk, null, 2));
      onToast('Format JSON .kktema disalin ke clipboard!');
    };

    pane.querySelector('#ct-import').onclick = async () => {
      const raw = prompt('Tempel JSON tema (.kktema) di sini:');
      if (!raw) return;
      try {
        const themeObj = fromKkTemaObject(JSON.parse(raw));
        customThemes = [themeObj, ...customThemes];
        await idbSet('custom_themes', customThemes);
        applyTheme(themeObj, true);
        onToast(`Tema "${themeObj.name}" berhasil diimpor!`);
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
        <label>Pola Latar Prosedural &amp; Nusantara (0–2 KB · Zero-Lag GPU)</label>
        <div class="preset-bg-grid" id="bg-presets"></div>
      </div>

      <div class="grid-2" style="margin-top:14px">
        <div class="form-row">
          <label>Upload Foto Galeri (Otomatis Kompres Maks 1920px · Hemat RAM)</label>
          <input type="file" id="bg-file" accept="image/*" class="input-field">
        </div>
        <div class="form-row">
          <label>Atau Pakai URL Gambar</label>
          <div style="display:flex;gap:6px">
            <input type="url" id="bg-url" class="input-field" style="flex:1" placeholder="https://.../wallpaper.webp">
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
          <label>Overlay Kontras / Dimming (Jaga Keterbacaan ≥ 4.5:1) <span id="lbl-dim">${Math.round(prefs.bgDim * 100)}%</span></label>
          <input type="range" id="rng-dim" min="20" max="92" value="${Math.round(prefs.bgDim * 100)}">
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

    pane.querySelector('#bg-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressedDataUrl = await compressGalleryImage(file, 1920, 0.82);
        const kb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);
        await idbSet('custom_bg_dataurl', compressedDataUrl);
        // Ensure safe readability dim >= 45% when applying custom photo (PRD Bagian 8)
        const safeDim = Math.max(0.45, prefs.bgDim || 0.55);
        applyBgSettings({ customBg: compressedDataUrl, bgDim: safeDim });
        onToast(`Foto dikompres otomatis ke ~${kb} KB & diterapkan!`);
      } catch {
        onToast('Gagal memproses gambar background.');
      }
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

// Offscreen Canvas Image Resizer & Compressor (PRD B-006 & AC-08: Max 1920px long edge)
function compressGalleryImage(file, maxEdge = 1920, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/gif') {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        const ratio = maxEdge / Math.max(width, height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      let out = canvas.toDataURL('image/webp', quality);
      if (!out.startsWith('data:image/webp')) {
        out = canvas.toDataURL('image/jpeg', quality);
      }
      resolve(out);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
