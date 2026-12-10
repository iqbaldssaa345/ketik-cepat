// KetikKilat Theme Engine & Konsta UI v5 Token Bridge
// - 12 built-in core themes (0ms cold start) + code-split lazy loader for all 140 themes
// - Directly maps KetikKilat theme tokens onto Konsta UI iOS & Material CSS variables
// - Pre-bakes wallpaper resize + blur once onto an offscreen bitmap so typing costs 0ms GPU blur shader time

export interface ThemePalette {
  background: string;
  bgElev: string;
  surface: string;
  textUi: string;
  text: string;
  textTyped: string;
  textError: string;
  caret: string;
  accent: string;
}

export interface KkTheme {
  id: string;
  name: string;
  category: string;
  mode: 'dark' | 'light';
  isCustom?: boolean;
  colors: ThemePalette;
}

export type BgPatternId = 'none' | 'grid' | 'dots' | 'aurora' | 'batik';

// 12 Instant Core Themes (0 network / 0 chunk wait on boot)
export const CORE_THEMES: KkTheme[] = [
  {
    id: 'ios-system-dark',
    name: 'iOS Dark (Apple)',
    category: 'Studio Dark',
    mode: 'dark',
    colors: {
      background: '#000000',
      bgElev: '#1c1c1e',
      surface: '#2c2c2e',
      textUi: '#f5f5f7',
      text: '#8e8e93',
      textTyped: '#ffffff',
      textError: '#ff453a',
      caret: '#0a84ff',
      accent: '#0a84ff'
    }
  },
  {
    id: 'ios-system-light',
    name: 'iOS Light (Apple)',
    category: 'Light & Paper',
    mode: 'light',
    colors: {
      background: '#f2f2f7',
      bgElev: '#ffffff',
      surface: '#e5e5ea',
      textUi: '#000000',
      text: '#8e8e93',
      textTyped: '#000000',
      textError: '#ff3b30',
      caret: '#007aff',
      accent: '#007aff'
    }
  },
  {
    id: 'obsidian-amber',
    name: 'Obsidian Amber',
    category: 'Studio Dark',
    mode: 'dark',
    colors: {
      background: '#0b0d12',
      bgElev: '#13161f',
      surface: '#1b202d',
      textUi: '#f1f5f9',
      text: '#64748b',
      textTyped: '#f8fafc',
      textError: '#f43f5e',
      caret: '#f59e0b',
      accent: '#f59e0b'
    }
  },
  {
    id: 'swiss-paper',
    name: 'Swiss Paper',
    category: 'Light & Paper',
    mode: 'light',
    colors: {
      background: '#f5f6f8',
      bgElev: '#ffffff',
      surface: '#eef0f4',
      textUi: '#0f172a',
      text: '#94a3b8',
      textTyped: '#0f172a',
      textError: '#dc2626',
      caret: '#2563eb',
      accent: '#2563eb'
    }
  },
  {
    id: 'batik-parang',
    name: 'Batik Parang Sogan',
    category: 'Nusantara',
    mode: 'dark',
    colors: {
      background: '#16100c',
      bgElev: '#211812',
      surface: '#2e2118',
      textUi: '#fdf5e6',
      text: '#9a816a',
      textTyped: '#f5e8c7',
      textError: '#ef4444',
      caret: '#d99b38',
      accent: '#d99b38'
    }
  },
  {
    id: 'raja-ampat',
    name: 'Raja Ampat Karst',
    category: 'Nusantara',
    mode: 'dark',
    colors: {
      background: '#061519',
      bgElev: '#0b2127',
      surface: '#112f37',
      textUi: '#ecfeff',
      text: '#588c96',
      textTyped: '#cffafe',
      textError: '#fb7185',
      caret: '#06b6d4',
      accent: '#06b6d4'
    }
  },
  {
    id: 'tenun-sumba',
    name: 'Tenun Ikat Sumba',
    category: 'Nusantara',
    mode: 'light',
    colors: {
      background: '#f4eee6',
      bgElev: '#fcf9f4',
      surface: '#e7ddd0',
      textUi: '#291c14',
      text: '#947c6b',
      textTyped: '#291c14',
      textError: '#dc2626',
      caret: '#b45309',
      accent: '#b45309'
    }
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    category: 'Coding IDE',
    mode: 'dark',
    colors: {
      background: '#16161e',
      bgElev: '#1a1b26',
      surface: '#24283b',
      textUi: '#c0caf5',
      text: '#565f89',
      textTyped: '#e0e7ff',
      textError: '#f7768e',
      caret: '#7aa2f7',
      accent: '#7aa2f7'
    }
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    category: 'Coding IDE',
    mode: 'dark',
    colors: {
      background: '#181825',
      bgElev: '#1e1e2e',
      surface: '#313244',
      textUi: '#cdd6f4',
      text: '#6c7086',
      textTyped: '#e6edf8',
      textError: '#f38ba8',
      caret: '#cba6f7',
      accent: '#cba6f7'
    }
  },
  {
    id: 'nord-dark',
    name: 'Nord Frost',
    category: 'Coding IDE',
    mode: 'dark',
    colors: {
      background: '#242933',
      bgElev: '#2e3440',
      surface: '#3b4252',
      textUi: '#eceff4',
      text: '#6b7891',
      textTyped: '#e5e9f0',
      textError: '#bf616a',
      caret: '#88c0d0',
      accent: '#88c0d0'
    }
  },
  {
    id: 'editorial-ivory',
    name: 'Editorial Ivory',
    category: 'Light & Paper',
    mode: 'light',
    colors: {
      background: '#f5f4ef',
      bgElev: '#ffffff',
      surface: '#eae8e0',
      textUi: '#18181b',
      text: '#a1a1aa',
      textTyped: '#18181b',
      textError: '#e11d48',
      caret: '#0d9488',
      accent: '#0d9488'
    }
  },
  {
    id: 'neon-tokyo',
    name: 'Neon Tokyo',
    category: 'Neon & Cyber',
    mode: 'dark',
    colors: {
      background: '#090a12',
      bgElev: '#111322',
      surface: '#1a1d33',
      textUi: '#f0f9ff',
      text: '#5c648c',
      textTyped: '#e0f2fe',
      textError: '#ff3b7f',
      caret: '#00d4b6',
      accent: '#00d4b6'
    }
  },
  {
    id: 'hc-dark-aaa',
    name: 'High Contrast Dark AAA',
    category: 'Aksesibilitas & Musiman',
    mode: 'dark',
    colors: {
      background: '#000000',
      bgElev: '#0b0b0b',
      surface: '#1a1a1a',
      textUi: '#ffffff',
      text: '#9e9e9e',
      textTyped: '#ffffff',
      textError: '#ff5252',
      caret: '#ffd600',
      accent: '#ffd600'
    }
  },
  {
    id: 'hc-light-aaa',
    name: 'High Contrast Light AAA',
    category: 'Aksesibilitas & Musiman',
    mode: 'light',
    colors: {
      background: '#f1f5f9',
      bgElev: '#ffffff',
      surface: '#e2e8f0',
      textUi: '#000000',
      text: '#64748b',
      textTyped: '#000000',
      textError: '#b91c1c',
      caret: '#0038a8',
      accent: '#0038a8'
    }
  }
];

