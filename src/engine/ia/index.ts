import { joueurAleatoire } from './aleatoire';
import { joueurHeuristique } from './heuristique';
import { creerJoueurMcts } from './mcts';
import type { Joueur, Niveau } from './types';

export type { Alea, Decision, Joueur, Niveau } from './types';

/** Description des niveaux, pour l'interface. */
export const NIVEAUX: { id: Niveau; nom: string; description: string }[] = [
  { id: 'debutant', nom: 'Débutant', description: 'Joue au hasard (mais sans remplir son propre œil).' },
  { id: 'moyen', nom: 'Moyen', description: 'Capture, sauve ses pierres et menace les vôtres.' },
  { id: 'fort', nom: 'Fort', description: 'Simule des centaines de parties pour choisir (plus lent).' },
];

export function joueurDuNiveau(niveau: Niveau): Joueur {
  switch (niveau) {
    case 'debutant':
      return joueurAleatoire;
    case 'moyen':
      return joueurHeuristique;
    case 'fort':
      return creerJoueurMcts({ iterations: 3000, tempsMs: 2500 });
  }
}
