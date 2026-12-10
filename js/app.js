// KetikCepat Pro — Lightweight Boot Coordinator & Lazy Module Orchestrator
import { TypingEngine } from './engine/typing-engine.js';
import {
  loadPrefs, savePrefs, cacheBootTheme, loadPBs, savePB,
  idbGet, idbSet, addHistoryEntry
} from './modules/storage.js';

// Tiny inline starter bank for instant 0ms first render before lazy wordpacks load
const STARTER_ID = 'yang dan di ke dari untuk dengan pada ini itu atau dalam tidak akan juga kita bisa dapat harus ada sudah sedang masih lebih sangat semua hanya karena saat waktu hari baru cepat tepat lancar ringan fokus irama kata layar ketik tombol kerja buat rumah kota dunia cahaya warna garis ruang pagi siang malam kopi teh hujan langit bintang'.split(' ');
const STARTER_EN = 'the be to of and a in that have it for not on with he as you do at this but his by from they we say her or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other'.split(' ');

const SUB_MODES = {
  time: [15, 30, 60, 120, 300],
  words: [10, 25, 50, 100, 200],
  lessons: ['Kurikulum 10 Jari', 'L01', 'L03', 'L05', 'L07', 'L09', 'L12'],
  adaptive: ['Fokus Tombol Lemah'],
  daily: ['Hari Ini'],
  topics: ['Jelajahi 110+', 'Lirik & Lagu', 'Indonesia', 'Luar Negeri', 'Wisata', 'KRL & Transportasi', 'IT & Teknologi'],
  quote: ['pendek/acak'],
  code: ['javascript', 'python', 'php', 'sql', 'rust'],
  zen: ['bebas'],
  custom: ['edit']
};

function formatTimeHud(sec, padMinutes = false) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (padMinutes || s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }
  return String(s);
}

function formatDurationPill(sec) {
  const s = Number(sec) || 30;
  return s >= 60 && s % 60 === 0 ? `${s / 60}m` : `${s}s`;
}

const BATIK_KAWUNG_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='rgba(245,158,11,0.13)' stroke-width='1.2'%3E%3Ccircle cx='24' cy='24' r='22'/%3E%3Ccircle cx='0' cy='0' r='22'/%3E%3Ccircle cx='48' cy='0' r='22'/%3E%3Ccircle cx='0' cy='48' r='22'/%3E%3Ccircle cx='48' cy='48' r='22'/%3E%3Ccircle cx='24' cy='24' r='4'/%3E%3C/g%3E%3C/svg%3E")`;
const HEXAGON_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='42' height='36' viewBox='0 0 42 36'%3E%3Cpath d='M10.5 0L31.5 0L42 18L31.5 36L10.5 36L0 18Z' fill='none' stroke='rgba(148,163,184,0.11)' stroke-width='1'/%3E%3C/svg%3E")`;

const BG_PATTERNS_CSS = {
  none: 'none',
  aurora: 'radial-gradient(ellipse 80% 55% at 15% 10%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%), radial-gradient(ellipse 65% 50% at 85% 85%, color-mix(in srgb, var(--accent) 11%, transparent), transparent 65%)',
  dots: 'radial-gradient(color-mix(in srgb, var(--sub) 35%, transparent) 1px, transparent 1px)',
  grid: 'linear-gradient(to right, color-mix(in srgb, var(--sub) 14%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--sub) 14%, transparent) 1px, transparent 1px)',
  diagonal: 'repeating-linear-gradient(-45deg, transparent, transparent 14px, color-mix(in srgb, var(--sub) 8%, transparent) 14px, color-mix(in srgb, var(--sub) 8%, transparent) 15px)',
  radial: 'radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--accent) 15%, transparent) 0%, transparent 62%)',
  hexagon: HEXAGON_SVG,
  batik: BATIK_KAWUNG_SVG
};

const FONT_STACKS = {
  mono: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'SF Mono', Consolas, ui-monospace, monospace",
  sans: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Cambria', 'Times New Roman', serif"
};

let prefs = loadPrefs();
let pbs = loadPBs();
let deferredPrompt = null;
let modalsCssLoaded = !!window.__KC_PORTABLE;

// Lazy-loaded module caches
let wordpacksMod = null;
let topicsMod = null;
let lessonsMod = null;
let soundMod = null;
let keyboardVis = null;

const $ = (id) => document.getElementById(id);

const engine = new TypingEngine({
  viewport: $('words-viewport'),
  track: $('words-track'),
  caret: $('caret'),
  ghostCaret: $('ghost-caret'),
  input: $('typing-input'),
  card: $('typing-card'),
  onTick: updateHud,
  onProgress: updateHud,
  onNeedMoreWords: (count) => getMoreWordsForMode(count),
  onKey: (ok, ch) => {
    if (prefs.soundEnabled && soundMod) {
      soundMod.playKeySound(ok, prefs.soundProfile, prefs.soundVolume);
    }
    if (keyboardVis && prefs.showKeyboard) keyboardVis.flashKey(ch);
  },
  onNextChar: (ch) => {
    if (keyboardVis && prefs.showKeyboard) keyboardVis.setTarget(ch);
  },
  onComplete: handleTestComplete
});

engine.restartCallback = () => startNewTest();

// --- Lazy Loaders ---
function ensureModalsCss() {
  if (modalsCssLoaded) return Promise.resolve();
  modalsCssLoaded = true;
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = './css/modals.css';
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  });
}

