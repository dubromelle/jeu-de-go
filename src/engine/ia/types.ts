import type { Partie } from '../partie';
import type { Position } from '../types';

/** Ce que l'ordinateur décide : jouer sur une intersection, ou passer. */
export type Decision = { type: 'coup'; pos: Position } | { type: 'passe' };

/** Générateur de nombres entre 0 (inclus) et 1 (exclu). On peut en fournir un « truqué » pour les tests. */
export type Alea = () => number;

/** Une IA est une fonction : elle regarde la partie (sans la modifier) et propose une décision. */
export type Joueur = (partie: Partie, alea: Alea) => Decision;

export type Niveau = 'debutant' | 'moyen' | 'fort';
