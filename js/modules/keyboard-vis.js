// Lazy-Loaded Live Mechanical Keyboard Visualizer + 10-Finger Zone Guide (O(1) key highlight, PRD F-010)
import { FINGER_MAP } from './lessons.js';

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  [' ']
];

export class KeyboardVisualizer {
  constructor(dockEl) {
    this.dock = dockEl;
    this.keyMap = new Map();
    this.currentTarget = null;
    this.guideBadge = null;
    this.showFingerZones = true;
    this.rendered = false;
  }

  mount() {
    if (this.rendered) return;
    this.rendered = true;

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:0.77rem;color:var(--sub)';
    header.innerHTML = `
      <div id="kb-finger-guide" style="font-weight:700;color:var(--text)">🖐️ Peta 10 Jari siap — letakkan telunjuk di <kbd>F</kbd> &amp; <kbd>J</kbd></div>
      <button type="button" id="kb-toggle-zones" class="cat-pill active" style="padding:3px 10px;font-size:0.72rem">🎨 Warna Zona Jari</button>
    `;
    this.guideBadge = header.querySelector('#kb-finger-guide');

    const wrap = document.createElement('div');
    wrap.className = 'kb-wrap';

    ROWS.forEach((row) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      row.forEach((k) => {
        const el = document.createElement('div');
        el.className = 'kb-key' + (k === ' ' ? ' space' : '');
        const label = k === ' ' ? 'SPASI (JEMPOL)' : k.toUpperCase();
        el.textContent = label;
        if (k === 'f' || k === 'j') {
          el.style.textDecoration = 'underline';
          el.title = 'Tonjolan acuan telunjuk (Home Row)';
        }
        const fInfo = FINGER_MAP[k];
        if (fInfo) {
          el.dataset.fingerColor = fInfo[1];
          el.style.borderBottom = `3px solid ${fInfo[1]}`;
        }
        this.keyMap.set(k, el);
        rowEl.appendChild(el);
      });
      wrap.appendChild(rowEl);
    });

    const toggleBtn = header.querySelector('#kb-toggle-zones');
    toggleBtn.onclick = () => {
      this.showFingerZones = !this.showFingerZones;
      toggleBtn.classList.toggle('active', this.showFingerZones);
      this.keyMap.forEach((el) => {
        const col = el.dataset.fingerColor;
        el.style.borderBottom = (this.showFingerZones && col) ? `3px solid ${col}` : '';
      });
    };

    this.dock.textContent = '';
    this.dock.appendChild(header);
    this.dock.appendChild(wrap);
  }

  setTarget(ch) {
    if (!this.rendered) return;
    if (this.currentTarget) {
      this.currentTarget.classList.remove('target');
      this.currentTarget = null;
    }
    if (!ch) return;
    const lower = ch.toLowerCase();
    const isUpper = ch !== lower && ch.toUpperCase() === ch;
    const node = this.keyMap.get(lower);
    if (node) {
      node.classList.add('target');
      this.currentTarget = node;
    }
    if (this.guideBadge) {
      const fInfo = FINGER_MAP[lower];
      const keyLabel = ch === ' ' ? 'SPASI' : ch;
      if (fInfo) {
        const shiftHint = isUpper ? ' + Shift (Kelingking Lawan)' : '';
        this.guideBadge.innerHTML = `🖐️ Gunakan <span style="color:${fInfo[1]}">${fInfo[0]}</span> untuk tombol <kbd>${escapeHtml(keyLabel)}</kbd>${shiftHint}`;
      } else {
        this.guideBadge.innerHTML = `🖐️ Ketik tombol <kbd>${escapeHtml(keyLabel)}</kbd>`;
      }
    }
  }

  flashKey(ch) {
    if (!this.rendered || !ch) return;
    const node = this.keyMap.get(ch.toLowerCase());
    if (!node) return;
    node.classList.add('pressed');
    setTimeout(() => node.classList.remove('pressed'), 95);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
