import { compter, KOMI_PAR_DEFAUT, type Score } from './comptage';
import { groupeDe } from './groupe';
import { coupAleatoire } from './ia/outils';
import type { Alea } from './ia/types';
import { Partie } from './partie';
import type { Plateau } from './plateau';
import { adversaire, type Couleur, type Position } from './types';

/**
 * Pierres mortes : en fin de partie, des pierres peuvent rester sur le plateau sans être capturées
 * alors qu'elles ne peuvent plus échapper. Les joueurs se mettent d'accord pour les retirer avant de compter.
 * Ici, une simulation propose les groupes morts ; le joueur confirme ou corrige.
 */

const cle = ({ x, y }: Position): string => `${x},${y}`;

/** Retire du plateau les groupes qui contiennent l'une des positions données (copie, l'original est intact). */
export function sansLesMorts(plateau: Plateau, morts: Position[]): Plateau {
  const copie = plateau.copie();
  for (const pos of morts) {
    const g = groupeDe(copie, pos);
    if (g) g.pierres.forEach((p) => copie.ecrire(p, null));
  }
  return copie;
}

/** Score une fois les pierres mortes retirées. */
export function compterAvecMortes(plateau: Plateau, morts: Position[], komi: number = KOMI_PAR_DEFAUT): Score {
  return compter(sansLesMorts(plateau, morts), komi);
}

/** À qui appartient chaque intersection : à la couleur de sa pierre, ou à la seule couleur qui borde sa région vide. */
function proprietaires(plateau: Plateau): (Couleur | null)[] {
  const t = plateau.taille;
  const res: (Couleur | null)[] = new Array<Couleur | null>(t * t).fill(null);
  const vus = new Set<string>();
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < t; x++) {
      const c = plateau.lire({ x, y });
      if (c !== null) {
        res[y * t + x] = c;
        continue;
      }
      if (vus.has(cle({ x, y }))) continue;
      const region: Position[] = [];
      const bords = new Set<Couleur>();
      const pile: Position[] = [{ x, y }];
      vus.add(cle({ x, y }));
      while (pile.length > 0) {
        const p = pile.pop()!;
        region.push(p);
        for (const v of plateau.voisins(p)) {
          const cv = plateau.lire(v);
          if (cv !== null) bords.add(cv);
          else if (!vus.has(cle(v))) {
            vus.add(cle(v));
            pile.push(v);
          }
        }
      }
      const proprio = bords.size === 1 ? [...bords][0]! : null;
      region.forEach((p) => (res[p.y * t + p.x] = proprio));
    }
  }
  return res;
}

export interface OptionsMortes {
  /** Nombre de parties simulées à partir de la position finale. */
  simulations?: number;
  /** Un groupe est proposé comme mort si, en moyenne, ses pierres changent de camp dans au moins cette part des simulations. */
  seuil?: number;
}

/**
 * Propose les groupes morts de la position : on joue au hasard (sans remplir ses yeux) à partir de la position
 * finale, puis on regarde ce qu'il advient de chaque groupe. Renvoie une pierre par groupe mort.
 * La simulation peut se tromper dans des positions compliquées : c'est une proposition, pas un verdict.
 */
export function proposerMortes(plateau: Plateau, alea: Alea, options: OptionsMortes = {}): Position[] {
  const { simulations = 120, seuil = 0.7 } = options;
  const t = plateau.taille;
  const texte = plateau.toString();
  const lignes = Array.from({ length: t }, (_, y) => texte.slice(y * t, (y + 1) * t));

  // changements[i] = nombre de simulations où l'intersection i finit chez l'adversaire de sa pierre.
  const changements = new Array<number>(t * t).fill(0);
  for (let s = 0; s < simulations; s++) {
    const partie = Partie.depuisTexte(lignes, 'noir');
    for (let i = 0; i < t * t * 2 && !partie.terminee; i++) {
      const pos = coupAleatoire(partie, alea);
      if (pos) partie.jouer(pos);
      else partie.passer();
    }
    const fin = proprietaires(partie.plateau);
    for (let y = 0; y < t; y++) {
      for (let x = 0; x < t; x++) {
        const c = plateau.lire({ x, y });
        if (c !== null && fin[y * t + x] === adversaire(c)) changements[y * t + x]!++;
      }
    }
  }

  const morts: Position[] = [];
  const vus = new Set<string>();
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < t; x++) {
      if (plateau.lire({ x, y }) === null || vus.has(cle({ x, y }))) continue;
      const g = groupeDe(plateau, { x, y })!;
      g.pierres.forEach((p) => vus.add(cle(p)));
      const moyenne = g.pierres.reduce((somme, p) => somme + changements[p.y * t + p.x]!, 0) / (g.pierres.length * simulations);
      if (moyenne >= seuil) morts.push(g.pierres[0]!);
    }
  }
  return morts;
}
