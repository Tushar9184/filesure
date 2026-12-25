const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatInr(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—';
  return inrFormatter.format(amount);
}

export function formatIncorporationDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return isoDate;
  return dateFormatter.format(date);
}
