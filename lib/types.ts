export type RequestStatus = 'new' | 'approved' | 'played' | 'declined' | 'archived';
export type TipStatus = 'none' | 'pending' | 'paid' | 'failed';

export interface EventRow {
  id: string;
  dj_id: string;
  name: string;
  event_date: string | null;
  slug: string;
  is_active: boolean;
  requests_page_enabled: boolean;
  tips_enabled: boolean;
  min_tip_cents: number;
  suggested_tips_cents: number[];
  show_requests_to_audience: boolean;
  require_name: boolean;
  allow_messages: boolean;
  welcome_message: string;
  created_at: string;
  updated_at: string;
}

export interface RequestRow {
  id: string;
  event_id: string;
  song_title: string;
  artist: string;
  album_art_url: string | null;
  external_track_id: string | null;
  requester_name: string | null;
  message: string | null;
  tip_amount_cents: number;
  tip_status: TipStatus;
  stripe_payment_intent_id: string | null;
  stripe_checkout_session_id: string | null;
  status: RequestStatus;
  client_fingerprint: string | null;
  created_at: string;
  updated_at: string;
}

export interface SpotifyTrack {
  id: string;
  title: string;
  artist: string;
  albumArtUrl: string | null;
}
