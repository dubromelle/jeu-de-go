import type { Case, Position } from './types';

/**
 * JALON 1 : le goban, une grille carrée d'intersections.
 * Les méthodes marquées « À FAIRE » sont à écrire. Le reste est fourni.
 */
export class Plateau {
  private readonly cases: Case[];

  constructor(readonly taille: number = 9) {
    this.cases = new Array<Case>(taille * taille).fill(null);
  }

  /** À FAIRE : vrai si 0 <= x < taille et 0 <= y < taille. */
  dansLePlateau(pos: Position): boolean {
    void pos;
    throw new Error('À implémenter (jalon 1)');
  }

  /**
   * À FAIRE : le contenu de l'intersection (noir, blanc ou null).
   * Lever une RangeError si la position est hors du plateau.
   * Indice : le tableau `cases` est à une seule dimension, l'indice est y * taille + x.
   */
  lire(pos: Position): Case {
    void pos;
    throw new Error('À implémenter (jalon 1)');
  }

  /** À FAIRE : écrire une valeur dans l'intersection (RangeError si hors plateau). */
  ecrire(pos: Position, valeur: Case): void {
    void pos;
    void valeur;
    throw new Error('À implémenter (jalon 1)');
  }

  /**
   * À FAIRE : les intersections voisines (haut, bas, gauche, droite) qui sont dans le plateau.
   * Un coin en a 2, un bord 3, le centre 4.
   */
  voisins(pos: Position): Position[] {
    void pos;
    throw new Error('À implémenter (jalon 1)');
  }

  /**
   * À FAIRE : un nouveau plateau indépendant, avec le même contenu.
   * Modifier la copie ne doit pas modifier l'original.
   */
  copie(): Plateau {
    throw new Error('À implémenter (jalon 1)');
  }

  /** FOURNI : représentation textuelle (X noir, O blanc, . vide), pratique pour comparer deux positions. */
  toString(): string {
    return this.cases.map((c) => (c === 'noir' ? 'X' : c === 'blanc' ? 'O' : '.')).join('');
  }

  /** FOURNI : construit un plateau depuis un dessin (une chaîne par rangée). Sert aux tests. */
  static depuisTexte(lignes: string[]): Plateau {
    const plateau = new Plateau(lignes.length);
    lignes.forEach((ligne, y) => {
      [...ligne.replace(/\s/g, '')].forEach((car, x) => {
        if (car === 'X') plateau.ecrire({ x, y }, 'noir');
        else if (car === 'O') plateau.ecrire({ x, y }, 'blanc');
      });
    });
    return plateau;
  }
}
