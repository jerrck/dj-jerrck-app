'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { EventRow, RequestRow, RequestStatus } from '@/lib/types';
import StatusBadge from './StatusBadge';
import QRCodeBlock from './QRCodeBlock';
import EventSettingsPanel from './EventSettingsPanel';

type SortKey = 'newest' | 'oldest' | 'tip' | 'status';

const STATUS_ORDER: RequestStatus[] = ['new', 'approved', 'played', 'declined', 'archived'];

export default function EventDashboard({
  event: initialEvent,
  initialRequests,
}: {
  event: EventRow;
  initialRequests: RequestRow[];
}) {
  const supabase = createClient();
  const [event, setEvent] = useState(initialEvent);
  const [requests, setRequests] = useState<RequestRow[]>(initialRequests);
  const [sortKey, setSortKey] = useState<SortKey>('newest');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('all');
  const [showSettings, setShowSettings] = useState(false);

  const eventUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/e/${event.slug}`
      : `/e/${event.slug}`;

  // Real-time: subscribe to new/changed requests for this event.
  useEffect(() => {
    const channel = supabase
      .channel(`requests-${event.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'requests', filter: `event_id=eq.${event.id}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setRequests((prev) => [payload.new as RequestRow, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setRequests((prev) =>
              prev.map((r) => (r.id === payload.new.id ? (payload.new as RequestRow) : r))
            );
          } else if (payload.eventType === 'DELETE') {
            setRequests((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  async function updateStatus(id: string, status: RequestStatus) {
    // Optimistic update
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    await supabase.from('requests').update({ status }).eq('id', id);
  }

  async function toggleActive() {
    const next = !event.is_active;
    setEvent((e) => ({ ...e, is_active: next }));
    await supabase.from('events').update({ is_active: next }).eq('id', event.id);
  }

  const visibleRequests = useMemo(() => {
    let list = requests.filter((r) => r.status !== 'archived');
    if (statusFilter !== 'all') {
      list = requests.filter((r) => r.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.song_title.toLowerCase().includes(q) ||
          r.artist.toLowerCase().includes(q) ||
          (r.requester_name ?? '').toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    switch (sortKey) {
      case 'newest':
        sorted.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
        break;
      case 'oldest':
        sorted.sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
        break;
      case 'tip':
        sorted.sort((a, b) => b.tip_amount_cents - a.tip_amount_cents);
        break;
      case 'status':
        sorted.sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
        break;
    }
    return sorted;
  }, [requests, sortKey, search, statusFilter]);

  const totals = useMemo(() => {
    const totalRequests = requests.length;
    const totalTipCents = requests
      .filter((r) => r.tip_status === 'paid')
      .reduce((sum, r) => sum + r.tip_amount_cents, 0);
    return { totalRequests, totalTipCents };
  }, [requests]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold">{event.name}</h1>
          <p className="text-sm text-text-muted">
            {totals.totalRequests} requests · ${(totals.totalTipCents / 100).toFixed(2)} in tips
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings((s) => !s)}
            className="rounded-xl border border-bg-border px-4 py-2 text-sm text-text-muted hover:text-text-primary"
          >
            {showSettings ? 'Hide settings' : 'Settings'}
          </button>
          <button
            onClick={toggleActive}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              event.is_active ? 'bg-status-danger text-bg' : 'bg-status-success text-bg'
            }`}
          >
            {event.is_active ? 'Close requests' : 'Open requests'}
          </button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-[1fr_auto]">
        {showSettings ? (
          <EventSettingsPanel event={event} onSaved={setEvent} />
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search song, artist, or requester…"
              className="flex-1 rounded-xl border border-bg-border bg-bg-surface px-4 py-2.5 text-sm outline-none focus:border-purple"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-xl border border-bg-border bg-bg-surface px-3 py-2.5 text-sm outline-none focus:border-purple"
            >
              <option value="all">All statuses</option>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {s[0].toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-xl border border-bg-border bg-bg-surface px-3 py-2.5 text-sm outline-none focus:border-purple"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="tip">Highest tip</option>
              <option value="status">Status</option>
            </select>
          </div>
        )}
        <QRCodeBlock url={eventUrl} />
      </div>

      <ul className="flex flex-col gap-3">
        {visibleRequests.length === 0 && (
          <p className="py-10 text-center text-text-muted">No requests match right now.</p>
        )}
        {visibleRequests.map((r) => (
          <li
            key={r.id}
            className="flex flex-col gap-3 rounded-xl border border-bg-border bg-bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              {r.album_art_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.album_art_url} alt="" className="h-14 w-14 rounded-lg object-cover" />
              ) : (
                <div className="h-14 w-14 rounded-lg bg-bg-border" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{r.song_title}</p>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-sm text-text-muted">{r.artist}</p>
                <p className="text-xs text-text-muted">
                  {r.requester_name || 'Anonymous'}
                  {r.tip_status === 'paid' && r.tip_amount_cents > 0 && (
                    <span className="text-status-success"> · ${(r.tip_amount_cents / 100).toFixed(2)} tip</span>
                  )}
                  {' · '}
                  {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {r.message && <p className="mt-1 text-sm italic text-text-muted">"{r.message}"</p>}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {r.status !== 'approved' && (
                <ActionButton onClick={() => updateStatus(r.id, 'approved')} label="Approve" />
              )}
              {r.status !== 'played' && (
                <ActionButton onClick={() => updateStatus(r.id, 'played')} label="Played" primary />
              )}
              {r.status !== 'declined' && (
                <ActionButton onClick={() => updateStatus(r.id, 'declined')} label="Decline" danger />
              )}
              {r.status !== 'archived' && (
                <ActionButton onClick={() => updateStatus(r.id, 'archived')} label="Archive" />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActionButton({
  onClick,
  label,
  primary,
  danger,
}: {
  onClick: () => void;
  label: string;
  primary?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-2 text-xs font-medium ${
        primary
          ? 'bg-purple text-bg'
          : danger
          ? 'border border-status-danger text-status-danger'
          : 'border border-bg-border text-text-muted hover:text-text-primary'
      }`}
    >
      {label}
    </button>
  );
}
