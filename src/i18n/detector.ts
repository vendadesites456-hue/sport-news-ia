import type { SupportedLanguage } from '../shared/types.ts';

export type LanguagePreference = 'auto' | SupportedLanguage;

const LANG_PREF_STORAGE_KEY = 'arenapress_ui_lang_pref_v1';
const LEGACY_LANG_STORAGE_KEY = 'sportsnewsia_ui_lang_v2';

function mapLocaleTag(tag: string | undefined): SupportedLanguage | null {
  if (!tag) return null;
  const lower = tag.trim().toLowerCase();
  if (lower === 'pt' || lower.startsWith('pt-') || lower.startsWith('pt_')) return 'pt';
  if (lower === 'en' || lower.startsWith('en-') || lower.startsWith('en_')) return 'en';
  if (lower === 'fr' || lower.startsWith('fr-') || lower.startsWith('fr_')) return 'fr';
  if (lower === 'es' || lower.startsWith('es-') || lower.startsWith('es_')) return 'es';
  return null;
}

const PT_TIMEZONES = new Set([
  'Africa/Luanda',
  'Africa/Maputo',
  'Atlantic/Cape_Verde',
  'Africa/Sao_Tome',
  'Africa/Bissau',
  'Europe/Lisbon',
  'Atlantic/Azores',
  'Atlantic/Madeira',
  'America/Sao_Paulo',
  'America/Fortaleza',
  'America/Recife',
  'America/Bahia',
  'America/Belem',
  'America/Manaus',
  'America/Cuiaba',
  'America/Porto_Velho',
  'America/Rio_Branco',
  'America/Campo_Grande',
  'America/Araguaina',
  'America/Maceio',
  'America/Noronha',
  'Asia/Dili',
  'Asia/Macau',
]);

const FR_TIMEZONES = new Set([
  'Europe/Paris',
  'Europe/Brussels',
  'Europe/Luxembourg',
  'Europe/Monaco',
  'Africa/Kinshasa',
  'Africa/Lubumbashi',
  'Africa/Brazzaville',
  'Africa/Dakar',
  'Africa/Abidjan',
  'Africa/Bamako',
  'Africa/Douala',
  'Africa/Libreville',
  'Africa/Lome',
  'Africa/Niamey',
  'Africa/Ouagadougou',
  'Africa/Conakry',
  'Africa/Porto-Novo',
  'Africa/Bangui',
  'Africa/Ndjamena',
  'Africa/Bujumbura',
  'Africa/Kigali',
  'Africa/Algiers',
  'Africa/Tunis',
  'Africa/Casablanca',
  'Indian/Antananarivo',
  'Indian/Reunion',
  'America/Port-au-Prince',
]);

const ES_TIMEZONES = new Set([
  'Europe/Madrid',
  'Atlantic/Canary',
  'Africa/Ceuta',
  'Africa/Malabo',
  'America/Mexico_City',
  'America/Cancun',
  'America/Monterrey',
  'America/Tijuana',
  'America/Chihuahua',
  'America/Merida',
  'America/Argentina/Buenos_Aires',
  'America/Buenos_Aires',
  'America/Argentina/Cordoba',
  'America/Bogota',
  'America/Lima',
  'America/Santiago',
  'America/Caracas',
  'America/Havana',
  'America/Santo_Domingo',
  'America/Guatemala',
  'America/Costa_Rica',
  'America/Panama',
  'America/Montevideo',
  'America/Asuncion',
  'America/La_Paz',
  'America/Guayaquil',
  'America/Managua',
  'America/Tegucigalpa',
  'America/El_Salvador',
  'America/Puerto_Rico',
]);

const EN_TIMEZONES = new Set([
  'Europe/London',
  'Europe/Dublin',
  'Africa/Johannesburg',
  'Africa/Lagos',
  'Africa/Nairobi',
  'Africa/Accra',
  'Africa/Kampala',
  'Africa/Harare',
  'Africa/Lusaka',
  'Africa/Gaborone',
  'Africa/Windhoek',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
  'America/Toronto',
  'America/Vancouver',
  'Pacific/Auckland',
  'Asia/Singapore',
  'Asia/Kolkata',
]);

function detectByTimezone(): SupportedLanguage | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    if (PT_TIMEZONES.has(tz)) return 'pt';
    if (FR_TIMEZONES.has(tz)) return 'fr';
    if (ES_TIMEZONES.has(tz)) return 'es';
    if (EN_TIMEZONES.has(tz) || tz.startsWith('Australia/')) return 'en';
  } catch {
    // Ignore restricted Intl environments
  }
  return null;
}

export function detectDeviceLanguage(): {
  language: SupportedLanguage;
  source: 'device' | 'timezone' | 'fallback';
} {
  try {
    if (typeof navigator !== 'undefined') {
      const candidates: string[] = [];
      if (Array.isArray(navigator.languages)) {
        candidates.push(...navigator.languages);
      }
      if (navigator.language) {
        candidates.push(navigator.language);
      }
      for (const candidate of candidates) {
        const mapped = mapLocaleTag(candidate);
        if (mapped) {
          return { language: mapped, source: 'device' };
        }
      }
    }
  } catch {
    // Ignore navigator access errors in restrictive environments
  }

  const tzLang = detectByTimezone();
  if (tzLang) {
    return { language: tzLang, source: 'timezone' };
  }

  return { language: 'pt', source: 'fallback' };
}

export function loadLanguagePreference(): LanguagePreference {
  try {
    const saved = localStorage.getItem(LANG_PREF_STORAGE_KEY);
    if (
      saved === 'auto' ||
      saved === 'pt' ||
      saved === 'en' ||
      saved === 'fr' ||
      saved === 'es'
    ) {
      return saved;
    }
    // Check legacy key only if user explicitly persisted a non-default choice previously
    const legacy = localStorage.getItem(LEGACY_LANG_STORAGE_KEY);
    if (legacy === 'en' || legacy === 'fr' || legacy === 'es') {
      return legacy;
    }
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

export function saveLanguagePreference(pref: LanguagePreference): void {
  try {
    localStorage.setItem(LANG_PREF_STORAGE_KEY, pref);
  } catch {
    // Ignore storage errors
  }
}

export function resolveEffectiveLanguage(pref: LanguagePreference): {
  language: SupportedLanguage;
  source: 'manual' | 'device' | 'timezone' | 'fallback';
} {
  if (pref !== 'auto') {
    return { language: pref, source: 'manual' };
  }
  return detectDeviceLanguage();
}
