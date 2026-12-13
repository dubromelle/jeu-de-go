import type { Plateau } from '../engine/plateau';
import type { Couleur, Position } from '../engine/types';

/** Une pierre qui vient d'être prise : on la dessine encore un instant, le temps de l'animation. */
export interface PierrePrise {
  pos: Position;
  couleur: Couleur;
}

/** Les pierres présentes avant le coup et absentes après : ce sont les pierres capturées. */
export function pierresPrises(avant: Plateau, apres: Plateau): PierrePrise[] {
  const prises: PierrePrise[] = [];
  for (let y = 0; y < avant.taille; y++) {
    for (let x = 0; x < avant.taille; x++) {
      const couleur = avant.lire({ x, y });
      if (couleur !== null && apres.lire({ x, y }) === null) prises.push({ pos: { x, y }, couleur });
    }
  }
  return prises;
}

export const animationsReduites = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const COULEURS = ['#e0b567', '#dc2626', '#4f46e5', '#16a34a', '#f59e0b', '#0ea5e9'];

/**
 * Pluie de confettis ; l'élément se retire tout seul.
 * Si l'élève a demandé moins d'animations, les confettis apparaissent en fondu, sans bouger.
 */
export function lancerConfettis(duree = 4500, nombre = 70): void {
  const fixe = animationsReduites();
  const conteneur = document.createElement('div');
  conteneur.className = fixe ? 'confettis fixe' : 'confettis';
  conteneur.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < nombre; i++) {
    const c = document.createElement('span');
    c.style.left = `${Math.random() * 100}%`;
    if (fixe) c.style.setProperty('--haut', `${Math.round(Math.random() * 70)}vh`);
    c.style.background = COULEURS[i % COULEURS.length]!;
    c.style.animationDelay = `${Math.random() * 1.2}s`;
    c.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    c.style.setProperty('--derive', `${Math.round((Math.random() - 0.5) * 160)}px`);
    c.style.transform = `rotate(${Math.round(Math.random() * 360)}deg)`;
    conteneur.append(c);
  }
  document.body.append(conteneur);
  setTimeout(() => conteneur.remove(), duree);
}
