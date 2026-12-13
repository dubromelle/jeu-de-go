import { Partie } from '../partie';
import type { Plateau } from '../plateau';
import { adversaire, type Couleur, type Position } from '../types';
import type { Alea } from './types';

/**
 * Un « œil » simple : une case vide dont tous les voisins sont des pierres de `couleur`.
 * Remplir son propre œil est presque toujours une erreur : l'IA ne le fait jamais.
 */
export function estOeilSimple(plateau: Plateau, pos: Position, couleur: Couleur): boolean {
  if (plateau.lire(pos) !== null) return false;
  return plateau.voisins(pos).every((v) => plateau.lire(v) === couleur);
}

/** Mélange de Fisher-Yates avec le générateur fourni (copie, l'original n'est pas modifié). */
export function melanger<T>(liste: readonly T[], alea: Alea): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [copie[i], copie[j]] = [copie[j]!, copie[i]!];
  }
  return copie;
}

/**
 * Tous les coups légaux du joueur courant, sauf remplir son propre œil.
 * Le moteur reste l'arbitre : on essaie chaque coup sur une copie de la partie.
 */
export function coupsCandidats(partie: Partie): Position[] {
  const { plateau, joueurCourant } = partie;
  const resultat: Position[] = [];
  for (let y = 0; y < plateau.taille; y++) {
    for (let x = 0; x < plateau.taille; x++) {
      const pos = { x, y };
      if (plateau.lire(pos) !== null || estOeilSimple(plateau, pos, joueurCourant)) continue;
      if (partie.copie().jouer(pos).ok) resultat.push(pos);
    }
  }
  return resultat;
}

/** Un coup au hasard parmi les coups candidats (essais dans le désordre, sans les calculer tous). */
export function coupAleatoire(partie: Partie, alea: Alea): Position | null {
  const { plateau, joueurCourant } = partie;
  const vides: Position[] = [];
  for (let y = 0; y < plateau.taille; y++) {
    for (let x = 0; x < plateau.taille; x++) {
      if (plateau.lire({ x, y }) === null) vides.push({ x, y });
    }
  }
  for (const pos of melanger(vides, alea)) {
    if (estOeilSimple(plateau, pos, joueurCourant)) continue;
    if (partie.copie().jouer(pos).ok) return pos;
  }
  return null;
}

export { adversaire };

/** Vrai si l'adversaire vient de passer et que le joueur courant est déjà en tête : passer à son tour termine la partie. */
export function peutTerminerEnPassant(partie: Partie): boolean {
  return partie.passesEnCours === 1 && partie.score().gagnant === partie.joueurCourant;
}
