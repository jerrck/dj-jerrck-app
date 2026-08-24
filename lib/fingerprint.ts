// A lightweight, privacy-friendly per-browser identifier used only to
// stop accidental double-submits from the same phone (not for tracking).
// Stored in localStorage so it persists across a single guest's session
// at the event but carries no personal information.
export function getClientFingerprint(): string {
  const key = 'djjerrck_fp';
  if (typeof window === 'undefined') return '';

  let fp = window.localStorage.getItem(key);
  if (!fp) {
    fp = crypto.randomUUID();
    window.localStorage.setItem(key, fp);
  }
  return fp;
}
