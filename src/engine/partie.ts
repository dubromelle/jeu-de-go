import { type Score } from './comptage';
import { Plateau } from './plateau';
import { type Couleur, type Position } from './types';

export type RaisonRefus = 'hors-plateau' | 'case-occupee' | 'suicide' | 'ko' | 'partie-terminee';

export type ResultatPasse = { ok: true } | { ok: false; raison: 'partie-terminee' };

export type ResultatCoup = { ok: true; captures: number } | { ok: false; raison: RaisonRefus };

/**
 * Une partie de go : le noir commence, puis les joueurs alternent.
 * Les jalons 1, 3, 4 et 5 se jouent ici. Les attributs et le constructeur sont fournis.
 */
export class Partie {
  plateau: Plateau;
  joueurCourant: Couleur = 'noir';
  /** Nombre de pierres adverses capturées par chaque joueur. */
  readonly captures: Record<Couleur, number> = { noir: 0, blanc: 0 };
  /** Nombre de passes consécutives : deux passes de suite terminent la partie (jalon 4). */
  private passesConsecutives = 0;
  /** Toutes les positions déjà vues, sous forme de texte (jalon 4 : règle du ko). */
  private readonly positionsVues = new Set<string>();

  constructor(taille: number = 9) {
    this.plateau = new Plateau(taille);
    this.positionsVues.add(this.plateau.toString());
  }

  /** FOURNI : crée une partie depuis un plateau dessiné. Sert aux tests et aux exercices. */
  static depuisTexte(lignes: string[], joueur: Couleur = 'noir'): Partie {
    const partie = new Partie(lignes.length);
    partie.plateau = Plateau.depuisTexte(lignes);
    partie.joueurCourant = joueur;
    partie.positionsVues.add(partie.plateau.toString());
    return partie;
  }

  /** FOURNI : deux passes consécutives terminent la partie. */
  get terminee(): boolean {
    return this.passesConsecutives >= 2;
  }

  /**
   * À FAIRE, en plusieurs fois :
   *  - jalon 1 : refuser hors plateau et case occupée, poser la pierre, changer de joueur ;
   *  - jalon 3 : capturer les groupes adverses sans liberté, refuser le suicide ;
   *  - jalon 4 : refuser de recréer une position déjà vue (ko), refuser si la partie est terminée,
   *    remettre le compteur de passes à zéro.
   * Conseil : essayer le coup sur `this.plateau.copie()` et ne remplacer le vrai plateau
   * que si le coup est accepté.
   */
  jouer(pos: Position): ResultatCoup {
    void pos;
    throw new Error('À implémenter (jalons 1, 3 et 4)');
  }

  /** À FAIRE (jalon 4) : le joueur courant passe. Refuser si la partie est déjà terminée. */
  passer(): ResultatPasse {
    throw new Error('À implémenter (jalon 4)');
  }

  /** À FAIRE (jalon 5) : score actuel, en s'appuyant sur `compter` de comptage.ts. */
  score(komi?: number): Score {
    void komi;
    throw new Error('À implémenter (jalon 5)');
  }
}
