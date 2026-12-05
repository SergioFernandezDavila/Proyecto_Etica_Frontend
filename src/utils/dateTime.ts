
export function parseUtc(isoUtc: string): Date {
  return new Date(isoUtc);
}

export function localInputToUtcIso(localValue: string): string {
  if (!localValue) return '';
  return new Date(localValue).toISOString();
}

export function utcIsoToLocalInput(utcIso: string): string {
  if (!utcIso) return '';
  const d = parseUtc(utcIso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

export function formatDisplayDateTime(
  utcIso: string,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!utcIso) return '';
  return parseUtc(utcIso).toLocaleString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  });
}

export function formatShortTime(utcIso: string, locale: string): string {
  if (!utcIso) return '';
  return parseUtc(utcIso).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getWeekRangeUtc(date: Date): { from: string; to: string } {
  const day = date.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    from: monday.toISOString(),
    to: sunday.toISOString(),
  };
}

export function minDatetimeLocal(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 15);
  return utcIsoToLocalInput(now.toISOString());
}

export function isSameLocalDay(utcIso: string, localDate: Date): boolean {
  return parseUtc(utcIso).toDateString() === localDate.toDateString();
}

import { getLocaleString } from '@/locales/i18n';

export function formatDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString(getLocaleString(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateLong(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(getLocaleString(), {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const formatDateTime = formatDate;
