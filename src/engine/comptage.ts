import type { Plateau } from './plateau';
import type { Couleur, Position } from './types';

export interface Score {
  noir: number;
  blanc: number;
  /** Compensation donnée au blanc, qui joue en second. */
  komi: number;
  gagnant: Couleur;
  /** Points d'écart (toujours positif, demi-point si komi fractionnaire). */
  ecart: number;
}

/** Komi usuel en règle chinoise sur 9×9. */
export const KOMI_PAR_DEFAUT = 7;

const cle = ({ x, y }: Position): string => `${x},${y}`;

/**
 * Comptage simple, « à la chinoise » : chaque joueur marque ses pierres sur le plateau
 * plus les cases vides entourées par ses seules pierres (son territoire).
 * Limite assumée : les pierres mortes ne sont pas détectées, il faut les avoir capturées
 * avant de compter (les exercices et la partie contre l'ordinateur y veilleront).
 */
export function compter(plateau: Plateau, komi: number = KOMI_PAR_DEFAUT): Score {
  const points: Record<Couleur, number> = { noir: 0, blanc: 0 };
  const vus = new Set<string>();

  for (let y = 0; y < plateau.taille; y++) {
    for (let x = 0; x < plateau.taille; x++) {
      const pos = { x, y };
      const contenu = plateau.lire(pos);
      if (contenu !== null) {
        points[contenu]++;
        continue;
      }
      if (vus.has(cle(pos))) continue;

      // Région vide : on la parcourt et on note quelles couleurs la bordent.
      const bordures = new Set<Couleur>();
      let taille = 0;
      const pile: Position[] = [pos];
      vus.add(cle(pos));
      while (pile.length > 0) {
        const courante = pile.pop()!;
        taille++;
        for (const voisin of plateau.voisins(courante)) {
          const c = plateau.lire(voisin);
          if (c !== null) bordures.add(c);
          else if (!vus.has(cle(voisin))) {
            vus.add(cle(voisin));
            pile.push(voisin);
          }
        }
      }
      // Territoire seulement si une seule couleur borde la région.
      if (bordures.size === 1) points[[...bordures][0]!] += taille;
    }
  }

  const blanc = points.blanc + komi;
  const gagnant: Couleur = points.noir > blanc ? 'noir' : 'blanc';
  return { noir: points.noir, blanc, komi, gagnant, ecart: Math.abs(points.noir - blanc) };
}