async function getWordpacks() {
  if (!wordpacksMod) wordpacksMod = await import('./modules/wordpacks.js');
  return wordpacksMod;
}

async function getTopics() {
  if (!topicsMod) topicsMod = await import('./modules/topics-100.js');
  return topicsMod;
}

async function getLessons() {
  if (!lessonsMod) lessonsMod = await import('./modules/lessons.js');
  return lessonsMod;
}

async function ensureSound() {
  if (!soundMod) soundMod = await import('./modules/sound-engine.js');
  return soundMod;
}

// --- Boot & Visual Hydration ---
function init() {
  // Support direct mode/modal launch from index.html landing portal (?mode=code&open=themes)
  const params = new URLSearchParams(window.location.search);
  const qMode = params.get('mode');
  const qDir = params.get('dir');
  if (qDir === 'countdown' || qDir === 'countup' || qDir === 'free') {
    prefs.timerDirection = qDir;
  }
  const qTime = params.get('time');
  if (qTime) {
    const tSec = Math.max(5, Math.min(3600, Math.round(Number(qTime) || 60)));
    prefs.customTimeSec = tSec;
    if (prefs.mode === 'time') prefs.subMode = tSec;
  }
  if (qMode && SUB_MODES[qMode]) {
    prefs.mode = qMode;
    const qCat = params.get('cat');
    const qTopic = params.get('topic');
    if (qMode === 'topics') {
      if (qTopic) prefs.topicId = qTopic;
      if (qCat) {
        prefs.topicCat = qCat;
        prefs.subMode = SUB_MODES.topics.includes(qCat) ? qCat : 'Jelajahi 110+';
      } else {
        prefs.subMode = 'Jelajahi 110+';
      }
    } else if (qMode === 'time') {
      prefs.subMode = qTime ? prefs.customTimeSec : SUB_MODES.time[1];
    } else {
      prefs.subMode = SUB_MODES[qMode][0];
    }
    savePrefs(prefs);
  } else if (qDir || qTime) {
    savePrefs(prefs);
  }

  applyTypographyAndPrefs();
  applyBgVisuals();
  renderSubModes();
  syncToggleButtons();
  startNewTest(true);

  const qOpen = params.get('open');
  if (qOpen === 'themes') setTimeout(openThemeStudio, 60);
  else if (qOpen === 'lessons') setTimeout(openLessonsModal, 60);
  else if (qOpen === 'topics') setTimeout(() => openTopicsModal(), 60);
  else if (qOpen === 'customtime') setTimeout(() => openCustomDrillModal('time'), 60);
  else if (qOpen === 'stats') setTimeout(openStatsModal, 60);
  else if (qOpen === 'settings') setTimeout(openSettingsModal, 60);
  else if (qOpen === 'download') setTimeout(openDownloadHub, 60);

  // Hydrate saved theme name & custom background asynchronously without blocking FCP
  Promise.all([
    idbGet('custom_themes'),
    idbGet('custom_bg_dataurl'),
    import('./themes/catalog.js')
  ]).then(([customThemes, bgData, catalog]) => {
    const t = catalog.findThemeById(prefs.themeId, customThemes || []);
    applyThemeVars(t, false);
    if (bgData) applyBgVisuals(bgData);
  });

  // Pre-warm extended wordpacks during browser idle time
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 350));
  idle(() => { getWordpacks(); });

  // Register Service Worker for offline PWA (< 1 MB)
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Adaptive Quality Frame Budget Monitor (PRD 11.3.4 & AC-05: Auto-downgrade heavy FX if FPS drops)
  startAdaptiveQualityMonitor();

  // Adjust arena visibility when mobile virtual keyboard opens (PRD 9.4 & AC-12)
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      const kbOpen = window.visualViewport.height < window.innerHeight * 0.76;
      document.documentElement.classList.toggle('mobile-kb-open', kbOpen);
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  bindUIEvents();
}

function generateWordsSync(count = 60) {
  if (wordpacksMod) {
    return wordpacksMod.generateWords({
      lang: prefs.lang,
      count,
      punctuation: prefs.punctuation,
      numbers: prefs.numbers
    });
  }
  const bank = prefs.lang === 'en' ? STARTER_EN : STARTER_ID;
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(bank[Math.floor(Math.random() * bank.length)]);
  }
  return out;
}

