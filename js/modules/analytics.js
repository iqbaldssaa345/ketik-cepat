// Lazy-Loaded Result View, SVG WPM Chart, Per-Key Heatmap & History Analytics
import { getHistory, clearHistory, idbGet } from './storage.js';

export function renderInlineResult({ container, result, isNewPB, targetWpm = 0, modeLabel, onRestart, onNewText, onOpenStats }) {
  const weakKeys = Object.entries(result.keyStats || {})
    .filter(([, v]) => v.errors > 0)
    .sort((a, b) => (b[1].errors / b[1].hits) - (a[1].errors / a[1].hits))
    .slice(0, 5);

  const targetHtml = targetWpm > 0
    ? (result.wpm >= targetWpm
      ? ` · <span style="color:#10b981">🎯 Target ${targetWpm} WPM Tercapai!</span>`
      : ` · <span style="color:var(--sub)">🎯 Target: ${targetWpm} WPM</span>`)
    : '';

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
      <div>
        <span style="font-size:0.75rem;font-weight:700;color:var(--sub);text-transform:uppercase;letter-spacing:0.08em">${escapeHtml(modeLabel)}</span>
        <h3 style="margin:2px 0 0;font-size:1.15rem">${result.reason === 'hardcore' ? '⚡ Sesi Hardcore Berakhir' : '✨ Hasil Mengetik'}${isNewPB ? ' · <span style="color:var(--accent)">🏆 REKOR BARU!</span>' : ''}${targetHtml}</h3>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-primary" id="res-restart">↻ Ulangi (Esc)</button>
        <button class="btn-secondary" id="res-new">🔀 Teks Baru</button>
        <button class="btn-secondary" id="res-stats">📊 Heatmap & Riwayat</button>
      </div>
    </div>

    <div class="res-grid">
      <div class="res-kpi highlight"><div class="k-lbl">WPM</div><div class="k-val">${result.wpm}</div></div>
      <div class="res-kpi"><div class="k-lbl">Akurasi</div><div class="k-val">${result.acc}%</div></div>
      <div class="res-kpi"><div class="k-lbl">Raw WPM</div><div class="k-val">${result.raw}</div></div>
      <div class="res-kpi"><div class="k-lbl">Konsistensi</div><div class="k-val">${result.consistency}%</div></div>
      <div class="res-kpi"><div class="k-lbl">Karakter</div><div class="k-val" style="font-size:1.25rem">${result.correctChars}<span style="color:var(--sub);font-size:0.9rem">/${result.incorrectChars} err</span></div></div>
      <div class="res-kpi"><div class="k-lbl">Max Streak</div><div class="k-val">${result.maxCombo}</div></div>
    </div>

    <div class="chart-box">
      <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--sub);margin-bottom:6px">
        <span>Grafik Kecepatan per Detik (Aksen: WPM · Abu: Raw)</span>
        <span>${result.elapsedSec} detik</span>
      </div>
      ${buildSvgChart(result.samples)}
    </div>

    ${weakKeys.length ? `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.82rem;color:var(--sub)">
        <span>Tombol perlu latihan:</span>
        ${weakKeys.map(([k, v]) => `<span class="hm-key" style="height:26px;min-width:26px;border-color:var(--error);color:var(--error)">${escapeHtml(k.toUpperCase())} <small style="opacity:.75;margin-left:3px">${v.errors}x</small></span>`).join('')}
      </div>
    ` : '<div style="font-size:0.82rem;color:#10b981;font-weight:600">✓ Presisi sempurna! Tidak ada tombol bermasalah.</div>'}
  `;

  container.querySelector('#res-restart').onclick = onRestart;
  container.querySelector('#res-new').onclick = onNewText;
  container.querySelector('#res-stats').onclick = onOpenStats;
  container.hidden = false;
}

function buildSvgChart(samples = []) {
  if (!samples.length) return '<div style="color:var(--sub);font-size:0.8rem">Belum cukup data detik.</div>';
  const w = 680;
  const h = 160;
  const pad = 22;
  const maxY = Math.max(40, ...samples.map((s) => Math.max(s.wpm, s.raw)));
  const xStep = samples.length > 1 ? (w - pad * 2) / (samples.length - 1) : 0;

  const toPt = (val, i) => {
    const x = pad + (samples.length > 1 ? i * xStep : (w - pad * 2) / 2);
    const y = h - pad - ((val / maxY) * (h - pad * 2));
    return [x.toFixed(1), y.toFixed(1)];
  };

  const wpmPts = samples.map((s, i) => toPt(s.wpm, i));
  const rawPts = samples.map((s, i) => toPt(s.raw, i));
  const pathFrom = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');

  return `
    <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="var(--border)" />
      <line x1="${pad}" y1="${pad}" x2="${w - pad}" y2="${pad}" stroke="var(--border)" stroke-dasharray="4 4" />
      <text x="4" y="${pad + 4}" fill="var(--sub)" font-size="11">${maxY}</text>
      <text x="4" y="${h - pad}" fill="var(--sub)" font-size="11">0</text>
      <path d="${pathFrom(rawPts)}" fill="none" stroke="var(--sub)" stroke-width="2" stroke-dasharray="4 3" opacity="0.65" />
      <path d="${pathFrom(wpmPts)}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${wpmPts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--accent)"><title>${samples[i].sec}s: ${samples[i].wpm} WPM</title></circle>`).join('')}
    </svg>
  `;
}

