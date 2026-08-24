'use client';

import { useState } from 'react';
import type { EventRow, SpotifyTrack } from '@/lib/types';
import { getClientFingerprint } from '@/lib/fingerprint';
import Image from 'next/image';
import SongSearch from './SongSearch';
import TipSelector from './TipSelector';

type Step = 'search' | 'details' | 'submitting' | 'confirmed';

export default function RequestPageClient({ event }: { event: EventRow }) {
  const [step, setStep] = useState<Step>('search');
  const [selectedTrack, setSelectedTrack] = useState<SpotifyTrack | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [tipCents, setTipCents] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const requestsClosed = !event.is_active || !event.requests_page_enabled;

  function handleSelectTrack(track: SpotifyTrack) {
    setSelectedTrack(track);
    setStep('details');
    setError(null);
  }

  async function handleSubmit() {
    if (!selectedTrack) return;
    if (event.require_name && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setStep('submitting');
    setError(null);

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          track: selectedTrack,
          requesterName: name.trim() || null,
          message: event.allow_messages ? message.trim() || null : null,
          tipAmountCents: tipCents,
          clientFingerprint: getClientFingerprint(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setStep('details');
        return;
      }

      // If a tip was selected, send them to Stripe Checkout; otherwise
      // go straight to the confirmation screen.
      if (tipCents > 0 && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      setStep('confirmed');
    } catch (e) {
      setError('Network error. Please check your connection and try again.');
      setStep('details');
    }
  }

  function startOver() {
    setSelectedTrack(null);
    setName('');
    setMessage('');
    setTipCents(0);
    setError(null);
    setStep('search');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-4 pb-10 pt-8 safe-bottom">
      <header className="mb-6 flex flex-col items-center text-center">
        <Image src="/logo.png" alt="DJ JERRCK" width={140} height={108} className="mb-3" priority />
        <h1 className="font-display text-2xl font-bold text-purple-light">{event.name}</h1>
        {event.event_date && (
          <p className="mt-1 text-sm text-text-muted">
            {new Date(event.event_date).toLocaleDateString(undefined, {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        )}
      </header>

      {requestsClosed ? (
        <div className="mt-10 rounded-2xl border border-bg-border bg-bg-surface p-6 text-center">
          <p className="text-lg font-semibold">Requests are currently closed</p>
          <p className="mt-2 text-sm text-text-muted">
            The DJ isn't taking requests right now — check back soon!
          </p>
        </div>
      ) : step === 'confirmed' ? (
        <ConfirmationScreen
          track={selectedTrack!}
          tipCents={tipCents}
          onNewRequest={startOver}
        />
      ) : (
        <>
          <p className="mb-5 text-center text-sm text-text-muted">{event.welcome_message}</p>

          {step === 'search' && <SongSearch onSelect={handleSelectTrack} />}

          {(step === 'details' || step === 'submitting') && selectedTrack && (
            <DetailsForm
              event={event}
              track={selectedTrack}
              name={name}
              setName={setName}
              message={message}
              setMessage={setMessage}
              tipCents={tipCents}
              setTipCents={setTipCents}
              error={error}
              submitting={step === 'submitting'}
              onBack={() => setStep('search')}
              onSubmit={handleSubmit}
            />
          )}
        </>
      )}
    </main>
  );
}

function DetailsForm({
  event,
  track,
  name,
  setName,
  message,
  setMessage,
  tipCents,
  setTipCents,
  error,
  submitting,
  onBack,
  onSubmit,
}: {
  event: EventRow;
  track: SpotifyTrack;
  name: string;
  setName: (v: string) => void;
  message: string;
  setMessage: (v: string) => void;
  tipCents: number;
  setTipCents: (v: number) => void;
  error: string | null;
  submitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={onBack}
        disabled={submitting}
        className="self-start text-sm text-text-muted hover:text-text-primary"
      >
        ← Choose a different song
      </button>

      <div className="flex items-center gap-3 rounded-xl border border-bg-border bg-bg-surface p-3">
        {track.albumArtUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={track.albumArtUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
        ) : (
          <div className="h-14 w-14 rounded-lg bg-bg-border" />
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold">{track.title}</p>
          <p className="truncate text-sm text-text-muted">{track.artist}</p>
        </div>
      </div>

      {event.require_name && (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-text-muted">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
            className="rounded-xl border border-bg-border bg-bg-surface px-4 py-3 text-base outline-none focus:border-purple"
            placeholder="e.g. Jamie"
            maxLength={60}
          />
        </label>
      )}

      {event.allow_messages && (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-text-muted">Message / dedication (optional)</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={submitting}
            className="rounded-xl border border-bg-border bg-bg-surface px-4 py-3 text-base outline-none focus:border-purple"
            placeholder="For the birthday girl! 🎉"
            rows={2}
            maxLength={200}
          />
        </label>
      )}

      {event.tips_enabled && (
        <TipSelector
          suggestedCents={event.suggested_tips_cents}
          minCents={event.min_tip_cents}
          value={tipCents}
          onChange={setTipCents}
          disabled={submitting}
        />
      )}

      {error && <p className="text-sm text-status-danger">{error}</p>}

      <button
        onClick={onSubmit}
        disabled={submitting}
        className="mt-2 rounded-xl bg-purple py-4 text-base font-semibold text-bg disabled:opacity-60"
      >
        {submitting ? 'Sending…' : tipCents > 0 ? 'Continue to tip →' : 'Send request'}
      </button>
    </div>
  );
}

function ConfirmationScreen({
  track,
  tipCents,
  onNewRequest,
}: {
  track: SpotifyTrack;
  tipCents: number;
  onNewRequest: () => void;
}) {
  return (
    <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-bg-border bg-bg-surface p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-status-success/20 text-3xl">
        ✓
      </div>
      <div>
        <p className="text-lg font-semibold">Request sent!</p>
        <p className="mt-1 text-sm text-text-muted">
          "{track.title}" by {track.artist}
        </p>
        {tipCents > 0 && (
          <p className="mt-1 text-sm text-status-success">
            Thanks for the ${(tipCents / 100).toFixed(2)} tip! 🎧
          </p>
        )}
      </div>
      <button
        onClick={onNewRequest}
        className="mt-2 rounded-xl border border-purple px-6 py-3 text-sm font-semibold text-purple-light"
      >
        Request another song
      </button>
    </div>
  );
}
