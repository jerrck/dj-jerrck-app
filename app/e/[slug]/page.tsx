import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import RequestPageClient from '@/components/RequestPageClient';

export const dynamic = 'force-dynamic';

export default async function EventRequestPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('slug', params.slug)
    .single();

  if (!event) notFound();

  return <RequestPageClient event={event} />;
}
