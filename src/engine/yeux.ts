import type { Plateau } from './plateau';
import type { Couleur, Position } from './types';

const cle = ({ x, y }: Position): string => `${x},${y}`;

/**
 * Nombre d'« yeux » d'une couleur : régions de cases vides entièrement entourées par les pierres
 * de cette couleur (aucune pierre adverse au contact). Deux yeux séparés rendent un groupe vivant.
 * Version simple, adaptée aux petits exercices : elle compte toutes les régions de ce type du plateau.
 */
export function compterYeux(plateau: Plateau, couleur: Couleur): number {
  const vus = new Set<string>();
  let yeux = 0;
  for (let y = 0; y < plateau.taille; y++) {
    for (let x = 0; x < plateau.taille; x++) {
      const depart = { x, y };
      if (plateau.lire(depart) !== null || vus.has(cle(depart))) continue;
      const bordures = new Set<Couleur>();
      const pile: Position[] = [depart];
      vus.add(cle(depart));
      while (pile.length > 0) {
        const courante = pile.pop()!;
        for (const voisin of plateau.voisins(courante)) {
          const c = plateau.lire(voisin);
          if (c !== null) bordures.add(c);
          else if (!vus.has(cle(voisin))) {
            vus.add(cle(voisin));
            pile.push(voisin);
          }
        }
      }
      if (bordures.size === 1 && bordures.has(couleur)) yeux++;
    }
  }
  return yeux;
}
