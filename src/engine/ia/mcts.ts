import type { Partie } from '../partie';
import { adversaire, type Couleur, type Position } from '../types';
import { groupeDe } from '../groupe';
import { coupAleatoire, coupsCandidats, peutTerminerEnPassant } from './outils';
import type { Alea, Joueur } from './types';

/**
 * Niveau 3 : recherche arborescente Monte-Carlo (MCTS, version UCT).
 * Idée : on joue des milliers de parties au hasard à partir de chaque coup possible,
 * et on choisit le coup qui gagne le plus souvent. L'arbre concentre les essais sur les coups prometteurs.
 */

interface Noeud {
  /** Coup qui mène à ce nœud (null pour la racine ; 'passe' pour une passe). */
  coup: Position | 'passe' | null;
  parent: Noeud | null;
  enfants: Noeud[];
  /** Coups pas encore essayés depuis cette position. */
  aEssayer: (Position | 'passe')[];
  visites: number;
  /** Total des valeurs de fin de partie (0 à 1) pour le joueur qui a joué le coup menant à ce nœud. */
  victoires: number;
  /** Joueur qui a joué `coup`. */
  joueur: Couleur;
}

export interface OptionsMcts {
  /** Nombre maximal de parties simulées. */
  iterations: number;
  /** Temps maximal en millisecondes (0 = pas de limite de temps). */
  tempsMs: number;
}

const CONSTANTE_EXPLORATION = 1.2;

function creerNoeud(partie: Partie, coup: Noeud['coup'], parent: Noeud | null, joueur: Couleur): Noeud {
  // Passer n'est envisagé que si l'adversaire vient de passer, ou s'il n'y a plus rien à jouer :
  // sinon l'IA abandonnerait dès le début (le komi donne l'avantage au blanc sur un plateau vide).
  const coups: (Position | 'passe')[] = partie.terminee ? [] : coupsCandidats(partie);
  if (!partie.terminee && (partie.passesEnCours === 1 || coups.length === 0)) coups.push('passe');
  const aEssayer = coups;
  return { coup, parent, enfants: [], aEssayer, visites: 0, victoires: 0, joueur };
}

function appliquer(partie: Partie, coup: Position | 'passe'): void {
  if (coup === 'passe') partie.passer();
  else partie.jouer(coup);
}

/**
 * Termine la partie en jouant au hasard : renvoie la valeur de la fin de partie pour le NOIR,
 * entre 0 (défaite large) et 1 (victoire large). On tient compte de l'écart de points, pas seulement
 * du gagnant : sinon, un coup qui capture une pierre ne changerait presque jamais le résultat.
 */
function simuler(partie: Partie, alea: Alea): number {
  const limite = partie.plateau.taille * partie.plateau.taille * 2;
  let dernier: Position | null = null;
  for (let i = 0; i < limite && !partie.terminee; i++) {
    const pos: Position | null = (dernier && coupContreAtari(partie, dernier)) || coupAleatoire(partie, alea);
    if (pos) partie.jouer(pos);
    else partie.passer();
    dernier = pos;
  }
  const s = partie.score();
  const margeNoir = s.noir - s.blanc - s.komi;
  return 0.5 + 0.5 * Math.tanh(margeNoir / 10);
}

/**
 * Règle simple pour des simulations moins bêtes : si le dernier coup a mis un groupe en atari
 * (une seule liberté) à côté de lui, on le capture ; sinon, si le dernier coup menace l'un des
 * nôtres, on le sauve. Renvoie null quand aucune de ces situations ne se présente.
 */
function coupContreAtari(partie: Partie, dernier: Position): Position | null {
  const { plateau } = partie;
  for (const v of plateau.voisins(dernier)) {
    if (plateau.lire(v) === null) continue;
    const g = groupeDe(plateau, v)!;
    if (g.libertes.length !== 1) continue;
    const pos = g.libertes[0]!;
    // Capturer le groupe adverse en atari, ou prolonger le nôtre (c'est la seule liberté qui compte).
    if (partie.copie().jouer(pos).ok) return pos;
  }
  return null;
}

function meilleurEnfant(noeud: Noeud): Noeud {
  const logN = Math.log(noeud.visites);
  let meilleur = noeud.enfants[0]!;
  let meilleureValeur = -Infinity;
  for (const e of noeud.enfants) {
    const valeur = e.victoires / e.visites + CONSTANTE_EXPLORATION * Math.sqrt(logN / e.visites);
    if (valeur > meilleureValeur) {
      meilleureValeur = valeur;
      meilleur = e;
    }
  }
  return meilleur;
}

export function creerJoueurMcts(options: OptionsMcts): Joueur {
  return (partie, alea) => {
    if (partie.terminee || peutTerminerEnPassant(partie)) return { type: 'passe' };
    const racine = creerNoeud(partie, null, null, adversaire(partie.joueurCourant));
    if (racine.aEssayer.length === 1 && racine.aEssayer[0] === 'passe') return { type: 'passe' };

    const fin = options.tempsMs > 0 ? Date.now() + options.tempsMs : Infinity;
    for (let i = 0; i < options.iterations && Date.now() < fin; i++) {
      const sim = partie.copie();
      let noeud = racine;

      // 1) Sélection : on descend tant que tous les coups d'un nœud ont été essayés.
      while (noeud.aEssayer.length === 0 && noeud.enfants.length > 0) {
        noeud = meilleurEnfant(noeud);
        appliquer(sim, noeud.coup!);
      }
      // 2) Expansion : on essaie un nouveau coup au hasard.
      if (noeud.aEssayer.length > 0) {
        const k = Math.floor(alea() * noeud.aEssayer.length);
        const coup = noeud.aEssayer.splice(k, 1)[0]!;
        const joueur = sim.joueurCourant;
        appliquer(sim, coup);
        const enfant = creerNoeud(sim, coup, noeud, joueur);
        noeud.enfants.push(enfant);
        noeud = enfant;
      }
      // 3) Simulation puis 4) rétropropagation du résultat.
      const valeurNoir = simuler(sim, alea);
      for (let n: Noeud | null = noeud; n !== null; n = n.parent) {
        n.visites++;
        n.victoires += n.joueur === 'noir' ? valeurNoir : 1 - valeurNoir;
      }
    }

    if (racine.enfants.length === 0) return { type: 'passe' };
    // Le coup le plus visité est le plus fiable.
    const choisi = racine.enfants.reduce((a, b) => (b.visites > a.visites ? b : a));
    return choisi.coup === 'passe' ? { type: 'passe' } : { type: 'coup', pos: choisi.coup as Position };
  };
}
