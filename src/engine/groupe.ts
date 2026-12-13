import type { Plateau } from './plateau';
import type { Position } from './types';

export interface Groupe {
  pierres: Position[];
  /** Intersections vides adjacentes au groupe (sans doublon). */
  libertes: Position[];
}

/**
 * JALON 2 : À FAIRE.
 * Renvoie le groupe de pierres de même couleur connectées (par les côtés, pas en diagonale)
 * qui contient `depart`, avec ses libertés. Renvoie null si `depart` est une case vide.
 *
 * Indices : parcours en largeur (une file) ou en profondeur (une pile) ;
 * garder un ensemble des cases déjà vues (par exemple des clés `"x,y"` dans un Set) ;
 * une liberté partagée par deux pierres du groupe ne doit être comptée qu'une fois.
 */
export function groupeDe(plateau: Plateau, depart: Position): Groupe | null {
  void plateau;
  void depart;
  throw new Error('À implémenter (jalon 2)');
}
