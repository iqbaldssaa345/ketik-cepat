// Zero-Lag O(1) DOM Typing Engine with GPU-composited Caret & Line Windowing

export class TypingEngine {
  constructor(opts) {
    this.viewport = opts.viewport;
    this.track = opts.track;
    this.caret = opts.caret;
    this.ghostCaret = opts.ghostCaret;
    this.input = opts.input;
    this.card = opts.card;

    this.onTick = opts.onTick || (() => {});
    this.onProgress = opts.onProgress || (() => {});
    this.onComplete = opts.onComplete || (() => {});
    this.onKey = opts.onKey || (() => {});
    this.onNeedMoreWords = opts.onNeedMoreWords || (() => []);
    this.onNextChar = opts.onNextChar || (() => {});

    this.words = [];
    this.wordIdx = 0;
    this.charIdx = 0;
    this.state = 'idle'; // 'idle' | 'running' | 'done'
    this.mode = 'time';
    this.subMode = 30;
    this.timerDirection = 'countdown';
    this.timeLimitSec = 30;
    this.hardcore = false;
    this.noBackspace = false;
    this.smoothCaret = true;
    this.ghostWpm = 0;

    this.startTime = 0;
    this.endTime = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.extraChars = 0;
    this.totalKeystrokes = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.scrollY = 0;
    this.lineHeight = 46;

    this.samples = [];
    this.keyStats = {}; // char -> { hits, errors, totalMs }
    this.lastKeyTime = 0;
    this.lastSampleSec = 0;

    this._rafCaret = 0;
    this._timerId = 0;
    this._ghostRaf = 0;
    this._ghostCharPos = 0;
    this._flatChars = [];
    this._tabPressed = false;
    this._syncingInput = false;

    this._bindEvents();
  }

