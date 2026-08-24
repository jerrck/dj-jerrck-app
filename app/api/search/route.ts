import { NextRequest, NextResponse } from 'next/server';
import { searchSpotifyTracks } from '@/lib/spotify';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || '';

  try {
    const tracks = await searchSpotifyTracks(q);
    return NextResponse.json({ tracks });
  } catch (err) {
    console.error('Spotify search error:', err);
    return NextResponse.json({ error: 'Search failed', tracks: [] }, { status: 500 });
  }
}
