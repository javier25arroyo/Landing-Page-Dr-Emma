import { es, type Dictionary } from './es';
import { en } from './en';

export type Locale = 'es' | 'en';

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function useTranslations(locale: string | undefined): Dictionary {
  return dictionaries[locale as Locale] ?? dictionaries.es;
}
