// KetikKilat — Full-Precision Responsive macOS 26 + iOS 26 Liquid Glass Shell (Konsta UI React v5.6.0)
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  App as KonstaApp,
  Chip,
  Glass,
  Link,
  ListItem,
  MenuList,
  MenuListItem,
  Navbar,
  Page,
  Progressbar,
  Segmented,
  SegmentedButton,
  Tabbar,
  TabbarLink,
  Toast,
  ToolbarPane
} from 'konsta/react';
import {
  BarChart3,
  BookOpen,
  Clock,
  FileEdit,
  Flame,
  GraduationCap,
  Keyboard,
  Palette,
  Pencil,
  SlidersHorizontal,
  Volume2,
  VolumeX
} from 'lucide-react';
import {
  DrillMode,
  generateWordsForSession,
  getTodayKey,
  KeyAggregateStat,
  LessonItem,
  SessionResult,
  soundSynth
} from './engine/core';
import type { ReadingTopic } from './data/topics';
import {
  applyThemeToDom,
  CORE_THEMES,
  KkTheme,
  loadExtendedThemeCatalog
} from './themes/apply';
import {
  addHistoryRecord,
  clearHistoryRecords,
  getHistoryRecords,
  idbDel,
  idbGet,
  idbSet,
  LessonProgress,
  loadCustomThemes,
  loadLessonProgressMap,
  loadPersonalBests,
  loadProgressProfile,
  loadUserPrefs,
  mergeAggregateKeyStats,
  ProgressProfile,
  recordLessonProgress,
  recordProgressSession,
  saveCustomThemes,
  savePersonalBest,
  saveUserPrefs,
  UserPrefs
} from './storage/db';
import { FingerKeyboard, FingerKeyboardHandle } from './components/FingerKeyboard';
import { TypingStage } from './components/TypingStage';
import { ResultCard } from './components/ResultCard';
import { ThemeStudioView } from './components/ThemeStudioView';
import { LessonsView, StatsView } from './components/StatsAndLessonsViews';
import { SettingsPopup } from './components/SettingsPopup';
import { TopicsPopup } from './components/TopicsPopup';
import { CustomSetupPopup, formatDurationCompact } from './components/CustomSetupPopup';

type MainTab = 'arena' | 'lessons' | 'themes' | 'stats';
type SegmentGroup = 'time' | 'words' | 'topics' | 'code' | 'extra';

// 5 clean Apple HIG segments: fits 320px–2560px with ZERO horizontal scroll & ZERO text clipping
const SEGMENT_GROUPS: Array<{ id: SegmentGroup; label: string }> = [
  { id: 'time', label: 'Waktu' },
  { id: 'words', label: 'Kata' },
  { id: 'topics', label: 'Bacaan' },
  { id: 'code', label: 'Kode' },
  { id: 'extra', label: 'Ekstra' }
];

const EXTRA_MODES: Array<{ id: DrillMode; label: string }> = [
  { id: 'daily', label: 'Harian' },
  { id: 'adaptive', label: 'Adaptif' },
  { id: 'lessons', label: '10 Jari' },
  { id: 'quote', label: 'Kutipan' },
  { id: 'zen', label: 'Zen' },
  { id: 'custom', label: 'Kustom' }
];

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];
const CODE_OPTIONS = ['typescript', 'rust', 'python', 'sql'];

const FONT_MAP: Record<UserPrefs['fontFamily'], string> = {
  mono: 'var(--kk-font-mono)',
  sans: 'var(--kk-font-ios)',
  serif: 'var(--kk-font-serif)'
};

const NAV_ITEMS: Array<{
  id: MainTab;
  label: string;
  title: string;
  shortcut: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
    { id: 'arena', label: 'Latihan', title: 'KetikKilat', shortcut: 'Alt 1', Icon: Keyboard },
    { id: 'lessons', label: 'Kurikulum', title: 'Kurikulum', shortcut: 'Alt 2', Icon: GraduationCap },
    { id: 'themes', label: 'Tema', title: 'Studio Tema', shortcut: 'Ctrl K', Icon: Palette },
    { id: 'stats', label: 'Statistik', title: 'Statistik', shortcut: 'Alt 4', Icon: BarChart3 }
  ];

const ACTIVE_CHIP_COLORS = {
  fillBgIos: 'bg-primary',
  fillTextIos: 'text-[var(--kk-on-accent)]'
};

