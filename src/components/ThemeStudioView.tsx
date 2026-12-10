import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Actions,
  ActionsButton,
  ActionsGroup,
  ActionsLabel,
  Badge,
  Block,
  BlockFooter,
  BlockTitle,
  Button,
  Card,
  Chip,
  List,
  ListButton,
  ListInput,
  ListItem,
  Range,
  Searchbar,
  Segmented,
  SegmentedButton
} from 'konsta/react';
import { Check, MoreHorizontal, Shuffle, Star, Trash2 } from 'lucide-react';
import {
  applyThemeToDom,
  bakeWallpaperBitmap,
  BgPatternId,
  exportToKkTemaString,
  getContrastRatio,
  isBrightHex,
  KkTheme,
  loadExtendedThemeCatalog,
  parseKkTemaString,
  ThemePalette
} from '../themes/apply';
import type { UserPrefs } from '../storage/db';

interface ThemeStudioViewProps {
  activeTheme: KkTheme;
  coreThemes: KkTheme[];
  customThemes: KkTheme[];
  prefs: UserPrefs;
  hasWallpaper: boolean;
  onSelectTheme: (theme: KkTheme) => void;
  onSaveCustomThemes: (next: KkTheme[], applyTheme?: KkTheme) => void;
  onUpdatePrefs: (patch: Partial<UserPrefs>) => void;
  onSaveWallpaper: (dataUrl: string | null) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES = [
  'Semua',
  'Favorit',
  'Nusantara',
  'Studio Dark',
  'Light & Paper',
  'Coding IDE',
  'Neon & Cyber',
  'Luxury',
  'Pastel & Cozy',
  'Nature & Earth',
  'Retro & Terminal',
  'Coffee & Warm',
  'Aurora & Jewel',
  'Aksesibilitas & Musiman',
  'Kustom Saya'
];

const PATTERNS: Array<{ id: BgPatternId; label: string }> = [
  { id: 'none', label: 'Polos iOS' },
  { id: 'aurora', label: 'Sorot Halus' },
  { id: 'grid', label: 'Grid Presisi' },
  { id: 'dots', label: 'Titik Matriks' },
  { id: 'batik', label: 'Kawung Vektor' }
];

const FAV_STORAGE_KEY = 'kk_fav_themes_v1';

export function ThemeStudioView({
  activeTheme,
  coreThemes,
  customThemes,
  prefs,
  hasWallpaper,
  onSelectTheme,
  onSaveCustomThemes,
  onUpdatePrefs,
  onSaveWallpaper,
  onNotify
}: ThemeStudioViewProps) {
  const [subTab, setSubTab] = useState<'gallery' | 'editor' | 'background'>('gallery');
  const [catalog, setCatalog] = useState<KkTheme[]>(coreThemes);
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(32);
  const [actionsOpened, setActionsOpened] = useState(false);

  const [favIds, setFavIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [draftName, setDraftName] = useState('Tema iOS Kustom');
  const [draftColors, setDraftColors] = useState<ThemePalette>(activeTheme.colors);
  const [wallpaperBlurBake, setWallpaperBlurBake] = useState(0);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const kktemaInputRef = useRef<HTMLInputElement>(null);
  const wallpaperInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    loadExtendedThemeCatalog().then((full) => {
      if (alive && full.length > 0) {
        const coreIds = new Set(coreThemes.map((t) => t.id));
        const merged = [
          ...coreThemes,
          ...full.filter((t) => !coreIds.has(t.id))
        ];
        setCatalog(merged);
      }
    });
    return () => {
      alive = false;
    };
  }, [coreThemes]);

