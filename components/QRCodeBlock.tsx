'use client';

import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';

export default function QRCodeBlock({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-bg-border bg-bg-surface p-5">
      <div className="rounded-xl bg-white p-3">
        <QRCodeSVG value={url} size={160} />
      </div>
      <p className="break-all text-center text-xs text-text-muted">{url}</p>
      <button
        onClick={copyLink}
        className="rounded-lg border border-purple px-4 py-2 text-sm font-medium text-purple-light"
      >
        {copied ? 'Copied!' : 'Copy link'}
      </button>
    </div>
  );
}
