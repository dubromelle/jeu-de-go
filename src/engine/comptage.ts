import type { Plateau } from './plateau';
import type { Couleur } from './types';

export interface Score {
  noir: number;
  blanc: number;
  /** Compensation donnée au blanc, qui joue en second. */
  komi: number;
  gagnant: Couleur;
  /** Points d'écart (toujours positif). */
  ecart: number;
}

/** Komi usuel en règle chinoise sur 9×9. */
export const KOMI_PAR_DEFAUT = 7;

/**
 * JALON 5 : À FAIRE. Comptage « à la chinoise » :
 * chaque joueur marque ses pierres sur le plateau plus les cases vides entourées par ses seules pierres.
 * Le blanc reçoit le komi en plus. Le gagnant est celui qui a le plus de points (blanc en cas d'égalité).
 *
 * Indice : explorer chaque région de cases vides et noter les couleurs qui la bordent.
 * Si une seule couleur la borde, la région est son territoire ; sinon elle ne compte pour personne.
 * Limite assumée : les pierres mortes ne sont pas détectées.
 */
export function compter(plateau: Plateau, komi: number = KOMI_PAR_DEFAUT): Score {
  void plateau;
  void komi;
  throw new Error('À implémenter (jalon 5)');
}
