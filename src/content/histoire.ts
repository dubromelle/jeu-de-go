export interface Epoque {
  periode: string;
  titre: string;
  texte: string;
}

export const HISTOIRE: Epoque[] = [
  {
    periode: 'Légende : vers 2300 av. J.-C.',
    titre: 'Un jeu d\'origine légendaire',
    texte: 'Selon la tradition chinoise, l\'empereur Yao aurait inventé le go pour éduquer son fils. C\'est une légende : aucune trace archéologique ne remonte aussi loin. Le jeu s\'appelle en chinois weiqi, « le jeu d\'encerclement ».',
  },
  {
    periode: 'VIe siècle av. J.-C.',
    titre: 'Les premières traces écrites',
    texte: 'Les textes chinois anciens mentionnent un jeu de stratégie joué avec des pierres, généralement identifié au go : une chronique évoque une partie vers 548 av. J.-C., et Confucius en parle sous le nom de yi.',
  },
  {
    periode: 'Antiquité et Moyen Âge, en Chine',
    titre: 'Un art de lettré',
    texte: 'Le go devient l\'un des quatre arts que doit maîtriser le lettré chinois, avec la musique, la calligraphie et la peinture. Le plateau a d\'abord eu moins de lignes que les 19 d\'aujourd\'hui : le 19 × 19 s\'impose au fil des siècles.',
  },
  {
    periode: 'Au plus tard aux VIIe et VIIIe siècles',
    titre: 'Vers la Corée et le Japon',
    texte: 'Le jeu gagne la Corée, où il s\'appelle baduk, et le Japon, où il prend le nom d\'igo ou simplement go. Un plateau de go du VIIIe siècle est conservé au Shōsōin, le trésor impérial de Nara, au Japon.',
  },
  {
    periode: 'Début du XVIIe siècle',
    titre: 'Le go devient une profession',
    texte: 'Au Japon, le pouvoir des shoguns Tokugawa soutient des écoles de go dont les meilleurs joueurs sont payés pour jouer et enseigner. Cette tradition fait naître le go professionnel, ses titres et ses grandes rivalités.',
  },
  {
    periode: 'Années 1880',
    titre: 'Le go arrive en Occident',
    texte: 'Le chimiste allemand Oskar Korschelt, qui vivait au Japon, publie en 1880 et 1881 un article détaillé sur le jeu en Europe. Des clubs apparaissent ensuite peu à peu, d\'abord en Allemagne puis dans d\'autres pays.',
  },
  {
    periode: 'XXe siècle',
    titre: 'Modernisation et nouvelles puissances',
    texte: 'L\'association japonaise Nihon Ki-in est fondée en 1924. Dans les années 1930, Go Seigen et Kitani Minoru renouvellent les ouvertures. Au fil du siècle, la Corée et la Chine deviennent à leur tour de grandes puissances du go.',
  },
  {
    periode: 'Avant 2015',
    titre: 'Le défi des ordinateurs',
    texte: 'Pendant des décennies, le go résiste aux ordinateurs. Un plateau de 19 × 19 compte plus de 10 puissance 170 positions légales, bien plus que d\'atomes dans l\'univers observable (environ 10 puissance 80) : impossible de tout essayer, comme aux échecs.',
  },
  {
    periode: '2015 à 2017',
    titre: 'AlphaGo',
    texte: 'En octobre 2015, le programme AlphaGo de DeepMind bat le champion européen Fan Hui 5 à 0. En mars 2016, à Séoul, il bat Lee Sedol, l\'un des meilleurs joueurs du monde, par 4 victoires à 1. En 2017, il bat Ke Jie 3 à 0. Un coup d\'AlphaGo, le « coup 37 » de la deuxième partie contre Lee Sedol, a surpris tous les experts.',
  },
  {
    periode: 'Depuis 2017',
    titre: 'L\'intelligence artificielle, nouvel outil',
    texte: 'AlphaGo Zero apprend seul, en jouant contre lui-même, et dépasse son prédécesseur. Aujourd\'hui, des programmes libres comme KataGo servent d\'outils d\'analyse aux joueurs de tous niveaux. Le go n\'a pas disparu : on y joue plus que jamais, en ligne comme dans les clubs. L\'intelligence artificielle y est devenue un entraîneur, pas un remplaçant.',
  },
];

export interface Terme {
  mot: string;
  definition: string;
}

export const GLOSSAIRE: Terme[] = [
  { mot: 'Goban', definition: 'Le plateau de jeu.' },
  { mot: 'Hoshi', definition: 'Les points de repère dessinés sur le goban.' },
  { mot: 'Atari', definition: 'Un groupe qui n\'a plus qu\'une liberté : il est menacé de capture.' },
  { mot: 'Ko', definition: 'Règle qui interdit de recréer une position déjà vue (reprise immédiate d\'une pierre).' },
  { mot: 'Komi', definition: 'Points donnés à Blanc en compensation du premier coup de Noir.' },
  { mot: 'Tsumego', definition: 'Problème de vie et de mort : trouver le coup qui sauve ou capture un groupe.' },
  { mot: 'Kyu et dan', definition: 'Niveaux des joueurs. Les kyu sont les niveaux d\'apprentissage (un petit nombre est un meilleur niveau), les dan viennent ensuite.' },
  { mot: 'Weiqi, baduk, igo', definition: 'Le nom du jeu en chinois, en coréen et en japonais.' },
];
