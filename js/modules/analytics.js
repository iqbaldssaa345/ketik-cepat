// Lazy-Loaded Result View, Shareable PNG Result Card (F-028), Streak/XP Badges (F-025/F-026), Heatmap & Backup Export/Import
import { getHistory, clearHistory, idbGet, idbSet, addHistoryEntry, loadPrefs, savePrefs, loadPBs } from './storage.js';
import { loadGamification, getLevelFromXp } from './lessons.js';

export function renderInlineResult({
  container, result, isNewPB, targetWpm = 0, modeLabel, gamifyInfo = null,
  onRestart, onNewText, onOpenStats, onPracticeWeak
}) {
  const weakKeys = Object.entries(result.keyStats || {})
    .filter(([, v]) => v.errors > 0)
    .sort((a, b) => (b[1].errors / b[1].hits) - (a[1].errors / a[1].hits))
    .slice(0, 5);

  const targetHtml = targetWpm > 0
    ? (result.wpm >= targetWpm
      ? ` · <span style="color:#10b981">🎯 Target ${targetWpm} WPM Tercapai!</span>`
      : ` · <span style="color:var(--sub)">🎯 Target: ${targetWpm} WPM</span>`)
    : '';

  const xpHtml = gamifyInfo
    ? `<span style="font-size:0.76rem;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent);font-weight:700">+${gamifyInfo.gainedXp} XP · Lv.${gamifyInfo.level} · 🔥 Streak ${gamifyInfo.streakDays} Hari</span>`
    : '';

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span style="font-size:0.75rem;font-weight:700;color:var(--sub);text-transform:uppercase;letter-spacing:0.08em">${escapeHtml(modeLabel)}</span>
          ${xpHtml}
        </div>
        <h3 style="margin:4px 0 0;font-size:1.15rem">${result.reason === 'hardcore' ? '⚡ Sesi Hardcore Berakhir' : '✨ Hasil KetikKilat'}${isNewPB ? ' · <span style="color:var(--accent)">🏆 REKOR BARU!</span>' : ''}${targetHtml}</h3>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-primary" id="res-restart">↻ Ulangi (Esc)</button>
        <button class="btn-secondary" id="res-new">🔀 Teks Baru</button>
        <button class="btn-secondary" id="res-share-card" title="Unduh gambar kartu hasil bertema untuk dibagikan">📸 Kartu Hasil (.png)</button>
        <button class="btn-secondary" id="res-stats">📊 Heatmap &amp; Progres</button>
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
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:0.82rem;color:var(--sub)">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span>Tombol perlu latihan:</span>
          ${weakKeys.map(([k, v]) => `<span class="hm-key" style="height:26px;min-width:26px;border-color:var(--error);color:var(--error)">${escapeHtml(k.toUpperCase())} <small style="opacity:.75;margin-left:3px">${v.errors}x</small></span>`).join('')}
        </div>
        ${onPracticeWeak ? `<button class="btn-secondary" id="res-drill-weak" style="padding:6px 12px;font-size:0.78rem">🎯 Latih Tombol Lemah (Adaptif)</button>` : ''}
      </div>
    ` : '<div style="font-size:0.82rem;color:#10b981;font-weight:600">✓ Presisi sempurna! Tidak ada tombol bermasalah.</div>'}
  `;

  container.querySelector('#res-restart').onclick = onRestart;
  container.querySelector('#res-new').onclick = onNewText;
  container.querySelector('#res-stats').onclick = onOpenStats;
  container.querySelector('#res-share-card').onclick = () => downloadResultShareCard(result, modeLabel, isNewPB);
  const weakBtn = container.querySelector('#res-drill-weak');
  if (weakBtn && onPracticeWeak) weakBtn.onclick = onPracticeWeak;
  container.hidden = false;
}

