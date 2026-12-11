import React from 'react';
import { Badge, Button, Card, Chip, List, ListItem } from 'konsta/react';
import { Award, ImageDown, RotateCcw, Shuffle, Target } from 'lucide-react';
import type { SessionResult } from '../engine/core';

interface ResultCardProps {
  result: SessionResult;
  isNewPB: boolean;
  targetWpm?: number;
  xpGained: number;
  streakDays: number;
  onRestart: () => void;
  onNewText: () => void;
  onDrillWeakKeys: () => void;
}

function downloadSharePng(result: SessionResult, isNewPB: boolean) {
  const cs = getComputedStyle(document.documentElement);
  const bg = cs.getPropertyValue('--kk-bg').trim() || '#000000';
  const elev = cs.getPropertyValue('--kk-elev').trim() || '#1c1c1e';
  const text = cs.getPropertyValue('--kk-text').trim() || '#f5f5f7';
  const sub = cs.getPropertyValue('--kk-sub').trim() || '#8e8e93';
  const accent = cs.getPropertyValue('--kk-accent').trim() || '#0a84ff';

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 560);

  ctx.fillStyle = elev;
  ctx.beginPath();
  ctx.roundRect(40, 40, 1000, 480, 28);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('KETIKKILAT', 84, 96);

  ctx.fillStyle = sub;
  ctx.font = '500 18px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(
    `${result.modeLabel}${isNewPB ? '  ·  Rekor Pribadi Baru' : ''}  ·  ${new Date(result.ts).toLocaleDateString('id-ID')}`,
    84,
    128
  );

  ctx.fillStyle = text;
  ctx.font = '700 128px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(String(result.wpm), 80, 282);
  ctx.fillStyle = accent;
  ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('KATA PER MENIT (WPM)', 86, 318);

  const metrics: Array<[string, string]> = [
    ['AKURASI', `${result.acc}%`],
    ['RAW WPM', `${result.raw}`],
    ['KONSISTENSI', `${result.consistency}%`],
    ['RENTETAN MAKS', `${result.maxCombo}`]
  ];
  metrics.forEach(([lbl, val], i) => {
    const x = 470 + (i % 2) * 265;
    const y = 212 + Math.floor(i / 2) * 112;
    ctx.fillStyle = text;
    ctx.font = '700 44px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(val, x, y);
    ctx.fillStyle = sub;
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(lbl, x, y + 26);
  });

  if (result.samples.length > 1) {
    const sx = 84;
    const sy = 380;
    const sw = 912;
    const sh = 92;
    const maxY = Math.max(40, ...result.samples.map((s) => s.wpm));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    result.samples.forEach((s, idx) => {
      const px = sx + (idx / (result.samples.length - 1)) * sw;
      const py = sy + sh - (s.wpm / maxY) * sh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `ketikkilat-${result.wpm}wpm.png`;
  link.click();
}

export function ResultCard({
  result,
  isNewPB,
  targetWpm = 0,
  xpGained,
  streakDays,
  onRestart,
  onNewText,
  onDrillWeakKeys
}: ResultCardProps) {
  const weakKeys = Object.entries(result.keyStats || {})
    .filter(([, v]) => v.errors > 0)
    .sort((a, b) => b[1].errors / Math.max(1, b[1].hits) - a[1].errors / Math.max(1, a[1].hits))
    .slice(0, 5);

  const samples = result.samples || [];
  const chartW = 680;
  const chartH = 144;
  const pad = 18;
  const maxY = Math.max(40, ...samples.map((s) => Math.max(s.wpm, s.raw)));

  const toPath = (key: 'wpm' | 'raw') => {
    if (!samples.length) return '';
    return samples
      .map((s, i) => {
        const x =
          pad +
          (samples.length > 1
            ? (i / (samples.length - 1)) * (chartW - pad * 2)
            : (chartW - pad * 2) / 2);
        const y = chartH - pad - (s[key] / maxY) * (chartH - pad * 2);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <Card
      raisedIos
      outlineIos
      headerDivider
      footerDivider
      className="!mx-0 !my-1"
      header={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="min-w-0">
            <div className="text-xs font-medium opacity-60 truncate">
              {result.modeLabel} · +{xpGained} XP{streakDays > 0 ? ` · Hari ke-${streakDays}` : ''}
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-lg font-semibold tracking-tight">
                {result.reason === 'hardcore' ? 'Sesi Hardcore Terhenti' : 'Ringkasan Sesi'}
              </span>
              {isNewPB && (
                <Badge
                  colors={{ bg: 'bg-primary', text: 'text-[var(--kk-on-accent)]' }}
                  className="inline-flex items-center gap-1"
                >
                  <Award className="w-3 h-3" />
                  <span>Rekor Baru</span>
                </Badge>
              )}
              {targetWpm > 0 && (
                <Badge
                  colors={{
                    bg: result.wpm >= targetWpm ? 'bg-emerald-500/20' : 'bg-black/10 dark:bg-white/10',
                    text: result.wpm >= targetWpm ? 'text-emerald-400' : 'text-[var(--kk-sub)]'
                  }}
                >
                  {result.wpm >= targetWpm
                    ? `Target ${targetWpm} WPM Tercapai`
                    : `Target ${targetWpm} WPM`}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              rounded
              small
              inline
              colors={{ fillTextIos: 'text-[var(--kk-on-accent)]' }}
              onClick={onRestart}
              className="gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi</span>
            </Button>
            <Button rounded small tonal inline onClick={onNewText} className="gap-1.5">
              <Shuffle className="w-3.5 h-3.5" />
              <span>Teks Baru</span>
            </Button>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-1.5 flex-wrap">
            {weakKeys.length > 0 ? (
              <>
                <span className="text-xs opacity-65 mr-1">Perlu dilatih:</span>
                {weakKeys.map(([k, v]) => (
                  <Chip key={k} outline className="font-mono text-xs">
                    {k === ' ' ? 'SPASI' : k.toUpperCase()} · {v.errors}x
                  </Chip>
                ))}
              </>
            ) : (
              <span className="text-xs font-medium text-primary">Akurasi bersih tanpa tombol bermasalah</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {weakKeys.length > 0 && (
              <Button rounded small tonal inline onClick={onDrillWeakKeys} className="gap-1.5">
                <Target className="w-3.5 h-3.5" />
                <span>Latih Adaptif</span>
              </Button>
            )}
            <Button
              rounded
              small
              outline
              inline
              onClick={() => downloadSharePng(result, isNewPB)}
              className="gap-1.5"
            >
              <ImageDown className="w-3.5 h-3.5" />
              <span>Kartu PNG</span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4 tabular-nums">
        <div className="flex items-baseline gap-6 flex-wrap">
          <div>
            <div className="text-5xl font-bold tracking-tight text-primary">{result.wpm}</div>
            <div className="text-xs font-medium uppercase tracking-wider opacity-60 mt-0.5">
              WPM Bersih
            </div>
          </div>

          <div className="flex-1 min-w-[200px]">
            <List nested className="!my-0">
              <ListItem
                title="Akurasi & Raw WPM"
                after={
                  <span className="font-semibold">
                    {result.acc}% · {result.raw} Raw
                  </span>
                }
              />
              <ListItem
                title="Konsistensi & Rentetan"
                after={
                  <span className="font-semibold">
                    {result.consistency}% · {result.maxCombo} beruntun
                  </span>
                }
              />
              <ListItem
                title="Karakter Benar / Salah"
                after={
                  <span className="font-semibold">
                    {result.correctChars} / {result.incorrectChars}
                  </span>
                }
              />
            </List>
          </div>
        </div>

        {samples.length > 0 && (
          <div className="pt-2">
            <div className="flex justify-between text-xs opacity-60 mb-1.5">
              <span>Kurva Kecepatan per Detik</span>
              <span>{result.elapsedSec} detik</span>
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-32 block" preserveAspectRatio="none">
              <line x1={pad} y1={chartH - pad} x2={chartW - pad} y2={chartH - pad} stroke="var(--kk-border)" />
              <line x1={pad} y1={pad} x2={chartW - pad} y2={pad} stroke="var(--kk-border)" strokeDasharray="4 4" />
              <text x={2} y={pad + 4} fill="var(--kk-sub)" fontSize="11">
                {maxY}
              </text>
              <path
                d={toPath('raw')}
                fill="none"
                stroke="var(--kk-sub)"
                strokeWidth="1.75"
                strokeDasharray="4 3"
                opacity="0.55"
              />
              <path
                d={toPath('wpm')}
                fill="none"
                stroke="var(--kk-accent)"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>
    </Card>
  );
}
