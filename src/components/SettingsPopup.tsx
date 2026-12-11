import React from 'react';
import {
  Block,
  BlockTitle,
  Link,
  List,
  ListButton,
  ListInput,
  ListItem,
  Navbar,
  Page,
  Popup,
  Range,
  Segmented,
  SegmentedButton,
  Stepper,
  Toggle
} from 'konsta/react';
import { soundSynth, TimerDirection } from '../engine/core';
import type { UserPrefs } from '../storage/db';

interface SettingsPopupProps {
  opened: boolean;
  prefs: UserPrefs;
  onClose: () => void;
  onUpdatePrefs: (patch: Partial<UserPrefs>) => void;
  onApplyCustomText: () => void;
  onRestart: () => void;
}

export function SettingsPopup({
  opened,
  prefs,
  onClose,
  onUpdatePrefs,
  onApplyCustomText,
  onRestart
}: SettingsPopupProps) {
  return (
    <Popup
      opened={opened}
      onBackdropClick={onClose}
      className="md:max-h-[88dvh] md:max-w-[92vw]"
    >
      <Page>
        <Navbar
          title="Pengaturan"
          right={
            <Link component="button" onClick={onClose}>
              Selesai
            </Link>
          }
        />

        <BlockTitle>Performa & Kenyamanan Ketik</BlockTitle>
        <List strongIos insetIos outlineIos>
          <ListItem
            label
            title="Kursor Meluncur Halus"
            after={
              <Toggle
                checked={prefs.smoothCaret}
                onChange={() => onUpdatePrefs({ smoothCaret: !prefs.smoothCaret })}
              />
            }
          />
          <ListItem
            label
            title="Peta Sepuluh Jari di Layar"
            after={
              <Toggle
                checked={prefs.showKeyboard}
                onChange={() => onUpdatePrefs({ showKeyboard: !prefs.showKeyboard })}
              />
            }
          />
          <ListItem
            label
            title="Kunci Backspace"
            after={
              <Toggle
                checked={prefs.noBackspace}
                onChange={() => onUpdatePrefs({ noBackspace: !prefs.noBackspace })}
              />
            }
          />
          <ListItem
            label
            title="Mode Hemat Daya"
            subtitle="Kurangi efek kaca untuk perangkat ringan"
            after={
              <Toggle
                checked={prefs.perfMode === 'ultra'}
                onChange={() =>
                  onUpdatePrefs({
                    perfMode: prefs.perfMode === 'ultra' ? 'balanced' : 'ultra'
                  })
                }
              />
            }
          />
          <ListItem
            title="Ukuran Huruf"
            subtitle={`${prefs.fontSize} px`}
            after={
              <Stepper
                rounded
                small
                value={prefs.fontSize}
                onMinus={() => onUpdatePrefs({ fontSize: Math.max(18, prefs.fontSize - 1) })}
                onPlus={() => onUpdatePrefs({ fontSize: Math.min(36, prefs.fontSize + 1) })}
              />
            }
          />
          <ListItem
            title="Durasi Hitung Mundur Kustom"
            subtitle={`${prefs.customTimeSec >= 60 && prefs.customTimeSec % 60 === 0 ? `${prefs.customTimeSec / 60} menit` : `${prefs.customTimeSec} detik`} (Mode Kustom / Waktu)`}
            after={
              <Stepper
                rounded
                small
                value={prefs.customTimeSec}
                onMinus={() => {
                  const next = Math.max(5, prefs.customTimeSec - 15);
                  onUpdatePrefs({
                    customTimeSec: next,
                    ...(prefs.mode === 'time' ? { subMode: next } : {})
                  });
                  onRestart();
                }}
                onPlus={() => {
                  const next = Math.min(3600, prefs.customTimeSec + 15);
                  onUpdatePrefs({
                    customTimeSec: next,
                    ...(prefs.mode === 'time' ? { subMode: next } : {})
                  });
                  onRestart();
                }}
              />
            }
          />
        </List>

        <BlockTitle>Tipografi, Kursor & Arah Waktu</BlockTitle>
        <Block className="flex flex-col gap-3">
          <Segmented strong rounded>
            {(['mono', 'sans', 'serif'] as const).map((f) => (
              <SegmentedButton
                key={f}
                active={prefs.fontFamily === f}
                onClick={() => onUpdatePrefs({ fontFamily: f })}
              >
                {f === 'mono' ? 'SF Mono' : f === 'sans' ? 'SF Pro' : 'New York'}
              </SegmentedButton>
            ))}
          </Segmented>

          <Segmented strong rounded>
            {(['line', 'block', 'underline'] as const).map((c) => (
              <SegmentedButton
                key={c}
                active={prefs.caretStyle === c}
                onClick={() => onUpdatePrefs({ caretStyle: c })}
              >
                {c === 'line' ? 'Garis' : c === 'block' ? 'Blok' : 'Garis Bawah'}
              </SegmentedButton>
            ))}
          </Segmented>

          <Segmented strong rounded>
            {(['countdown', 'countup', 'free'] as TimerDirection[]).map((dir) => (
              <SegmentedButton
                key={dir}
                active={prefs.timerDirection === dir}
                onClick={() => {
                  onUpdatePrefs({ timerDirection: dir });
                  onRestart();
                }}
              >
                {dir === 'countdown' ? 'Hitung Mundur' : dir === 'countup' ? 'Hitung Maju' : 'Bebas'}
              </SegmentedButton>
            ))}
          </Segmented>
        </Block>

        <BlockTitle>Suara Switch Mekanikal</BlockTitle>
        <Block className="!mb-4">
          <Segmented strong rounded>
            {(['thock', 'tactile', 'clicky', 'soft'] as const).map((sp) => (
              <SegmentedButton
                key={sp}
                active={prefs.soundProfile === sp}
                onClick={() => {
                  onUpdatePrefs({ soundProfile: sp, soundEnabled: true });
                  soundSynth.playKey(true, sp, prefs.soundVolume);
                }}
              >
                {sp.charAt(0).toUpperCase() + sp.slice(1)}
              </SegmentedButton>
            ))}
          </Segmented>
        </Block>
        <List strongIos insetIos outlineIos className="!mt-4">
          <ListItem
            title="Volume Suara Ketikan"
            after={<span className="tabular-nums text-xs">{Math.round(prefs.soundVolume * 100)}%</span>}
            innerChildren={
              <div className="mt-2">
                <Range
                  min={5}
                  max={100}
                  step={5}
                  value={Math.round(prefs.soundVolume * 100)}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    onUpdatePrefs({ soundVolume: Number(e.target.value) / 100 })
                  }
                />
              </div>
            }
          />
        </List>

        <BlockTitle>Teks Latihan Kustom</BlockTitle>
        <List strongIos insetIos outlineIos>
          <ListInput
            label="Paragraf Kustom"
            type="textarea"
            placeholder="Tempel teks latihan pribadi Anda di sini..."
            value={prefs.customText}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              onUpdatePrefs({ customText: e.target.value })
            }
          />
          <ListButton onClick={onApplyCustomText}>Mulai Latihan dengan Teks Ini</ListButton>
        </List>
        <div className="h-6" />
      </Page>
    </Popup>
  );
}
