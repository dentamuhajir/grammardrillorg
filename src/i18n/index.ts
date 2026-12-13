export type Locale = "en" | "id";

export interface LocalizedText {
  en: string;
  id: string;
}

export const LOCALE_STORAGE_KEY = "grammar-drill.locale.v1";
export const DEFAULT_LOCALE: Locale = "en";

export const APP_DESCRIPTIONS: LocalizedText = {
  en: "Free English grammar practice through connected sentence patterns, tenses, reading, writing, and conversation. An independent learning project by Denta Muhajir.",
  id: "Latihan grammar bahasa Inggris gratis melalui pola kalimat yang terhubung, tenses, bacaan, menulis, dan percakapan. Proyek pembelajaran mandiri karya Denta Muhajir.",
};

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "id";
}

export function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* Stored settings may be unavailable in restricted environments. */
  }
  return DEFAULT_LOCALE;
}

export function saveLocale(locale: Locale): boolean {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}

export function applyLocale(locale: Locale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", APP_DESCRIPTIONS[locale]);
}

export function nextLocale(locale: Locale): Locale {
  return locale === "en" ? "id" : "en";
}

export function pick<T>(value: Record<Locale, T>, locale: Locale): T {
  return value[locale];
}

export function t(locale: Locale, text: LocalizedText): string {
  return text[locale];
}
