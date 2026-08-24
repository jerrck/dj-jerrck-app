import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { eventId, track, requesterName, message, tipAmountCents, clientFingerprint } = body;

  if (!eventId || !track?.id || !track?.title || !track?.artist) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Re-check the event server-side — never trust the client's view of
  // whether requests are open.
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .single();

  if (eventError || !event) {
    return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  }
  if (!event.is_active || !event.requests_page_enabled) {
    return NextResponse.json({ error: 'Requests are currently closed for this event.' }, { status: 403 });
  }
  if (event.require_name && !requesterName) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  }

  const tipCents = event.tips_enabled ? Math.max(0, Math.floor(tipAmountCents || 0)) : 0;
  if (tipCents > 0 && tipCents < event.min_tip_cents) {
    return NextResponse.json(
      { error: `Minimum tip is $${(event.min_tip_cents / 100).toFixed(2)}.` },
      { status: 400 }
    );
  }

  const { data: request, error: insertError } = await supabase
    .from('requests')
    .insert({
      event_id: eventId,
      song_title: track.title,
      artist: track.artist,
      album_art_url: track.albumArtUrl ?? null,
      external_track_id: track.id,
      requester_name: requesterName,
      message: event.allow_messages ? message : null,
      tip_amount_cents: tipCents,
      tip_status: tipCents > 0 ? 'pending' : 'none',
      client_fingerprint: clientFingerprint,
      status: 'new',
    })
    .select()
    .single();

  if (insertError) {
    // Unique violation = duplicate submission of the same song within
    // the same active-request window from this browser.
    if (insertError.code === '23505') {
      return NextResponse.json(
        { error: "Looks like you've already requested this song — it's in the queue!" },
        { status: 409 }
      );
    }
    console.error('Insert request error:', insertError);
    return NextResponse.json({ error: 'Could not submit request. Please try again.' }, { status: 500 });
  }

  // No tip — we're done.
  if (tipCents === 0) {
    return NextResponse.json({ request });
  }

  // Tip selected — create a Stripe Checkout session and return the URL
  // for the client to redirect to.
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Tip for song request: "${track.title}" — ${event.name}`,
            },
            unit_amount: tipCents,
          },
          quantity: 1,
        },
      ],
      metadata: { request_id: request.id, event_id: eventId },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/e/${event.slug}?tip=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/e/${event.slug}?tip=cancelled`,
    });

    await supabase
      .from('requests')
      .update({ stripe_checkout_session_id: session.id })
      .eq('id', request.id);

    return NextResponse.json({ request, checkoutUrl: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    // The request itself still went through — just without a tip.
    return NextResponse.json({ request, checkoutError: true });
  }
}
