// Zero-Lag Imperative Typing Stage inside Authentic Konsta UI iOS Card
import React, { memo, useCallback, useEffect, useRef } from 'react';
import { Badge, Button, Chip, Glass } from 'konsta/react';
import { Check, Flame, Pencil, RotateCcw, Shuffle } from 'lucide-react';
import {
  KeyAggregateStat,
  SecondSample,
  SessionResult,
  soundSynth,
  TimerDirection
} from '../engine/core';
import type { UserPrefs } from '../storage/db';
import type { FingerKeyboardHandle } from './FingerKeyboard';

interface TypingStageProps {
  isActive: boolean;
  sessionId: number;
  words: string[];
  subtitle?: string;
  modeKey: string;
  modeLabel: string;
  personalBest: number;
  prefs: UserPrefs;
  keyboardRef: React.RefObject<FingerKeyboardHandle | null>;
  onEditTime: () => void;
  onComplete: (result: SessionResult) => void;
  onRequestRestart: () => void;
  onRequestNewText: () => void;
  onNeedMoreWords: () => string[];
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s >= 60) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  return `${s}d`;
}

export const TypingStage = memo(function TypingStage({
  isActive,
  sessionId,
  words,
  subtitle,
  modeKey,
  modeLabel,
  personalBest,
  prefs,
  keyboardRef,
  onEditTime,
  onComplete,
  onRequestRestart,
  onRequestNewText,
  onNeedMoreWords
}: TypingStageProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const hudTimeRef = useRef<HTMLSpanElement>(null);
  const hudTimeLabelRef = useRef<HTMLSpanElement>(null);
  const hudWpmRef = useRef<HTMLSpanElement>(null);
  const hudAccRef = useRef<HTMLSpanElement>(null);
  const hudStreakWrapRef = useRef<HTMLDivElement>(null);
  const hudStreakValRef = useRef<HTMLSpanElement>(null);
  const hudStreakLblRef = useRef<HTMLSpanElement>(null);
  const capsWrapRef = useRef<HTMLSpanElement>(null);
  const finishBtnWrapRef = useRef<HTMLDivElement>(null);

  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const rt = useRef({
    chars: [] as string[],
    spans: [] as HTMLSpanElement[],
    states: new Uint8Array(0),
    coordsX: new Float32Array(0),
    coordsY: new Float32Array(0),
    coordsW: new Float32Array(0),
    lineHeightPx: 44,
    scrollY: 0,
    cursor: 0,
    totalWords: 0,
    completedWords: 0,
    status: 'idle' as 'idle' | 'running' | 'done',
    startTs: 0,
    lastKeyTs: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errorKeystrokes: 0,
    combo: 0,
    maxCombo: 0,
    lastSampleSec: 0,
    samples: [] as SecondSample[],
    keyStats: {} as Record<string, KeyAggregateStat>,
    tabArmed: false,
    prevInputVal: '',
    handledByKeydown: false,
    timerId: 0
  });

  const effectiveDir = useCallback((): { dir: TimerDirection; limitSec: number } => {
    const p = prefsRef.current;
    const dir = p.timerDirection || 'countdown';
    const limitSec = p.mode === 'time' ? Number(p.subMode) || 30 : p.customTimeSec || 60;
    return { dir, limitSec: Math.max(5, limitSec) };
  }, []);

  const measureAllCoordinates = useCallback(() => {
    const state = rt.current;
    const spans = state.spans;
    const len = spans.length;
    if (!len || !trackRef.current) return;

    if (state.coordsX.length < len) {
      state.coordsX = new Float32Array(len + 256);
      state.coordsY = new Float32Array(len + 256);
      state.coordsW = new Float32Array(len + 256);
    }

    for (let i = 0; i < len; i++) {
      const el = spans[i];
      state.coordsX[i] = el.offsetLeft;
      state.coordsY[i] = el.offsetTop;
      state.coordsW[i] = el.offsetWidth;
    }

    const baseTop = state.coordsY[0];
    let detectedLh = 0;
    for (let i = 1; i < len; i++) {
      if (state.coordsY[i] - baseTop > 12) {
        detectedLh = state.coordsY[i] - baseTop;
        break;
      }
    }
    state.lineHeightPx = detectedLh || Math.round((prefsRef.current.fontSize || 25) * 1.72);
  }, []);

  const positionCaretFast = useCallback(() => {
    const state = rt.current;
    const caret = caretRef.current;
    const track = trackRef.current;
    if (!caret || !track || !state.spans.length) return;

    const idx = Math.min(state.cursor, state.spans.length - 1);
    const atEnd = state.cursor >= state.spans.length;
    const x = state.coordsX[idx] + (atEnd ? state.coordsW[idx] : 0);
    const y = state.coordsY[idx];

    const lh = state.lineHeightPx;
    const caretH = caret.offsetHeight || Math.round(lh * 0.72);
    const vOffset = Math.max(0, Math.round((lh - caretH) / 2));
    const targetScroll = y >= lh * 1.55 ? y - lh : 0;
    if (targetScroll !== state.scrollY) {
      state.scrollY = targetScroll;
      track.style.transform = `translate3d(0, ${-targetScroll}px, 0)`;
    }
    caret.style.transform = `translate3d(${x}px, ${y - state.scrollY + vOffset}px, 0)`;
  }, []);

  const appendWordsToDom = useCallback(
    (wordList: string[], isInitial: boolean) => {
      const track = trackRef.current;
      if (!track) return;
      const state = rt.current;

      if (isInitial) {
        track.textContent = '';
        state.chars = [];
        state.spans = [];
        state.scrollY = 0;
        track.style.transform = 'translate3d(0, 0, 0)';
      }

      const frag = document.createDocumentFragment();
      wordList.forEach((word, wIdx) => {
        if (!isInitial && wIdx === 0 && state.chars.length > 0 && state.chars[state.chars.length - 1] !== ' ') {
          const spWrap = document.createElement('span');
          spWrap.className = 'kk-ch';
          spWrap.textContent = ' ';
          frag.appendChild(spWrap);
          state.chars.push(' ');
          state.spans.push(spWrap);
        }

        const wEl = document.createElement('span');
        wEl.className = 'kk-word';
        for (let i = 0; i < word.length; i++) {
          const chEl = document.createElement('span');
          chEl.className = 'kk-ch';
          chEl.textContent = word[i];
          wEl.appendChild(chEl);
          state.chars.push(word[i]);
          state.spans.push(chEl);
        }
        if (wIdx < wordList.length - 1) {
          const spEl = document.createElement('span');
          spEl.className = 'kk-ch';
          spEl.textContent = ' ';
          wEl.appendChild(spEl);
          state.chars.push(' ');
          state.spans.push(spEl);
        }
        frag.appendChild(wEl);
      });

      track.appendChild(frag);
      const nextStates = new Uint8Array(state.chars.length);
      nextStates.set(state.states.subarray(0, Math.min(state.states.length, nextStates.length)));
      state.states = nextStates;
      state.totalWords += wordList.length;

      measureAllCoordinates();
      positionCaretFast();
    },
    [measureAllCoordinates, positionCaretFast]
  );

  const computeLiveMetrics = useCallback((nowTs: number) => {
    const state = rt.current;
    const elapsedSec = state.status === 'idle' ? 0 : Math.max(0.05, (nowTs - state.startTs) / 1000);
    if (elapsedSec < 0.25) {
      return { wpm: 0, raw: 0, acc: 100, elapsedSec };
    }
    const mins = elapsedSec / 60;
    let okCount = 0;
    for (let i = 0; i < state.cursor; i++) {
      if (state.states[i] === 1) okCount++;
    }
    const wpm = Math.max(0, Math.round(okCount / 5 / mins));
    const raw = Math.max(0, Math.round(state.totalKeystrokes / 5 / mins));
    const acc =
      state.totalKeystrokes > 0
        ? Math.max(0, Math.min(100, Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100)))
        : 100;
    return { wpm, raw, acc, elapsedSec };
  }, []);

  const syncStreakDom = useCallback((combo: number) => {
    const valEl = hudStreakValRef.current;
    const lblEl = hudStreakLblRef.current;
    const wrapEl = hudStreakWrapRef.current;
    if (!valEl || !lblEl || !wrapEl) return;

    valEl.textContent = String(combo);
    if (combo >= 100) {
      wrapEl.style.color = '#38bdf8';
      lblEl.textContent = 'LEGENDA';
    } else if (combo >= 50) {
      wrapEl.style.color = '#ff453a';
      lblEl.textContent = 'API';
    } else if (combo >= 25) {
      wrapEl.style.color = '#ff9f0a';
      lblEl.textContent = 'MEMBARA';
    } else if (combo >= 10) {
      wrapEl.style.color = '#ffd60a';
      lblEl.textContent = 'HANGAT';
    } else {
      wrapEl.style.color = 'var(--kk-sub)';
      lblEl.textContent = 'STREAK';
    }
  }, []);

  const syncHudDom = useCallback(
    (nowTs: number) => {
      const state = rt.current;
      const { dir, limitSec } = effectiveDir();
      const { wpm, acc, elapsedSec } = computeLiveMetrics(nowTs);

      if (hudTimeRef.current) {
        if (dir === 'countdown') {
          const rem = state.status === 'idle' ? limitSec : Math.max(0, limitSec - elapsedSec);
          hudTimeRef.current.textContent = formatClock(rem);
        } else if (dir === 'free') {
          hudTimeRef.current.textContent = state.status === 'idle' ? 'Bebas' : formatClock(elapsedSec);
        } else {
          hudTimeRef.current.textContent = formatClock(elapsedSec);
        }
      }
      if (hudTimeLabelRef.current) {
        hudTimeLabelRef.current.textContent =
          dir === 'countup' ? 'Hitung Maju' : dir === 'free' ? 'Bebas' : 'Waktu';
      }
      if (hudWpmRef.current) hudWpmRef.current.textContent = String(wpm);
      if (hudAccRef.current) hudAccRef.current.textContent = `${acc}%`;
      syncStreakDom(state.combo);

      if (progressFillRef.current) {
        const pct =
          dir === 'countdown'
            ? Math.min(1, elapsedSec / Math.max(1, limitSec))
            : Math.min(1, state.cursor / Math.max(1, state.chars.length));
        progressFillRef.current.style.transform = `scaleX(${pct.toFixed(3)})`;
      }
    },
    [computeLiveMetrics, effectiveDir, syncStreakDom]
  );

  const finishSession = useCallback(
    (reason: 'complete' | 'hardcore' | 'zen', nowTs = performance.now()) => {
      const state = rt.current;
      if (state.status === 'done') return;
      state.status = 'done';
      if (state.timerId) {
        window.clearInterval(state.timerId);
        state.timerId = 0;
      }
      document.documentElement.removeAttribute('data-typing');
      caretRef.current?.classList.add('idle');

      const { wpm, raw, acc, elapsedSec } = computeLiveMetrics(nowTs);
      if (!state.samples.length && elapsedSec > 0.1) {
        state.samples.push({ sec: 1, wpm, raw });
      }

      let consistency = 100;
      if (state.samples.length > 1) {
        const mean = state.samples.reduce((s, x) => s + x.wpm, 0) / state.samples.length;
        if (mean > 1) {
          const variance =
            state.samples.reduce((s, x) => s + Math.pow(x.wpm - mean, 2), 0) / state.samples.length;
          const cv = (Math.sqrt(variance) / mean) * 100;
          consistency = Math.round(Math.max(0, Math.min(100, 100 - cv)));
        }
      }

      onComplete({
        ts: Date.now(),
        modeKey,
        modeLabel,
        wpm,
        raw,
        acc,
        consistency,
        correctChars: state.correctKeystrokes,
        incorrectChars: state.errorKeystrokes,
        maxCombo: state.maxCombo,
        elapsedSec: Number(elapsedSec.toFixed(1)),
        reason,
        samples: state.samples.slice(),
        keyStats: { ...state.keyStats }
      });
    },
    [computeLiveMetrics, modeKey, modeLabel, onComplete]
  );

  const processCharacter = useCallback(
    (typedChar: string, nowTs: number) => {
      const state = rt.current;
      if (state.status === 'done' || state.cursor >= state.chars.length) return;

      if (state.status === 'idle') {
        state.status = 'running';
        state.startTs = nowTs;
        state.lastKeyTs = nowTs;
        document.documentElement.setAttribute('data-typing', '1');
        caretRef.current?.classList.remove('idle');
        if (finishBtnWrapRef.current) {
          const { dir } = effectiveDir();
          finishBtnWrapRef.current.hidden = !(
            dir === 'free' ||
            dir === 'countup' ||
            prefsRef.current.mode === 'zen'
          );
        }

        state.timerId = window.setInterval(() => {
          const t = performance.now();
          const st = rt.current;
          if (st.status !== 'running') return;
          const { wpm, raw, elapsedSec } = computeLiveMetrics(t);
          const wholeSec = Math.floor(elapsedSec);
          if (wholeSec > st.lastSampleSec) {
            st.lastSampleSec = wholeSec;
            st.samples.push({ sec: wholeSec, wpm, raw });
          }
          syncHudDom(t);
          const { dir, limitSec } = effectiveDir();
          if (dir === 'countdown' && elapsedSec >= limitSec) {
            finishSession('complete', t);
          }
        }, 250);
      }

      const expected = state.chars[state.cursor];
      const ok = typedChar === expected;
      const dt = Math.min(1500, Math.max(10, nowTs - state.lastKeyTs));
      state.lastKeyTs = nowTs;

      state.totalKeystrokes++;
      const kLower = expected.toLowerCase();
      const ks = state.keyStats[kLower] || { hits: 0, errors: 0, totalMs: 0 };
      ks.hits++;
      ks.totalMs += dt;

      const span = state.spans[state.cursor];
      if (ok) {
        state.states[state.cursor] = 1;
        span.className = 'kk-ch ok';
        state.correctKeystrokes++;
        state.combo++;
        if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      } else {
        state.states[state.cursor] = 2;
        span.className = 'kk-ch err';
        state.errorKeystrokes++;
        ks.errors++;
        state.combo = 0;
      }
      state.keyStats[kLower] = ks;

      if (prefsRef.current.soundEnabled) {
        soundSynth.playKey(ok, prefsRef.current.soundProfile, prefsRef.current.soundVolume);
      }
      syncStreakDom(state.combo);
      keyboardRef.current?.flashKey(typedChar);

      if (!ok && prefsRef.current.hardcore) {
        state.cursor++;
        positionCaretFast();
        finishSession('hardcore', nowTs);
        return;
      }

      state.cursor++;
      if (expected === ' ') state.completedWords++;

      const { dir } = effectiveDir();
      const infiniteStream =
        prefsRef.current.mode === 'time' ||
        prefsRef.current.mode === 'zen' ||
        (dir === 'countdown' && prefsRef.current.mode !== 'words' && prefsRef.current.mode !== 'lessons');

      if (infiniteStream && state.chars.length - state.cursor < 45) {
        const extra = onNeedMoreWords();
        if (extra.length) appendWordsToDom(extra, false);
      }

      positionCaretFast();
      keyboardRef.current?.setTargetKey(state.chars[state.cursor] ?? null);

      if (state.cursor >= state.chars.length) {
        finishSession('complete', nowTs);
      }
    },
    [appendWordsToDom, computeLiveMetrics, effectiveDir, finishSession, keyboardRef, onNeedMoreWords, positionCaretFast, syncHudDom, syncStreakDom]
  );

  const processBackspace = useCallback(
    (ctrlWordDelete: boolean) => {
      const state = rt.current;
      if (state.status === 'done' || state.cursor <= 0 || prefsRef.current.noBackspace) return;

      const stepBack = () => {
        state.cursor--;
        state.states[state.cursor] = 0;
        state.spans[state.cursor].className = 'kk-ch';
      };

      stepBack();
      if (ctrlWordDelete) {
        while (state.cursor > 0 && state.chars[state.cursor - 1] !== ' ') {
          stepBack();
        }
      }
      positionCaretFast();
      keyboardRef.current?.setTargetKey(state.chars[state.cursor] ?? null);
    },
    [keyboardRef, positionCaretFast]
  );

  useEffect(() => {
    const state = rt.current;
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = 0;
    }
    document.documentElement.removeAttribute('data-typing');

    state.cursor = 0;
    state.totalWords = 0;
    state.completedWords = 0;
    state.status = 'idle';
    state.startTs = 0;
    state.lastKeyTs = 0;
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.errorKeystrokes = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.lastSampleSec = 0;
    state.samples = [];
    state.keyStats = {};
    state.tabArmed = false;
    state.prevInputVal = '';

    if (inputRef.current) inputRef.current.value = '';
    if (finishBtnWrapRef.current) finishBtnWrapRef.current.hidden = true;
    caretRef.current?.classList.add('idle');

    appendWordsToDom(words, true);
    syncHudDom(performance.now());
    keyboardRef.current?.setTargetKey(state.chars[0] ?? null);

    window.requestAnimationFrame(() => {
      measureAllCoordinates();
      positionCaretFast();
      inputRef.current?.focus({ preventScroll: true });
    });

    return () => {
      if (state.timerId) window.clearInterval(state.timerId);
      document.documentElement.removeAttribute('data-typing');
    };
  }, [sessionId, words, prefs.timerDirection, prefs.customTimeSec, appendWordsToDom, keyboardRef, measureAllCoordinates, positionCaretFast, syncHudDom]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const recalibrate = () => {
      measureAllCoordinates();
      positionCaretFast();
    };
    const ro = new ResizeObserver(recalibrate);
    ro.observe(vp);
    document.fonts?.ready.then(recalibrate);
    return () => ro.disconnect();
  }, [measureAllCoordinates, positionCaretFast, prefs.fontSize, prefs.fontFamily]);

  useEffect(() => {
    if (!isActive) return;
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const activeTag = document.activeElement?.tagName || '';
      const isOtherField =
        document.activeElement !== inputRef.current &&
        (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT');
      if (isOtherField) return;

      if (capsWrapRef.current && e.getModifierState) {
        capsWrapRef.current.hidden = !e.getModifierState('CapsLock');
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onRequestRestart();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        rt.current.tabArmed = true;
        return;
      }
      if (e.key === 'Enter' && rt.current.tabArmed) {
        e.preventDefault();
        rt.current.tabArmed = false;
        onRequestRestart();
        return;
      }
      rt.current.tabArmed = false;

      if (e.ctrlKey || e.metaKey || e.altKey) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Backspace') {
          e.preventDefault();
          rt.current.handledByKeydown = true;
          processBackspace(true);
        }
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        rt.current.handledByKeydown = true;
        processBackspace(false);
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        rt.current.handledByKeydown = true;
        processCharacter(e.key, performance.now());
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [isActive, onRequestRestart, processBackspace, processCharacter]);

  const handleMobileInput = (e: React.FormEvent<HTMLInputElement>) => {
    if (rt.current.handledByKeydown) {
      rt.current.handledByKeydown = false;
      e.currentTarget.value = '';
      rt.current.prevInputVal = '';
      return;
    }
    const val = e.currentTarget.value;
    const prev = rt.current.prevInputVal;
    const now = performance.now();

    let common = 0;
    while (common < prev.length && common < val.length && prev[common] === val[common]) {
      common++;
    }
    for (let i = common; i < prev.length; i++) {
      processBackspace(false);
    }
    for (let i = common; i < val.length; i++) {
      processCharacter(val[i], now);
    }

    if (val.length > 64 && val.endsWith(' ')) {
      e.currentTarget.value = '';
      rt.current.prevInputVal = '';
    } else {
      rt.current.prevInputVal = val;
    }
  };

  const caretClass = `kk-caret idle ${prefs.smoothCaret && prefs.perfMode !== 'ultra' ? 'smooth' : ''} ${
    prefs.caretStyle === 'block' ? 'style-block' : prefs.caretStyle === 'underline' ? 'style-underline' : ''
  }`;

  return (
    <div className="flex flex-col gap-3.5">
      {/* iOS Tabular Telemetry Header */}
      <div className="flex items-end justify-between flex-wrap gap-3 px-1">
        <div className="flex items-baseline gap-5 sm:gap-7 tabular-nums">
          <button
            type="button"
            onClick={onEditTime}
            title="Klik untuk atur / edit waktu"
            className="text-left group cursor-pointer rounded-xl px-1.5 -mx-1.5 py-0.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <span className="inline-flex items-baseline gap-1.5">
              <span ref={hudTimeRef} className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                30d
              </span>
              <Pencil className="w-3.5 h-3.5 text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
            </span>
            <span
              ref={hudTimeLabelRef}
              className="block text-[11px] font-medium uppercase tracking-wider mt-0.5 opacity-60"
            >
              Waktu
            </span>
          </button>

          <div>
            <span ref={hudWpmRef} className="text-2xl sm:text-3xl font-semibold tracking-tight">
              0
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-wider mt-0.5 opacity-60">
              WPM
            </span>
          </div>

          <div>
            <span ref={hudAccRef} className="text-2xl sm:text-3xl font-semibold tracking-tight">
              100%
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-wider mt-0.5 opacity-60">
              Akurasi
            </span>
          </div>

          <div ref={hudStreakWrapRef} style={{ color: 'var(--kk-sub)' }}>
            <span className="inline-flex items-center gap-1">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
              <span ref={hudStreakValRef} className="text-2xl sm:text-3xl font-semibold tracking-tight">
                0
              </span>
            </span>
            <span
              ref={hudStreakLblRef}
              className="block text-[11px] font-medium uppercase tracking-wider mt-0.5 opacity-80"
            >
              STREAK
            </span>
          </div>
        </div>

        <div className="kk-recede flex items-center gap-2 flex-wrap justify-end min-w-0">
          <span ref={capsWrapRef} hidden>
            <Badge colors={{ bg: 'bg-red-500', text: 'text-white' }}>CAPS LOCK</Badge>
          </span>
          {prefs.targetWpm > 0 && (
            <Chip outline className="tabular-nums shrink-0">
              Target {prefs.targetWpm} WPM
            </Chip>
          )}
          {subtitle && <Chip className="hidden sm:inline-flex max-w-[260px] truncate">{subtitle}</Chip>}
          {personalBest > 0 && (
            <Chip outline className="tabular-nums shrink-0">
              PB {personalBest} WPM
            </Chip>
          )}
        </div>
      </div>

      {/* Authentic Konsta UI v5.6 (2026) Liquid Glass Surface Hosting Isolated Zero-Lag Typing Track */}
      <Glass
        highlight={false}
        className="rounded-[24px] sm:rounded-[26px] relative overflow-hidden kk-typing-isolation w-full"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        {/* Top GPU scaleX Progress Hairline */}
        <div className="h-[2.5px] w-full bg-black/5 dark:bg-white/10 overflow-hidden">
          <div
            ref={progressFillRef}
            className="h-full w-full bg-primary origin-left transition-transform duration-200 ease-linear"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div className="p-4 sm:p-7 md:p-8">
          <input
            ref={inputRef}
            type="text"
            className="kk-hidden-input"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-label="Area mengetik"
            onInput={handleMobileInput}
          />

          <div ref={viewportRef} className="kk-viewport">
            <div ref={caretRef} className={caretClass} aria-hidden="true" />
            <div ref={trackRef} className="kk-track" />
          </div>
        </div>
      </Glass>

      {/* Authentic Konsta UI iOS Rounded Action Buttons */}
      <div className="kk-recede flex items-center justify-between gap-2 flex-wrap px-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Button rounded small tonal inline onClick={onRequestRestart} className="gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi</span>
          </Button>
          <Button rounded small clear inline onClick={onRequestNewText} className="gap-1.5">
            <Shuffle className="w-3.5 h-3.5" />
            <span>Teks Baru</span>
          </Button>
          <div ref={finishBtnWrapRef} hidden>
            <Button
              rounded
              small
              inline
              colors={{ fillTextIos: 'text-[var(--kk-on-accent)]' }}
              onClick={() => finishSession('zen')}
              className="gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesai</span>
            </Button>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs opacity-60">
          <span>Esc untuk ulangi</span>
          <span>·</span>
          <span>Ctrl+K buka tema</span>
        </div>
      </div>
    </div>
  );
});
