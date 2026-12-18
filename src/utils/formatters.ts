import type { SupportedLanguage } from '../shared/types.ts';
import { safeDateParse } from './browserCompat.ts';

const INTL_LOCALE: Record<SupportedLanguage, string> = {
  pt: 'pt-PT',
  en: 'en-GB',
  fr: 'fr-FR',
  es: 'es-ES',
};

export function formatRelativeTime(isoDate: string, lang: SupportedLanguage = 'pt'): string {
  const timestamp = safeDateParse(isoDate);
  if (Number.isNaN(timestamp)) {
    return lang === 'en' ? 'Now' : lang === 'fr' ? 'Maintenant' : lang === 'es' ? 'Ahora' : 'Agora';
  }

  const diffMs = Date.now() - timestamp;
  const diffMin = Math.max(0, Math.floor(diffMs / 60_000));

  if (diffMin < 1) {
    return lang === 'en'
      ? 'Just now'
      : lang === 'fr'
        ? 'À l’instant'
        : lang === 'es'
          ? 'Ahora mismo'
          : 'Agora mesmo';
  }

  if (diffMin < 60) {
    return lang === 'en'
      ? `${diffMin} min ago`
      : lang === 'fr'
        ? `Il y a ${diffMin} min`
        : lang === 'es'
          ? `Hace ${diffMin} min`
          : `Há ${diffMin} min`;
  }

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return lang === 'en'
      ? `${diffHours}h ago`
      : lang === 'fr'
        ? `Il y a ${diffHours} h`
        : lang === 'es'
          ? `Hace ${diffHours} h`
          : `Há ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return lang === 'en' ? 'Yesterday' : lang === 'fr' ? 'Hier' : lang === 'es' ? 'Ayer' : 'Ontem';
  }
  if (diffDays < 7) {
    return lang === 'en'
      ? `${diffDays}d ago`
      : lang === 'fr'
        ? `Il y a ${diffDays} j`
        : lang === 'es'
          ? `Hace ${diffDays} días`
          : `Há ${diffDays} dias`;
  }

  try {
    return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
      day: '2-digit',
      month: 'short',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function formatClockTime(isoDate: string, lang: SupportedLanguage = 'pt'): string {
  const timestamp = safeDateParse(isoDate);
  if (Number.isNaN(timestamp)) return '--:--';
  try {
    return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '--:--';
  }
}

export function formatFullDate(isoDate: string, lang: SupportedLanguage = 'pt'): string {
  const timestamp = safeDateParse(isoDate);
  if (Number.isNaN(timestamp)) return '';
  try {
    return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

// Legacy aliases kept for backwards compatibility
export const formatRelativeTimePt = formatRelativeTime;
export const formatClockTimePt = formatClockTime;
export const formatFullDatePt = formatFullDate;