let extendedCache: KkTheme[] | null = null;

// Code-split lazy load of the 140-theme shared JSON pack
export async function loadExtendedThemeCatalog(): Promise<KkTheme[]> {
  if (extendedCache) return extendedCache;
  try {
    const mod = await import('../../shared-packs/themes-120.json');
    const rawList = (mod.default?.themes || mod.themes || []) as Array<{
      id: string;
      name: string;
      category: string;
      mode: string;
      colors: Partial<ThemePalette>;
    }>;
    extendedCache = rawList.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      mode: item.mode === 'light' ? 'light' : 'dark',
      colors: {
        background: item.colors.background || '#0b0d12',
        bgElev: item.colors.bgElev || item.colors.background || '#13161f',
        surface: item.colors.surface || '#1b202d',
        textUi: item.colors.textUi || item.colors.textTyped || '#f1f5f9',
        text: item.colors.text || '#64748b',
        textTyped: item.colors.textTyped || '#f8fafc',
        textError: item.colors.textError || '#f43f5e',
        caret: item.colors.caret || item.colors.accent || '#f59e0b',
        accent: item.colors.accent || '#f59e0b'
      }
    }));
    return extendedCache;
  } catch {
    return CORE_THEMES;
  }
}

export function adjustHex(hex: string, delta: number): string {
  const c = (hex || '#000000').replace('#', '');
  if (c.length !== 6) return hex;
  const clamp = (n: number) => Math.max(0, Math.min(255, n));
  const r = clamp(parseInt(c.slice(0, 2), 16) + delta).toString(16).padStart(2, '0');
  const g = clamp(parseInt(c.slice(2, 4), 16) + delta).toString(16).padStart(2, '0');
  const b = clamp(parseInt(c.slice(4, 6), 16) + delta).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

export function isBrightHex(hex: string): boolean {
  const c = (hex || '#000000').replace('#', '');
  if (c.length !== 6) return false;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 152;
}

function luminance(hex: string): number {
  const c = (hex || '#000000').replace('#', '');
  if (c.length !== 6) return 0;
  const ch = (idx: number) => {
    const s = parseInt(c.slice(idx, idx + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(0) + 0.7152 * ch(2) + 0.0722 * ch(4);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

function hexToRgba(hex: string, alpha: number): string {
  const c = (hex || '#1c1c1e').replace('#', '');
  if (c.length !== 6) return `rgba(28, 28, 30, ${alpha})`;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Injects KetikKilat theme palette directly into Konsta UI v5.6 (2026) iOS 26 CSS variables
export function applyThemeToDom(theme: KkTheme): void {
  const html = document.documentElement;
  const s = html.style;
  const c = theme.colors;
  const isLight = theme.mode === 'light';
  const onAccent = isBrightHex(c.accent) ? '#000000' : '#ffffff';

  html.classList.toggle('dark', !isLight);

  // KetikKilat semantic tokens
  s.setProperty('--kk-bg', c.background);
  s.setProperty('--kk-elev', c.bgElev);
  s.setProperty('--kk-surface', c.surface);
  s.setProperty('--kk-text', c.textUi);
  s.setProperty('--kk-sub', c.text);
  s.setProperty('--kk-ok', c.textTyped);
  s.setProperty('--kk-error', c.textError);
  s.setProperty('--kk-caret', c.caret);
  s.setProperty('--kk-accent', c.accent);
  s.setProperty('--kk-on-accent', onAccent);
  s.setProperty('--kk-border', isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)');

  // Konsta UI v5.6 iOS 26 Native Variables (Primary + Surfaces + Liquid Glass)
  s.setProperty('--k-color-primary', c.accent);
  s.setProperty('--color-primary', c.accent);
  s.setProperty('--k-color-ios-primary', c.accent);
  s.setProperty('--color-ios-primary', c.accent);
  s.setProperty('--color-ios-primary-tint', adjustHex(c.accent, 22));
  s.setProperty('--color-ios-primary-shade', adjustHex(c.accent, -20));

  if (isLight) {
    s.setProperty('--color-ios-light-surface', c.background);
    s.setProperty('--color-ios-light-surface-1', c.bgElev);
    s.setProperty('--color-ios-light-surface-1-shade', c.surface);
    s.setProperty('--color-ios-light-surface-1-tint', '#ffffff');
    s.setProperty('--color-ios-light-surface-2', c.surface);
    s.setProperty('--color-ios-light-surface-3', c.bgElev);
    s.setProperty('--color-ios-light-surface-variant', c.surface);
    s.setProperty('--color-ios-light-glass', hexToRgba(c.bgElev, 0.68));
  } else {
    s.setProperty('--color-ios-dark-surface', c.background);
    s.setProperty('--color-ios-dark-surface-1', c.bgElev);
    s.setProperty('--color-ios-dark-surface-1-shade', adjustHex(c.background, -4));
    s.setProperty('--color-ios-dark-surface-1-tint', adjustHex(c.surface, 18));
    s.setProperty('--color-ios-dark-surface-2', adjustHex(c.background, 6));
    s.setProperty('--color-ios-dark-surface-3', c.bgElev);
    s.setProperty('--color-ios-dark-surface-variant', c.surface);
    s.setProperty('--color-ios-dark-glass', hexToRgba(c.surface, 0.52));
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', c.background);

  try {
    localStorage.setItem('kk_boot_theme_v2', JSON.stringify(theme));
  } catch {}
}

export function exportToKkTemaString(theme: KkTheme): string {
  return JSON.stringify(
    {
      format: 'kktema',
      version: 1,
      id: theme.id,
      name: theme.name,
      category: theme.category,
      mode: theme.mode,
      colors: theme.colors
    },
    null,
    2
  );
}

export function parseKkTemaString(raw: string): KkTheme {
  const p = JSON.parse(raw);
  if (p && p.colors && p.colors.background) {
    const bg = p.colors.background;
    const mode: 'light' | 'dark' = p.mode === 'light' || isBrightHex(bg) ? 'light' : 'dark';
    const accent = p.colors.accent || p.colors.caret || '#f59e0b';
    return {
      id: `custom-${Date.now().toString(36)}`,
      name: String(p.name || 'Tema Impor'),
      category: 'Kustom Saya',
      mode,
      isCustom: true,
      colors: {
        background: bg,
        bgElev: p.colors.bgElev || adjustHex(bg, mode === 'light' ? 10 : 10),
        surface: p.colors.surface || adjustHex(bg, mode === 'light' ? -12 : 20),
        textUi: p.colors.textUi || (mode === 'light' ? '#0f172a' : '#f1f5f9'),
        text: p.colors.text || '#64748b',
        textTyped: p.colors.textTyped || (mode === 'light' ? '#0f172a' : '#f8fafc'),
        textError: p.colors.textError || '#f43f5e',
        caret: p.colors.caret || accent,
        accent
      }
    };
  }
  if (p && p.vars && p.vars['--bg']) {
    const bg = p.vars['--bg'];
    const mode: 'light' | 'dark' = isBrightHex(bg) ? 'light' : 'dark';
    return {
      id: `custom-${Date.now().toString(36)}`,
      name: String(p.name || 'Tema Impor'),
      category: 'Kustom Saya',
      mode,
      isCustom: true,
      colors: {
        background: bg,
        bgElev: p.vars['--bg-elev'] || bg,
        surface: p.vars['--surface'] || bg,
        textUi: p.vars['--text'] || '#f1f5f9',
        text: p.vars['--sub'] || '#64748b',
        textTyped: p.vars['--ok'] || '#f8fafc',
        textError: p.vars['--error'] || '#f43f5e',
        caret: p.vars['--caret'] || p.vars['--accent'] || '#f59e0b',
        accent: p.vars['--accent'] || '#f59e0b'
      }
    };
  }
  throw new Error('Format file .kktema tidak dikenali');
}

// Pre-bakes resize (max 1920px) + optional blur ONCE onto a compressed WebP/JPEG data URL
// Eliminates live CSS `filter: blur()` compositor lag completely!
export function bakeWallpaperBitmap(file: File, blurPx = 0, maxEdge = 1920): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        const scale = maxEdge / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context unavailable'));
      if (blurPx > 0) {
        ctx.filter = `blur(${blurPx}px)`;
      }
      // Slightly overscan when blurred to avoid transparent edges
      const pad = blurPx * 2;
      ctx.drawImage(img, -pad, -pad, width + pad * 2, height + pad * 2);
      let out = canvas.toDataURL('image/webp', 0.82);
      if (!out.startsWith('data:image/webp')) {
        out = canvas.toDataURL('image/jpeg', 0.82);
      }
      resolve(out);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
