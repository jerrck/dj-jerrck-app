import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function DashboardHome() {
  const supabase = createClient();

  const { data: events } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">Your events</h1>
        <Link
          href="/dashboard/events/new"
          className="rounded-xl bg-purple px-4 py-2 text-sm font-semibold text-bg"
        >
          + New event
        </Link>
      </div>

      {!events || events.length === 0 ? (
        <p className="text-text-muted">No events yet. Create your first one to get started.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/dashboard/events/${event.id}`}
                className="flex items-center justify-between rounded-xl border border-bg-border bg-bg-surface p-4 hover:border-purple"
              >
                <div>
                  <p className="font-semibold">{event.name}</p>
                  <p className="text-sm text-text-muted">
                    {event.event_date
                      ? new Date(event.event_date).toLocaleDateString()
                      : 'No date set'}{' '}
                    · /e/{event.slug}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    event.is_active
                      ? 'bg-status-success/20 text-status-success'
                      : 'bg-bg-border text-text-muted'
                  }`}
                >
                  {event.is_active ? 'Live' : 'Inactive'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
