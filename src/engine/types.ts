/** Couleur d'une pierre. Le moteur ne connaît ni l'écran ni le navigateur. */
export type Couleur = 'noir' | 'blanc';

export function adversaire(couleur: Couleur): Couleur {
  return couleur === 'noir' ? 'blanc' : 'noir';
}
