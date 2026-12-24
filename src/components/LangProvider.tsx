'use client';

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getRepository } from '@/core/storage/client';
import { isLang, setLang as setCurrentLang, type Lang } from '@/i18n';

type LangContextValue = { lang: Lang; setLang(lang: Lang): void };

const LangContext = createContext<LangContextValue | null>(null);

/**
 * Idioma de la interfaz, guardado en los ajustes. El HTML estático sale en castellano; al
 * arrancar se aplica el idioma guardado. Va por fuera de los proveedores de MIDI y Spotify para
 * que cambiar de idioma no corte esas conexiones (ver LangBoundary).
 */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('es');

  const apply = useCallback((next: Lang) => {
    // Antes de volver a pintar: t() lee este valor al renderizar.
    setCurrentLang(next);
    document.documentElement.lang = next;
    setLangState(next);
  }, []);

  useEffect(() => {
    void getRepository()
      .getSettings()
      .then((settings) => {
        if (isLang(settings.lang) && settings.lang !== 'es') apply(settings.lang);
      });
  }, [apply]);

  const setLang = useCallback(
    (next: Lang) => {
      apply(next);
      void getRepository().updateSettings({ lang: next });
    },
    [apply],
  );

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang debe usarse dentro de <LangProvider>');
  return ctx;
}

/**
 * Vuelve a montar las pantallas al cambiar de idioma, para que todos los textos (que leen el
 * idioma actual con t()) se pinten de nuevo. Los proveedores que quedan por encima conservan
 * su estado.
 */
export function LangBoundary({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  return <Fragment key={lang}>{children}</Fragment>;
}