async function buildWordsForCurrentMode(pickNewTopic = false) {
  const banner = $('topic-banner');
  if (prefs.mode === 'lessons') {
    const lm = await getLessons();
    const lid = (prefs.subMode && prefs.subMode.startsWith('L')) ? prefs.subMode : (prefs.lessonId || 'L01');
    prefs.lessonId = lid;
    const lesson = lm.getLessonById(lid);
    if (banner) {
      banner.hidden = false;
      $('topic-cat-tag').textContent = `🎓 ${lesson.level}`;
      $('topic-title-txt').textContent = `${lesson.title} (${lesson.keys})`;
    }
    if (!prefs.showKeyboard) {
      prefs.showKeyboard = false;
      toggleKeyboardDock();
    }
    return lesson.text.split(/\s+/).filter(Boolean);
  }
  if (prefs.mode === 'adaptive') {
    const [lm, keyAgg] = await Promise.all([getLessons(), idbGet('key_agg_stats')]);
    const res = lm.buildAdaptiveWords(keyAgg, 45);
    if (banner) {
      banner.hidden = false;
      $('topic-cat-tag').textContent = '🎯 ADAPTIF';
      $('topic-title-txt').textContent = res.weakKeys.length
        ? `Fokus Tombol Sering Salah: ${res.weakKeys.map((k) => k.toUpperCase()).join(', ')}`
        : 'Kalibrasi 10 Jari (Belum ada tombol lemah terdeteksi)';
    }
    return res.words;
  }
  if (prefs.mode === 'daily') {
    const lm = await getLessons();
    const dc = lm.getDailyChallenge();
    if (banner) {
      banner.hidden = false;
      $('topic-cat-tag').textContent = '📅 HARIAN';
      $('topic-title-txt').textContent = dc.title;
    }
    return dc.words;
  }
  if (prefs.mode === 'topics') {
    const tm = await getTopics();
    let topic;
    if (pickNewTopic) {
      topic = tm.getRandomTopic(prefs.topicCat || 'Semua', prefs.topicId);
      prefs.topicId = topic.id;
      savePrefs(prefs);
    } else {
      topic = tm.getTopicById(prefs.topicId);
    }
    if (banner) {
      banner.hidden = false;
      $('topic-cat-tag').textContent = topic.category;
      $('topic-title-txt').textContent = topic.title;
    }
    return topic.text.split(/\s+/).filter(Boolean);
  }
  if (banner) banner.hidden = true;

  if (prefs.mode === 'custom') {
    const words = (prefs.customText || '').trim().split(/\s+/).filter(Boolean);
    return words.length ? words : ['Ketik', 'teks', 'kustom', 'Anda', 'di', 'pengaturan.'];
  }
  if (prefs.mode === 'quote') {
    const wp = await getWordpacks();
    return wp.getQuoteWords(prefs.lang);
  }
  if (prefs.mode === 'code') {
    const wp = await getWordpacks();
    return wp.getCodeWords(String(prefs.subMode || 'javascript'));
  }
  if (prefs.mode === 'words') {
    const count = Number(prefs.subMode) || 25;
    if (count > 30) await getWordpacks();
    return generateWordsSync(count);
  }
  return generateWordsSync(65);
}

function getMoreWordsForMode(count = 35) {
  if (prefs.mode === 'topics' && topicsMod) {
    const nextTopic = topicsMod.getRandomTopic(prefs.topicCat || 'Semua', prefs.topicId);
    prefs.topicId = nextTopic.id;
    savePrefs(prefs);
    if ($('topic-cat-tag')) $('topic-cat-tag').textContent = nextTopic.category;
    if ($('topic-title-txt')) $('topic-title-txt').textContent = nextTopic.title;
    return nextTopic.text.split(/\s+/).filter(Boolean);
  }
  if (prefs.mode === 'quote' && wordpacksMod) {
    return wordpacksMod.getQuoteWords(prefs.lang);
  }
  if (prefs.mode === 'code' && wordpacksMod) {
    return wordpacksMod.getCodeWords(String(prefs.subMode || 'javascript'));
  }
  if (prefs.mode === 'custom') {
    const cw = (prefs.customText || '').trim().split(/\s+/).filter(Boolean);
    return cw.length ? cw : generateWordsSync(count);
  }
  return generateWordsSync(count);
}

function getEffectiveTimerConfig() {
  if (prefs.mode === 'lessons' || prefs.mode === 'daily') {
    return { dir: 'countup', limit: 60 };
  }
  const dir = prefs.mode === 'zen' ? 'free' : (prefs.timerDirection || 'countdown');
  const rawLimit = prefs.mode === 'time' ? (Number(prefs.subMode) || 30) : (Number(prefs.customTimeSec) || 60);
  const limit = Math.max(5, Math.min(3600, Math.round(rawLimit)));
  return { dir, limit };
}

let activeSessionSeq = 0;
async function startNewTest(isBoot = false, pickNewTopic = false) {
  const seq = ++activeSessionSeq;
  engine.stopTimers();
  $('result-panel').hidden = true;
  $('typing-card').hidden = false;
  const { dir, limit } = getEffectiveTimerConfig();
  $('btn-zen-finish').hidden = !(prefs.mode === 'zen' || dir === 'free' || (prefs.mode === 'time' && dir === 'countup'));
  resetHudDisplay();
  if (!isBoot) engine.focus();

  const words = await buildWordsForCurrentMode(pickNewTopic);
  if (seq !== activeSessionSeq) return;

  const modeKey = getModeKey();
  const pb = pbs[modeKey] || 0;
  $('pb-val').textContent = pb ? `${pb} WPM` : '—';

  engine.loadSession({
    words,
    mode: prefs.mode,
    subMode: prefs.subMode,
    timerDirection: dir,
    timeLimitSec: limit,
    hardcore: prefs.hardcore,
    noBackspace: prefs.noBackspace,
    smoothCaret: prefs.smoothCaret,
    ghostWpm: prefs.ghostCaret ? pb : 0
  });

  resetHudDisplay();
  if (!isBoot) engine.focus();
}

let lastStreakVal = 0;
let lastStreakTier = 0;
let lastStreakMilestone = 0;
const STREAK_LABELS = ['STREAK', 'HANGAT', 'MEMBARA', 'BLAZE', 'LEGENDA'];

