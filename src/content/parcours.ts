import { Partie } from '../engine/partie';
import type { Probleme } from '../engine/solveur';
import type { Couleur, Position } from '../engine/types';

/**
 * Parcours avancé : des problèmes de tactique à plusieurs coups. L'ordinateur répond à chaque coup avec
 * la meilleure défense (ou la meilleure attaque), et le solveur du moteur juge chaque coup de l'élève.
 * Les tests vérifient que chaque solution est la bonne, et que chaque « piège » échoue vraiment.
 */
export interface Piege {
  pos: Position;
  /** Explication affichée quand l'élève tombe dans ce piège. */
  texte: string;
}

export interface Tactique {
  id: string;
  /** 1 = bon côté et filet, 2 = fuir et déjouer les pièges, 3 = vie et mort. */
  niveau: 1 | 2 | 3;
  /** Le thème enseigné (affiché sous le titre). */
  theme: string;
  titre: string;
  consigne: string;
  /** Dessin du plateau : X noir, O blanc, . vide. */
  lignes: string[];
  /** L'élève attaque (il capture la pierre cible) ou défend (il la sauve). */
  role: 'attaquant' | 'defenseur';
  /** Une pierre du groupe visé. */
  cible: Position;
  /** Nombre de coups de l'attaquant dans le problème (profondeur de la vérification par le solveur). */
  profondeur: number;
  /**
   * Défense seulement : nombre de coups que l'élève doit jouer pour réussir (par défaut `profondeur`).
   * Le solveur a déjà prouvé que le premier bon coup survit à `profondeur` coups de l'attaquant.
   */
  manches?: number;
  /** Tous les premiers coups corrects (vérifiés par le solveur). */
  solutions: Position[];
  /** Les coups qui tentent, mais échouent. */
  pieges: Piege[];
  indice: string;
  explication: string;
}

export const ZONE_PARCOURS = { x0: 0, y0: 0, x1: 6, y1: 6 };

/** Les problèmes de vie et mort se jouent dans le coin 4×4 : l'espace des yeux est la seule zone utile. */
export const ZONE_VIE_MORT = { x0: 0, y0: 0, x1: 3, y1: 3 };

export function problemeDe(t: Tactique, restants: number = t.profondeur): Probleme {
  if (t.niveau === 3) return { cible: t.cible, profondeur: restants, zone: ZONE_VIE_MORT };
  return { cible: t.cible, profondeur: restants, zone: ZONE_PARCOURS, rayon: 2 };
}

/** L'élève joue Noir quand il attaque, Blanc quand il défend la pierre blanche. */
export const joueurDe = (t: Tactique): Couleur => (t.role === 'attaquant' ? 'noir' : 'blanc');

export const creerPartieTactique = (t: Tactique): Partie => Partie.depuisTexte(t.lignes, joueurDe(t));

const P1 = [
  '.........', '.X.......', '.O.......', '.X.......', '.........', '.........', '.........', '.........', '.........',
];
const P2 = [
  '...X.....', '.X.......', '.XOX.....', '.........', '.........', '.........', '.........', '.........', '.........',
];
const P3 = [
  '.........', '..XO.....', '...X.X...', '.........', '.........', '.........', '.........', '.........', '.........',
];
const P4 = [
  'X........', '.XO......', '..X......', '.........', '.........', '.........', '.........', '.........', '.........',
];
const P5 = [
  '.........', '..OX.....', '..X......', '.........', '.........', '.........', '.........', '.........', '.........',
];