  const allThemes = useMemo(() => [...customThemes, ...catalog], [customThemes, catalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allThemes.filter((t) => {
      if (selectedCat === 'Favorit' && !favIds.includes(t.id)) return false;
      if (selectedCat === 'Kustom Saya' && !t.isCustom) return false;
      if (
        selectedCat !== 'Semua' &&
        selectedCat !== 'Favorit' &&
        selectedCat !== 'Kustom Saya' &&
        t.category !== selectedCat
      ) {
        return false;
      }
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allThemes, favIds, query, selectedCat]);

  useEffect(() => {
    setVisibleLimit(32);
  }, [selectedCat, query]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || subTab !== 'gallery') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => Math.min(filtered.length, prev + 32));
        }
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length, subTab]);

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = favIds.includes(id) ? favIds.filter((x) => x !== id) : [...favIds, id];
    setFavIds(next);
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const wcagTyped = getContrastRatio(draftColors.textTyped, draftColors.bgElev);
  const wcagSub = getContrastRatio(draftColors.text, draftColors.bgElev);

  const updateDraftColor = (key: keyof ThemePalette, value: string) => {
    const next = { ...draftColors, [key]: value };
    if (key === 'accent') next.caret = value;
    setDraftColors(next);
    applyThemeToDom({
      id: 'preview-draft',
      name: draftName,
      category: 'Kustom Saya',
      mode: isBrightHex(next.background) ? 'light' : 'dark',
      isCustom: true,
      colors: next
    });
  };

  const handleSaveCustom = () => {
    const mode = isBrightHex(draftColors.background) ? 'light' : 'dark';
    const created: KkTheme = {
      id: `custom-${Date.now().toString(36)}`,
      name: draftName.trim() || 'Tema Kustom',
      category: 'Kustom Saya',
      mode,
      isCustom: true,
      colors: draftColors
    };
    const nextList = [created, ...customThemes.filter((x) => x.name !== created.name)];
    onSaveCustomThemes(nextList, created);
    onNotify(`Tema "${created.name}" disimpan`);
  };

  const handleDownloadKkTema = () => {
    const mode = isBrightHex(draftColors.background) ? 'light' : 'dark';
    const temp: KkTheme = {
      id: `custom-${Date.now().toString(36)}`,
      name: draftName.trim() || 'Tema Kustom',
      category: 'Kustom Saya',
      mode,
      isCustom: true,
      colors: draftColors
    };
    const blob = new Blob([exportToKkTemaString(temp)], { type: 'application/json;charset=utf-8' });
    const slug = temp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tema';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${slug}.kktema`;
    a.click();
    setActionsOpened(false);
    onNotify(`File ${slug}.kktema diunduh`);
  };

  const handleCopyJson = async () => {
    const mode = isBrightHex(draftColors.background) ? 'light' : 'dark';
    const temp: KkTheme = {
      id: `custom-${Date.now().toString(36)}`,
      name: draftName.trim() || 'Tema Kustom',
      category: 'Kustom Saya',
      mode,
      isCustom: true,
      colors: draftColors
    };
    await navigator.clipboard?.writeText(exportToKkTemaString(temp));
    setActionsOpened(false);
    onNotify('JSON .kktema disalin ke clipboard');
  };

  const handleImportKkTemaFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = parseKkTemaString(await file.text());
      const nextList = [parsed, ...customThemes];
      onSaveCustomThemes(nextList, parsed);
      setDraftName(parsed.name);
      setDraftColors(parsed.colors);
      onNotify(`Tema "${parsed.name}" dimuat`);
    } catch {
      onNotify('Format file .kktema tidak valid');
    }
    e.target.value = '';
  };

  const handleWallpaperUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const baked = await bakeWallpaperBitmap(file, wallpaperBlurBake, 1920);
      const kb = Math.round((baked.length * 3) / 4 / 1024);
      onSaveWallpaper(baked);
      onNotify(`Gambar latar dioptimasi (${kb} KB)`);
    } catch {
      onNotify('Gagal memproses gambar latar');
    }
    e.target.value = '';
  };

  const colorFields: Array<[keyof ThemePalette, string]> = [
    ['background', 'Latar Utama iOS'],
    ['bgElev', 'Permukaan Kartu'],
    ['surface', 'Kontrol & Kapsul'],
    ['textUi', 'Teks Antarmuka'],
    ['text', 'Huruf Belum Diketik'],
    ['textTyped', 'Huruf Benar'],
    ['textError', 'Huruf Salah'],
    ['accent', 'Warna Aksen & Kursor']
  ];

  return (
    <div className="max-w-5xl mx-auto pb-32 lg:pb-12">
      <Block className="!my-3">
        <Segmented strong rounded>
          <SegmentedButton active={subTab === 'gallery'} onClick={() => setSubTab('gallery')}>
            Galeri ({allThemes.length})
          </SegmentedButton>
          <SegmentedButton
            active={subTab === 'editor'}
            onClick={() => {
              setDraftColors(activeTheme.colors);
              setSubTab('editor');
            }}
          >
            Editor .kktema
          </SegmentedButton>
          <SegmentedButton active={subTab === 'background'} onClick={() => setSubTab('background')}>
            Latar & Pola
          </SegmentedButton>
        </Segmented>
      </Block>

      {subTab === 'gallery' && (
        <>
          <Block className="!my-2 flex flex-col gap-3">
            <Searchbar
              placeholder="Cari tema (iOS, Batik, Raja Ampat, Tokyo Night, WCAG...)"
              value={query}
              onInput={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
              disableButton
              disableButtonLabel="Batal"
            />

            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 flex-1 min-w-0">
                {CATEGORIES.map((cat) => {
                  const isAct = selectedCat === cat;
                  return (
                    <Chip
                      key={cat}
                      outline={!isAct}
                      onClick={() => setSelectedCat(cat)}
                      className="cursor-pointer whitespace-nowrap shrink-0"
                      colors={
                        isAct
                          ? {
                              fillBgIos: 'bg-primary',
                              fillTextIos: 'text-[var(--kk-on-accent)]'
                            }
                          : undefined
                      }
                    >
                      {cat}
                    </Chip>
                  );
                })}
              </div>
              <Button
                rounded
                small
                tonal
                inline
                onClick={() => {
                  if (!filtered.length) return;
                  const pick = filtered[Math.floor(Math.random() * filtered.length)];
                  onSelectTheme(pick);
                  onNotify(`Tema ${pick.name} aktif`);
                }}
                className="gap-1.5 shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Acak</span>
              </Button>
            </div>
          </Block>

          <Block className="!my-2">
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
              onMouseLeave={() => applyThemeToDom(activeTheme)}
            >
              {filtered.slice(0, visibleLimit).map((t) => {
                const isSelected = t.id === activeTheme.id;
                const isFav = favIds.includes(t.id);
                const ratio = getContrastRatio(t.colors.textTyped, t.colors.bgElev);
                return (
                  <Card
                    key={t.id}
                    outlineIos
                    contentWrapPadding="p-3.5"
                    onMouseEnter={() => applyThemeToDom(t)}
                    onClick={() => onSelectTheme(t)}
                    className={`!mx-0 !my-0 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                      isSelected ? 'ring-2 ring-primary' : ''
                    }`}
                    style={{
                      backgroundColor: t.colors.bgElev,
                      color: t.colors.textUi
                    }}
                  >
                    <div className="flex flex-col justify-between min-h-[78px]">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{t.name}</div>
                          <div className="text-[11px] truncate opacity-70" style={{ color: t.colors.text }}>
                            {t.category} · {ratio}:1
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Favorit"
                          onClick={(e) => toggleFav(t.id, e)}
                          className="p-1 rounded opacity-75 hover:opacity-100 cursor-pointer"
                          style={{ color: isFav ? t.colors.accent : t.colors.text }}
                        >
                          <Star className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex gap-1.5">
                          {[t.colors.background, t.colors.accent, t.colors.textTyped, t.colors.textError].map(
                            (sw, idx) => (
                              <span
                                key={idx}
                                className="w-3.5 h-3.5 rounded-full border border-white/15"
                                style={{ backgroundColor: sw }}
                              />
                            )
                          )}
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5" style={{ color: t.colors.accent }} />}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
            <div ref={sentinelRef} className="h-6" />
          </Block>
        </>
      )}

      {subTab === 'editor' && (
        <>
          <BlockTitle className="flex items-center justify-between pr-4">
            <span>Identitas & Audit Kontras WCAG</span>
            <Badge
              colors={{
                bg: wcagTyped >= 4.5 ? 'bg-emerald-500/20' : 'bg-red-500/20',
                text: wcagTyped >= 4.5 ? 'text-emerald-400' : 'text-red-400'
              }}
            >
              {wcagTyped >= 7
                ? `WCAG AAA · ${wcagTyped}:1`
                : wcagTyped >= 4.5
                ? `WCAG AA · ${wcagTyped}:1`
                : `Rendah · ${wcagTyped}:1`}
            </Badge>
          </BlockTitle>

          <List strongIos insetIos outlineIos>
            <ListInput
              label="Nama Tema"
              type="text"
              placeholder="Masukkan nama tema"
              value={draftName}
              clearButton
              onClear={() => setDraftName('')}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraftName(e.target.value)}
            />
            {colorFields.map(([key, label]) => (
              <ListItem
                key={key}
                title={label}
                subtitle={`HEX ${draftColors[key].toUpperCase()}`}
                after={
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(draftColors[key]) ? draftColors[key] : '#000000'}
                    onChange={(e) => updateDraftColor(key, e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                  />
                }
              />
            ))}
          </List>
          <BlockFooter className="px-8">
            Rasio kontras huruf awal saat ini {wcagSub}:1 dan huruf diketik {wcagTyped}:1 (standar keterbacaan WCAG AA minimal 4.5:1).
          </BlockFooter>

          <List strongIos insetIos outlineIos>
            <ListButton onClick={handleSaveCustom}>Simpan & Terapkan Tema</ListButton>
            <ListButton onClick={() => setActionsOpened(true)}>
              <span className="inline-flex items-center gap-1.5">
                <MoreHorizontal className="w-4 h-4" />
                Ekspor atau Impor File .kktema
              </span>
            </ListButton>
          </List>

          <input
            ref={kktemaInputRef}
            type="file"
            accept=".kktema,.json,application/json"
            hidden
            onChange={handleImportKkTemaFile}
          />

          <Actions opened={actionsOpened} onBackdropClick={() => setActionsOpened(false)}>
            <ActionsGroup>
              <ActionsLabel>Format Tema Standar KetikKilat (.kktema)</ActionsLabel>
              <ActionsButton onClick={handleDownloadKkTema}>Unduh Berkas .kktema</ActionsButton>
              <ActionsButton onClick={handleCopyJson}>Salin JSON ke Clipboard</ActionsButton>
              <ActionsButton
                onClick={() => {
                  setActionsOpened(false);
                  kktemaInputRef.current?.click();
                }}
              >
                Impor Berkas .kktema dari Perangkat
              </ActionsButton>
            </ActionsGroup>
            <ActionsGroup>
              <ActionsButton bold onClick={() => setActionsOpened(false)}>
                Batal
              </ActionsButton>
            </ActionsGroup>
          </Actions>

          {customThemes.length > 0 && (
            <>
              <BlockTitle>Tema Kustom Tersimpan</BlockTitle>
              <List strongIos insetIos outlineIos>
                {customThemes.map((ct) => (
                  <ListItem
                    key={ct.id}
                    link
                    chevronIos={false}
                    title={ct.name}
                    subtitle={`${ct.mode === 'light' ? 'Mode Terang' : 'Mode Gelap'} · Kontras ${getContrastRatio(
                      ct.colors.textTyped,
                      ct.colors.bgElev
                    )}:1`}
                    onClick={() => onSelectTheme(ct)}
                    after={
                      <Button
                        rounded
                        small
                        clear
                        inline
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          onSaveCustomThemes(customThemes.filter((x) => x.id !== ct.id));
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    }
                  />
                ))}
              </List>
            </>
          )}
        </>
      )}

      {subTab === 'background' && (
        <>
          <BlockTitle>Pola Latar Prosedural (0 KB)</BlockTitle>
          <Block strongIos insetIos outlineIos className="!my-2">
            <div className="flex flex-wrap gap-2">
              {PATTERNS.map((p) => {
                const active = prefs.bgPattern === p.id;
                return (
                  <Chip
                    key={p.id}
                    outline={!active}
                    onClick={() => onUpdatePrefs({ bgPattern: p.id })}
                    className="cursor-pointer"
                    colors={
                      active
                        ? {
                            fillBgIos: 'bg-primary',
                            fillTextIos: 'text-[var(--kk-on-accent)]'
                          }
                        : undefined
                    }
                  >
                    {p.label}
                  </Chip>
                );
              })}
            </div>
          </Block>

          <BlockTitle>Gambar Latar Teroptimasi (Pre-Baked Bitmap)</BlockTitle>
          <List strongIos insetIos outlineIos>
            <ListItem
              title="Blur Saat Kompresi Gambar"
              after={<span className="tabular-nums text-xs">{wallpaperBlurBake} px</span>}
              innerChildren={
                <div className="mt-2">
                  <Range
                    min={0}
                    max={20}
                    step={1}
                    value={wallpaperBlurBake}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setWallpaperBlurBake(Number(e.target.value))
                    }
                  />
                </div>
              }
            />
            <ListItem
              title="Overlay Kontras Keterbacaan"
              after={<span className="tabular-nums text-xs">{Math.round(prefs.bgDim * 100)}%</span>}
              innerChildren={
                <div className="mt-2">
                  <Range
                    min={25}
                    max={92}
                    step={1}
                    value={Math.round(prefs.bgDim * 100)}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      onUpdatePrefs({ bgDim: Number(e.target.value) / 100 })
                    }
                  />
                </div>
              }
            />
            <ListButton onClick={() => wallpaperInputRef.current?.click()}>
              Pilih Foto dari Galeri Perangkat
            </ListButton>
            {hasWallpaper && (
              <ListButton
                colors={{ textIos: 'text-red-500' }}
                onClick={() => onSaveWallpaper(null)}
              >
                Hapus Gambar Latar
              </ListButton>
            )}
          </List>
          <BlockFooter className="px-8">
            Foto otomatis diubah ukurannya ke maksimal 1920px dan di-bake satu kali ke format WebP ringan sehingga tidak membebani GPU saat mengetik.
          </BlockFooter>
          <input
            ref={wallpaperInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleWallpaperUpload}
          />
        </>
      )}
    </div>
  );
}
