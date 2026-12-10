// Lazy-Loaded Live Mechanical Keyboard Visualizer (O(1) key highlight)

const ROWS = [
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
    this.rendered = false;
  }

  mount() {
    if (this.rendered) return;
    this.rendered = true;
    const wrap = document.createElement('div');
    wrap.className = 'kb-wrap';

    ROWS.forEach((row) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      row.forEach((k) => {
        const el = document.createElement('div');
        el.className = 'kb-key' + (k === ' ' ? ' space' : '');
        el.textContent = k === ' ' ? 'SPASI' : k.toUpperCase();
        this.keyMap.set(k, el);
        rowEl.appendChild(el);
      });
      wrap.appendChild(rowEl);
    });

    this.dock.textContent = '';
    this.dock.appendChild(wrap);
  }

  setTarget(ch) {
    if (!this.rendered) return;
    if (this.currentTarget) {
      this.currentTarget.classList.remove('target');
      this.currentTarget = null;
    }
    if (!ch) return;
    const node = this.keyMap.get(ch.toLowerCase());
    if (node) {
      node.classList.add('target');
      this.currentTarget = node;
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
