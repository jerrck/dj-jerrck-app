'use client';

import { useEffect, useRef, useState } from 'react';
import type { SpotifyTrack } from '@/lib/types';

export default function SongSearch({ onSelect }: { onSelect: (track: SpotifyTrack) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.tracks ?? []);
        setError(null);
      } catch {
        setError('Search failed. Try again.');
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return (
    <div className="flex flex-col gap-3">
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for a song or artist…"
        className="rounded-xl border border-bg-border bg-bg-surface px-4 py-4 text-base outline-none focus:border-purple"
        inputMode="search"
      />

      {loading && <p className="text-center text-sm text-text-muted">Searching…</p>}
      {error && <p className="text-center text-sm text-status-danger">{error}</p>}

      {!loading && query.trim().length >= 2 && results.length === 0 && !error && (
        <p className="text-center text-sm text-text-muted">No songs found. Try a different search.</p>
      )}

      <ul className="flex flex-col gap-2">
        {results.map((track) => (
          <li key={track.id}>
            <button
              onClick={() => onSelect(track)}
              className="flex w-full items-center gap-3 rounded-xl border border-bg-border bg-bg-surface p-3 text-left active:border-purple"
            >
              {track.albumArtUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={track.albumArtUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
              ) : (
                <div className="h-12 w-12 rounded-lg bg-bg-border" />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{track.title}</p>
                <p className="truncate text-sm text-text-muted">{track.artist}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
