import Link from 'next/link';
import Image from 'next/image';
import SignOutButton from '@/components/SignOutButton';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between border-b border-bg-border px-5 py-3">
        <Link href="/dashboard">
          <Image src="/logo.png" alt="DJ JERRCK" width={90} height={70} priority />
        </Link>
        <SignOutButton />
      </nav>
      <div className="px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}
