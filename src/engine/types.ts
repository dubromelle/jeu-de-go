/** Couleur d'une pierre. Le moteur ne connaît ni l'écran ni le navigateur. */
export type Couleur = 'noir' | 'blanc';

/** Une case du plateau : une pierre ou rien. */
export type Case = Couleur | null;

/** Coordonnées d'une intersection (0 = première ligne / première colonne). */
export interface Position {
  x: number;
  y: number;
}

export function adversaire(couleur: Couleur): Couleur {
  return couleur === 'noir' ? 'blanc' : 'noir';
}
