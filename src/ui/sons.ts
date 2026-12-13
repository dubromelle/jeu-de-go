/**
 * Sons et vibrations. Les sons sont fabriqués par le navigateur (Web Audio) : aucun fichier à
 * télécharger. Un interrupteur dans la barre de navigation les coupe ; le choix est mémorisé.
 */
const CLE = 'jeu-de-go:son:v1';

export type Son = 'pose' | 'capture' | 'victoire' | 'reussite' | 'erreur';

let actif = lireChoix();
let contexte: AudioContext | null = null;

function lireChoix(): boolean {
  try {
    return localStorage.getItem(CLE) !== 'non';
  } catch {
    return true;
  }
}

export const sonActif = (): boolean => actif;

export function basculerSon(): boolean {
  actif = !actif;
  try {
    localStorage.setItem(CLE, actif ? 'oui' : 'non');
  } catch {
    /* ignoré */
  }
  if (actif) jouerSon('pose');
  return actif;
}

/** Une note courte : fréquence de départ et d'arrivée, durée, forme d'onde, volume. */
function note(ctx: AudioContext, debut: number, de: number, vers: number, duree: number, forme: OscillatorType, volume: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = forme;
  osc.frequency.setValueAtTime(de, debut);
  osc.frequency.exponentialRampToValueAtTime(vers, debut + duree);
  gain.gain.setValueAtTime(volume, debut);
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  osc.connect(gain).connect(ctx.destination);
  osc.start(debut);
  osc.stop(debut + duree + 0.02);
}

const VIBRATIONS: Record<Son, number | number[]> = {
  pose: 12,
  capture: [25, 40, 25],
  victoire: [60, 50, 60, 50, 120],
  reussite: [20, 30, 20],
  erreur: 80,
};

export function jouerSon(son: Son): void {
  if (!actif) return;
  try {
    navigator.vibrate?.(VIBRATIONS[son]);
  } catch {
    /* appareil sans vibration */
  }
  try {
    const Classe = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Classe) return;
    contexte ??= new Classe();
    const ctx = contexte;
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    switch (son) {
      case 'pose': // un « toc » de pierre sur le bois
        note(ctx, t, 260, 110, 0.09, 'triangle', 0.4);
        break;
      case 'capture':
        note(ctx, t, 260, 110, 0.09, 'triangle', 0.4);
        note(ctx, t + 0.09, 520, 200, 0.12, 'triangle', 0.3);
        note(ctx, t + 0.17, 390, 150, 0.14, 'triangle', 0.25);
        break;
      case 'reussite':
        note(ctx, t, 523, 523, 0.12, 'sine', 0.25);
        note(ctx, t + 0.12, 784, 784, 0.2, 'sine', 0.25);
        break;
      case 'victoire':
        [523, 659, 784, 1047].forEach((f, i) => note(ctx, t + i * 0.13, f, f, 0.25, 'sine', 0.25));
        break;
      case 'erreur':
        note(ctx, t, 160, 110, 0.18, 'sawtooth', 0.12);
        break;
    }
  } catch {
    /* pas de son disponible : on continue sans */
  }
}

/** Le bouton de la barre de navigation. */
export function creerBoutonSon(): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bouton-son';
  const maj = (): void => {
    b.textContent = actif ? '🔊' : '🔇';
    b.setAttribute('aria-label', actif ? 'Sons et vibrations activés : cliquer pour couper' : 'Sons et vibrations coupés : cliquer pour activer');
    b.setAttribute('aria-pressed', String(actif));
    b.title = b.getAttribute('aria-label') ?? '';
  };
  b.addEventListener('click', () => {
    basculerSon();
    maj();
  });
  maj();
  return b;
}