function updateStreakVisuals(combo, reset = false) {
  const card = $('hud-streak-card');
  const lbl = $('hud-streak-lbl');
  const typingCard = $('typing-card');
  if (!card) return;

  if (reset) {
    lastStreakVal = 0;
    lastStreakTier = 0;
    lastStreakMilestone = 0;
    card.dataset.streakTier = '0';
    card.classList.remove('streak-pop', 'streak-break');
    if (lbl) lbl.textContent = 'STREAK';
    if (typingCard) typingCard.removeAttribute('data-fire');
    return;
  }

  const tier = combo >= 100 ? 4 : combo >= 50 ? 3 : combo >= 25 ? 2 : combo >= 10 ? 1 : 0;
  if (tier !== lastStreakTier) {
    lastStreakTier = tier;
    card.dataset.streakTier = String(tier);
    if (lbl) lbl.textContent = STREAK_LABELS[tier];
    if (typingCard) {
      if (tier >= 4) typingCard.dataset.fire = '3';
      else if (tier === 3) typingCard.dataset.fire = '2';
      else if (tier === 2) typingCard.dataset.fire = '1';
      else typingCard.removeAttribute('data-fire');
    }
  }

  if (combo === 0) {
    if (lastStreakVal >= 15) {
      card.classList.remove('streak-break');
      requestAnimationFrame(() => card.classList.add('streak-break'));
      setTimeout(() => card.classList.remove('streak-break'), 280);
    }
    lastStreakMilestone = 0;
  } else if (combo >= 25 && combo > lastStreakMilestone && (combo === 25 || combo % 50 === 0)) {
    lastStreakMilestone = combo;
    card.classList.remove('streak-pop');
    requestAnimationFrame(() => card.classList.add('streak-pop'));
    showToast(`🔥 Streak ${combo} — ${STREAK_LABELS[tier]}!`);
  }

  lastStreakVal = combo;
}

function setTextIfChanged(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}

function resetHudDisplay() {
  const { dir, limit } = getEffectiveTimerConfig();
  const timerCard = $('hud-timer-card');
  if (timerCard) timerCard.classList.remove('is-urgent');

  if (dir === 'countdown') {
    setTextIfChanged($('hud-timer'), formatTimeHud(limit, limit >= 60));
    if (prefs.mode === 'words') {
      setTextIfChanged($('hud-timer-lbl'), `KATA 0/${prefs.subMode}`);
    } else {
      setTextIfChanged($('hud-timer-lbl'), limit >= 60 ? 'MUNDUR' : 'DETIK (MUNDUR)');
    }
  } else if (dir === 'free') {
    setTextIfChanged($('hud-timer'), '∞');
    setTextIfChanged($('hud-timer-lbl'), 'BEBAS');
  } else if (prefs.mode === 'words') {
    setTextIfChanged($('hud-timer'), `0/${prefs.subMode}`);
    setTextIfChanged($('hud-timer-lbl'), 'KATA (MAJU)');
  } else {
    setTextIfChanged($('hud-timer'), '0s');
    setTextIfChanged($('hud-timer-lbl'), 'MAJU');
  }
  setTextIfChanged($('hud-wpm'), '0');
  setTextIfChanged($('hud-acc'), '100%');
  setTextIfChanged($('hud-combo'), '0');
  updateStreakVisuals(0, true);
  const fill = $('progress-fill');
  if (fill) fill.style.transform = 'scaleX(0)';
  const tier = $('tier-badge');
  if (tier) {
    tier.textContent = prefs.targetWpm > 0 ? `🎯 Target: ${prefs.targetWpm} WPM` : '⚡ Siap Ketik';
  }
}

function getSpeedTier(wpm) {
  if (wpm >= 110) return '👑 Grandmaster';
  if (wpm >= 85) return '💎 Kilat';
  if (wpm >= 60) return '🔥 Pro';
  if (wpm >= 38) return '🚀 Cepat';
  if (wpm >= 1) return '🐢 Santai';
  return '⚡ Siap Ketik';
}

function updateHud(st) {
  const { dir, limit } = getEffectiveTimerConfig();
  const timerCard = $('hud-timer-card');
  let pct = 0;
  if (dir === 'countdown') {
    const rem = st.remaining ?? limit;
    setTextIfChanged($('hud-timer'), formatTimeHud(rem, limit >= 60));
    if (prefs.mode === 'words') {
      const total = st.totalWords ?? prefs.subMode;
      const done = st.wordIdx ?? 0;
      setTextIfChanged($('hud-timer-lbl'), `KATA ${done}/${total}`);
    }
    if (timerCard) timerCard.classList.toggle('is-urgent', engine.state === 'running' && rem > 0 && rem <= 5);
    pct = Math.min(1, Math.max(0, (st.elapsed ?? 0) / Math.max(1, limit)));
  } else if (dir === 'free') {
    if (timerCard) timerCard.classList.remove('is-urgent');
    const elSec = Math.floor(st.elapsed ?? 0);
    setTextIfChanged($('hud-timer'), elSec > 0 ? (elSec >= 60 ? formatTimeHud(elSec, true) : `${elSec}s`) : '∞');
    const total = st.totalWords || 1;
    pct = prefs.mode === 'zen' || prefs.mode === 'time' ? 0.35 : Math.min(1, (st.wordIdx ?? 0) / total);
  } else if (prefs.mode === 'words') {
    if (timerCard) timerCard.classList.remove('is-urgent');
    const total = st.totalWords ?? prefs.subMode;
    const done = st.wordIdx ?? 0;
    setTextIfChanged($('hud-timer'), `${done}/${total}`);
    pct = Math.min(1, Math.max(0, done / Math.max(1, total)));
  } else {
    if (timerCard) timerCard.classList.remove('is-urgent');
    const elSec = Math.floor(st.elapsed ?? 0);
    setTextIfChanged($('hud-timer'), elSec >= 60 ? formatTimeHud(elSec, true) : `${elSec}s`);
    const total = st.totalWords || 1;
    pct = prefs.mode === 'time' ? 0.35 : Math.min(1, (st.wordIdx ?? 0) / total);
  }
  const wpm = st.wpm ?? 0;
  const combo = st.combo ?? 0;
  setTextIfChanged($('hud-wpm'), String(wpm));
  setTextIfChanged($('hud-acc'), `${st.acc ?? 100}%`);
  setTextIfChanged($('hud-combo'), String(combo));
  updateStreakVisuals(combo);
  const fill = $('progress-fill');
  if (fill) fill.style.transform = `scaleX(${pct.toFixed(3)})`;
  const tier = $('tier-badge');
  if (tier) {
    const nextTier = prefs.targetWpm > 0
      ? (wpm >= prefs.targetWpm ? `🎯 ${wpm}/${prefs.targetWpm} ✓` : `🎯 ${wpm}/${prefs.targetWpm} WPM`)
      : getSpeedTier(wpm);
    setTextIfChanged(tier, nextTier);
  }
}

