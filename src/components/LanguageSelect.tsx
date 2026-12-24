'use client';

import { LANGS, t, type Lang } from '@/i18n';
import { useLang } from './LangProvider';

/** Selector de idioma de la interfaz (Español / 日本語 / English). */
export function LanguageSelect({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <label className={className}>
      <span className="muted">{t('lang.label')}</span>
      <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
        {LANGS.map((l) => (
          <option key={l.id} value={l.id} lang={l.id}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
