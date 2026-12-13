import type { Case, Position } from './types';

/** Le goban : une grille carrée d'intersections. */
export class Plateau {
  private readonly cases: Case[];

  constructor(readonly taille: number = 9) {
    this.cases = new Array<Case>(taille * taille).fill(null);
  }

  dansLePlateau({ x, y }: Position): boolean {
    return x >= 0 && x < this.taille && y >= 0 && y < this.taille;
  }

  lire(pos: Position): Case {
    if (!this.dansLePlateau(pos)) throw new RangeError(`Position hors plateau : ${pos.x},${pos.y}`);
    return this.cases[pos.y * this.taille + pos.x] ?? null;
  }

  ecrire(pos: Position, valeur: Case): void {
    if (!this.dansLePlateau(pos)) throw new RangeError(`Position hors plateau : ${pos.x},${pos.y}`);
    this.cases[pos.y * this.taille + pos.x] = valeur;
  }

  /** Les (jusqu'à 4) intersections voisines, dans le plateau. */
  voisins({ x, y }: Position): Position[] {
    return [
      { x: x - 1, y },
      { x: x + 1, y },
      { x, y: y - 1 },
      { x, y: y + 1 },
    ].filter((p) => this.dansLePlateau(p));
  }

  copie(): Plateau {
    const autre = new Plateau(this.taille);
    this.cases.forEach((c, i) => (autre.cases[i] = c));
    return autre;
  }

  /** Représentation textuelle, utile pour comparer deux positions (ko) et pour les tests. */
  toString(): string {
    return this.cases.map((c) => (c === 'noir' ? 'X' : c === 'blanc' ? 'O' : '.')).join('');
  }

  /** Construit un plateau depuis un dessin : X = noir, O = blanc, . = vide (une ligne par rangée). */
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
