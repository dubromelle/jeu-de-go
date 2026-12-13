import { groupeDe } from './groupe';
import type { Partie } from './partie';
import { adversaire, type Couleur, type Position } from './types';

/**
 * Course de libertés (« semeai ») entre deux groupes voisins sans yeux et sans liberté commune :
 * chacun joue sur une liberté du groupe adverse jusqu'à ce que l'un des deux soit capturé.
 * On suppose que personne ne peut gagner de liberté en prolongeant ou en faisant un œil.
 */

const egal = (a: Position, b: Position): boolean => a.x === b.x && a.y === b.y;

export interface ResultatCourse {
  gagnant: Couleur;
  /** Les coups joués, dans l'ordre (le premier est celui de `premier`). */
  coups: { joueur: Couleur; pos: Position }[];
  /** Libertés de départ de chaque groupe. */
  libertes: Record<Couleur, number>;
}

/** Règle d'or : le premier à jouer gagne s'il a au moins autant de libertés que l'adversaire. */
export function premierGagne(libertesDuPremier: number, libertesDuSecond: number): boolean {
  return libertesDuPremier >= libertesDuSecond;
}

/**
 * Joue la course sur une copie de la partie. `noir` et `blanc` sont une pierre de chaque groupe.
 * Lève une erreur si les groupes partagent une liberté ou si l'un n'a pas de liberté (hors du cadre).
 */
export function simulerCourse(partie: Partie, noir: Position, blanc: Position, premier: Couleur): ResultatCourse {
  const p = partie.copie();
  const depart = { noir: groupeDe(p.plateau, noir), blanc: groupeDe(p.plateau, blanc) };
  if (!depart.noir || !depart.blanc || p.plateau.lire(noir) !== 'noir' || p.plateau.lire(blanc) !== 'blanc') {
    throw new Error('Chaque position doit désigner une pierre de son groupe.');
  }
  if (depart.noir.libertes.some((a) => depart.blanc!.libertes.some((b) => egal(a, b)))) {
    throw new Error('Les deux groupes partagent une liberté : ce n\'est pas une course simple.');
  }
  const libertes = { noir: depart.noir.libertes.length, blanc: depart.blanc.libertes.length };
  const coups: ResultatCourse['coups'] = [];
  let joueur = premier;
  p.joueurCourant = premier;
  for (let tour = 0; tour < 40; tour++) {
    const cible = joueur === 'noir' ? blanc : noir;
    const g = groupeDe(p.plateau, cible);
    if (!g) throw new Error('Groupe capturé trop tôt.');
    const pos = g.libertes[0]!;
    const r = p.jouer(pos);
    if (!r.ok) throw new Error(`Coup refusé dans la course : ${r.raison}`);
    coups.push({ joueur, pos });
    if (p.plateau.lire(cible) === null) return { gagnant: joueur, coups, libertes };
    joueur = adversaire(joueur);
  }
  throw new Error('La course ne se termine pas.');
}