function getModeKey() {
  return `${prefs.mode}:${prefs.subMode}:${prefs.lang}`;
}

function getModeLabel() {
  const langTxt = prefs.lang === 'en' ? 'EN' : 'ID';
  if (prefs.mode === 'time') return `Waktu ${prefs.subMode}s · ${langTxt}`;
  if (prefs.mode === 'words') return `${prefs.subMode} Kata · ${langTxt}`;
  if (prefs.mode === 'lessons') return `Pelajaran ${prefs.lessonId || 'L01'}`;
  if (prefs.mode === 'adaptive') return 'Latihan Adaptif Kelemahan';
  if (prefs.mode === 'daily') return 'Tantangan Harian';
  if (prefs.mode === 'topics') return `Topik: ${$('topic-title-txt')?.textContent || '110+'}`;
  if (prefs.mode === 'code') return `Kode ${String(prefs.subMode).toUpperCase()}`;
  if (prefs.mode === 'quote') return `Kutipan · ${langTxt}`;
  if (prefs.mode === 'zen') return `Mode Zen · ${langTxt}`;
  return 'Teks Kustom';
}

async function handleTestComplete(result) {
  $('hud-timer-card')?.classList.remove('is-urgent');
  $('typing-card')?.removeAttribute('data-fire');
  if (prefs.soundEnabled && soundMod) {
    soundMod.playCompleteChime(prefs.soundVolume);
  }
  const modeKey = getModeKey();
  const modeLabel = getModeLabel();
  const isNewPB = result.reason !== 'hardcore' && result.wpm > 0 && savePB(modeKey, result.wpm);
  if (isNewPB) pbs = loadPBs();

  // Save history + merge per-key aggregate stats asynchronously in IndexedDB
  addHistoryEntry({
    ts: Date.now(),
    modeKey,
    modeLabel,
    wpm: result.wpm,
    raw: result.raw,
    acc: result.acc,
    consistency: result.consistency
  });

  idbGet('key_agg_stats').then((existing) => {
    const agg = existing || {};
    for (const [k, v] of Object.entries(result.keyStats || {})) {
      const cur = agg[k] || { hits: 0, errors: 0, totalMs: 0 };
      cur.hits += v.hits;
      cur.errors += v.errors;
      cur.totalMs += v.totalMs;
      agg[k] = cur;
    }
    idbSet('key_agg_stats', agg);
  });

  await ensureModalsCss();
  const [lm, { renderInlineResult }] = await Promise.all([
    getLessons(),
    import('./modules/analytics.js')
  ]);

  let gamifyInfo = null;
  if (result.wpm > 0) {
    gamifyInfo = lm.recordSessionGamification({
      wpm: result.wpm,
      acc: result.acc,
      elapsedSec: result.elapsedSec || 0,
      isDaily: prefs.mode === 'daily'
    });
    if (prefs.mode === 'lessons') {
      const lres = lm.saveLessonResult(prefs.lessonId || 'L01', result.wpm, result.acc);
      showToast(`🎓 Pelajaran ${prefs.lessonId}: ${'★'.repeat(lres.stars)}${'☆'.repeat(3 - lres.stars)}`);
    }
    if (gamifyInfo.newlyUnlocked?.length) {
      showToast(`🏅 Lencana Baru: ${gamifyInfo.newlyUnlocked.join(', ')}!`);
    }
  }

  renderInlineResult({
    container: $('result-panel'),
    result,
    isNewPB,
    targetWpm: prefs.targetWpm || 0,
    modeLabel,
    gamifyInfo,
    onRestart: () => startNewTest(),
    onNewText: () => startNewTest(),
    onOpenStats: () => openStatsModal(),
    onPracticeWeak: () => {
      prefs.mode = 'adaptive';
      prefs.subMode = SUB_MODES.adaptive[0];
      savePrefs(prefs);
      renderSubModes();
      startNewTest();
    }
  });
}

// --- Theme & Visual Application ---
function applyThemeVars(theme, persist = true) {
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(theme.vars)) {
    root.setProperty(k, v);
  }
  $('active-theme-name').textContent = theme.name;
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc && theme.vars['--bg']) mc.setAttribute('content', theme.vars['--bg']);
  if (persist) {
    prefs.themeId = theme.id;
    savePrefs(prefs);
    cacheBootTheme(theme.vars, prefs.perfMode);
  }
}