// Theme-aware PNG Share Card Generator (PRD F-028, 0 external deps)
function downloadResultShareCard(result, modeLabel, isNewPB) {
  const cs = getComputedStyle(document.documentElement);
  const bg = cs.getPropertyValue('--bg').trim() || '#0c0e14';
  const elev = cs.getPropertyValue('--bg-elev').trim() || '#131722';
  const text = cs.getPropertyValue('--text').trim() || '#eef2ff';
  const sub = cs.getPropertyValue('--sub').trim() || '#64748b';
  const accent = cs.getPropertyValue('--accent').trim() || '#f59e0b';

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 560);

  ctx.fillStyle = elev;
  roundRect(ctx, 38, 38, 1004, 484, 28);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('⚡ KetikKilat — Hasil Latihan Mengetik', 82, 98);

  ctx.fillStyle = sub;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(`${modeLabel}${isNewPB ? '  •  🏆 REKOR PRIBADI BARU' : ''}  •  ${new Date().toLocaleDateString('id-ID')}`, 82, 134);

  // Giant WPM KPI
  ctx.fillStyle = accent;
  ctx.font = '800 132px ui-monospace, Consolas, monospace';
  ctx.fillText(String(result.wpm), 82, 290);
  ctx.fillStyle = sub;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('WPM BERSIH', 86, 330);

  // Secondary Metrics
  const stats = [
    ['AKURASI', `${result.acc}%`],
    ['RAW WPM', `${result.raw}`],
    ['KONSISTENSI', `${result.consistency}%`],
    ['MAX STREAK', `${result.maxCombo}`]
  ];
  stats.forEach(([lbl, val], idx) => {
    const x = 430 + (idx % 2) * 290;
    const y = 215 + Math.floor(idx / 2) * 115;
    ctx.fillStyle = text;
    ctx.font = '800 48px ui-monospace, Consolas, monospace';
    ctx.fillText(val, x, y);
    ctx.fillStyle = sub;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(lbl, x, y + 28);
  });

  // Mini Sparkline
  const samples = result.samples || [];
  if (samples.length > 1) {
    const sx = 82, sy = 385, sw = 916, sh = 92;
    const maxY = Math.max(40, ...samples.map((s) => s.wpm));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    samples.forEach((s, i) => {
      const px = sx + (i / (samples.length - 1)) * sw;
      const py = sy + sh - (s.wpm / maxY) * sh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `KetikKilat-${result.wpm}WPM-${result.acc}pct.png`;
  a.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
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
  const g = loadGamification();
  const { level, nextXp } = getLevelFromXp(g.xp);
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
  const trendSamples = history.slice(0, 25).reverse().map((h, idx) => ({ sec: idx + 1, wpm: h.wpm, raw: h.raw }));

  container.innerHTML = `
    <div class="res-grid" style="margin-bottom:14px">
      <div class="res-kpi highlight"><div class="k-lbl">Rekor WPM</div><div class="k-val">${bestWpm}</div></div>
      <div class="res-kpi"><div class="k-lbl">Rata-rata WPM</div><div class="k-val">${avgWpm}</div></div>
      <div class="res-kpi"><div class="k-lbl">Rata-rata Akurasi</div><div class="k-val">${avgAcc}%</div></div>
      <div class="res-kpi"><div class="k-lbl">Streak Harian</div><div class="k-val">🔥 ${g.streakDays}</div></div>
      <div class="res-kpi"><div class="k-lbl">Target Hari Ini</div><div class="k-val">${g.todayTests}/${g.dailyGoalTests}</div></div>
      <div class="res-kpi"><div class="k-lbl">Level ${level}</div><div class="k-val" style="font-size:1.1rem">${g.xp} <small style="font-size:0.72rem;color:var(--sub)">/ ${nextXp} XP</small></div></div>
    </div>

    ${g.badges.length ? `
      <div class="chart-box" style="margin-bottom:14px">
        <div style="font-size:0.8rem;font-weight:700;margin-bottom:8px">🏅 Lencana Pencapaian (${g.badges.length})</div>
        <div style="display:flex;gap:7px;flex-wrap:wrap">
          ${g.badges.map((b) => `<span class="cat-pill active" style="cursor:default">🏅 ${escapeHtml(b)}</span>`).join('')}
        </div>
      </div>
    ` : ''}

    ${trendSamples.length > 1 ? `
      <div class="chart-box" style="margin-bottom:14px">
        <div style="font-size:0.8rem;font-weight:700;margin-bottom:6px">📈 Tren Perkembangan WPM (${trendSamples.length} Sesi Terakhir)</div>
        ${buildSvgChart(trendSamples)}
      </div>
    ` : ''}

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
      <h4 style="margin:0">Riwayat Sesi Terakhir (${totalTests})</h4>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-secondary" id="st-export-csv">📥 Ekspor CSV</button>
        <button class="btn-secondary" id="st-export-json">💾 Cadangan JSON</button>
        <label class="btn-secondary" style="cursor:pointer">📂 Pulihkan JSON<input type="file" id="st-import-json" accept=".json,application/json" hidden></label>
        <button class="btn-danger" id="st-clear">🗑️ Hapus Riwayat</button>
      </div>
    </div>

    <div style="overflow-x:auto">
      <table class="history-table">
        <thead><tr><th>Waktu</th><th>Mode</th><th>WPM</th><th>Raw</th><th>Akurasi</th><th>Konsistensi</th></tr></thead>
        <tbody>
          ${history.slice(0, 35).map((h) => `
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
    a.download = 'ketikkilat-riwayat.csv';
    a.click();
    onToast('Riwayat CSV diunduh!');
  };

  // Local Device Backup Export/Import (PRD F-027 & F-032)
  container.querySelector('#st-export-json').onclick = async () => {
    const customThemes = (await idbGet('custom_themes')) || [];
    const payload = {
      product: 'KetikKilat',
      exportedAt: new Date().toISOString(),
      prefs: loadPrefs(),
      pbs: loadPBs(),
      gamification: loadGamification(),
      keyAgg: statsMap,
      customThemes,
      history
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ketikkilat-backup.json';
    a.click();
    onToast('File cadangan JSON berhasil diunduh!');
  };

  container.querySelector('#st-import-json').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.prefs) savePrefs(parsed.prefs);
      if (parsed.keyAgg) await idbSet('key_agg_stats', parsed.keyAgg);
      if (parsed.customThemes) await idbSet('custom_themes', parsed.customThemes);
      if (Array.isArray(parsed.history)) {
        for (const item of parsed.history.slice(0, 150).reverse()) {
          const { id, ...rest } = item;
          await addHistoryEntry(rest);
        }
      }
      onToast('Cadangan berhasil dipulihkan!');
      renderStatsModal({ container, onToast });
    } catch {
      onToast('File cadangan JSON tidak valid.');
    }
  });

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
