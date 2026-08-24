import type { RequestStatus } from '@/lib/types';

const STYLES: Record<RequestStatus, string> = {
  new: 'bg-status-warning/20 text-status-warning',
  approved: 'bg-purple/20 text-purple-light',
  played: 'bg-status-success/20 text-status-success',
  declined: 'bg-status-danger/20 text-status-danger',
  archived: 'bg-bg-border text-text-muted',
};

const LABELS: Record<RequestStatus, string> = {
  new: 'New',
  approved: 'Approved',
  played: 'Played',
  declined: 'Declined',
  archived: 'Archived',
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  );
}
