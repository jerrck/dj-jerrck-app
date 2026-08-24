'use client';

import { useState } from 'react';

export default function TipSelector({
  suggestedCents,
  minCents,
  value,
  onChange,
  disabled,
}: {
  suggestedCents: number[];
  minCents: number;
  value: number;
  onChange: (cents: number) => void;
  disabled?: boolean;
}) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');

  function selectPreset(cents: number) {
    setCustomOpen(false);
    onChange(cents);
  }

  function applyCustom() {
    const dollars = parseFloat(customValue);
    if (!isNaN(dollars) && dollars >= 0) {
      onChange(Math.round(dollars * 100));
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-text-muted">Add a tip? (optional)</span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => selectPreset(0)}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            value === 0 && !customOpen
              ? 'border-purple bg-purple/10 text-purple-light'
              : 'border-bg-border text-text-muted'
          }`}
        >
          No tip
        </button>
        {suggestedCents.map((cents) => (
          <button
            key={cents}
            type="button"
            disabled={disabled}
            onClick={() => selectPreset(cents)}
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              value === cents && !customOpen
                ? 'border-purple bg-purple/10 text-purple-light'
                : 'border-bg-border text-text-muted'
            }`}
          >
            ${(cents / 100).toFixed(0)}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setCustomOpen(true)}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            customOpen ? 'border-purple bg-purple/10 text-purple-light' : 'border-bg-border text-text-muted'
          }`}
        >
          Custom
        </button>
      </div>

      {customOpen && (
        <div className="flex items-center gap-2">
          <span className="text-lg text-text-muted">$</span>
          <input
            type="number"
            min={minCents / 100}
            step="1"
            inputMode="decimal"
            disabled={disabled}
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            onBlur={applyCustom}
            placeholder="0"
            className="w-24 rounded-xl border border-bg-border bg-bg-surface px-3 py-2 outline-none focus:border-purple"
          />
        </div>
      )}

      {minCents > 0 && (
        <p className="text-xs text-text-muted">Minimum tip: ${(minCents / 100).toFixed(2)}</p>
      )}
    </div>
  );
}