export const PARCOURS: Tactique[] = [
  // ---------- Niveau 1 : attaquer du bon côté, tendre un filet ----------
  {
    id: 'bon-cote-1',
    niveau: 1,
    theme: 'Du bon côté',
    titre: 'Fermer la route du centre',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus. Attention : le premier coup qui vient à l\'esprit n\'est pas le bon.',
    lignes: P1,
    role: 'attaquant',
    cible: { x: 1, y: 2 },
    profondeur: 3,
    solutions: [{ x: 2, y: 2 }],
    pieges: [{ pos: { x: 0, y: 2 }, texte: 'Atari du mauvais côté : Blanc prolonge vers le centre en (2,2) et s\'échappe, là où il y a de la place.' }],
    indice: 'La pierre blanche peut fuir vers le bord ou vers le centre. Lequel de ces deux chemins est un cul-de-sac ?',
    explication: 'Noir joue du côté du centre. La pierre blanche ne peut plus fuir que vers le bord, où elle rencontre les pierres noires : elle y finit capturée. Règle d\'or : on pousse la pierre adverse vers le bord et vers ses propres pierres, jamais vers le centre.',
  },
  {
    id: 'bon-cote-2',
    niveau: 1,
    theme: 'Du bon côté',
    titre: 'Deux murs noirs',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus.',
    lignes: P2,
    role: 'attaquant',
    cible: { x: 2, y: 2 },
    profondeur: 3,
    solutions: [{ x: 2, y: 3 }],
    pieges: [{ pos: { x: 2, y: 1 }, texte: 'Blanc prolonge en (2,3) et s\'échappe vers le bas. Il fallait fermer ce côté en premier.' }],
    indice: 'La pierre blanche a deux libertés, une vers le haut, une vers le bas. D\'un côté il y a déjà des pierres noires.',
    explication: 'En jouant (2,3), Noir ferme la sortie du côté ouvert. Blanc ne peut que monter vers les pierres noires du haut, où le groupe est capturé. Fermer la sortie large d\'abord, puis laisser l\'adversaire s\'enfermer.',
  },
  {
    id: 'bon-cote-3',
    niveau: 1,
    theme: 'Du bon côté',
    titre: 'Pousser vers la droite',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus.',
    lignes: P3,
    role: 'attaquant',
    cible: { x: 3, y: 1 },
    profondeur: 3,
    solutions: [{ x: 4, y: 1 }],
    pieges: [{ pos: { x: 3, y: 0 }, texte: 'Blanc répond (4,1) et s\'échappe vers la droite. L\'atari a ouvert la porte au lieu de la fermer.' }],
    indice: 'Une pierre blanche sur la deuxième ligne a deux issues : la première ligne, ou le côté. Fermez le côté.',
    explication: 'Noir joue (4,1) pour fermer le côté. Blanc n\'a plus que la première ligne, où ses pierres s\'alignent sur le bord et manquent de libertés : Noir les capture.',
  },
  {
    id: 'bon-cote-4',
    niveau: 1,
    theme: 'Du bon côté',
    titre: 'Une pierre près du coin',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus.',
    lignes: P4,
    role: 'attaquant',
    cible: { x: 2, y: 1 },
    profondeur: 3,
    solutions: [{ x: 3, y: 1 }],
    pieges: [{ pos: { x: 2, y: 0 }, texte: 'Blanc prolonge en (3,1) et sort : l\'atari par le bord laisse la voie libre vers la droite.' }],
    indice: 'Les pierres noires en diagonale protègent déjà le côté gauche. Où est la sortie ?',
    explication: 'Noir ferme la sortie en (3,1). Blanc ne peut que se glisser sur la première ligne, vers le coin noir, où il manque de libertés.',
  },
  {
    id: 'bon-cote-5',
    niveau: 1,
    theme: 'Du bon côté',
    titre: 'Vers l\'angle',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus.',
    lignes: P5,
    role: 'attaquant',
    cible: { x: 2, y: 1 },
    profondeur: 3,
    solutions: [{ x: 1, y: 1 }],
    pieges: [{ pos: { x: 2, y: 0 }, texte: 'Blanc répond (1,1) et file vers le centre du côté gauche, qui est libre.' }],
    indice: 'Une pierre noire est déjà d\'un côté. Fermez l\'autre côté, celui qui mène vers l\'espace libre.',
    explication: 'Noir joue (1,1) : la pierre blanche ne peut plus fuir que vers le bord du haut, où elle est capturée. On attaque toujours de façon à ce que la fuite mène vers des pierres à soi.',
  },
  {
    id: 'bord-1',
    niveau: 1,
    theme: 'Sur le bord',
    titre: 'Une pierre collée au bord',
    consigne: 'Noir joue et capture la pierre blanche du bord en 3 coups au plus.',
    lignes: ['.........', '.........', '..X......', 'OX.......', '.........', '.........', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 0, y: 3 },
    profondeur: 3,
    solutions: [{ x: 0, y: 4 }],
    pieges: [{ pos: { x: 0, y: 2 }, texte: 'En mettant en atari par le haut, vous poussez Blanc vers le bas, où il y a toute la place pour courir.' }],
    indice: 'Les pierres noires sont en haut. De quel côté voulez-vous que la pierre blanche coure ?',
    explication: 'Noir joue en dessous : Blanc ne peut plus courir que vers le haut, vers les pierres noires. Même idée que pour les autres problèmes : l\'atari se place du côté où l\'on veut que la fuite soit impossible.',
  },
  {
    id: 'filet-1',
    niveau: 1,
    theme: 'Le filet',
    titre: 'Le coup qui ne fait pas atari',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus. Aucun atari ne fonctionne : cherchez un coup plus subtil.',
    lignes: ['.........', '.........', '.........', 'O........', 'XX.......', '.........', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 0, y: 3 },
    profondeur: 3,
    solutions: [{ x: 1, y: 2 }],
    pieges: [
      { pos: { x: 0, y: 2 }, texte: 'L\'atari ouvre la sortie : Blanc prolonge en (1,3) et s\'échappe.' },
      { pos: { x: 1, y: 3 }, texte: 'L\'atari ouvre la sortie : Blanc prolonge en (0,2) et s\'échappe vers le haut.' },
    ],
    indice: 'Les deux libertés de la pierre blanche mènent chacune à une sortie. Fermez les deux sorties sans toucher aux libertés.',
    explication: 'Noir joue en (1,2), en diagonale : c\'est un filet. Quelle que soit la route de Blanc, elle mène à une impasse. Parfois, le meilleur coup n\'est pas l\'atari : on referme les portes à distance, sans rien presser.',
  },
  {
    id: 'filet-2',
    niveau: 1,
    theme: 'Le filet',
    titre: 'Le filet de la deuxième ligne',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus. Les deux ataris échouent.',
    lignes: ['.........', '..X......', 'XX.......', 'O........', '.........', '.........', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 0, y: 3 },
    profondeur: 3,
    solutions: [{ x: 1, y: 4 }],
    pieges: [
      { pos: { x: 1, y: 3 }, texte: 'Blanc répond (0,4) : il court le long du bord et s\'échappe.' },
      { pos: { x: 0, y: 4 }, texte: 'Blanc répond (1,3) et sort vers le centre.' },
    ],
    indice: 'Les pierres noires du haut vous aident déjà. Pensez au coup en diagonale, de l\'autre côté.',
    explication: 'Le coup en diagonale (1,4) forme un filet : Blanc ne peut s\'échapper ni sur le bord ni vers le centre. Même quand Blanc passe, Noir finit par le capturer.',
  },

  // ---------- Niveau 2 : fuir, et déjouer les pièges ----------
  {
    id: 'fuite-1',
    niveau: 2,
    theme: 'Fuir du bon côté',
    titre: 'Sortir vers le centre',
    consigne: 'Blanc joue. Sauvez votre pierre : elle ne doit pas être capturée pendant les 3 coups de Noir.',
    lignes: P1,
    role: 'defenseur',
    cible: { x: 1, y: 2 },
    profondeur: 3,
    solutions: [{ x: 2, y: 2 }],
    pieges: [{ pos: { x: 0, y: 2 }, texte: 'Vous prolongez vers le bord : Noir joue (2,2) et ferme la sortie du centre. Votre groupe est perdu.' }],
    indice: 'Où y a-t-il de la place pour de nouvelles libertés : vers le bord, ou vers le centre ?',
    explication: 'On s\'enfuit toujours vers le centre et loin des pierres adverses. Prolonger vers le bord, c\'est faire exactement ce que l\'adversaire espère. Le bon coup défensif est souvent le coup que l\'attaquant voulait jouer.',
  },
  {
    id: 'fuite-2',
    niveau: 2,
    theme: 'Fuir du bon côté',
    titre: 'Entre deux murs',
    consigne: 'Blanc joue. Sauvez votre pierre pendant les 3 coups de Noir.',
    lignes: P2,
    role: 'defenseur',
    cible: { x: 2, y: 2 },
    profondeur: 3,
    solutions: [{ x: 2, y: 3 }],
    pieges: [{ pos: { x: 2, y: 1 }, texte: 'Vers le haut, le groupe est enfermé par les pierres noires : Noir le capture.' }],
    indice: 'Une des deux sorties mène dans un cul-de-sac de pierres noires.',
    explication: 'Blanc s\'échappe par le bas, du côté libre. Avant de prolonger, regardez où mène chaque chemin : une sortie entourée de pierres adverses n\'en est pas une.',
  },
  {
    id: 'fuite-3',
    niveau: 2,
    theme: 'Fuir du bon côté',
    titre: 'Ne pas se laisser pousser',
    consigne: 'Blanc joue. Sauvez votre pierre pendant les 3 coups de Noir.',
    lignes: P3,
    role: 'defenseur',
    cible: { x: 3, y: 1 },
    profondeur: 3,
    solutions: [{ x: 4, y: 1 }],
    pieges: [{ pos: { x: 3, y: 0 }, texte: 'Vous vous collez au bord : Noir ferme à droite et votre groupe manque de libertés.' }],
    indice: 'Fuir le long de la première ligne est rarement une bonne idée.',
    explication: 'Blanc prolonge sur le côté, vers l\'espace libre. Sur la première ligne, un groupe a très peu de libertés : on évite d\'y aller.',
  },
  {
    id: 'fuite-4',
    niveau: 2,
    theme: 'Fuir du bon côté',
    titre: 'La pierre près du coin',
    consigne: 'Blanc joue. Sauvez votre pierre pendant les 3 coups de Noir.',
    lignes: P4,
    role: 'defenseur',
    cible: { x: 2, y: 1 },
    profondeur: 3,
    solutions: [{ x: 3, y: 1 }],
    pieges: [{ pos: { x: 2, y: 0 }, texte: 'Vous reculez sur le bord : Noir joue (3,1) et vous enferme.' }],
    indice: 'Les pierres noires en diagonale vous poussent vers le coin : n\'y allez pas.',
    explication: 'Blanc sort vers la droite, loin du coin et des pierres noires. Reculer vers un coin occupé par l\'adversaire revient à se laisser capturer.',
  },
  {
    id: 'fuite-5',
    niveau: 2,
    theme: 'Fuir du bon côté',
    titre: 'Vers l\'espace libre',
    consigne: 'Blanc joue. Sauvez votre pierre pendant les 3 coups de Noir.',
    lignes: P5,
    role: 'defenseur',
    cible: { x: 2, y: 1 },
    profondeur: 3,
    solutions: [{ x: 1, y: 1 }],
    pieges: [{ pos: { x: 2, y: 0 }, texte: 'Vous allez sur le bord : Noir joue (1,1) et ferme la sortie.' }],
    indice: 'Cherchez le côté où Noir n\'a aucune pierre.',
    explication: 'Blanc prolonge vers le côté libre. Quand vous défendez, cherchez toujours la direction où l\'adversaire n\'a pas encore de pierres.',
  },
  {
    id: 'piege-bord-1',
    niveau: 2,
    theme: 'Pièges classiques',
    titre: 'L\'atari trop rapide',
    consigne: 'Noir joue et capture la pierre blanche du bord en 3 coups au plus. Un atari tentant échoue.',
    lignes: ['.........', '.........', '.........', 'OX.......', '..X......', '.........', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 0, y: 3 },
    profondeur: 3,
    solutions: [{ x: 0, y: 2 }],
    pieges: [{ pos: { x: 0, y: 4 }, texte: 'Blanc répond (0,2) et file vers le haut : il y a tout l\'espace. L\'atari a poussé la pierre du mauvais côté.' }],
    indice: 'Regardez où se trouve votre pierre d\'appui : elle est en bas. Poussez dans sa direction.',
    explication: 'Noir joue (0,2) : Blanc doit descendre, vers la pierre noire en (2,4), et manque de libertés. Même position que l\'exercice « Une pierre collée au bord », mais retournée : le bon atari dépend de l\'endroit où sont vos pierres.',
  },
  {
    id: 'piege-bord-2',
    niveau: 2,
    theme: 'Pièges classiques',
    titre: 'Pierre prise en sandwich',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus. Un atari tentant échoue.',
    lignes: ['.........', '.........', '..X......', 'XOX......', '.........', '.........', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 1, y: 3 },
    profondeur: 3,
    solutions: [{ x: 1, y: 4 }],
    pieges: [{ pos: { x: 1, y: 2 }, texte: 'Blanc répond (1,4) et s\'échappe vers le bas, du côté ouvert.' }],
    indice: 'Une des deux libertés mène vers du vide, l\'autre vers vos pierres. Fermez la première.',
    explication: 'Noir ferme la sortie du bas. Blanc ne peut que monter, vers les pierres noires du haut, et y est capturé. Poussez toujours vers vos propres pierres.',
  },
  {
    id: 'piege-bord-3',
    niveau: 2,
    theme: 'Pièges classiques',
    titre: 'Le dernier appui',
    consigne: 'Noir joue et capture la pierre blanche en 3 coups au plus. Un atari tentant échoue.',
    lignes: ['.........', '.........', 'X........', 'O........', '.........', '.X.......', '.........', '.........', '.........'],
    role: 'attaquant',
    cible: { x: 0, y: 3 },
    profondeur: 3,
    solutions: [{ x: 1, y: 3 }],
    pieges: [{ pos: { x: 0, y: 4 }, texte: 'Blanc répond (1,3) et s\'échappe vers le centre.' }],
    indice: 'La pierre blanche est contre le bord. Une seule de ses libertés mène vers le centre : fermez-la.',
    explication: 'Noir joue (1,3) : Blanc ne peut que descendre le long du bord, vers la pierre noire en (1,5), et finit sans libertés.',
  },
];