function applyBgVisuals(customBgDataUrl) {
  const root = document.documentElement.style;
  root.setProperty('--bg-blur', `${prefs.bgBlur}px`);
  root.setProperty('--bg-dim', String(prefs.bgDim));
  root.setProperty('--card-alpha', String(prefs.cardAlpha));

  const patEl = $('bg-pattern');
  const pat = BG_PATTERNS_CSS[prefs.bgPattern] || 'none';
  patEl.style.backgroundImage = pat;
  patEl.style.backgroundSize = prefs.bgPattern === 'dots' ? '22px 22px'
    : prefs.bgPattern === 'grid' ? '36px 36px'
    : prefs.bgPattern === 'hexagon' ? '42px 36px'
    : prefs.bgPattern === 'batik' ? '48px 48px'
    : 'auto';

  if (customBgDataUrl !== undefined) {
    const imgEl = $('bg-image');
    if (customBgDataUrl) {
      imgEl.style.backgroundImage = `url("${customBgDataUrl}")`;
      imgEl.classList.add('has-img');
    } else {
      imgEl.style.backgroundImage = '';
      imgEl.classList.remove('has-img');
    }
  }
}

function applyTypographyAndPrefs() {
  const root = document.documentElement.style;
  root.setProperty('--font-type', FONT_STACKS[prefs.fontType] || FONT_STACKS.mono);
  root.setProperty('--type-size', `clamp(1.15rem, 2.2vw, ${prefs.fontSize}px)`);
  document.documentElement.dataset.perf = prefs.perfMode;

  const caret = $('caret');
  caret.classList.remove('style-block', 'style-underline', 'style-off');
  if (prefs.caretStyle !== 'line') caret.classList.add('style-' + prefs.caretStyle);
  caret.classList.toggle('smooth', prefs.smoothCaret);

  $('sound-label').textContent = prefs.soundEnabled ? 'Suara: Hidup' : 'Suara: Mati';
  $('btn-sound').classList.toggle('active', prefs.soundEnabled);
  $('btn-keyboard').classList.toggle('active', prefs.showKeyboard);
  $('lang-label').textContent = prefs.lang === 'en' ? '🇬🇧 English' : '🇮🇩 Indonesia';
  $('perf-status-text').textContent = prefs.perfMode === 'ultra' ? 'Ultra-Fast Zero-FX' : 'Zero-Lag Engine · Lazy Ready';
}

// --- Mode Bar Rendering ---
function renderSubModes() {
  const subGroup = $('mode-sub-group');
  subGroup.textContent = '';
  const list = SUB_MODES[prefs.mode] || [];
  if (prefs.mode === 'time') {
    prefs.subMode = Math.max(5, Math.min(3600, Number(prefs.subMode) || 30));
  } else if (prefs.mode === 'words') {
    prefs.subMode = Math.max(5, Math.min(1000, Number(prefs.subMode) || 25));
  } else if (!list.includes(prefs.subMode)) {
    prefs.subMode = list[0];
  }

  list.forEach((val) => {
    const b = document.createElement('button');
    b.className = 'seg-btn' + (prefs.subMode === val ? ' active' : '');
    b.textContent = prefs.mode === 'time' ? formatDurationPill(val) : prefs.mode === 'words' ? `${val}` : String(val).toUpperCase();
    b.onclick = () => {
      if (prefs.mode === 'custom' && val === 'edit') {
        openSettingsModal();
        return;
      }
      if (prefs.mode === 'lessons') {
        if (val === 'Kurikulum 10 Jari') {
          openLessonsModal();
          return;
        }
        prefs.subMode = val;
        prefs.lessonId = val;
        savePrefs(prefs);
        renderSubModes();
        startNewTest();
        return;
      }
      if (prefs.mode === 'topics') {
        if (val === 'Jelajahi 110+') {
          openTopicsModal(prefs.topicCat);
          return;
        }
        prefs.subMode = val;
        prefs.topicCat = val;
        savePrefs(prefs);
        renderSubModes();
        startNewTest(false, true);
        return;
      }
      prefs.subMode = val;
      savePrefs(prefs);
      renderSubModes();
      startNewTest();
    };
    subGroup.appendChild(b);
  });

  if (prefs.mode === 'time' || prefs.mode === 'words') {
    const isCustomVal = !list.includes(prefs.subMode);
    if (isCustomVal) {
      const curCustom = document.createElement('button');
      curCustom.className = 'seg-btn active';
      curCustom.textContent = (prefs.mode === 'time' ? formatDurationPill(prefs.subMode) : `${prefs.subMode}`) + ' ✎';
      curCustom.title = 'Klik untuk ubah nilai custom';
      curCustom.onclick = () => openCustomDrillModal(prefs.mode);
      subGroup.appendChild(curCustom);
    }
    const customBtn = document.createElement('button');
    customBtn.className = 'seg-btn';
    customBtn.textContent = '⏱️ Custom';
    customBtn.title = 'Atur waktu, jumlah kata, target WPM & aturan latihan';
    customBtn.onclick = () => openCustomDrillModal(prefs.mode);
    subGroup.appendChild(customBtn);
  }

  document.querySelectorAll('#mode-type-group .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === prefs.mode);
  });
  syncTimerDirUI();
}

