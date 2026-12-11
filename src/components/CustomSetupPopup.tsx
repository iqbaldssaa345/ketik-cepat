import React, { useEffect, useState } from 'react';
import {
  Block,
  BlockFooter,
  BlockTitle,
  Chip,
  Link,
  List,
  ListButton,
  ListInput,
  ListItem,
  Navbar,
  Page,
  Popup,
  Segmented,
  SegmentedButton,
  Stepper
} from 'konsta/react';
import type { DrillMode, TimerDirection } from '../engine/core';

interface CustomSetupPopupProps {
  opened: boolean;
  activeMode: DrillMode;
  subMode: string | number;
  timerDirection: TimerDirection;
  customTimeSec: number;
  targetWpm: number;
  customText: string;
  onClose: () => void;
  onApply: (patch: {
    timerDirection: TimerDirection;
    customTimeSec: number;
    targetWpm: number;
    customText: string;
    customWordsCount?: number;
  }) => void;
}

const PRESET_DURATIONS: Array<{ sec: number; label: string }> = [
  { sec: 15, label: '15 detik' },
  { sec: 30, label: '30 detik' },
  { sec: 45, label: '45 detik' },
  { sec: 60, label: '1 menit' },
  { sec: 90, label: '1.5 menit' },
  { sec: 120, label: '2 menit' },
  { sec: 180, label: '3 menit' },
  { sec: 300, label: '5 menit' },
  { sec: 600, label: '10 menit' }
];

const WORD_PRESETS = [10, 25, 50, 75, 100, 150, 200];
const TARGET_WPM_PRESETS = [0, 40, 60, 80, 100];

const ACTIVE_CHIP_COLORS = {
  fillBgIos: 'bg-primary',
  fillTextIos: 'text-[var(--kk-on-accent)]'
};

export function formatDurationCompact(sec: number): string {
  const s = Math.max(5, Math.round(sec));
  if (s >= 60 && s % 60 === 0) return `${s / 60}m`;
  return `${s}d`;
}

const MODE_TITLES: Record<DrillMode, string> = {
  time: 'Atur Waktu',
  words: 'Atur Waktu & Kata',
  topics: 'Atur Waktu Bacaan',
  code: 'Atur Waktu Kode',
  lessons: 'Atur Waktu 10 Jari',
  adaptive: 'Atur Waktu Adaptif',
  daily: 'Atur Waktu Harian',
  quote: 'Atur Waktu Kutipan',
  zen: 'Atur Waktu Zen',
  custom: 'Mode Teks Kustom'
};

