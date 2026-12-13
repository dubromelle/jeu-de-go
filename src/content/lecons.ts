import type { Position } from '../engine/types';

export interface Figure {
  /** Dessin du plateau : X noir, O blanc, . vide. */
  lignes: string[];
  /** Intersections à repérer par un point rouge (par exemple des libertés). */
  reperes?: Position[];
  legende: string;
}

export interface Lecon {
  id: string;
  titre: string;
  resume: string;
  paragraphes: string[];
  figure?: Figure;
  /** Identifiants d'exercices (voir exercices.ts) proposés à la fin de la leçon. */
  exercices: string[];
}

export const LECONS: Lecon[] = [
  {
    id: 'goban',
    titre: 'Le goban et les pierres',
    resume: 'Où et comment on pose les pierres.',
    paragraphes: [
      'Le go se joue à deux, sur une grille appelée goban. Les pierres ne se posent pas dans les cases mais sur les intersections des lignes.',
      'Le goban officiel compte 19 lignes dans chaque sens. Pour apprendre, on commence sur un plateau de 9 × 9 : les parties sont plus courtes, mais les règles sont exactement les mêmes.',
      'Noir joue en premier, puis les joueurs posent une pierre chacun leur tour. Une pierre posée ne se déplace plus : elle reste en place jusqu\'à ce qu\'elle soit capturée.',
      'Les petits points noirs du plateau s\'appellent les hoshi. Ils ne servent à rien dans les règles : ce sont seulement des repères pour se situer.',
    ],
    figure: { lignes: ['.....', '.....', '..X..', '..O..', '.....'], legende: 'Chaque pierre occupe une intersection. Ici, Noir a joué en premier puis Blanc.' },
    exercices: [],
  },
  {
    id: 'libertes',
    titre: 'Les libertés',
    resume: 'Ce qui permet à une pierre de « respirer ».',
    paragraphes: [
      'Une liberté est une intersection vide juste à côté d\'une pierre : en haut, en bas, à gauche ou à droite. Les diagonales ne comptent pas.',
      'Une pierre seule au centre du plateau a donc quatre libertés. Sur un bord elle en a trois, dans un coin seulement deux.',
      'Les pierres de même couleur voisines forment un groupe : elles partagent leurs libertés. Une case vide touchée par plusieurs pierres du groupe ne compte qu\'une seule fois.',
      'Sur la figure, le groupe noir de trois pierres a six libertés (les points rouges). La pierre blanche en prend une.',
    ],
    figure: {
      lignes: ['.....', '.XXO.', '..X..', '.....', '.....'],
      reperes: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 3 }],
      legende: 'Les six libertés du groupe noir sont repérées en rouge.',
    },
    exercices: [],
  },
  {
    id: 'capture',
    titre: 'La capture',
    resume: 'Retirer les pierres de l\'adversaire.',
    paragraphes: [
      'Quand un groupe n\'a plus aucune liberté, il est capturé : on le retire du plateau et les pierres retirées deviennent des prisonniers pour celui qui les a prises.',
      'Un groupe qui n\'a plus qu\'une seule liberté est « en atari » : il est menacé de capture au prochain coup. Jouer sur sa dernière liberté le capture.',
      'Avant de jouer, prenez l\'habitude de compter les libertés des groupes autour de vous, les vôtres comme celles de l\'adversaire.',
    ],
    figure: {
      lignes: ['.....', '..X..', '.XO..', '..X..', '.....'],
      reperes: [{ x: 3, y: 2 }],
      legende: 'La pierre blanche est en atari : sa dernière liberté est le point rouge.',
    },
    exercices: ['atari-1', 'atari-coin', 'atari-groupe'],
  },
  {
    id: 'sauver-suicide',
    titre: 'Sauver ses pierres, et le suicide',
    resume: 'Étendre une pierre en danger, et ce que les règles interdisent.',
    paragraphes: [
      'Quand une de vos pierres est en atari, vous pouvez parfois la sauver en la prolongeant : la nouvelle pierre fait partie du même groupe et apporte de nouvelles libertés. On dit qu\'on « étend » la pierre.',
      'Attention : étendre ne sauve pas toujours. Si le groupe agrandi n\'a toujours qu\'une liberté, il sera capturé au coup suivant.',
      'Il est interdit de poser une pierre qui n\'aurait aucune liberté, sauf si ce coup capture des pierres adverses (la capture libère alors des cases). Un coup interdit de ce genre s\'appelle un suicide.',
    ],
    figure: {
      lignes: ['..O..', '.O.O.', '..O..', '.....', '.....'],
      reperes: [{ x: 2, y: 1 }],
      legende: 'Noir ne peut pas jouer au point rouge : sa pierre n\'aurait aucune liberté et ne capturerait rien.',
    },
    exercices: ['sauver', 'suicide'],
  },
  {
    id: 'ko',
    titre: 'Le ko',
    resume: 'Pourquoi on n\'a pas le droit de reprendre aussitôt.',
    paragraphes: [
      'Dans certaines formes, deux joueurs pourraient se capturer une pierre chacun à leur tour, indéfiniment. Pour éviter que la partie ne tourne en rond, la règle du ko interdit de recréer une position déjà apparue dans la partie.',
      'Concrètement : si votre adversaire vient de capturer une pierre en ko, vous ne pouvez pas la reprendre tout de suite. Il faut jouer ailleurs d\'abord, une « menace de ko » qui oblige l\'adversaire à répondre, puis vous pourrez reprendre.',
      'Le ko est l\'une des idées les plus profondes du go : il donne lieu à des batailles de menaces très tactiques.',
    ],
    exercices: ['ko'],
  },
  {
    id: 'yeux',
    titre: 'Les yeux et la vie',
    resume: 'Pourquoi certains groupes ne peuvent plus être capturés.',
    paragraphes: [
      'Un œil est un espace vide entouré par vos pierres. L\'adversaire ne peut y jouer que s\'il capture quelque chose : sinon, c\'est un suicide.',
      'Un groupe qui possède deux yeux séparés ne peut plus être capturé : pour le prendre, l\'adversaire devrait occuper les deux yeux, mais il ne peut jamais jouer dans le premier sans se retrouver sans liberté. On dit que le groupe est vivant.',
      'C\'est la clé de la stratégie : plutôt que de chercher à capturer beaucoup, assurez d\'abord la vie de vos groupes. Les problèmes de vie et de mort s\'appellent des tsumego.',
    ],
    figure: {
      lignes: ['.X.X.', 'XXXXX', 'OOOOO', '.....', '.....'],
      reperes: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 0 }],
      legende: 'Le groupe noir possède trois yeux (points rouges) : il est vivant.',
    },
    exercices: ['deux-yeux'],
  },
  {
    id: 'fin-comptage',
    titre: 'La fin de partie et le comptage',
    resume: 'Qui a gagné ?',
    paragraphes: [
      'Quand un joueur ne trouve plus de coup utile, il passe. Si les deux joueurs passent l\'un après l\'autre, la partie est terminée.',
      'On compte alors les points (règle chinoise) : chaque joueur marque ses pierres présentes sur le plateau plus les intersections vides entourées uniquement par ses pierres, son territoire.',
      'Noir joue le premier et profite donc d\'un avantage. Pour compenser, Blanc reçoit des points supplémentaires, le komi (7 points sur ce site). Celui qui a le plus de points gagne.',
      'Avant de compter, il faut retirer les pierres mortes, celles qui ne pourraient plus échapper à la capture. Notre application ne les détecte pas : capturez-les avant de passer.',
    ],
    figure: {
      lignes: ['.XO..', '.XO..', '.XO..', '.XO..', '.XO..'],
      legende: 'Noir marque 5 pierres et 5 cases de territoire, Blanc 5 pierres et 10 cases, plus le komi.',
    },
    exercices: [],
  },
];