function syncTimerDirUI() {
  const { dir, limit } = getEffectiveTimerConfig();
  document.querySelectorAll('#timer-dir-group [data-dir]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dir === dir);
  });
  const durBtn = $('btn-custom-dur');
  if (durBtn) {
    durBtn.textContent = dir === 'countdown' ? `⏱️ ${formatDurationPill(limit)} ✎` : '⏱️ Custom';
    durBtn.classList.toggle('active', dir === 'countdown');
  }
}

function syncToggleButtons() {
  document.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.classList.toggle('active', !!prefs[btn.dataset.toggle]);
  });
}

// --- Modal Management ---
async function openModal(title, renderFn) {
  await ensureModalsCss();
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = '<div style="color:var(--sub);padding:20px;text-align:center">Memuat modul...</div>';
  $('modal-backdrop').hidden = false;
  await renderFn($('modal-body'));
}

function closeModal() {
  $('modal-backdrop').hidden = true;
  $('modal-body').textContent = '';
  engine.focus();
}

async function openCustomDrillModal(initialTab = 'time') {
  await openModal('⏱️ Custom Waktu, Jumlah Kata & Target WPM', async (body) => {
    await ensureSound();
    const mod = await import('./modules/settings-modal.js');
    mod.renderCustomDrillModal({
      container: body,
      prefs,
      initialTab,
      onApplyDrill: (patch) => {
        Object.assign(prefs, patch);
        savePrefs(prefs);
        syncToggleButtons();
        renderSubModes();
        closeModal();
        startNewTest();
      },
      onToast: showToast
    });
  });
}

async function openLessonsModal() {
  await openModal('🎓 Kurikulum Mengetik 10 Jari & Peta Jari (KetikKilat)', async (body) => {
    const lm = await getLessons();
    lm.renderLessonsModal({
      container: body,
      activeLessonId: prefs.lessonId || 'L01',
      onSelectLesson: (lesson) => {
        prefs.mode = 'lessons';
        prefs.lessonId = lesson.id;
        prefs.subMode = SUB_MODES.lessons.includes(lesson.id) ? lesson.id : 'Kurikulum 10 Jari';
        savePrefs(prefs);
        renderSubModes();
        closeModal();
        startNewTest();
        showToast(`🎓 ${lesson.title}`);
      }
    });
  });
}

