import React, { useRef, useState } from 'react';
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
  Dialog,
  DialogButton,
  List,
  ListItem,
  Progressbar
} from 'konsta/react';
import { MoreHorizontal } from 'lucide-react';
import { KeyAggregateStat, LESSONS_CURRICULUM, LessonItem, SessionResult } from '../engine/core';
import type { LessonProgress, ProgressProfile } from '../storage/db';

interface LessonsViewProps {
  activeLessonId: string;
  progressMap: Record<string, LessonProgress>;
  onStartLesson: (lesson: LessonItem) => void;
}

export function LessonsView({ activeLessonId, progressMap, onStartLesson }: LessonsViewProps) {
  const passedCount = Object.values(progressMap).filter((p) => p.stars >= 2).length;
  const ratio = passedCount / LESSONS_CURRICULUM.length;

  return (
    <div className="max-w-4xl mx-auto pb-32 lg:pb-12">
      <Block strongIos insetIos outlineIos className="!my-3">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div className="min-w-0">
            <div className="text-base font-semibold tracking-tight">Kurikulum Mengetik Sepuluh Jari</div>
            <div className="text-xs opacity-60 mt-0.5">
              Dari posisi dasar F & J hingga kecepatan kerja 60+ WPM dengan peta jari otomatis.
            </div>
          </div>
          <Badge colors={{ bg: 'bg-primary', text: 'text-[var(--kk-on-accent)]' }}>
            {passedCount} / {LESSONS_CURRICULUM.length} Lulus
          </Badge>
        </div>
        <Progressbar progress={ratio} />
      </Block>

      <BlockTitle>Modul Pelajaran</BlockTitle>
      <List strongIos insetIos outlineIos>
        {LESSONS_CURRICULUM.map((lesson, idx) => {
          const prog = progressMap[lesson.id];
          const isCurrent = lesson.id === activeLessonId;
          return (
            <ListItem
              key={lesson.id}
              link
              chevronIos
              onClick={() => onStartLesson(lesson)}
              header={`${String(idx + 1).padStart(2, '0')} · ${lesson.stage} · Tombol ${lesson.keys}`}
              title={lesson.title}
              text={lesson.summary}
              after={
                <div className="flex items-center gap-2 tabular-nums">
                  <span className={`text-xs font-semibold ${isCurrent ? 'text-primary' : 'opacity-70'}`}>
                    {prog?.bestWpm ? `${prog.bestWpm} WPM` : `${lesson.targetWpm} WPM`}
                  </span>
                  {prog?.stars ? <Badge small>{prog.stars}/3</Badge> : null}
                </div>
              }
            />
          );
        })}
      </List>
    </div>
  );
}

interface StatsViewProps {
  history: SessionResult[];
  keyStats: Record<string, KeyAggregateStat>;
  profile: ProgressProfile;
  onExportCsv: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onClearHistory: () => void;
}

const HEATMAP_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
];