export default function App() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [prefs, setPrefs] = useState<UserPrefs>(() => loadUserPrefs());
  const [activeTab, setActiveTab] = useState<MainTab>('arena');

  const [customThemes, setCustomThemes] = useState<KkTheme[]>([]);
  const [activeTheme, setActiveTheme] = useState<KkTheme>(() => {
    try {
      const cached = localStorage.getItem('kk_boot_theme_v2');
      if (cached) return JSON.parse(cached) as KkTheme;
    } catch { }
    return CORE_THEMES[0];
  });
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);

  const [pbs, setPbs] = useState<Record<string, number>>(() => loadPersonalBests());
  const [lessonProg, setLessonProg] = useState<Record<string, LessonProgress>>(() =>
    loadLessonProgressMap()
  );
  const [profile, setProfile] = useState<ProgressProfile>(() => loadProgressProfile(todayKey));
  const [history, setHistory] = useState<SessionResult[]>([]);
  const [keyStats, setKeyStats] = useState<Record<string, KeyAggregateStat>>({});

  const [sessionId, setSessionId] = useState(1);
  const [lastResult, setLastResult] = useState<{
    result: SessionResult;
    isNewPB: boolean;
    xpGained: number;
  } | null>(null);

  const [topicsList, setTopicsList] = useState<ReadingTopic[]>([]);
  const [topicCategories, setTopicCategories] = useState<string[]>(['Semua']);
  const [activeTopic, setActiveTopic] = useState<ReadingTopic | null>(null);
  const [topicsPopupOpen, setTopicsPopupOpen] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customPopupOpen, setCustomPopupOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number>(0);
  const keyboardRef = useRef<FingerKeyboardHandle>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const updatePrefs = useCallback((patch: Partial<UserPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveUserPrefs(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.style.setProperty('--kk-type-font', FONT_MAP[prefs.fontFamily] || FONT_MAP.mono);
    html.style.setProperty('--kk-type-size', `${prefs.fontSize}px`);
    html.dataset.perf = prefs.perfMode;
  }, [prefs.fontFamily, prefs.fontSize, prefs.perfMode]);

  useEffect(() => {
    applyThemeToDom(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    Promise.all([
      loadCustomThemes(),
      idbGet<string>('custom_bg_dataurl_v2'),
      idbGet<Record<string, KeyAggregateStat>>('key_agg_stats'),
      getHistoryRecords(150)
    ]).then(async ([cThemes, bgData, kAgg, hist]) => {
      setCustomThemes(cThemes);
      if (bgData) setWallpaperUrl(bgData);
      if (kAgg) setKeyStats(kAgg);
      setHistory(hist);

      const inCore = [...cThemes, ...CORE_THEMES].find((t) => t.id === prefs.themeId);
      if (inCore) {
        setActiveTheme(inCore);
      } else {
        const ext = await loadExtendedThemeCatalog();
        const found = ext.find((t) => t.id === prefs.themeId);
        if (found) setActiveTheme(found);
      }
    });
  }, [prefs.themeId]);

  useEffect(() => {
    const onResize = () => {
      if (!window.visualViewport) return;
      const kbOpen = window.visualViewport.height < window.innerHeight * 0.76;
      document.documentElement.classList.toggle('kk-kb-open', kbOpen);
    };
    window.visualViewport?.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSettingsOpen(false);
        setTopicsPopupOpen(false);
        setCustomPopupOpen(false);
        setActiveTab((prev) => (prev === 'themes' ? 'arena' : 'themes'));
      } else if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setSettingsOpen((o) => !o);
      } else if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const tabs: MainTab[] = ['arena', 'lessons', 'themes', 'stats'];
        setActiveTab(tabs[Number(e.key) - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.visualViewport?.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const ensureTopicsLoaded = useCallback(async (): Promise<ReadingTopic[]> => {
    if (topicsList.length > 0) return topicsList;
    const mod = await import('./data/topics');
    const all = mod.getAllReadingTopics();
    setTopicsList(all);
    setTopicCategories(mod.TOPIC_CATEGORIES);
    if (!activeTopic && all.length > 0) setActiveTopic(all[0]);
    return all;
  }, [activeTopic, topicsList]);

  useEffect(() => {
    if (prefs.mode === 'topics' && !activeTopic) {
      ensureTopicsLoaded().then((list) => {
        if (list.length > 0) setActiveTopic(list[0]);
      });
    }
  }, [activeTopic, ensureTopicsLoaded, prefs.mode]);

  const currentSession = useMemo(() => {
    return generateWordsForSession({
      mode: prefs.mode,
      subMode: prefs.subMode,
      lang: prefs.lang,
      punctuation: prefs.punctuation,
      numbers: prefs.numbers,
      lessonId: prefs.lessonId,
      customText: prefs.customText,
      keyStats,
      topicText: activeTopic?.text
    });
  }, [
    prefs.mode,
    prefs.subMode,
    prefs.lang,
    prefs.punctuation,
    prefs.numbers,
    prefs.lessonId,
    prefs.customText,
    keyStats,
    activeTopic,
    sessionId
  ]);

  const modeKey =
    prefs.mode === 'time'
      ? prefs.timerDirection === 'countdown'
        ? `time:${prefs.subMode}:${prefs.lang}`
        : `time:${prefs.timerDirection}:${prefs.lang}`
      : `${prefs.mode}:${prefs.subMode}:${prefs.timerDirection}:${prefs.timerDirection === 'countdown' ? prefs.customTimeSec : 0}:${prefs.lang}`;

  const modeLabel = useMemo(() => {
    const langCode = prefs.lang.toUpperCase();
    const dirSuffix =
      prefs.timerDirection === 'countup'
        ? 'Hitung Maju'
        : prefs.timerDirection === 'free'
        ? 'Bebas'
        : formatDurationCompact(prefs.customTimeSec);
    switch (prefs.mode) {
      case 'time':
        if (prefs.timerDirection === 'countup') return `Waktu · Hitung Maju · ${langCode}`;
        if (prefs.timerDirection === 'free') return `Waktu · Bebas · ${langCode}`;
        return `Waktu ${formatDurationCompact(Number(prefs.subMode) || 30)} · ${langCode}`;
      case 'words':
        return `${prefs.subMode} Kata · ${dirSuffix} · ${langCode}`;
      case 'lessons':
        return `Kurikulum ${prefs.lessonId} · ${dirSuffix}`;
      case 'adaptive':
        return `Adaptif · ${dirSuffix}`;
      case 'daily':
        return `Harian · ${dirSuffix}`;
      case 'topics':
        return `${activeTopic ? activeTopic.title : 'Bacaan'} · ${dirSuffix}`;
      case 'quote':
        return `Kutipan · ${dirSuffix} · ${langCode}`;
      case 'code':
        return `Kode ${String(prefs.subMode).toUpperCase()} · ${dirSuffix}`;
      case 'zen':
        return `Mode Zen · ${dirSuffix}`;
      case 'custom':
        return `Teks Kustom · ${dirSuffix}`;
    }
  }, [activeTopic, prefs.customTimeSec, prefs.lang, prefs.lessonId, prefs.mode, prefs.subMode, prefs.timerDirection]);

  const restartArena = useCallback(() => {
    setLastResult(null);
    setSessionId((n) => n + 1);
  }, []);

  const nextRandomPassage = useCallback(async () => {
    if (prefs.mode === 'topics') {
      const list = await ensureTopicsLoaded();
      if (list.length > 1) {
        const candidates = list.filter((t) => t.id !== activeTopic?.id);
        setActiveTopic(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    }
    setLastResult(null);
    setSessionId((n) => n + 1);
  }, [activeTopic?.id, ensureTopicsLoaded, prefs.mode]);

  const handleSessionComplete = useCallback(
    async (res: SessionResult) => {
      const isNewPB =
        res.reason !== 'hardcore' && res.wpm > 0 && savePersonalBest(res.modeKey, res.wpm);
      if (isNewPB) setPbs(loadPersonalBests());

      const prevXp = profile.xp;
      const nextProf =
        res.wpm > 0 ? recordProgressSession(todayKey, res.wpm, res.acc, res.elapsedSec) : profile;
      setProfile(nextProf);

      if (prefs.mode === 'lessons' && res.wpm > 0) {
        recordLessonProgress(prefs.lessonId, 28, res.wpm, res.acc);
        setLessonProg(loadLessonProgressMap());
      }

      setLastResult({
        result: res,
        isNewPB,
        xpGained: Math.max(0, nextProf.xp - prevXp)
      });

      await addHistoryRecord(res);
      const [updatedHist, mergedKeys] = await Promise.all([
        getHistoryRecords(150),
        mergeAggregateKeyStats(res.keyStats)
      ]);
      setHistory(updatedHist);
      setKeyStats(mergedKeys);
    },
    [prefs.lessonId, prefs.mode, profile, todayKey]
  );

  const selectMode = (mode: DrillMode) => {
    const patch: Partial<UserPrefs> = { mode };
    if (mode === 'time')
      patch.subMode = TIME_OPTIONS.includes(Number(prefs.subMode)) ? Number(prefs.subMode) : 30;
    else if (mode === 'words')
      patch.subMode = WORD_OPTIONS.includes(Number(prefs.subMode)) ? Number(prefs.subMode) : 25;
    else if (mode === 'code')
      patch.subMode = CODE_OPTIONS.includes(String(prefs.subMode)) ? prefs.subMode : 'typescript';
    else if (mode === 'lessons') patch.showKeyboard = true;
    else if (mode === 'zen') patch.timerDirection = 'free';
    else if (mode === 'topics') ensureTopicsLoaded();
    updatePrefs(patch);
    setLastResult(null);
    setSessionId((n) => n + 1);
  };

  const activeSegment: SegmentGroup =
    prefs.mode === 'time' || prefs.mode === 'words' || prefs.mode === 'topics' || prefs.mode === 'code'
      ? prefs.mode
      : 'extra';

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const dailyGoalPct = Math.min(1, profile.todayTests / Math.max(1, profile.dailyGoalTests));
  const arenaInputActive =
    activeTab === 'arena' && !settingsOpen && !topicsPopupOpen && !customPopupOpen && !lastResult;

  return (
    <KonstaApp
      theme="ios"
      dark={activeTheme.mode === 'dark'}
      iosHoverHighlight={prefs.perfMode !== 'ultra'}
      safeAreas
    >
      {/* Static GPU-contained ambient luminance layer */}
      <div className="kk-ambient-layer" aria-hidden="true">
        {wallpaperUrl && (
          <div className="kk-bg-wallpaper" style={{ backgroundImage: `url("${wallpaperUrl}")` }} />
        )}
        <div className="kk-bg-pattern" data-pattern={prefs.bgPattern} />
        {wallpaperUrl && (
          <div
            className="absolute inset-0"
            style={{ backgroundColor: `rgba(0, 0, 0, ${prefs.bgDim})` }}
          />
        )}
      </div>

      <div className="relative z-10 flex h-full w-full overflow-hidden">
        {/* macOS 26 Tahoe Floating Liquid Glass Sidebar (Desktop >= 1024px) */}
        <aside className="hidden lg:flex flex-col p-3.5 pr-0 w-[260px] shrink-0 kk-recede">
          <Glass
            highlight={false}
            className="flex flex-col justify-between h-full rounded-[28px] p-3 overflow-hidden"
          >
            <div>
              <div className="flex items-center gap-2.5 px-3 pt-2 pb-3">
                <span
                  className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center font-mono text-sm font-bold shadow-sm shrink-0"
                  style={{ color: 'var(--kk-on-accent)' }}
                >
                  K
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold tracking-tight truncate">KetikKilat</div>
                  <div className="text-[11px] opacity-60 truncate">{activeTheme.name}</div>
                </div>
              </div>

              <MenuList className="!my-1">
                {NAV_ITEMS.map(({ id, label, shortcut, Icon }) => (
                  <ListItem
                    key={id}
                    menuListItem
                    menuListItemActive={activeTab === id}
                    title={label}
                    subtitle={shortcut}
                    media={<Icon className="w-4 h-4" />}
                    colors={{
                      menuListItemActiveTextIos: 'text-primary dark:text-[var(--kk-on-accent)]'
                    }}
                    onClick={() => setActiveTab(id)}
                  />
                ))}
              </MenuList>
            </div>

            <div className="flex flex-col gap-2.5 px-2 pb-1">
              <div className="rounded-2xl p-3 bg-black/5 dark:bg-white/5">
                <div className="flex items-center justify-between text-[11px] font-medium mb-1.5 tabular-nums">
                  <span className="opacity-70">Target Harian</span>
                  <span>
                    {profile.todayTests}/{profile.dailyGoalTests}
                  </span>
                </div>
                <Progressbar progress={dailyGoalPct} />
                <div className="flex items-center justify-between text-[11px] opacity-60 mt-1.5 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    <span>{profile.streakDays} hari</span>
                  </span>
                  <span>{profile.xp} XP</span>
                </div>
              </div>

              <MenuList className="!my-0">
                <MenuListItem
                  title="Pengaturan"
                  subtitle="Ctrl ,"
                  media={<SlidersHorizontal className="w-4 h-4" />}
                  onClick={() => setSettingsOpen(true)}
                />
              </MenuList>
            </div>
          </Glass>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="relative flex-1 h-full min-w-0 overflow-hidden">
          <Page className="!bg-transparent">
            <Navbar
              className="kk-hide-on-kb kk-recede"
              leftClassName="lg:hidden"
              titleClassName="max-w-[160px] sm:max-w-[300px] truncate"
              subtitleClassName="max-w-[160px] sm:max-w-[300px] truncate"
              title={activeNavMeta.title}
              subtitle={activeTab === 'arena' ? modeLabel : activeTheme.name}
              left={
                <Link
                  iconOnly
                  component="button"
                  onClick={() => setActiveTab(activeTab === 'themes' ? 'arena' : 'themes')}
                  aria-label="Studio Tema"
                >
                  <Palette className="w-5 h-5" />
                </Link>
              }
              right={
                <>
                  <Link
                    iconOnly
                    component="button"
                    onClick={() => {
                      const next = !prefs.soundEnabled;
                      updatePrefs({ soundEnabled: next });
                      if (next) soundSynth.playKey(true, prefs.soundProfile, prefs.soundVolume);
                    }}
                    aria-label="Suara Ketikan"
                  >
                    {prefs.soundEnabled ? (
                      <Volume2 className="w-5 h-5 text-primary" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )}
                  </Link>
                  <Link
                    iconOnly
                    component="button"
                    onClick={() => updatePrefs({ showKeyboard: !prefs.showKeyboard })}
                    aria-label="Peta Sepuluh Jari"
                    className="hidden sm:inline-flex"
                  >
                    <Keyboard className={`w-5 h-5 ${prefs.showKeyboard ? 'text-primary' : ''}`} />
                  </Link>
                  <Link
                    iconOnly
                    component="button"
                    onClick={() => setSettingsOpen(true)}
                    aria-label="Pengaturan"
                  >
                    <SlidersHorizontal className="w-5 h-5" />
                  </Link>
                </>
              }
            />

            {activeTab === 'arena' && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-3 pb-32 lg:pb-12 flex flex-col gap-4">
                {/* 5-Segment Apple HIG Mode Control — Zero Scroll, Zero Clipping at 320px–4K */}
                <div className="kk-recede kk-hide-on-kb flex flex-col gap-2.5">
                  <Segmented strong rounded>
                    {SEGMENT_GROUPS.map((g) => (
                      <SegmentedButton
                        key={g.id}
                        active={activeSegment === g.id}
                        onClick={() => {
                          if (g.id === 'extra') {
                            selectMode(
                              activeSegment === 'extra' ? prefs.mode : 'daily'
                            );
                          } else {
                            selectMode(g.id);
                          }
                        }}
                      >
                        {g.label}
                      </SegmentedButton>
                    ))}
                  </Segmented>

                  {/* Contextual Sub-Options & Modifiers */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {prefs.mode === 'time' && (
                        <>
                          {TIME_OPTIONS.map((sec) => {
                            const active =
                              prefs.timerDirection === 'countdown' && Number(prefs.subMode) === sec;
                            return (
                              <Chip
                                key={sec}
                                outline={!active}
                                onClick={() => {
                                  updatePrefs({ timerDirection: 'countdown', subMode: sec });
                                  restartArena();
                                }}
                                className="cursor-pointer tabular-nums"
                                colors={active ? ACTIVE_CHIP_COLORS : undefined}
                              >
                                {formatDurationCompact(sec)}
                              </Chip>
                            );
                          })}
                          <Chip
                            outline={prefs.timerDirection !== 'countup'}
                            onClick={() => {
                              updatePrefs({ timerDirection: 'countup' });
                              restartArena();
                            }}
                            className="cursor-pointer"
                            colors={prefs.timerDirection === 'countup' ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            Hitung Maju
                          </Chip>
                          <Chip
                            outline={prefs.timerDirection !== 'free'}
                            onClick={() => {
                              updatePrefs({ timerDirection: 'free' });
                              restartArena();
                            }}
                            className="cursor-pointer"
                            colors={prefs.timerDirection === 'free' ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            Bebas
                          </Chip>
                          {(() => {
                            const cur = Number(prefs.subMode) || 30;
                            const isCustomCountdown =
                              prefs.timerDirection === 'countdown' && !TIME_OPTIONS.includes(cur);
                            return (
                              <Chip
                                outline={!isCustomCountdown}
                                onClick={() => setCustomPopupOpen(true)}
                                className="cursor-pointer tabular-nums"
                                colors={isCustomCountdown ? ACTIVE_CHIP_COLORS : undefined}
                              >
                                <span className="inline-flex items-center gap-1">
                                  <Pencil className="w-3 h-3" />
                                  <span>
                                    {isCustomCountdown
                                      ? `Edit (${formatDurationCompact(cur)})`
                                      : 'Edit Waktu'}
                                  </span>
                                </span>
                              </Chip>
                            );
                          })()}
                        </>
                      )}

                      {prefs.mode === 'words' && (
                        <>
                          {WORD_OPTIONS.map((cnt) => {
                            const active = Number(prefs.subMode) === cnt;
                            return (
                              <Chip
                                key={cnt}
                                outline={!active}
                                onClick={() => {
                                  updatePrefs({ subMode: cnt });
                                  restartArena();
                                }}
                                className="cursor-pointer tabular-nums"
                                colors={active ? ACTIVE_CHIP_COLORS : undefined}
                              >
                                {cnt} kata
                              </Chip>
                            );
                          })}
                          {!WORD_OPTIONS.includes(Number(prefs.subMode)) && (
                            <Chip
                              onClick={() => setCustomPopupOpen(true)}
                              className="cursor-pointer tabular-nums"
                              colors={ACTIVE_CHIP_COLORS}
                            >
                              {prefs.subMode} kata
                            </Chip>
                          )}
                        </>
                      )}

                      {prefs.mode === 'code' &&
                        CODE_OPTIONS.map((lang) => {
                          const active = prefs.subMode === lang;
                          return (
                            <Chip
                              key={lang}
                              outline={!active}
                              onClick={() => {
                                updatePrefs({ subMode: lang });
                                restartArena();
                              }}
                              className="cursor-pointer font-mono"
                              colors={active ? ACTIVE_CHIP_COLORS : undefined}
                            >
                              {lang}
                            </Chip>
                          );
                        })}

                      {prefs.mode === 'topics' && (
                        <Chip
                          onClick={async () => {
                            await ensureTopicsLoaded();
                            setTopicsPopupOpen(true);
                          }}
                          className="cursor-pointer max-w-[260px] sm:max-w-[380px]"
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="truncate">
                              {activeTopic ? activeTopic.title : 'Pilih dari 110 Topik Bacaan'}
                            </span>
                          </span>
                        </Chip>
                      )}

                      {activeSegment === 'extra' &&
                        EXTRA_MODES.map((em) => {
                          const active = prefs.mode === em.id;
                          return (
                            <Chip
                              key={em.id}
                              outline={!active}
                              onClick={() => selectMode(em.id)}
                              className="cursor-pointer"
                              colors={active ? ACTIVE_CHIP_COLORS : undefined}
                            >
                              {em.label}
                            </Chip>
                          );
                        })}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(prefs.mode === 'time' || prefs.mode === 'words' || prefs.mode === 'quote') && (
                        <Chip
                          outline
                          onClick={() => {
                            updatePrefs({ lang: prefs.lang === 'id' ? 'en' : 'id' });
                            restartArena();
                          }}
                          className="cursor-pointer"
                        >
                          {prefs.lang === 'id' ? 'ID' : 'EN'}
                        </Chip>
                      )}

                      {(prefs.mode === 'time' || prefs.mode === 'words') && (
                        <>
                          <Chip
                            outline={!prefs.punctuation}
                            onClick={() => {
                              updatePrefs({ punctuation: !prefs.punctuation });
                              restartArena();
                            }}
                            className="cursor-pointer"
                            colors={prefs.punctuation ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            Tanda Baca
                          </Chip>
                          <Chip
                            outline={!prefs.numbers}
                            onClick={() => {
                              updatePrefs({ numbers: !prefs.numbers });
                              restartArena();
                            }}
                            className="cursor-pointer"
                            colors={prefs.numbers ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            Angka
                          </Chip>
                        </>
                      )}

                      <Chip
                        outline={!prefs.hardcore}
                        onClick={() => {
                          updatePrefs({ hardcore: !prefs.hardcore });
                          restartArena();
                        }}
                        className="cursor-pointer"
                        colors={
                          prefs.hardcore
                            ? { fillBgIos: 'bg-red-500', fillTextIos: 'text-white' }
                            : undefined
                        }
                      >
                        Hardcore
                      </Chip>
                    </div>
                  </div>

                  {/* Universal Timer Bar: Lengkap di Kata, Bacaan, Kode & seluruh Ekstra (termasuk Zen) */}
                  {prefs.mode !== 'time' && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      {prefs.mode === 'custom' && (
                        <Chip
                          onClick={() => setCustomPopupOpen(true)}
                          className="cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <FileEdit className="w-3.5 h-3.5 text-primary" />
                            <span>Edit Teks</span>
                          </span>
                        </Chip>
                      )}

                      {TIME_OPTIONS.map((sec) => {
                        const active =
                          prefs.timerDirection === 'countdown' && prefs.customTimeSec === sec;
                        return (
                          <Chip
                            key={`u-${sec}`}
                            outline={!active}
                            onClick={() => {
                              updatePrefs({ timerDirection: 'countdown', customTimeSec: sec });
                              restartArena();
                            }}
                            className="cursor-pointer tabular-nums"
                            colors={active ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            {formatDurationCompact(sec)}
                          </Chip>
                        );
                      })}

                      <Chip
                        outline={prefs.timerDirection !== 'countup'}
                        onClick={() => {
                          updatePrefs({ timerDirection: 'countup' });
                          restartArena();
                        }}
                        className="cursor-pointer"
                        colors={prefs.timerDirection === 'countup' ? ACTIVE_CHIP_COLORS : undefined}
                      >
                        Hitung Maju
                      </Chip>

                      <Chip
                        outline={prefs.timerDirection !== 'free'}
                        onClick={() => {
                          updatePrefs({ timerDirection: 'free' });
                          restartArena();
                        }}
                        className="cursor-pointer"
                        colors={prefs.timerDirection === 'free' ? ACTIVE_CHIP_COLORS : undefined}
                      >
                        Bebas
                      </Chip>

                      {(() => {
                        const isCustomDur =
                          prefs.timerDirection === 'countdown' &&
                          !TIME_OPTIONS.includes(prefs.customTimeSec);
                        return (
                          <Chip
                            outline={!isCustomDur}
                            onClick={() => setCustomPopupOpen(true)}
                            className="cursor-pointer tabular-nums"
                            colors={isCustomDur ? ACTIVE_CHIP_COLORS : undefined}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>
                                {isCustomDur
                                  ? `Edit (${formatDurationCompact(prefs.customTimeSec)})`
                                  : 'Edit Waktu'}
                              </span>
                            </span>
                          </Chip>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {lastResult ? (
                  <ResultCard
                    result={lastResult.result}
                    isNewPB={lastResult.isNewPB}
                    targetWpm={prefs.targetWpm}
                    xpGained={lastResult.xpGained}
                    streakDays={profile.streakDays}
                    onRestart={restartArena}
                    onNewText={nextRandomPassage}
                    onDrillWeakKeys={() => selectMode('adaptive')}
                  />
                ) : (
                  <TypingStage
                    isActive={arenaInputActive}
                    sessionId={sessionId}
                    words={currentSession.words}
                    subtitle={currentSession.subtitle}
                    modeKey={modeKey}
                    modeLabel={modeLabel}
                    personalBest={pbs[modeKey] || 0}
                    prefs={prefs}
                    keyboardRef={keyboardRef}
                    onEditTime={() => setCustomPopupOpen(true)}
                    onComplete={handleSessionComplete}
                    onRequestRestart={restartArena}
                    onRequestNewText={nextRandomPassage}
                    onNeedMoreWords={() => {
                      let nextTopicText = activeTopic?.text;
                      if (prefs.mode === 'topics' && topicsList.length > 1) {
                        const candidates = topicsList.filter((t) => t.id !== activeTopic?.id);
                        const next = candidates[Math.floor(Math.random() * candidates.length)];
                        if (next) nextTopicText = next.text;
                      }
                      return generateWordsForSession({
                        mode: prefs.mode,
                        subMode: prefs.subMode,
                        lang: prefs.lang,
                        punctuation: prefs.punctuation,
                        numbers: prefs.numbers,
                        lessonId: prefs.lessonId,
                        customText: prefs.customText,
                        keyStats,
                        topicText: nextTopicText
                      }).words;
                    }}
                  />
                )}

                {prefs.showKeyboard && !lastResult && <FingerKeyboard ref={keyboardRef} />}
              </div>
            )}

            {activeTab === 'lessons' && (
              <LessonsView
                activeLessonId={prefs.lessonId}
                progressMap={lessonProg}
                onStartLesson={(lesson: LessonItem) => {
                  updatePrefs({ mode: 'lessons', lessonId: lesson.id, showKeyboard: true });
                  setActiveTab('arena');
                  restartArena();
                }}
              />
            )}

            {activeTab === 'themes' && (
              <ThemeStudioView
                activeTheme={activeTheme}
                coreThemes={CORE_THEMES}
                customThemes={customThemes}
                prefs={prefs}
                hasWallpaper={!!wallpaperUrl}
                onSelectTheme={(t) => {
                  setActiveTheme(t);
                  updatePrefs({ themeId: t.id });
                }}
                onSaveCustomThemes={(nextList, applied) => {
                  setCustomThemes(nextList);
                  saveCustomThemes(nextList);
                  if (applied) {
                    setActiveTheme(applied);
                    updatePrefs({ themeId: applied.id });
                  }
                }}
                onUpdatePrefs={updatePrefs}
                onSaveWallpaper={(dataUrl) => {
                  setWallpaperUrl(dataUrl);
                  if (dataUrl) idbSet('custom_bg_dataurl_v2', dataUrl);
                  else idbDel('custom_bg_dataurl_v2');
                }}
                onNotify={notify}
              />
            )}

            {activeTab === 'stats' && (
              <StatsView
                history={history}
                keyStats={keyStats}
                profile={profile}
                onExportCsv={() => {
                  const rows = ['waktu,mode,wpm,raw,akurasi,konsistensi'].concat(
                    history.map(
                      (h) =>
                        `${new Date(h.ts).toISOString()},"${h.modeLabel}",${h.wpm},${h.raw},${h.acc},${h.consistency}`
                    )
                  );
                  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'ketikkilat-riwayat.csv';
                  a.click();
                  notify('Riwayat CSV diunduh');
                }}
                onExportBackup={() => {
                  const payload = {
                    product: 'KetikKilat',
                    exportedAt: new Date().toISOString(),
                    prefs,
                    pbs,
                    profile,
                    keyStats,
                    customThemes,
                    history
                  };
                  const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: 'application/json'
                  });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'ketikkilat-cadangan.json';
                  a.click();
                  notify('Cadangan JSON diunduh');
                }}
                onImportBackup={async (file) => {
                  try {
                    const parsed = JSON.parse(await file.text());
                    if (parsed.prefs) updatePrefs(parsed.prefs);
                    if (parsed.keyStats) {
                      await idbSet('key_agg_stats', parsed.keyStats);
                      setKeyStats(parsed.keyStats);
                    }
                    if (Array.isArray(parsed.customThemes)) {
                      await saveCustomThemes(parsed.customThemes);
                      setCustomThemes(parsed.customThemes);
                    }
                    notify('Cadangan berhasil dipulihkan');
                  } catch {
                    notify('Berkas cadangan tidak valid');
                  }
                }}
                onClearHistory={async () => {
                  await clearHistoryRecords();
                  setHistory([]);
                  notify('Riwayat latihan dihapus');
                }}
              />
            )}

            {/* Authentic iOS 26 Floating Liquid Glass Tabbar (Mobile & Tablet < 1024px) */}
            <Tabbar labels icons className="lg:hidden left-0 bottom-0 fixed kk-hide-on-kb kk-recede">
              <ToolbarPane>
                {NAV_ITEMS.map(({ id, label, Icon }) => (
                  <TabbarLink
                    key={id}
                    active={activeTab === id}
                    onClick={() => setActiveTab(id)}
                    icon={<Icon className="w-6 h-6" />}
                    label={label}
                  />
                ))}
              </ToolbarPane>
            </Tabbar>
          </Page>
        </div>
      </div>

      <SettingsPopup
        opened={settingsOpen}
        prefs={prefs}
        onClose={() => setSettingsOpen(false)}
        onUpdatePrefs={updatePrefs}
        onRestart={restartArena}
        onApplyCustomText={() => {
          updatePrefs({ mode: 'custom' });
          setSettingsOpen(false);
          restartArena();
        }}
      />

      <TopicsPopup
        opened={topicsPopupOpen}
        topics={topicsList}
        categories={topicCategories}
        onClose={() => setTopicsPopupOpen(false)}
        onSelectTopic={(topic) => {
          setActiveTopic(topic);
          updatePrefs({ mode: 'topics' });
          setTopicsPopupOpen(false);
          setLastResult(null);
          setSessionId((n) => n + 1);
        }}
      />

      <CustomSetupPopup
        opened={customPopupOpen}
        activeMode={prefs.mode}
        subMode={prefs.subMode}
        timerDirection={prefs.timerDirection}
        customTimeSec={
          prefs.mode === 'time' ? Number(prefs.subMode) || prefs.customTimeSec : prefs.customTimeSec
        }
        targetWpm={prefs.targetWpm}
        customText={prefs.customText}
        onClose={() => setCustomPopupOpen(false)}
        onApply={({ timerDirection, customTimeSec, targetWpm, customText, customWordsCount }) => {
          const patch: Partial<UserPrefs> = {
            timerDirection,
            customTimeSec,
            targetWpm,
            customText
          };
          if (prefs.mode === 'time') {
            patch.subMode = customTimeSec;
          } else if (prefs.mode === 'words' && customWordsCount) {
            patch.subMode = customWordsCount;
          }
          updatePrefs(patch);
          setCustomPopupOpen(false);
          restartArena();
          notify(
            timerDirection === 'countup'
              ? 'Mode Hitung Maju aktif'
              : timerDirection === 'free'
              ? 'Mode Bebas Waktu aktif'
              : `Hitung mundur ${formatDurationCompact(customTimeSec)} aktif`
          );
        }}
      />

      <Toast position="center" opened={!!toastMsg} className="!bottom-24 lg:!bottom-6">
        <div className="text-xs font-medium">{toastMsg}</div>
      </Toast>
    </KonstaApp>
  );
}
