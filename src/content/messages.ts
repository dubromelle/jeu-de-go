import type { RaisonRefus } from '../engine/partie';

/** Messages affichés quand le moteur refuse un coup. */
export const MESSAGES_REFUS: Record<RaisonRefus, string> = {
  'hors-plateau': 'Ce point est hors du plateau.',
  'case-occupee': 'Cette intersection est déjà occupée.',
  suicide: 'Coup interdit : la pierre n\'aurait aucune liberté (suicide).',
  ko: 'Coup interdit : ko, cela recréerait une position déjà vue.',
  'partie-terminee': 'La partie est terminée.',
};
