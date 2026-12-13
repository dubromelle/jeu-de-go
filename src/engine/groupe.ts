import type { Plateau } from './plateau';
import type { Position } from './types';

export interface Groupe {
  pierres: Position[];
  /** Intersections vides adjacentes au groupe (sans doublon). */
  libertes: Position[];
}

const cle = ({ x, y }: Position): string => `${x},${y}`;

/**
 * Le groupe de pierres de même couleur connectées (par les côtés) contenant `depart`,
 * avec ses libertés. Parcours en largeur. Renvoie null si `depart` est vide.
 */
export function groupeDe(plateau: Plateau, depart: Position): Groupe | null {
  const couleur = plateau.lire(depart);
  if (couleur === null) return null;

  const vus = new Set<string>([cle(depart)]);
  const libertesVues = new Set<string>();
  const pierres: Position[] = [];
  const libertes: Position[] = [];
  const file: Position[] = [depart];

  while (file.length > 0) {
    const courante = file.shift()!;
    pierres.push(courante);
    for (const voisin of plateau.voisins(courante)) {
      const contenu = plateau.lire(voisin);
      if (contenu === null) {
        if (!libertesVues.has(cle(voisin))) {
          libertesVues.add(cle(voisin));
          libertes.push(voisin);
        }
      } else if (contenu === couleur && !vus.has(cle(voisin))) {
        vus.add(cle(voisin));
        file.push(voisin);
      }
    }
  }
  return { pierres, libertes };
}