export function CustomSetupPopup({
  opened,
  activeMode,
  subMode,
  timerDirection,
  customTimeSec,
  targetWpm,
  customText,
  onClose,
  onApply
}: CustomSetupPopupProps) {
  const effectiveInitSec =
    activeMode === 'time' ? Number(subMode) || customTimeSec || 30 : customTimeSec || 60;

  const [dir, setDir] = useState<TimerDirection>(timerDirection);
  const [unit, setUnit] = useState<'sec' | 'min'>(
    effectiveInitSec >= 60 && effectiveInitSec % 60 === 0 ? 'min' : 'sec'
  );
  const [numInput, setNumInput] = useState<string>(
    String(
      effectiveInitSec >= 60 && effectiveInitSec % 60 === 0
        ? effectiveInitSec / 60
        : effectiveInitSec
    )
  );
  const [wordsInput, setWordsInput] = useState<string>(
    String(activeMode === 'words' ? Number(subMode) || 25 : 25)
  );
  const [wpmInput, setWpmInput] = useState<string>(String(targetWpm || 0));
  const [textDraft, setTextDraft] = useState<string>(customText);

  useEffect(() => {
    if (!opened) return;
    const baseSec =
      activeMode === 'time' ? Number(subMode) || customTimeSec || 30 : customTimeSec || 60;
    setDir(timerDirection || 'countdown');
    const isExactMin = baseSec >= 60 && baseSec % 60 === 0;
    setUnit(isExactMin ? 'min' : 'sec');
    setNumInput(String(isExactMin ? baseSec / 60 : baseSec));
    setWordsInput(String(activeMode === 'words' ? Number(subMode) || 25 : 25));
    setWpmInput(String(targetWpm || 0));
    setTextDraft(customText);
  }, [opened, activeMode, subMode, timerDirection, customTimeSec, targetWpm, customText]);

  const resolvedSeconds = (() => {
    const n = Number(numInput);
    if (!Number.isFinite(n) || n <= 0) return effectiveInitSec;
    const raw = unit === 'min' ? n * 60 : n;
    return Math.max(5, Math.min(3600, Math.round(raw)));
  })();

  const resolvedWords = (() => {
    const n = Number(wordsInput);
    if (!Number.isFinite(n) || n < 5) return 25;
    return Math.max(5, Math.min(1000, Math.round(n)));
  })();

  const resolvedTargetWpm = (() => {
    const n = Number(wpmInput);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.max(0, Math.min(250, Math.round(n)));
  })();

  const handleSelectPreset = (sec: number) => {
    setDir('countdown');
    const isMin = sec >= 60 && sec % 60 === 0;
    setUnit(isMin ? 'min' : 'sec');
    setNumInput(String(isMin ? sec / 60 : sec));
  };

  const handleUnitChange = (nextUnit: 'sec' | 'min') => {
    if (nextUnit === unit) return;
    const curSec = resolvedSeconds;
    setUnit(nextUnit);
    if (nextUnit === 'min') {
      const mins = Math.max(1, Math.round((curSec / 60) * 10) / 10);
      setNumInput(String(mins));
    } else {
      setNumInput(String(curSec));
    }
  };

  const handleImportTxt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = (await file.text()).trim();
      if (content) setTextDraft(content.slice(0, 12000));
    } catch {}
    e.target.value = '';
  };

  const handleConfirm = () => {
    onApply({
      timerDirection: dir,
      customTimeSec: resolvedSeconds,
      targetWpm: resolvedTargetWpm,
      customText: textDraft.trim() || customText,
      ...(activeMode === 'words' ? { customWordsCount: resolvedWords } : {})
    });
  };

  return (
    <Popup
      opened={opened}
      onBackdropClick={onClose}
      className="md:max-h-[88dvh] md:max-w-[92vw]"
    >
      <Page>
        <Navbar
          title={MODE_TITLES[activeMode] || 'Pengaturan Waktu'}
          right={
            <div className="flex items-center gap-3">
              <Link component="button" onClick={onClose}>
                Batal
              </Link>
              <Link component="button" className="font-semibold" onClick={handleConfirm}>
                Terapkan
              </Link>
            </div>
          }
        />

        <BlockTitle>Jenis Pengatur Waktu</BlockTitle>
        <Block className="!my-2">
          <Segmented strong rounded>
            <SegmentedButton active={dir === 'countdown'} onClick={() => setDir('countdown')}>
              Hitung Mundur
            </SegmentedButton>
            <SegmentedButton active={dir === 'countup'} onClick={() => setDir('countup')}>
              Hitung Maju
            </SegmentedButton>
            <SegmentedButton active={dir === 'free'} onClick={() => setDir('free')}>
              Bebas
            </SegmentedButton>
          </Segmented>
        </Block>
        <BlockFooter className="px-8">
          {dir === 'countdown'
            ? 'Menghitung mundur menuju 0 detik. Pada mode Bacaan/Kode/Kustom, teks otomatis bersambung jika selesai sebelum waktu habis.'
            : dir === 'countup'
            ? 'Menghitung maju dari 0 detik seperti stopwatch hingga teks selesai atau tombol Selesai ditekan.'
            : 'Berlatih santai tanpa batas waktu hingga selesai atau menekan tombol Selesai.'}
        </BlockFooter>

        {dir === 'countdown' && (
          <>
            <BlockTitle>Durasi Hitung Mundur</BlockTitle>
            <Block className="!my-2">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {PRESET_DURATIONS.map((p) => {
                  const active = resolvedSeconds === p.sec;
                  return (
                    <Chip
                      key={p.sec}
                      outline={!active}
                      onClick={() => handleSelectPreset(p.sec)}
                      className="cursor-pointer tabular-nums"
                      colors={active ? ACTIVE_CHIP_COLORS : undefined}
                    >
                      {p.label}
                    </Chip>
                  );
                })}
              </div>

              <Segmented strong rounded>
                <SegmentedButton active={unit === 'sec'} onClick={() => handleUnitChange('sec')}>
                  Satuan Detik
                </SegmentedButton>
                <SegmentedButton active={unit === 'min'} onClick={() => handleUnitChange('min')}>
                  Satuan Menit
                </SegmentedButton>
              </Segmented>
            </Block>

            <List strongIos insetIos outlineIos>
              <ListInput
                label={unit === 'min' ? 'Durasi (1 – 60 menit)' : 'Durasi (5 – 3600 detik)'}
                type="number"
                inputMode="decimal"
                placeholder={unit === 'min' ? 'Misal: 3' : 'Misal: 45'}
                value={numInput}
                clearButton
                onClear={() => setNumInput('')}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumInput(e.target.value)}
              />
              <ListItem
                title="Sesuaikan Cepat"
                subtitle={`Total: ${
                  resolvedSeconds >= 60
                    ? `${(resolvedSeconds / 60).toFixed(resolvedSeconds % 60 ? 1 : 0)} menit (${resolvedSeconds}d)`
                    : `${resolvedSeconds} detik`
                }`}
                after={
                  <Stepper
                    rounded
                    small
                    value={resolvedSeconds}
                    onMinus={() => {
                      const step = unit === 'min' ? 60 : 5;
                      handleSelectPreset(Math.max(5, resolvedSeconds - step));
                    }}
                    onPlus={() => {
                      const step = unit === 'min' ? 60 : 5;
                      handleSelectPreset(Math.min(3600, resolvedSeconds + step));
                    }}
                  />
                }
              />
            </List>
          </>
        )}

        {activeMode === 'words' && (
          <>
            <BlockTitle>Jumlah Kata Kustom</BlockTitle>
            <Block className="!my-2">
              <div className="flex flex-wrap gap-1.5">
                {WORD_PRESETS.map((cnt) => {
                  const active = resolvedWords === cnt;
                  return (
                    <Chip
                      key={cnt}
                      outline={!active}
                      onClick={() => setWordsInput(String(cnt))}
                      className="cursor-pointer tabular-nums"
                      colors={active ? ACTIVE_CHIP_COLORS : undefined}
                    >
                      {cnt} kata
                    </Chip>
                  );
                })}
              </div>
            </Block>
            <List strongIos insetIos outlineIos>
              <ListInput
                label="Jumlah Kata (5 – 1000)"
                type="number"
                inputMode="numeric"
                value={wordsInput}
                clearButton
                onClear={() => setWordsInput('25')}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWordsInput(e.target.value)}
              />
            </List>
          </>
        )}

        <BlockTitle>Target Kecepatan (Opsional)</BlockTitle>
        <Block className="!my-2">
          <div className="flex flex-wrap gap-1.5">
            {TARGET_WPM_PRESETS.map((val) => {
              const active = resolvedTargetWpm === val;
              return (
                <Chip
                  key={val}
                  outline={!active}
                  onClick={() => setWpmInput(String(val))}
                  className="cursor-pointer tabular-nums"
                  colors={active ? ACTIVE_CHIP_COLORS : undefined}
                >
                  {val === 0 ? 'Nonaktif' : `${val} WPM`}
                </Chip>
              );
            })}
          </div>
        </Block>
        <List strongIos insetIos outlineIos>
          <ListInput
            label="Target WPM Bebas (0 = mati, maks 250)"
            type="number"
            inputMode="numeric"
            placeholder="Misal: 70"
            value={wpmInput}
            clearButton
            onClear={() => setWpmInput('0')}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWpmInput(e.target.value)}
          />
        </List>

        {activeMode === 'custom' && (
          <>
            <BlockTitle>Teks Latihan Kustom</BlockTitle>
            <List strongIos insetIos outlineIos>
              <ListInput
                label="Paragraf atau Daftar Kata"
                type="textarea"
                placeholder="Ketik atau tempel teks Anda di sini..."
                value={textDraft}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setTextDraft(e.target.value)
                }
              />
              <ListItem
                link
                chevronIos
                title="Impor dari File .txt"
                subtitle="Muat teks latihan dari penyimpanan perangkat"
                onClick={() => document.getElementById('kk-custom-txt-file')?.click()}
              />
            </List>
            <input
              id="kk-custom-txt-file"
              type="file"
              accept=".txt,text/plain"
              hidden
              onChange={handleImportTxt}
            />
          </>
        )}

        <List strongIos insetIos outlineIos className="pb-12">
          <ListButton onClick={handleConfirm}>
            {dir === 'countdown'
              ? `Mulai Hitung Mundur ${formatDurationCompact(resolvedSeconds)}`
              : dir === 'countup'
              ? 'Mulai Mode Hitung Maju'
              : 'Mulai Mode Bebas Waktu'}
          </ListButton>
        </List>
      </Page>
    </Popup>
  );
}
