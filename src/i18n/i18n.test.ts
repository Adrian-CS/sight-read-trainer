import { afterEach, describe, expect, it } from 'vitest';
import { DICTS, LANGS, chordRootName, formatDecimal, noteName, setLang, t } from './index';

/**
 * El diccionario `es` es el de referencia: su tipo obliga a que exista cada clave que se usa
 * en la interfaz. Los otros son `Partial`, así que una clave que falte ahí no rompe nada al
 * compilar y saldría, en japonés o en inglés, una frase en castellano en medio.
 */
describe('diccionarios', () => {
  const es = Object.keys(DICTS.es);

  it('todos tienen las mismas claves que el castellano', () => {
    for (const lang of LANGS.map((l) => l.id)) {
      const keys = Object.keys(DICTS[lang]);
      expect({ lang, missing: es.filter((k) => !keys.includes(k)) }).toEqual({ lang, missing: [] });
      expect({ lang, extra: keys.filter((k) => !es.includes(k)) }).toEqual({ lang, extra: [] });
    }
  });

  it('ninguna traducción se deja un hueco a rellenar', () => {
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const lang of LANGS.map((l) => l.id)) {
      for (const key of es) {
        const original = DICTS.es[key as keyof typeof DICTS.es];
        const translated = DICTS[lang][key as keyof typeof DICTS.es];
        if (!original || !translated) continue;
        expect({ lang, key, holes: holes(translated) }).toEqual({
          lang,
          key,
          holes: holes(original),
        });
      }
    }
  });

  it('no hay claves sin traducir de verdad', () => {
    for (const lang of LANGS.map((l) => l.id).filter((l) => l !== 'es')) {
      const same = es.filter((k) => {
        const a = DICTS.es[k as keyof typeof DICTS.es];
        const b = DICTS[lang][k as keyof typeof DICTS.es];
        // palabras que se escriben igual en los dos idiomas no cuentan, ni los huecos {…}
        return a !== undefined && a === b && a.replace(/\{\w+\}/g, '').length > 24;
      });
      expect({ lang, same }).toEqual({ lang, same: [] });
    }
  });

  it('las leyendas del mapa de calor tienen 5 niveles en todos los idiomas', () => {
    for (const lang of LANGS.map((l) => l.id)) {
      expect(DICTS[lang]['stats.legend.errors']?.split('|')).toHaveLength(5);
      expect(DICTS[lang]['stats.legend.reaction']?.split('|')).toHaveLength(5);
    }
  });
});

describe('idioma actual', () => {
  afterEach(() => setLang('es'));

  it('traduce, nombra notas y formatea números según el idioma', () => {
    expect(t('back')).toBe('Volver');
    expect(noteName(60)).toBe('Do4');
    expect(formatDecimal(1.25)).toBe('1,3');

    setLang('en');
    expect(t('back')).toBe('Back');
    expect(noteName(61)).toBe('C♯4');
    expect(chordRootName(9)).toBe('A');
    expect(formatDecimal(1.25)).toBe('1.3');

    setLang('ja');
    expect(t('back')).toBe('戻る');
    expect(noteName(65)).toBe('ファ4');
    expect(chordRootName(0)).toBe('C');
    expect(t('chord.major', { root: chordRootName(0) })).toBe('Cメジャー');
  });
});
