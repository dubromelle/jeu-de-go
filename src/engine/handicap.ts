import type { Position } from './types';

/**
 * Pierres de handicap sur un goban 9×9, posées sur les points de repère (hoshi) dans l'ordre
 * habituel : deux coins opposés, puis un troisième, un quatrième, puis le centre.
 */
const ORDRE: Position[] = [
  { x: 6, y: 2 }, { x: 2, y: 6 }, { x: 6, y: 6 }, { x: 2, y: 2 }, { x: 4, y: 4 },
];

export const HANDICAP_MAX = ORDRE.length;

/** Les `n` pierres noires de handicap (0 ou de 2 à 5 ; 1 pierre n'a pas de sens : Noir joue déjà en premier). */
export function pierresDeHandicap(n: number): Position[] {
  if (!Number.isInteger(n) || n === 1 || n < 0 || n > HANDICAP_MAX) throw new RangeError(`Handicap invalide : ${n}`);
  return ORDRE.slice(0, n).map((p) => ({ ...p }));
}
