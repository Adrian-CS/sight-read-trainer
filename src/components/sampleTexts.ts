import { SAMPLE_SCORES } from '@/core/score/samples';
import type { Piece } from '@/core/storage/types';
import { t, type MessageKey } from '@/i18n';

const TITLES: Record<string, MessageKey> = {
  'sample-estrellita': 'sample.estrellita',
  'sample-oda': 'sample.oda',
  'sample-martinillo': 'sample.martinillo',
};

const COMPOSERS: Record<string, MessageKey> = {
  Tradicional: 'sample.traditional',
  'Ludwig van Beethoven': 'sample.beethoven',
};

/**
 * Título y compositor de una pieza en el idioma de la interfaz. Solo cambian los ejemplos que
 * incluye la app y si no se han renombrado; lo importado se muestra tal cual.
 */
export function pieceTexts(piece: Piece): {
  title: string;
  composer?: string;
  translated: boolean;
} {
  const sample = piece.sampleId ? SAMPLE_SCORES.find((s) => s.id === piece.sampleId) : undefined;
  const key = sample && TITLES[sample.id];
  if (!sample || !key || piece.title !== sample.title) {
    return { title: piece.title, composer: piece.composer, translated: false };
  }
  const composerKey = sample.composer ? COMPOSERS[sample.composer] : undefined;
  return {
    title: t(key),
    composer: composerKey ? t(composerKey) : piece.composer,
    translated: true,
  };
}