// ---------- Niveau 3 : vie et mort dans le coin ----------

interface FormeYeux {
  id: string;
  nom: string;
  /** Les rangées 0 à 4 du coin (le reste du plateau est vide). Les espaces des yeux sont les points vides du bloc blanc. */
  rangees: string[];
  /** Le point vital et sa description. */
  vital: Position;
  quel: string;
  /** Les autres intersections de l'espace des yeux (les coups qui échouent). */
  autres: Position[];
  explication: string;
}

const MUR = '.........';
const bloc = (r: string[]): string[] => [...r.map((x) => x.padEnd(9, '.')), MUR, MUR, MUR, MUR];

const FORMES: FormeYeux[] = [
  {
    id: 'trois-ligne',
    nom: 'Trois en ligne',
    rangees: ['...OX', 'OOOOX', 'OOOOX', 'OOOOX', 'XXXXX'],
    vital: { x: 1, y: 0 },
    quel: 'le point du milieu',
    autres: [{ x: 0, y: 0 }, { x: 2, y: 0 }],
    explication: 'Trois intersections libres en ligne forment un espace trop étroit pour deux yeux, sauf si on joue en son milieu. Si Noir y joue, il ne reste à Blanc que deux bouts séparés qu\'il ne peut pas transformer en yeux : le groupe meurt. Si Blanc y joue, les deux bouts deviennent deux yeux distincts : le groupe vit.',
  },
  {
    id: 'trois-coude',
    nom: 'Trois coudé',
    rangees: ['..OOX', '.OOOX', 'OOOOX', 'OOOOX', 'XXXXX'],
    vital: { x: 0, y: 0 },
    quel: 'le point du coude (dans le coin)',
    autres: [{ x: 1, y: 0 }, { x: 0, y: 1 }],
    explication: 'Trois intersections en forme de coude : le point vital est celui du coude, dans le coin. Joué par Noir, il laisse deux petits espaces qui ne font pas d\'yeux ; joué par Blanc, il en fait deux.',
  },
  {
    id: 't-quatre',
    nom: 'T de quatre',
    rangees: ['O.OOX', '...OX', 'OOOOX', 'OOOOX', 'XXXXX'],
    vital: { x: 1, y: 1 },
    quel: 'le point central du T',
    autres: [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 1 }],
    explication: 'Quatre intersections en T : le point central est vital. Si Noir y joue, il reste trois petits espaces séparés qui ne donnent pas deux vrais yeux ; si Blanc y joue, il en fait deux. Attention : un T dont la barre longe le bord, lui, vit toujours.',
  },
  {
    id: 'trois-ligne-2',
    nom: 'Trois en ligne sur la deuxième ligne',
    rangees: ['OOOOX', '...OX', 'OOOOX', 'OOOOX', 'XXXXX'],
    vital: { x: 1, y: 1 },
    quel: 'le point du milieu',
    autres: [{ x: 0, y: 1 }, { x: 2, y: 1 }],
    explication: 'Même forme que « Trois en ligne », décalée d\'une ligne : le point du milieu reste vital, que le groupe soit au bord ou non. Le reconnaître vite, c\'est la base de la vie et de la mort.',
  },
];

