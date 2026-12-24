import { midiToName, pitchName, type NoteNaming } from '@/core/music/notes';
import type { Lang } from '@/core/storage/types';
import { en } from './en';
import { es, type MessageKey } from './es';
import { ja } from './ja';

/** es es la referencia: si falta una clave en otro idioma se usa la castellana. */
export const DICTS: Record<Lang, Partial<Record<MessageKey, string>>> = { es, ja, en };

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'ja', label: '日本語' },
  { id: 'en', label: 'English' },
];

export const isLang = (value: unknown): value is Lang => LANGS.some((l) => l.id === value);

/**
 * Idioma actual. Lo fija LangProvider antes de volver a pintar la interfaz; el HTML estático
 * se genera en castellano.
 */
let current: Lang = 'es';

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  current = lang;
}

/** Traduce una clave e interpola {variables}. */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const text: string = DICTS[current][key] ?? es[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

const LOCALES: Record<Lang, string> = { es: 'es-ES', en: 'en-GB', ja: 'ja-JP' };

/** Configuración regional para fechas y números. */
export const locale = (): string => LOCALES[current];

/** Do Re Mi en castellano, C D E en inglés y ド レ ミ en japonés. */
const NOTE_NAMING: Record<Lang, NoteNaming> = { es: 'solfege', en: 'letter', ja: 'kana' };

export function noteName(midi: number): string {
  return midiToName(midi, NOTE_NAMING[current]);
}

/** La otra forma de nombrar la nota, como ayuda (C4 en castellano y japonés, Do4 en inglés). */
export function altNoteName(midi: number): string {
  return midiToName(midi, current === 'en' ? 'solfege' : 'letter');
}

/** Nombre de la fundamental de un acorde: Do, C… En japonés se usan letras (Cメジャー). */
export function chordRootName(pitchClass: number): string {
  return pitchName(pitchClass, current === 'es' ? 'solfege' : 'letter');
}

/** Número con decimales fijos según el idioma: 1,5 en castellano, 1.5 en inglés y japonés. */
export function formatDecimal(value: number, digits = 1): string {
  return new Intl.NumberFormat(locale(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatDate(ts: number, options?: Intl.DateTimeFormatOptions): string {
  return new Date(ts).toLocaleDateString(locale(), options);
}

export type { Lang, MessageKey };
