import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DJ JERRCK — Song Requests',
  description: 'Request a song live at your event with DJ JERRCK.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1, // guests are tapping fast at events; avoid accidental zoom
  themeColor: '#121014',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text-primary font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
