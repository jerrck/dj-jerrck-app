import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Image src="/logo.png" alt="DJ JERRCK" width={260} height={200} priority />
      <h1 className="sr-only">DJ JERRCK</h1>
      <p className="mt-3 max-w-sm text-text-muted">
        Song requests are event-specific. Scan the QR code at your event, or
        follow the link your DJ shared with you.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 rounded-xl border border-bg-border px-5 py-3 text-sm text-text-muted hover:text-text-primary"
      >
        DJ login →
      </Link>
    </main>
  );
}