export function StatsView({
  history,
  keyStats,
  profile,
  onExportCsv,
  onExportBackup,
  onImportBackup,
  onClearHistory
}: StatsViewProps) {
  const [dataActionsOpen, setDataActionsOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const total = history.length;
  const bestWpm = total ? Math.max(...history.map((h) => h.wpm)) : 0;
  const avgWpm = total ? Math.round(history.reduce((a, b) => a + b.wpm, 0) / total) : 0;
  const avgAcc = total ? Math.round(history.reduce((a, b) => a + b.acc, 0) / total) : 0;
  const level = Math.floor(Math.sqrt((profile.xp || 0) / 50)) + 1;
  const dailyProgress = Math.min(1, profile.todayTests / Math.max(1, profile.dailyGoalTests));

  const recentTrend = history.slice(0, 24).reverse();
  const maxTrend = Math.max(40, ...recentTrend.map((x) => x.wpm));

  return (
    <div className="max-w-5xl mx-auto pb-32 lg:pb-12">
      <BlockTitle>Ringkasan Performa</BlockTitle>
      <List strongIos insetIos outlineIos className="tabular-nums">
        <ListItem title="Rekor Tertinggi" after={<span className="font-bold text-primary">{bestWpm} WPM</span>} />
        <ListItem title="Rata-rata Kecepatan & Akurasi" after={<span className="font-semibold">{avgWpm} WPM · {avgAcc}%</span>} />
        <ListItem title="Rentetan Hari & Pengalaman" after={<span className="font-semibold">{profile.streakDays} hari · Level {level} ({profile.xp} XP)</span>} />
        <ListItem
          title="Target Latihan Hari Ini"
          after={<span className="text-xs font-semibold">{profile.todayTests} / {profile.dailyGoalTests} sesi</span>}
          innerChildren={
            <div className="mt-2">
              <Progressbar progress={dailyProgress} />
            </div>
          }
        />
      </List>

      {recentTrend.length > 1 && (
        <>
          <BlockTitle>Tren Kecepatan ({recentTrend.length} Sesi Terakhir)</BlockTitle>
          <Card outlineIos className="!my-2">
            <svg viewBox="0 0 640 130" className="w-full h-32 block" preserveAspectRatio="none">
              <line x1="16" y1="112" x2="624" y2="112" stroke="var(--kk-border)" />
              <path
                d={recentTrend
                  .map((item, i) => {
                    const x = 16 + (i / (recentTrend.length - 1)) * 608;
                    const y = 112 - (item.wpm / maxTrend) * 92;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="var(--kk-accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Card>
        </>
      )}

      <BlockTitle>Peta Panas Akurasi Tombol</BlockTitle>
      <Card outlineIos className="!my-2 overflow-hidden">
        <div className="flex flex-col items-center gap-1 sm:gap-1.5 w-full max-w-[460px] mx-auto">
          {HEATMAP_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1 sm:gap-1.5 justify-center w-full">
              {row.map((k) => {
                const st = keyStats[k];
                let bg = 'var(--kk-surface)';
                let fg = 'var(--kk-sub)';
                let tip = `${k.toUpperCase()}: belum ada data`;
                if (st && st.hits > 0) {
                  const errRate = st.errors / st.hits;
                  const accPct = Math.round((1 - errRate) * 100);
                  tip = `${k.toUpperCase()}: ${st.hits} ketukan, ${accPct}% akurat`;
                  if (errRate > 0.12) {
                    bg = 'rgba(255, 69, 58, 0.22)';
                    fg = 'var(--kk-error)';
                  } else if (errRate > 0.04) {
                    bg = 'rgba(245, 158, 11, 0.20)';
                    fg = 'var(--kk-accent)';
                  } else {
                    bg = 'rgba(48, 209, 88, 0.20)';
                    fg = 'var(--kk-ok)';
                  }
                }
                return (
                  <div
                    key={k}
                    title={tip}
                    className="flex-1 min-w-0 max-w-[40px] h-8 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center font-mono text-[10px] sm:text-xs font-semibold"
                    style={{ backgroundColor: bg, color: fg, border: '1px solid var(--kk-border)' }}
                  >
                    {k.toUpperCase()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Card>
      <BlockFooter className="px-8">
        Warna hijau menunjukkan akurasi tinggi, kuning perlu perhatian, dan merah disarankan dilatih lewat mode Adaptif.
      </BlockFooter>

      <div className="flex items-center justify-between px-5 mt-5 mb-1">
        <span className="text-sm font-semibold">Riwayat Sesi ({total})</span>
        <Button rounded small tonal inline onClick={() => setDataActionsOpen(true)} className="gap-1.5">
          <MoreHorizontal className="w-4 h-4" />
          <span>Kelola Data</span>
        </Button>
      </div>

      <List strongIos insetIos outlineIos>
        {history.length === 0 ? (
          <ListItem title="Belum ada riwayat latihan" subtitle="Selesaikan satu sesi mengetik untuk melihat statistik." />
        ) : (
          history.slice(0, 40).map((h, i) => (
            <ListItem
              key={h.id ?? `${h.ts}-${i}`}
              title={`${h.wpm} WPM · ${h.modeLabel}`}
              subtitle={new Date(h.ts).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
              after={<span className="tabular-nums text-xs opacity-70">{h.acc}% · Raw {h.raw}</span>}
            />
          ))
        )}
      </List>

      <input
        ref={restoreInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportBackup(f);
          e.target.value = '';
        }}
      />

      {/* Authentic Konsta UI iOS Action Sheet */}
      <Actions opened={dataActionsOpen} onBackdropClick={() => setDataActionsOpen(false)}>
        <ActionsGroup>
          <ActionsLabel>Cadangan & Ekspor Data Lokal</ActionsLabel>
          <ActionsButton
            onClick={() => {
              setDataActionsOpen(false);
              onExportCsv();
            }}
          >
            Ekspor Riwayat CSV
          </ActionsButton>
          <ActionsButton
            onClick={() => {
              setDataActionsOpen(false);
              onExportBackup();
            }}
          >
            Unduh Cadangan Penuh (JSON)
          </ActionsButton>
          <ActionsButton
            onClick={() => {
              setDataActionsOpen(false);
              restoreInputRef.current?.click();
            }}
          >
            Pulihkan dari Berkas Cadangan (JSON)
          </ActionsButton>
          {total > 0 && (
            <ActionsButton
              colors={{ textIos: 'text-red-500' }}
              onClick={() => {
                setDataActionsOpen(false);
                setConfirmClearOpen(true);
              }}
            >
              Hapus Seluruh Riwayat
            </ActionsButton>
          )}
        </ActionsGroup>
        <ActionsGroup>
          <ActionsButton bold onClick={() => setDataActionsOpen(false)}>
            Batal
          </ActionsButton>
        </ActionsGroup>
      </Actions>

      {/* Authentic Konsta UI iOS Liquid Glass Alert Dialog */}
      <Dialog
        opened={confirmClearOpen}
        onBackdropClick={() => setConfirmClearOpen(false)}
        title="Hapus Riwayat Latihan?"
        content="Seluruh catatan riwayat sesi pada perangkat ini akan dihapus permanen."
        buttons={
          <>
            <DialogButton onClick={() => setConfirmClearOpen(false)}>Batal</DialogButton>
            <DialogButton
              strong
              onClick={() => {
                setConfirmClearOpen(false);
                onClearHistory();
              }}
            >
              Hapus
            </DialogButton>
          </>
        }
      />
    </div>
  );
}
