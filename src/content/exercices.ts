import { groupeDe } from '../engine/groupe';
import { Partie, type RaisonRefus } from '../engine/partie';
import { compterYeux } from '../engine/yeux';
import type { Couleur, Position } from '../engine/types';
import { MESSAGES_REFUS } from './messages';

/** Ce que le joueur doit obtenir avec son coup. Le moteur vérifie, jamais l'interface. */
export type Objectif =
  | { type: 'capturer'; min: number }
  | { type: 'sauver'; groupe: Position; min: number }
  | { type: 'refus'; raison: RaisonRefus }
  | { type: 'yeux'; couleur: Couleur; min: number };

export interface Exercice {
  id: string;
  /** 1 = découverte, 2 = application, 3 = réflexion. */
  niveau: 1 | 2 | 3;
  titre: string;
  consigne: string;
  /** Dessin du plateau : X noir, O blanc, . vide. */
  lignes: string[];
  /** Joueur qui doit jouer (après les coups préalables éventuels). */
  joueur: Couleur;
  /** Coups joués avant l'exercice pour construire l'historique (utile pour le ko). */
  coupsPrealables?: Position[];
  objectif: Objectif;
  /** Tous les coups corrects, calculés puis vérifiés par les tests. */
  solutions: Position[];
  indice: string;
  explication: string;
}

export const EXERCICES: Exercice[] = [
  {
    id: 'atari-1',
    niveau: 1,
    titre: 'Capturer une pierre',
    consigne: 'Noir joue. Capturez la pierre blanche en un coup.',
    lignes: ['.....', '..X..', '.XO..', '..X..', '.....'],
    joueur: 'noir',
    objectif: { type: 'capturer', min: 1 },
    solutions: [{ x: 3, y: 2 }],
    indice: 'Comptez les libertés de la pierre blanche : il ne lui en reste qu\'une.',
    explication: 'La pierre blanche est entourée sur trois côtés. En jouant sur sa dernière liberté, Noir la retire du plateau : c\'est une capture.',
  },
  {
    id: 'atari-coin',
    niveau: 1,
    titre: 'Capturer dans le coin',
    consigne: 'Noir joue. Capturez la pierre blanche du coin.',
    lignes: ['OX...', '.....', '.....', '.....', '.....'],
    joueur: 'noir',
    objectif: { type: 'capturer', min: 1 },
    solutions: [{ x: 0, y: 1 }],
    indice: 'Une pierre dans un coin n\'a que deux voisines.',
    explication: 'Dans un coin, une pierre n\'a que deux libertés. Noir en occupe déjà une : jouer sur l\'autre capture la pierre.',
  },
  {
    id: 'atari-groupe',
    niveau: 2,
    titre: 'Capturer un groupe',
    consigne: 'Noir joue. Capturez les deux pierres blanches d\'un seul coup.',
    lignes: ['.XX..', 'XOO..', '.XX..', '.....', '.....'],
    joueur: 'noir',
    objectif: { type: 'capturer', min: 2 },
    solutions: [{ x: 3, y: 1 }],
    indice: 'Les deux pierres blanches forment un groupe : cherchez sa dernière liberté.',
    explication: 'Les deux pierres blanches sont reliées : elles partagent leurs libertés. Une seule reste, à droite. Noir y joue et retire le groupe entier.',
  },
  {
    id: 'sauver',
    niveau: 2,
    titre: 'Sauver une pierre',
    consigne: 'Noir joue. Votre pierre est en danger : sauvez-la en lui donnant de nouvelles libertés.',
    lignes: ['.....', '..O..', '.OXO.', '.....', '.....'],
    joueur: 'noir',
    objectif: { type: 'sauver', groupe: { x: 2, y: 2 }, min: 2 },
    solutions: [{ x: 2, y: 3 }],
    indice: 'Étendez votre pierre vers la seule case libre à côté d\'elle.',
    explication: 'En prolongeant sa pierre sur sa dernière liberté, Noir forme un groupe de deux pierres qui a de nouveau plusieurs libertés. On dit qu\'il « étend » sa pierre.',
  },
  {
    id: 'suicide',
    niveau: 2,
    titre: 'Où Noir ne peut pas jouer',
    consigne: 'C\'est à Noir de jouer. Cliquez sur la case vide où il lui est interdit de jouer.',
    lignes: ['..O..', '.O.O.', '..O..', '.....', '.....'],
    joueur: 'noir',
    objectif: { type: 'refus', raison: 'suicide' },
    solutions: [{ x: 2, y: 1 }],
    indice: 'Cherchez une case vide entourée de pierres blanches sur ses quatre côtés.',
    explication: 'Une pierre noire posée au centre n\'aurait aucune liberté et ne capturerait rien : c\'est un suicide, interdit. C\'est aussi un « œil » pour Blanc.',
  },
  {
    id: 'ko',
    niveau: 3,
    titre: 'Reconnaître le ko',
    consigne: 'Noir vient de capturer une pierre blanche. À Blanc de jouer : cliquez sur le coup qui lui est interdit à cause du ko.',
    lignes: ['.XO.', 'XO.O', '.XO.', '....'],
    joueur: 'noir',
    coupsPrealables: [{ x: 2, y: 1 }],
    objectif: { type: 'refus', raison: 'ko' },
    solutions: [{ x: 1, y: 1 }],
    indice: 'Quelle case Blanc voudrait-il jouer pour reprendre aussitôt la pierre qu\'il vient de perdre ?',
    explication: 'Si Blanc reprenait tout de suite, le plateau retrouverait exactement la position d\'avant. La règle du ko l\'interdit : il doit jouer ailleurs, puis pourra reprendre plus tard.',
  },
  {
    id: 'deux-yeux',
    niveau: 3,
    titre: 'Faire vivre un groupe : deux yeux',
    consigne: 'Noir joue. Le groupe noir n\'a qu\'un grand œil le long du bord. Jouez pour le partager en deux yeux.',
    lignes: ['.....', 'XXXXX', 'OOOOO', '.....', '.....'],
    joueur: 'noir',
    objectif: { type: 'yeux', couleur: 'noir', min: 2 },
    solutions: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }],
    indice: 'Posez une pierre dans la rangée du haut pour la couper en deux espaces vides séparés.',
    explication: 'Un « œil » est un espace vide entouré par vos pierres. Un groupe qui possède deux yeux séparés ne peut jamais être capturé : l\'adversaire ne peut pas jouer dans les deux à la fois sans se priver lui-même de libertés. Le groupe est vivant.',
  },
];