function formeEnTactiques(f: FormeYeux): Tactique[] {
  const lignes = bloc(f.rangees);
  const base = {
    niveau: 3 as const,
    theme: 'Vie et mort',
    lignes,
    cible: { x: 3, y: 0 }, // une pierre du bloc blanc : présente dans les quatre formes
    profondeur: 6,
    solutions: [f.vital],
  };
  return [
    {
      ...base,
      id: `vm-attaque-${f.id}`,
      titre: `${f.nom} : tuer`,
      consigne: 'Noir joue. Ce groupe blanc n\'a qu\'un espace d\'yeux : trouvez le coup qui l\'empêche de faire deux yeux et le tue.',
      role: 'attaquant',
      pieges: f.autres.map((pos) => ({ pos, texte: `Ce n'est pas le point vital : Blanc joue lui-même ${f.quel} et fait deux yeux. Le groupe est vivant.` })),
      indice: 'Ne remplissez pas un bout de l\'espace : cherchez le point qui, une fois occupé, le coupe en morceaux inutiles.',
      explication: `${f.explication} Ici, le point vital est ${f.quel}.`,
    },
    {
      ...base,
      id: `vm-defense-${f.id}`,
      titre: `${f.nom} : vivre`,
      consigne: 'Blanc joue. Faites deux yeux pour que ce groupe ne soit jamais capturé.',
      role: 'defenseur',
      manches: 1,
      pieges: f.autres.map((pos) => ({ pos, texte: `Ce n'est pas le point vital : Noir joue lui-même ${f.quel} et votre groupe n'a plus qu'un œil. Il est mort.` })),
      indice: 'Deux yeux, c\'est deux espaces séparés que Noir ne peut pas remplir. Quel point les sépare ?',
      explication: `${f.explication} Ici, le point vital est ${f.quel}.`,
    },
  ];
}

PARCOURS.push(...FORMES.flatMap(formeEnTactiques));
