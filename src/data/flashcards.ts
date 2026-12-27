import { Flashcard, LangCode } from '../types';
import { CORE_EN_CARDS, CORE_PT_CARDS } from './flashcardsCore';
import { RAW_EN_CA_CARDS } from './flashcardsEnCa';
import { EXTRA_EN_CA_CARDS } from './flashcardsEnCaExtra';
import { RAW_PT_BR_CARDS } from './flashcardsPtBr';
import { EXTRA_PT_BR_CARDS } from './flashcardsPtBrExtra';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

// 406+ curated CEFR flashcards total (203 EN-CA + 203 PT-BR across A1 → C1!)
export function buildSeedCards(lang: LangCode): Flashcard[] {
  const source =
    lang === 'en-CA'
      ? [...CORE_EN_CARDS, ...RAW_EN_CA_CARDS, ...EXTRA_EN_CA_CARDS]
      : [...CORE_PT_CARDS, ...RAW_PT_BR_CARDS, ...EXTRA_PT_BR_CARDS];
  const dueDate = todayIso();
  return source.map((c) => ({
    ...c,
    createdBy: 'system',
    srs: {
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate,
    },
  }));
}