  _bindEvents() {
    this.card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      this.focus();
    });

    this.input.addEventListener('focus', () => {
      this.card.classList.add('focused');
    });

    this.input.addEventListener('blur', () => {
      this.card.classList.remove('focused');
      document.body.classList.remove('is-typing');
    });

    this.input.addEventListener('keydown', (e) => {
      if (e.getModifierState) {
        const caps = document.getElementById('caps-warning');
        if (caps) caps.hidden = !e.getModifierState('CapsLock');
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        this._tabPressed = true;
        setTimeout(() => { this._tabPressed = false; }, 900);
        return;
      }

      if (e.key === 'Enter' && this._tabPressed) {
        e.preventDefault();
        this._tabPressed = false;
        this.restartCallback?.();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        this.restartCallback?.();
        return;
      }

      if (this.state === 'done') return;

      if (this.noBackspace && e.key === 'Backspace') {
        e.preventDefault();
        return;
      }

      // Ctrl/Alt + Backspace: clear current word or step back
      if (e.key === 'Backspace' && (e.ctrlKey || e.metaKey || e.altKey)) {
        e.preventDefault();
        this._clearCurrentWord();
        return;
      }

      // Backspace at start of current word -> step back to previous word if unfinished/erroneous
      if (e.key === 'Backspace' && this.charIdx === 0 && this.wordIdx > 0) {
        const prev = this.words[this.wordIdx - 1];
        if (prev && (prev.typed !== prev.text)) {
          e.preventDefault();
          this.words[this.wordIdx]?.el.classList.remove('active');
          this.wordIdx--;
          prev.el.classList.add('active');
          this.charIdx = prev.typed.length;
          prev.el.classList.remove('err-word');
          this._syncInputValue(prev.typed);
          this.scheduleCaret();
          this._emitNextChar();
        }
      }
    });

    this.input.addEventListener('input', () => {
      if (this._syncingInput || this.state === 'done') return;
      const val = this.input.value;

      // Handle space or newline submission (supports both Desktop & Mobile keyboards)
      if (val.endsWith(' ') || val.endsWith('\n')) {
        const clean = val.slice(0, -1);
        if (clean.length > 0 || this.charIdx > 0) {
          this._applyWordTyped(clean);
          if (this.state === 'running') this._advanceWord();
        } else {
          this._syncInputValue('');
        }
        return;
      }

      this._applyWordTyped(val);
    });

    // Sync countdown immediately when browser tab returns to foreground
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.state === 'running') this._tick();
    });

    // Recalculate caret smoothly on resize
    window.addEventListener('resize', () => {
      this._measureLineHeight();
      this.scheduleCaret(true);
    }, { passive: true });
  }

  _syncInputValue(v) {
    this._syncingInput = true;
    this.input.value = v;
    this._syncingInput = false;
  }

  focus() {
    if (this.state === 'done') return;
    this.input.focus({ preventScroll: true });
    this.card.classList.add('focused');
  }

  loadSession({ words, mode, subMode, timerDirection = 'countdown', timeLimitSec = 30, hardcore, noBackspace, smoothCaret, ghostWpm }) {
    this.stopTimers();
    this.mode = mode;
    this.subMode = subMode;
    this.timerDirection = timerDirection;
    this.timeLimitSec = Math.max(5, Math.min(3600, Math.round(Number(timeLimitSec) || 30)));
    this.hardcore = !!hardcore;
    this.noBackspace = !!noBackspace;
    this.smoothCaret = smoothCaret !== false;
    this.ghostWpm = ghostWpm || 0;

    this.words = [];
    this._flatChars = [];
    this.wordIdx = 0;
    this.charIdx = 0;
    this.state = 'idle';
    this.startTime = 0;
    this.endTime = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.extraChars = 0;
    this.totalKeystrokes = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.scrollY = 0;
    this.samples = [];
    this.keyStats = {};
    this.lastKeyTime = 0;
    this.lastSampleSec = 0;

    this.track.textContent = '';
    this.track.style.transform = 'translate3d(0, 0, 0)';
    this.card.classList.remove('completed');
    document.body.classList.remove('is-typing');

    this.caret.classList.add('idle');
    this.caret.classList.toggle('smooth', this.smoothCaret);
    if (this.ghostCaret) {
      this.ghostCaret.hidden = !(this.ghostWpm > 0);
      this.ghostCaret.style.transform = 'translate3d(0, 0, 0)';
    }

    this.appendWords(words);
    if (this.words[0]) this.words[0].el.classList.add('active');
    this._syncInputValue('');
    this._measureLineHeight();
    this.scheduleCaret(true);
    this._emitNextChar();
  }

  appendWords(wordStrings) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < wordStrings.length; i++) {
      const text = wordStrings[i];
      if (!text) continue;
      const wEl = document.createElement('div');
      wEl.className = 'w';
      const chars = [];
      for (let c = 0; c < text.length; c++) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = text[c];
        wEl.appendChild(s);
        chars.push(s);
        this._flatChars.push(s);
      }
      this.words.push({ text, typed: '', el: wEl, chars, extras: [] });
      frag.appendChild(wEl);
    }
    this.track.appendChild(frag);
  }

  _measureLineHeight() {
    if (this.words.length > 0) {
      const h = this.words[0].el.offsetHeight;
      if (h > 10) this.lineHeight = h;
    }
  }

  _startIfIdle() {
    if (this.state !== 'idle') return;
    this.state = 'running';
    this.startTime = performance.now();
    this.lastKeyTime = this.startTime;
    this.caret.classList.remove('idle');
    document.body.classList.add('is-typing');

    this._timerId = setInterval(() => this._tick(), 100);
    if (this.ghostWpm > 0 && this.ghostCaret) {
      this.ghostCaret.hidden = false;
      this._runGhostCaret();
    }
  }

  _tick() {
    if (this.state !== 'running') return;
    const now = performance.now();
    const elapsedSec = Math.max(0, (now - this.startTime) / 1000);

    try {
      if (this.timerDirection === 'countdown' && this.timeLimitSec > 0) {
        if (elapsedSec >= this.timeLimitSec) {
          this.onTick({ ...this.computeStats(this.timeLimitSec), remaining: 0, elapsed: this.timeLimitSec });
          this.finish();
          return;
        }
        this.onTick(this.computeStats(elapsedSec));
      } else {
        this.onTick(this.computeStats(elapsedSec));
      }
    } catch (err) {
      console.error('Tick HUD error:', err);
    }

    const wholeSec = Math.floor(elapsedSec);
    if (wholeSec > this.lastSampleSec && wholeSec >= 1) {
      this.lastSampleSec = wholeSec;
      const st = this.computeStats(elapsedSec);
      this.samples.push({ sec: wholeSec, wpm: st.wpm, raw: st.raw, acc: st.acc });
    }
  }

  _runGhostCaret() {
    const step = () => {
      if (this.state !== 'running' || !this.ghostWpm || !this._flatChars.length) return;
      const elapsedMin = (performance.now() - this.startTime) / 60000;
      const charTarget = Math.floor(this.ghostWpm * 5 * elapsedMin);
      const node = this._flatChars[Math.min(charTarget, this._flatChars.length - 1)];
      if (node && this.ghostCaret) {
        const wEl = node.parentElement;
        const x = wEl.offsetLeft + node.offsetLeft;
        const y = wEl.offsetTop - this.scrollY;
        this.ghostCaret.style.transform = `translate3d(${x}px, ${y + 3}px, 0)`;
      }
      this._ghostRaf = requestAnimationFrame(step);
    };
    this._ghostRaf = requestAnimationFrame(step);
  }

  _applyWordTyped(newTyped) {
    const w = this.words[this.wordIdx];
    if (!w) return;
    this._startIfIdle();

    const prevTyped = w.typed;
    const now = performance.now();
    const deltaMs = Math.min(2000, Math.max(0, now - this.lastKeyTime));
    this.lastKeyTime = now;

    const isAdd = newTyped.length > prevTyped.length;
    if (isAdd) {
      this.totalKeystrokes++;
      const addedIdx = newTyped.length - 1;
      const expectedChar = w.text[addedIdx];
      const typedChar = newTyped[addedIdx];
      const isMatch = expectedChar !== undefined && typedChar === expectedChar;

      if (expectedChar) {
        const k = expectedChar.toLowerCase();
        const ks = this.keyStats[k] || (this.keyStats[k] = { hits: 0, errors: 0, totalMs: 0 });
        ks.hits++;
        ks.totalMs += deltaMs;
        if (!isMatch) ks.errors++;
      }

      if (isMatch) {
        this.correctChars++;
        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        this.onKey(true, typedChar);
      } else {
        this.incorrectChars++;
        this.combo = 0;
        this.onKey(false, typedChar);
        if (this.hardcore) {
          w.typed = newTyped;
          this._renderWordDiff(w);
          this.finish('hardcore');
          return;
        }
      }
    } else if (newTyped.length < prevTyped.length) {
      if (this.noBackspace) {
        this._syncInputValue(prevTyped);
        return;
      }
      this.onKey('back', '');
    }

    w.typed = newTyped;
    this.charIdx = newTyped.length;
    this._renderWordDiff(w);
    this.scheduleCaret();
    this._emitNextChar();

    const elapsedSec = Math.max(0, (now - this.startTime) / 1000);
    if (this.timerDirection === 'countdown' && this.timeLimitSec > 0 && elapsedSec >= this.timeLimitSec) {
      this.onProgress({ ...this.computeStats(this.timeLimitSec), remaining: 0, elapsed: this.timeLimitSec });
      this.finish();
      return;
    }
    this.onProgress(this.computeStats(elapsedSec));

    const continuousMode = this.mode === 'time' || this.mode === 'zen' || (this.timerDirection === 'countdown' && this.mode !== 'words');

    // Auto-append more words when approaching end in continuous modes
    if (continuousMode && (this.words.length - this.wordIdx) <= 10) {
      for (let b = 0; b < 6 && (this.words.length - this.wordIdx) < 28; b++) {
        const more = this.onNeedMoreWords(35);
        if (!more || !more.length) break;
        this.appendWords(more);
      }
    }

    // Auto-complete on last character of last word in finite modes
    if (!continuousMode && this.wordIdx === this.words.length - 1) {
      if (w.typed === w.text) {
        this.finish();
      }
    }
  }

  _renderWordDiff(w) {
    const len = w.text.length;
    const tLen = w.typed.length;

    for (let i = 0; i < len; i++) {
      const span = w.chars[i];
      if (i < tLen) {
        span.className = w.typed[i] === w.text[i] ? 'ch ok' : 'ch err';
      } else {
        span.className = 'ch';
      }
    }

    // Handle extra characters beyond word length (max 10 extras to prevent DOM abuse)
    const desiredExtras = Math.min(10, Math.max(0, tLen - len));
    while (w.extras.length > desiredExtras) {
      const ex = w.extras.pop();
      ex.remove();
    }
    while (w.extras.length < desiredExtras) {
      const exIdx = len + w.extras.length;
      const ex = document.createElement('span');
      ex.className = 'ch extra';
      ex.textContent = w.typed[exIdx];
      w.el.appendChild(ex);
      w.extras.push(ex);
    }
    for (let j = 0; j < w.extras.length; j++) {
      const ch = w.typed[len + j];
      if (w.extras[j].textContent !== ch) w.extras[j].textContent = ch;
    }
  }

  _clearCurrentWord() {
    const w = this.words[this.wordIdx];
    if (!w) return;
    if (w.typed.length === 0 && this.wordIdx > 0) {
      const prev = this.words[this.wordIdx - 1];
      if (prev.typed !== prev.text) {
        w.el.classList.remove('active');
        this.wordIdx--;
        prev.typed = '';
        prev.el.classList.add('active');
        prev.el.classList.remove('err-word');
        this._renderWordDiff(prev);
        this.charIdx = 0;
        this._syncInputValue('');
        this.scheduleCaret();
        this._emitNextChar();
      }
      return;
    }
    w.typed = '';
    this.charIdx = 0;
    this._renderWordDiff(w);
    this._syncInputValue('');
    this.scheduleCaret();
    this._emitNextChar();
  }

  _advanceWord() {
    const w = this.words[this.wordIdx];
    if (!w) return;
    const hasError = w.typed !== w.text;
    w.el.classList.remove('active');
    w.el.classList.toggle('err-word', hasError);
    if (!hasError) {
      this.correctChars++; // count space as valid character
    } else if (this.hardcore) {
      this.finish('hardcore');
      return;
    }

    this.wordIdx++;
    if (this.words[this.wordIdx]) this.words[this.wordIdx].el.classList.add('active');
    this.charIdx = 0;
    this._syncInputValue('');

    const continuousMode = this.mode === 'time' || this.mode === 'zen' || (this.timerDirection === 'countdown' && this.mode !== 'words');

    // Lazy append more words for endless/countdown modes
    if (continuousMode && (this.words.length - this.wordIdx) <= 18) {
      for (let b = 0; b < 6 && (this.words.length - this.wordIdx) < 35; b++) {
        const more = this.onNeedMoreWords(35);
        if (!more || !more.length) break;
        this.appendWords(more);
      }
    }

    if (!continuousMode && this.wordIdx >= this.words.length) {
      this.finish();
      return;
    }

    this.scheduleCaret();
    this._emitNextChar();
    const elapsedSec = Math.max(0, (performance.now() - this.startTime) / 1000);
    if (this.timerDirection === 'countdown' && this.timeLimitSec > 0 && elapsedSec >= this.timeLimitSec) {
      this.onProgress({ ...this.computeStats(this.timeLimitSec), remaining: 0, elapsed: this.timeLimitSec });
      this.finish();
      return;
    }
    this.onProgress(this.computeStats(elapsedSec));
  }

  _emitNextChar() {
    const w = this.words[this.wordIdx];
    if (!w) return this.onNextChar('');
    if (this.charIdx < w.text.length) {
      this.onNextChar(w.text[this.charIdx]);
    } else {
      this.onNextChar(' ');
    }
  }

  scheduleCaret(instant = false) {
    if (this._rafCaret) cancelAnimationFrame(this._rafCaret);
    this._rafCaret = requestAnimationFrame(() => {
      this._rafCaret = 0;
      const w = this.words[this.wordIdx];
      if (!w) return;

      // Read phase
      const wTop = w.el.offsetTop;
      const wLeft = w.el.offsetLeft;
      let cx = 0;
      if (this.charIdx === 0) {
        cx = wLeft;
      } else if (this.charIdx < w.chars.length) {
        cx = wLeft + w.chars[this.charIdx].offsetLeft;
      } else if (w.extras.length > 0) {
        const lastEx = w.extras[w.extras.length - 1];
        cx = wLeft + lastEx.offsetLeft + lastEx.offsetWidth;
      } else if (w.chars.length > 0) {
        const lastCh = w.chars[w.chars.length - 1];
        cx = wLeft + lastCh.offsetLeft + lastCh.offsetWidth;
      }

      // Line windowing: keep active line on row 2 once user passes row 2
      let targetScroll = this.scrollY;
      const relTop = wTop - this.scrollY;
      if (relTop >= this.lineHeight * 1.65) {
        targetScroll = Math.max(0, wTop - this.lineHeight);
      } else if (relTop < 0) {
        targetScroll = Math.max(0, wTop);
      }

      // Write phase (GPU transforms only)
      if (targetScroll !== this.scrollY) {
        this.scrollY = targetScroll;
        this.track.style.transform = `translate3d(0, -${this.scrollY}px, 0)`;
      }

      const cy = wTop - this.scrollY + 4;
      if (instant) this.caret.style.transition = 'none';
      this.caret.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (instant) {
        // Restore CSS transition on next frame
        requestAnimationFrame(() => { this.caret.style.transition = ''; });
      }
    });
  }

  computeStats(elapsedSec) {
    const mins = Math.max(elapsedSec / 60, 1 / 60);
    const wpm = Math.max(0, Math.round((this.correctChars / 5) / mins));
    const totalTyped = Math.max(1, this.correctChars + this.incorrectChars);
    const raw = Math.max(0, Math.round((totalTyped / 5) / mins));
    const acc = Math.min(100, Math.max(0, Math.round((this.correctChars / totalTyped) * 100)));
    const rem = this.timerDirection === 'countdown' && this.timeLimitSec > 0
      ? Math.max(0, Math.ceil(this.timeLimitSec - elapsedSec))
      : Math.floor(elapsedSec);
    return {
      wpm,
      raw,
      acc,
      combo: this.combo,
      maxCombo: this.maxCombo,
      wordIdx: this.wordIdx,
      totalWords: this.words.length,
      elapsed: elapsedSec,
      remaining: rem
    };
  }

  stopTimers() {
    if (this._timerId) clearInterval(this._timerId);
    if (this._ghostRaf) cancelAnimationFrame(this._ghostRaf);
    if (this._rafCaret) cancelAnimationFrame(this._rafCaret);
    this._timerId = 0;
    this._ghostRaf = 0;
    this._rafCaret = 0;
  }

  finish(reason = 'normal') {
    if (this.state === 'done') return;
    this.state = 'done';
    this.endTime = performance.now();
    this.stopTimers();
    this.card.classList.add('completed');
    this.card.classList.remove('focused');
    document.body.classList.remove('is-typing');
    this.input.blur();

    const elapsedSec = Math.max(0.5, (this.endTime - (this.startTime || this.endTime)) / 1000);
    const final = this.computeStats(elapsedSec);
    if (this.samples.length === 0 || this.samples[this.samples.length - 1].sec < Math.floor(elapsedSec)) {
      this.samples.push({ sec: Math.max(1, Math.round(elapsedSec)), wpm: final.wpm, raw: final.raw, acc: final.acc });
    }

    // Consistency (100 - CV of WPM samples)
    let consistency = 100;
    if (this.samples.length > 1) {
      const wpms = this.samples.map((s) => s.wpm);
      const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length || 1;
      const variance = wpms.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / wpms.length;
      const cv = (Math.sqrt(variance) / mean) * 100;
      consistency = Math.max(0, Math.min(100, Math.round(100 - cv)));
    }

    this.onComplete({
      ...final,
      consistency,
      elapsedSec: Math.round(elapsedSec),
      correctChars: this.correctChars,
      incorrectChars: this.incorrectChars,
      maxCombo: this.maxCombo,
      samples: this.samples,
      keyStats: this.keyStats,
      reason
    });
  }
}