export interface Verdict {
  ok: boolean;
  message: string;
}

/** Crée la partie de départ de l'exercice, coups préalables compris. */
export function creerPartie(ex: Exercice): Partie {
  const partie = Partie.depuisTexte(ex.lignes, ex.joueur);
  for (const coup of ex.coupsPrealables ?? []) partie.jouer(coup);
  return partie;
}

/** Évalue un coup : le moteur applique les règles, puis on compare à l'objectif. */
export function evaluer(ex: Exercice, pos: Position): Verdict {
  const partie = creerPartie(ex);
  const resultat = partie.jouer(pos);
  const o = ex.objectif;

  if (!resultat.ok) {
    if (o.type === 'refus') {
      return resultat.raison === o.raison
        ? { ok: true, message: 'Exact : ' + MESSAGES_REFUS[resultat.raison] }
        : { ok: false, message: 'Ce n\'est pas le coup interdit que l\'on cherche. ' + MESSAGES_REFUS[resultat.raison] };
    }
    return { ok: false, message: MESSAGES_REFUS[resultat.raison] };
  }

  switch (o.type) {
    case 'capturer':
      return resultat.captures >= o.min
        ? { ok: true, message: `Bravo : ${resultat.captures} pierre(s) capturée(s).` }
        : { ok: false, message: 'Ce coup ne capture pas assez de pierres. Cherchez le groupe qui n\'a plus qu\'une liberté.' };
    case 'sauver': {
      const g = groupeDe(partie.plateau, o.groupe);
      const libertes = g ? g.libertes.length : 0;
      return libertes >= o.min
        ? { ok: true, message: `Bravo : votre groupe a maintenant ${libertes} libertés.` }
        : { ok: false, message: 'Votre pierre est toujours en danger : il lui reste trop peu de libertés.' };
    }
    case 'refus':
      return { ok: false, message: 'Ce coup est autorisé. Cherchez celui que les règles interdisent.' };
    case 'yeux': {
      const yeux = compterYeux(partie.plateau, o.couleur);
      return yeux >= o.min
        ? { ok: true, message: `Bravo : ${yeux} yeux séparés, le groupe est vivant.` }
        : { ok: false, message: 'Il n\'y a toujours qu\'un seul œil. Séparez l\'espace vide en deux.' };
    }
  }
}

/** Tous les coups corrects, calculés par le moteur (sert aux tests et à « Voir la solution »). */
export function solutionsCalculees(ex: Exercice): Position[] {
  const n = ex.lignes.length;
  const res: Position[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (evaluer(ex, { x, y }).ok) res.push({ x, y });
    }
  }
  return res;
}
