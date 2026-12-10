// Imperative O(1) 10-Finger Keymap — 100% Fluid Responsive from 320px Mobile to 4K Desktop
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Badge, Glass } from 'konsta/react';
import { FINGER_ZONES } from '../engine/core';

export interface FingerKeyboardHandle {
  setTargetKey: (ch: string | null) => void;
  flashKey: (ch: string) => void;
}

const KEY_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  [' ']
];

export const FingerKeyboard = forwardRef<FingerKeyboardHandle, { showZones?: boolean }>(
  function FingerKeyboard({ showZones = true }, ref) {
    const hintRef = useRef<HTMLSpanElement>(null);
    const keyEls = useRef<Map<string, HTMLDivElement>>(new Map());
    const activeTargetEl = useRef<HTMLDivElement | null>(null);

    useImperativeHandle(ref, () => ({
      setTargetKey(ch: string | null) {
        if (activeTargetEl.current) {
          activeTargetEl.current.style.backgroundColor = 'var(--kk-surface)';
          activeTargetEl.current.style.color = 'var(--kk-sub)';
          activeTargetEl.current = null;
        }
        if (!ch) {
          if (hintRef.current) hintRef.current.textContent = 'Posisi dasar F & J';
          return;
        }
        const lower = ch.toLowerCase();
        const isUpper = ch !== lower && ch.toUpperCase() === ch;
        const el = keyEls.current.get(lower);
        const zone = FINGER_ZONES[lower];

        if (el) {
          el.style.backgroundColor = 'var(--kk-accent)';
          el.style.color = 'var(--kk-on-accent)';
          activeTargetEl.current = el;
        }
        if (hintRef.current) {
          const keyLabel = ch === ' ' ? 'Spasi' : ch;
          const shiftNote = isUpper ? ' + Shift' : '';
          hintRef.current.textContent = zone
            ? `${zone.name} → ${keyLabel}${shiftNote}`
            : `Tombol ${keyLabel}`;
        }
      },
      flashKey(ch: string) {
        const el = keyEls.current.get(ch.toLowerCase());
        if (!el) return;
        el.style.transform = 'scale(0.93)';
        window.setTimeout(() => {
          el.style.transform = 'scale(1)';
        }, 70);
      }
    }));

    useEffect(() => {
      keyEls.current.forEach((el, key) => {
        const zone = FINGER_ZONES[key];
        el.style.borderBottomWidth = showZones && zone ? '2.5px' : '1px';
        el.style.borderBottomColor = showZones && zone ? zone.color : 'var(--kk-border)';
      });
    }, [showZones]);

    return (
      <Glass
        highlight={false}
        className="rounded-[24px] p-3 sm:p-4 kk-hide-on-kb select-none overflow-hidden w-full"
      >
        <div className="flex items-center justify-between gap-2 w-full text-xs mb-2.5 px-1">
          <span className="font-semibold opacity-80 truncate">Peta Sepuluh Jari</span>
          <Badge small colors={{ bg: 'bg-primary/15', text: 'text-primary' }} className="shrink-0">
            <span ref={hintRef} className="font-mono font-semibold px-1">
              Posisi dasar F & J
            </span>
          </Badge>
        </div>

        <div className="flex flex-col gap-1 sm:gap-1.5 items-center w-full max-w-[600px] mx-auto">
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1 sm:gap-1.5 justify-center w-full">
              {row.map((k) => {
                const isSpace = k === ' ';
                const isHomeAnchor = k === 'f' || k === 'j';
                const zone = FINGER_ZONES[k];
                return (
                  <div
                    key={k}
                    ref={(node) => {
                      if (node) keyEls.current.set(k, node);
                    }}
                    className={`h-8 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center font-mono text-[10px] sm:text-xs font-semibold transition-transform duration-75 ${
                      isSpace ? 'w-3/5 max-w-[230px]' : 'flex-1 min-w-0 max-w-[44px]'
                    }`}
                    style={{
                      backgroundColor: 'var(--kk-surface)',
                      color: 'var(--kk-sub)',
                      border: '1px solid var(--kk-border)',
                      borderBottomWidth: showZones && zone ? '2.5px' : '1px',
                      borderBottomColor: showZones && zone ? zone.color : 'var(--kk-border)',
                      textDecoration: isHomeAnchor ? 'underline' : 'none'
                    }}
                  >
                    {isSpace ? 'SPASI' : k.toUpperCase()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Glass>
    );
  }
);