function startAdaptiveQualityMonitor() {
  let slowFrames = 0;
  let lastTs = 0;
  let downgraded = false;
  function tick(ts) {
    if (engine.state === 'running' && lastTs > 0 && prefs.perfMode !== 'ultra' && !downgraded) {
      const dt = ts - lastTs;
      if (dt > 28 && dt < 250) {
        slowFrames++;
        if (slowFrames >= 12) {
          downgraded = true;
          document.documentElement.dataset.perf = 'ultra';
          if ($('perf-status-text')) $('perf-status-text').textContent = 'Adaptive Zero-Lag Aktif';
        }
      } else if (slowFrames > 0) {
        slowFrames--;
      }
    }
    lastTs = ts;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

async function openTopicsModal(initialCategory) {
  await openModal('📚 110+ Topik Ketik (Lirik, Indonesia, Dunia, Wisata, KRL, IT)', async (body) => {
    const tm = await getTopics();
    tm.renderTopicsModal({
      container: body,
      activeTopicId: prefs.topicId,
      initialCategory: initialCategory || prefs.topicCat || 'Semua',
      onSelectTopic: (topic) => {
        prefs.mode = 'topics';
        prefs.topicId = topic.id;
        prefs.topicCat = topic.category;
        prefs.subMode = SUB_MODES.topics.includes(topic.category) ? topic.category : 'Jelajahi 110+';
        savePrefs(prefs);
        renderSubModes();
        closeModal();
        startNewTest();
        showToast(`Topik: ${topic.title}`);
      }
    });
  });
}

async function openThemeStudio() {
  await openModal('🎨 Studio 124+ Tema & Background', async (body) => {
    const mod = await import('./modules/theme-studio.js');
    await mod.renderThemeStudio({
      container: body,
      prefs,
      applyTheme: (t, persist = true) => applyThemeVars(t, persist),
      applyBgSettings: (patch) => {
        if ('bgPattern' in patch) prefs.bgPattern = patch.bgPattern;
        if ('bgBlur' in patch) prefs.bgBlur = patch.bgBlur;
        if ('bgDim' in patch) prefs.bgDim = patch.bgDim;
        if ('cardAlpha' in patch) prefs.cardAlpha = patch.cardAlpha;
        savePrefs(prefs);
        applyBgVisuals(patch.customBg);
      },
      onToast: showToast
    });
  });
}

async function openStatsModal() {
  await openModal('📊 Statistik, Heatmap & Riwayat', async (body) => {
    const mod = await import('./modules/analytics.js');
    await mod.renderStatsModal({ container: body, onToast: showToast });
  });
}

async function openSettingsModal() {
  await openModal('⚙️ Pengaturan Studio & Teks Kustom', async (body) => {
    await ensureSound();
    const mod = await import('./modules/settings-modal.js');
    mod.renderSettingsModal({
      container: body,
      prefs,
      onUpdatePrefs: (patch, restart = false) => {
        Object.assign(prefs, patch);
        savePrefs(prefs);
        applyTypographyAndPrefs();
        cacheBootTheme(readCurrentCssVars(), prefs.perfMode);
        if (restart) {
          renderSubModes();
          startNewTest();
          closeModal();
        }
      },
      onToast: showToast
    });
  });
}

async function openDownloadHub() {
  await openModal('⬇️ Download & Install (Windows / HP / Offline < 1 MB)', async (body) => {
    const mod = await import('./modules/download-hub.js');
    mod.renderDownloadHub({
      container: body,
      deferredPrompt,
      onTriggerPWAInstall: async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const res = await deferredPrompt.userChoice;
        if (res.outcome === 'accepted') showToast('KetikCepat Pro sedang dipasang!');
        deferredPrompt = null;
      },
      onToast: showToast
    });
  });
}

function readCurrentCssVars() {
  const cs = getComputedStyle(document.documentElement);
  const keys = ['--bg', '--bg-elev', '--surface', '--surface-hover', '--text', '--sub', '--caret', '--accent', '--accent-text', '--ok', '--error', '--error-extra', '--border'];
  const vars = {};
  keys.forEach((k) => { vars[k] = cs.getPropertyValue(k).trim(); });
  return vars;
}

async function toggleKeyboardDock() {
  prefs.showKeyboard = !prefs.showKeyboard;
  savePrefs(prefs);
  applyTypographyAndPrefs();
  const dock = $('keyboard-dock');
  if (prefs.showKeyboard) {
    await ensureModalsCss();
    if (!keyboardVis) {
      const mod = await import('./modules/keyboard-vis.js');
      keyboardVis = new mod.KeyboardVisualizer(dock);
    }
    keyboardVis.mount();
    dock.hidden = false;
    engine._emitNextChar();
  } else {
    dock.hidden = true;
  }
  engine.focus();
}

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('toast-stack').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// --- Event Wiring ---
function bindUIEvents() {
  $('brand-reset').onclick = () => startNewTest();
  $('btn-restart').onclick = () => startNewTest();
  $('btn-next-set').onclick = () => startNewTest(false, prefs.mode === 'topics');
  $('btn-zen-finish').onclick = () => engine.finish('zen');

  $('btn-lessons')?.addEventListener('click', () => openLessonsModal());
  $('btn-topics')?.addEventListener('click', () => openTopicsModal());
  $('btn-change-topic')?.addEventListener('click', () => {
    if (prefs.mode === 'lessons') openLessonsModal();
    else openTopicsModal();
  });
  $('btn-topic-timer')?.addEventListener('click', () => openCustomDrillModal('time'));
  $('btn-custom-dur')?.addEventListener('click', () => openCustomDrillModal('time'));
  document.querySelectorAll('#timer-dir-group [data-dir]').forEach((btn) => {
    btn.onclick = () => {
      prefs.timerDirection = btn.dataset.dir;
      if (prefs.mode === 'zen' && prefs.timerDirection !== 'free') prefs.mode = 'topics';
      savePrefs(prefs);
      renderSubModes();
      startNewTest();
    };
  });
  $('btn-themes').onclick = openThemeStudio;
  $('btn-quick-dark').onclick = async () => {
    const [catalog, customThemes] = await Promise.all([
      import('./themes/catalog.js'),
      idbGet('custom_themes')
    ]);
    const current = catalog.findThemeById(prefs.themeId, customThemes || []);
    const nextId = current.isLight ? 'obsidian-amber' : 'swiss-paper';
    const nextTheme = catalog.findThemeById(nextId, customThemes || []);
    applyThemeVars(nextTheme, true);
    showToast(`Tema: ${nextTheme.name}`);
    engine.focus();
  };
  $('btn-stats').onclick = openStatsModal;
  $('btn-settings').onclick = openSettingsModal;
  $('btn-download').onclick = openDownloadHub;
  $('btn-keyboard').onclick = toggleKeyboardDock;

  $('btn-sound').onclick = async () => {
    prefs.soundEnabled = !prefs.soundEnabled;
    if (prefs.soundEnabled) {
      const s = await ensureSound();
      s.playKeySound(true, prefs.soundProfile, prefs.soundVolume);
    }
    savePrefs(prefs);
    applyTypographyAndPrefs();
    engine.focus();
  };

  $('btn-lang').onclick = () => {
    prefs.lang = prefs.lang === 'id' ? 'en' : 'id';
    savePrefs(prefs);
    applyTypographyAndPrefs();
    startNewTest();
  };

  document.querySelectorAll('#mode-type-group .seg-btn').forEach((btn) => {
    btn.onclick = () => {
      prefs.mode = btn.dataset.mode;
      prefs.subMode = SUB_MODES[prefs.mode][0];
      savePrefs(prefs);
      renderSubModes();
      startNewTest();
    };
  });

  document.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.onclick = () => {
      const k = btn.dataset.toggle;
      prefs[k] = !prefs[k];
      savePrefs(prefs);
      syncToggleButtons();
      startNewTest();
    };
  });

  $('modal-close').onclick = closeModal;
  $('modal-backdrop').addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop')) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openThemeStudio();
    } else if (e.key === 'Escape' && !$('modal-backdrop').hidden) {
      closeModal();
    } else if (
      $('modal-backdrop').hidden &&
      engine.state !== 'done' &&
      !e.ctrlKey && !e.metaKey && !e.altKey &&
      e.key.length === 1 &&
      document.activeElement !== $('typing-input') &&
      !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')
    ) {
      engine.focus();
    }
  });

  if (prefs.showKeyboard) {
    prefs.showKeyboard = false; // re-toggle cleanly on boot
    toggleKeyboardDock();
  }
}

init();
