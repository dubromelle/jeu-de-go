import { coupAleatoire } from './outils';
import type { Joueur } from './types';

/** Niveau 1 : un coup légal au hasard (sans remplir son œil). Passe s'il n'y a plus rien à jouer, ou en réponse à une passe. */
export const joueurAleatoire: Joueur = (partie, alea) => {
  // Un débutant ne cherche pas à prolonger : si l'adversaire passe, il passe aussi (la partie se termine).
  if (partie.passesEnCours === 1) return { type: 'passe' };
  const pos = coupAleatoire(partie, alea);
  return pos ? { type: 'coup', pos } : { type: 'passe' };
};
