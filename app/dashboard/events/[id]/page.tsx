import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import EventDashboard from '@/components/EventDashboard';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: event } = await supabase.from('events').select('*').eq('id', params.id).single();
  if (!event) notFound();

  const { data: requests } = await supabase
    .from('requests')
    .select('*')
    .eq('event_id', event.id)
    .order('created_at', { ascending: false });

  return <EventDashboard event={event} initialRequests={requests ?? []} />;
}
