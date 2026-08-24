'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') +
    '-' +
    Math.random().toString(36).slice(2, 6)
  );
}

export default function NewEventPage() {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: dj } = await supabase
      .from('djs')
      .select('id')
      .eq('auth_user_id', user?.id)
      .single();

    if (!dj) {
      setError('Could not find your DJ account. Please contact support.');
      setLoading(false);
      return;
    }

    const { data: event, error: insertError } = await supabase
      .from('events')
      .insert({
        dj_id: dj.id,
        name,
        event_date: eventDate || null,
        slug: slugify(name),
      })
      .select()
      .single();

    if (insertError || !event) {
      setError(insertError?.message || 'Could not create event.');
      setLoading(false);
      return;
    }

    router.push(`/dashboard/events/${event.id}`);
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-display mb-6 text-xl font-bold">New event</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-text-muted">Event name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Smith Wedding Reception"
            className="rounded-xl border border-bg-border bg-bg-surface px-4 py-3 outline-none focus:border-purple"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-text-muted">Date (optional)</span>
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="rounded-xl border border-bg-border bg-bg-surface px-4 py-3 outline-none focus:border-purple"
          />
        </label>
        {error && <p className="text-sm text-status-danger">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-purple py-3 font-semibold text-bg disabled:opacity-60"
        >
          {loading ? 'Creating…' : 'Create event'}
        </button>
      </form>
    </div>
  );
}