export async function renderStatsModal({ container, onToast }) {
  const [history, keyAgg] = await Promise.all([getHistory(150), idbGet('key_agg_stats')]);
  const totalTests = history.length;
  const bestWpm = totalTests ? Math.max(...history.map((h) => h.wpm)) : 0;
  const avgWpm = totalTests ? Math.round(history.reduce((a, b) => a + b.wpm, 0) / totalTests) : 0;
  const avgAcc = totalTests ? Math.round(history.reduce((a, b) => a + b.acc, 0) / totalTests) : 0;

  const rows = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm']
  ];

  const statsMap = keyAgg || {};

  container.innerHTML = `
    <div class="res-grid">
      <div class="res-kpi highlight"><div class="k-lbl">Rekor WPM</div><div class="k-val">${bestWpm}</div></div>
      <div class="res-kpi"><div class="k-lbl">Rata-rata WPM</div><div class="k-val">${avgWpm}</div></div>
      <div class="res-kpi"><div class="k-lbl">Rata-rata Akurasi</div><div class="k-val">${avgAcc}%</div></div>
      <div class="res-kpi"><div class="k-lbl">Total Sesi</div><div class="k-val">${totalTests}</div></div>
    </div>

    <div class="chart-box">
      <div style="font-size:0.8rem;font-weight:700;margin-bottom:10px">Heatmap Akurasi Tombol (Hijau = Presisi · Merah = Sering Salah)</div>
      <div class="heatmap-rows">
        ${rows.map((r) => `
          <div class="hm-row">
            ${r.map((k) => {
              const s = statsMap[k];
              let bg = 'var(--bg-elev)';
              let title = `${k.toUpperCase()}: belum ada data`;
              if (s && s.hits > 0) {
                const errRate = s.errors / s.hits;
                const avgMs = Math.round(s.totalMs / s.hits);
                if (errRate > 0.12) bg = 'rgba(244, 63, 94, 0.35)';
                else if (errRate > 0.04) bg = 'rgba(245, 158, 11, 0.32)';
                else bg = 'rgba(16, 185, 129, 0.28)';
                title = `${k.toUpperCase()}: ${s.hits}x ketik, ${s.errors} salah (${Math.round((1 - errRate) * 100)}% akurat, ~${avgMs}ms)`;
              }
              return `<div class="hm-key" style="background:${bg}" title="${title}">${k.toUpperCase()}</div>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <h4 style="margin:0">Riwayat Sesi Terakhir</h4>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-secondary" id="st-export-csv">📥 Ekspor CSV</button>
        <button class="btn-danger" id="st-clear">🗑️ Hapus Riwayat</button>
      </div>
    </div>

    <div style="overflow-x:auto">
      <table class="history-table">
        <thead><tr><th>Waktu</th><th>Mode</th><th>WPM</th><th>Raw</th><th>Akurasi</th><th>Konsistensi</th></tr></thead>
        <tbody>
          ${history.slice(0, 30).map((h) => `
            <tr>
              <td>${new Date(h.ts).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td>
              <td>${escapeHtml(h.modeLabel)}</td>
              <td style="font-weight:700;color:var(--accent)">${h.wpm}</td>
              <td>${h.raw}</td>
              <td>${h.acc}%</td>
              <td>${h.consistency}%</td>
            </tr>
          `).join('') || '<tr><td colspan="6" style="color:var(--sub)">Belum ada riwayat latihan.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  container.querySelector('#st-export-csv').onclick = () => {
    const csv = ['ts,mode,wpm,raw,acc,consistency']
      .concat(history.map((h) => `${new Date(h.ts).toISOString()},"${h.modeLabel}",${h.wpm},${h.raw},${h.acc},${h.consistency}`))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ketikcepat-riwayat.csv';
    a.click();
    onToast('Riwayat CSV diunduh!');
  };

  container.querySelector('#st-clear').onclick = async () => {
    if (!confirm('Hapus semua riwayat latihan lokal?')) return;
    await clearHistory();
    onToast('Riwayat dihapus');
    renderStatsModal({ container, onToast });
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
