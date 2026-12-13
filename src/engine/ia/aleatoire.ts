import { coupAleatoire } from './outils';
import type { Joueur } from './types';

/** Niveau 1 : un coup légal au hasard (sans remplir son œil). Passe seulement s'il n'y a plus rien à jouer. */
export const joueurAleatoire: Joueur = (partie, alea) => {
  const pos = coupAleatoire(partie, alea);
  return pos ? { type: 'coup', pos } : { type: 'passe' };
};
