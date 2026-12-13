import { Partie } from '../engine/partie';
import type { Couleur, Position } from '../engine/types';

/**
 * Courses de libertés : deux groupes voisins, sans yeux ni liberté commune. L'élève compte les libertés
 * et dit qui gagne. Les tests rejouent chaque course avec le moteur et vérifient la réponse.
 */
export interface Course {
  id: string;
  titre: string;
  consigne: string;
  lignes: string[];
  /** Le joueur qui commence la course. */
  premier: Couleur;
  /** Une pierre de chaque groupe. */
  noir: Position;
  blanc: Position;
  /** La bonne réponse. */
  gagnant: Couleur;
  indice: string;
  explication: string;
}

const pad = (rows: string[]): string[] => [...rows.map((r) => r.padEnd(9, '.')), ...Array<string>(9 - rows.length).fill('.........')];

const A = pad(['.XXOO']);
const D = pad(['.XXOO', '....O']);
const E = pad(['.XXXOO']);
const H = pad(['XXOO']);

const NOTE = 'Dans ces courses, personne ne peut prolonger ni faire d\'œil : on ne joue que pour retirer des libertés.';


export const COURSES: Course[] = [
  {
    id: 'course-egalite-noir',
    titre: 'Trois contre trois : qui commence',
    consigne: `Les deux groupes ont chacun 3 libertés et Noir joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: A,
    premier: 'noir',
    noir: { x: 1, y: 0 },
    blanc: { x: 3, y: 0 },
    gagnant: 'noir',
    indice: 'Comptez les libertés de chaque groupe, puis imaginez : chacun joue à son tour sur une liberté de l\'autre.',
    explication: 'À libertés égales, celui qui joue en premier gagne : il met l\'autre en atari avant d\'y être lui-même. Chaque coup retire une liberté ; Noir arrive à zéro en premier.',
  },
  {
    id: 'course-egalite-blanc',
    titre: 'Trois contre trois : l\'autre commence',
    consigne: `Les deux groupes ont chacun 3 libertés et Blanc joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: A,
    premier: 'blanc',
    noir: { x: 1, y: 0 },
    blanc: { x: 3, y: 0 },
    gagnant: 'blanc',
    indice: 'C\'est la même position que l\'exercice précédent, mais ce n\'est plus le même joueur qui commence.',
    explication: 'La position est identique, mais Blanc joue le premier coup : c\'est lui qui gagne. À libertés égales, le trait décide de tout.',
  },
  {
    id: 'course-avantage-blanc-noir',
    titre: 'Un groupe plus libre',
    consigne: `Noir a 3 libertés, Blanc en a 4. Noir joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: D,
    premier: 'noir',
    noir: { x: 1, y: 0 },
    blanc: { x: 3, y: 0 },
    gagnant: 'blanc',
    indice: 'Noir joue en premier, mais est-ce que cela suffit s\'il a moins de libertés ?',
    explication: 'Noir a 3 libertés contre 4 pour Blanc : même en jouant en premier, il perd d\'un coup. Il faut avoir au moins autant de libertés que l\'adversaire pour compenser l\'avantage du trait.',
  },
  {
    id: 'course-avantage-blanc-blanc',
    titre: 'Plus libre et premier',
    consigne: `Noir a 3 libertés, Blanc en a 4. Blanc joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: D,
    premier: 'blanc',
    noir: { x: 1, y: 0 },
    blanc: { x: 3, y: 0 },
    gagnant: 'blanc',
    indice: 'Blanc cumule deux atouts. Lesquels ?',
    explication: 'Blanc a plus de libertés et joue en premier : il gagne avec deux coups d\'avance. Dans la position précédente, il gagnait déjà sans jouer en premier.',
  },
  {
    id: 'course-avantage-noir-noir',
    titre: 'Quatre libertés contre trois',
    consigne: `Noir a 4 libertés, Blanc en a 3. Noir joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: E,
    premier: 'noir',
    noir: { x: 1, y: 0 },
    blanc: { x: 4, y: 0 },
    gagnant: 'noir',
    indice: 'Comptez les libertés de chaque groupe avant de décider.',
    explication: 'Noir a plus de libertés et le trait : il gagne largement. Quand on a l\'avantage dans une course, on garde son calme et on retire les libertés une à une.',
  },
  {
    id: 'course-avantage-noir-blanc',
    titre: 'Plus libre mais pas premier',
    consigne: `Noir a 4 libertés, Blanc en a 3. Blanc joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: E,
    premier: 'blanc',
    noir: { x: 1, y: 0 },
    blanc: { x: 4, y: 0 },
    gagnant: 'noir',
    indice: 'Une liberté d\'avance compense-t-elle le fait de jouer en second ?',
    explication: 'Blanc a 3 libertés contre 4 pour Noir : même en jouant en premier, il perd d\'un coup. Une liberté d\'avance vaut plus que le trait lui-même quand l\'écart est de un.',
  },
  {
    id: 'course-coin-noir',
    titre: 'Un groupe coincé près du bord',
    consigne: `Noir n'a que 2 libertés, Blanc en a 3. Noir joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: H,
    premier: 'noir',
    noir: { x: 0, y: 0 },
    blanc: { x: 2, y: 0 },
    gagnant: 'blanc',
    indice: 'Noir a une liberté de moins que Blanc : le trait lui suffit-il ?',
    explication: 'Noir a 2 libertés contre 3 : il joue en premier mais arrive en atari le premier et perd. Un groupe collé au bord a peu de libertés : il perd les courses.',
  },
  {
    id: 'course-coin-blanc',
    titre: 'Le groupe coincé commence',
    consigne: `Noir n'a que 2 libertés, Blanc en a 3. Blanc joue en premier. Qui gagne la course ? ${NOTE}`,
    lignes: H,
    premier: 'blanc',
    noir: { x: 0, y: 0 },
    blanc: { x: 2, y: 0 },
    gagnant: 'blanc',
    indice: 'Blanc cumule deux atouts : le nombre de libertés et le trait.',
    explication: 'Blanc a plus de libertés et joue en premier : il gagne facilement. Retenez la règle : on gagne si on a au moins autant de libertés que l\'adversaire et qu\'on joue en premier, ou si on en a une de plus quand on joue en second.',
  },
];

export const creerPartieCourse = (c: Course): Partie => Partie.depuisTexte(c.lignes, c.premier);
