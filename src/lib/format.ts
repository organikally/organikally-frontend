// Small formatting helpers (money in INR, dates, relative time).

export function inr(amount: number | null | undefined): string {
  const v = amount ?? 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(v);
}

export function inrCompact(amount: number | null | undefined): string {
  const v = amount ?? 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(v);
}

/** A time from the server. One without a zone is UTC: read as local time it would be 5½ hours off in India. */
export function serverTime(iso: string): Date {
  return new Date(/T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(iso) ? `${iso}Z` : iso);
}

export function fmtDate(iso?: string | null): string {
  if (!iso) return '-';
  const d = serverTime(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtTime(iso?: string | null): string {
  if (!iso) return '-';
  const d = serverTime(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function fmtDateTime(iso?: string | null): string {
  if (!iso) return '-';
  return `${fmtDate(iso)}, ${fmtTime(iso)}`;
}

export function relativeTime(iso?: string | null): string {
  if (!iso) return '-';
  const d = serverTime(iso).getTime();
  if (Number.isNaN(d)) return '-';
  const diff = Date.now() - d;
  const min = Math.round(diff / 60000);
  if (Math.abs(min) < 1) return 'just now';
  if (Math.abs(min) < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (Math.abs(hr) < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  return `${day}d ago`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(days: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
