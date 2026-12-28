const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const parse = (value?: string | Date | null) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Counts the first day as day one. */
export function daysSince(value?: string | null): number | null {
  const date = parse(value);
  if (!date) return null;
  return Math.max(1, Math.round((startOfDay(new Date()).getTime() - startOfDay(date).getTime()) / DAY) + 1);
}

/** Days until the next time this date comes around. Zero on the day itself. */
export function daysUntilNext(value?: string | null): number | null {
  const date = parse(value);
  if (!date) return null;
  const today = startOfDay(new Date());
  const next = new Date(today.getFullYear(), date.getMonth(), date.getDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return Math.round((next.getTime() - today.getTime()) / DAY);
}

export function formatDate(value?: string | Date | null): string {
  const date = parse(value);
  return date ? date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

export function formatDay(value: string | Date): string {
  const date = new Date(value);
  const distance = Math.round((startOfDay(new Date()).getTime() - startOfDay(date).getTime()) / DAY);
  if (distance === 0) return 'Today';
  if (distance === 1) return 'Yesterday';
  if (distance > 1 && distance < 7) return date.toLocaleDateString(undefined, { weekday: 'long' });
  return formatDate(date);
}

export function formatTime(value: string | Date): string {
  return new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function timeAgo(value?: string | null): string {
  const date = parse(value);
  if (!date) return '';
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return formatDay(date).toLowerCase() === 'yesterday' ? 'yesterday' : formatDate(date);
}
