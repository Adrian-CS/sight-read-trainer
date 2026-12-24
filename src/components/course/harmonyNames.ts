import type { HarmonyName } from '@/core/exercises';
import { chordRootName, t } from '@/i18n';

const INTERVAL_KEYS = {
  2: 'interval.2',
  3: 'interval.3',
  4: 'interval.4',
  5: 'interval.5',
  6: 'interval.6',
  7: 'interval.7',
  8: 'interval.8',
} as const;

/** «3ª» / «3rd» / «3度»; «Do mayor (1ª inversión)» / «C major (1st inversion)» / «Cメジャー（第1転回形）». */
export function formatHarmony(name: HarmonyName | undefined): string | undefined {
  if (!name) return undefined;
  if (name.kind === 'interval') {
    const key = INTERVAL_KEYS[name.size as keyof typeof INTERVAL_KEYS];
    return key ? t(key) : String(name.size);
  }
  const base = t(name.quality === 'major' ? 'chord.major' : 'chord.minor', {
    root: chordRootName(name.root),
  });
  if (name.inversion === 0) return base;
  const inversion = t(name.inversion === 1 ? 'chord.inversion.1' : 'chord.inversion.2');
  // En japonés los paréntesis ya son de ancho completo y van pegados.
  return inversion.startsWith('（') ? base + inversion : `${base} ${inversion}`;
}
