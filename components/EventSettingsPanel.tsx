'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { EventRow } from '@/lib/types';

export default function EventSettingsPanel({
  event,
  onSaved,
}: {
  event: EventRow;
  onSaved: (event: EventRow) => void;
}) {
  const supabase = createClient();
  const [form, setForm] = useState(event);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof EventRow>(key: K, value: EventRow[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    const { data, error } = await supabase
      .from('events')
      .update({
        name: form.name,
        event_date: form.event_date,
        requests_page_enabled: form.requests_page_enabled,
        tips_enabled: form.tips_enabled,
        min_tip_cents: form.min_tip_cents,
        suggested_tips_cents: form.suggested_tips_cents,
        show_requests_to_audience: form.show_requests_to_audience,
        require_name: form.require_name,
        allow_messages: form.allow_messages,
        welcome_message: form.welcome_message,
      })
      .eq('id', event.id)
      .select()
      .single();

    setSaving(false);
    if (!error && data) {
      onSaved(data as EventRow);
      setSaved(true);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-bg-border bg-bg-surface p-5">
      <Field label="Event name">
        <input
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Date">
        <input
          type="date"
          value={form.event_date ?? ''}
          onChange={(e) => update('event_date', e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Welcome message">
        <textarea
          value={form.welcome_message}
          onChange={(e) => update('welcome_message', e.target.value)}
          rows={2}
          className="input"
        />
      </Field>

      <Toggle
        label="Requests page enabled"
        checked={form.requests_page_enabled}
        onChange={(v) => update('requests_page_enabled', v)}
      />
      <Toggle label="Tips enabled" checked={form.tips_enabled} onChange={(v) => update('tips_enabled', v)} />
      <Toggle
        label="Show requested songs to audience"
        checked={form.show_requests_to_audience}
        onChange={(v) => update('show_requests_to_audience', v)}
      />
      <Toggle label="Require requester name" checked={form.require_name} onChange={(v) => update('require_name', v)} />
      <Toggle label="Allow messages / dedications" checked={form.allow_messages} onChange={(v) => update('allow_messages', v)} />

      {form.tips_enabled && (
        <>
          <Field label="Minimum tip ($)">
            <input
              type="number"
              min={0}
              value={form.min_tip_cents / 100}
              onChange={(e) => update('min_tip_cents', Math.round(Number(e.target.value) * 100))}
              className="input"
            />
          </Field>
          <Field label="Suggested tip amounts ($, comma-separated)">
            <input
              value={form.suggested_tips_cents.map((c) => c / 100).join(', ')}
              onChange={(e) =>
                update(
                  'suggested_tips_cents',
                  e.target.value
                    .split(',')
                    .map((v) => Math.round(parseFloat(v.trim()) * 100))
                    .filter((n) => !isNaN(n))
                )
              }
              className="input"
            />
          </Field>
        </>
      )}

      <button
        onClick={save}
        disabled={saving}
        className="mt-2 self-start rounded-xl bg-purple px-5 py-2.5 text-sm font-semibold text-bg disabled:opacity-60"
      >
        {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save settings'}
      </button>

      <style jsx global>{`
        .input {
          border: 1px solid #2e2a38;
          background: #121014;
          border-radius: 0.75rem;
          padding: 0.6rem 0.9rem;
          outline: none;
          width: 100%;
        }
        .input:focus {
          border-color: #9b7ede;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-text-muted">{label}</span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-purple' : 'bg-bg-border'}`}
      >
        <span
          className={`block h-5 w-5 translate-y-1 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}
