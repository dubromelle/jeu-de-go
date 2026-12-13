import { compter, type Score } from './comptage';
import { groupeDe } from './groupe';
import { Plateau } from './plateau';
import { adversaire, type Couleur, type Position } from './types';

export type RaisonRefus = 'hors-plateau' | 'case-occupee' | 'suicide' | 'ko' | 'partie-terminee';

export type ResultatPasse = { ok: true } | { ok: false; raison: 'partie-terminee' };

export type ResultatCoup = { ok: true; captures: number } | { ok: false; raison: RaisonRefus };

/** Une partie de go : le noir commence, puis les joueurs alternent. */
export class Partie {
  plateau: Plateau;
  joueurCourant: Couleur = 'noir';
  /** Nombre de pierres adverses capturées par chaque joueur. */
  readonly captures: Record<Couleur, number> = { noir: 0, blanc: 0 };
  /** Nombre de passes consécutives : deux passes de suite terminent la partie. */
  private passesConsecutives = 0;
  /** Toutes les positions déjà vues (règle du ko : on ne peut pas en recréer une). */
  private readonly positionsVues = new Set<string>();

  constructor(taille: number = 9) {
    this.plateau = new Plateau(taille);
    this.positionsVues.add(this.plateau.toString());
  }

  /** Crée une partie depuis un plateau dessiné (X noir, O blanc, . vide) : utile pour les tests et les exercices. */
  static depuisTexte(lignes: string[], joueur: Couleur = 'noir'): Partie {
    const partie = new Partie(lignes.length);
    partie.plateau = Plateau.depuisTexte(lignes);
    partie.joueurCourant = joueur;
    partie.positionsVues.add(partie.plateau.toString());
    return partie;
  }

  get terminee(): boolean {
    return this.passesConsecutives >= 2;
  }

  /** Score actuel (comptage simple, voir comptage.ts). */
  score(komi?: number): Score {
    return compter(this.plateau, komi);
  }

  /** Le joueur courant passe son tour. Deux passes consécutives terminent la partie. */
  passer(): ResultatPasse {
    if (this.terminee) return { ok: false, raison: 'partie-terminee' };
    this.passesConsecutives++;
    this.joueurCourant = adversaire(this.joueurCourant);
    return { ok: true };
  }

  jouer(pos: Position): ResultatCoup {
    if (this.terminee) return { ok: false, raison: 'partie-terminee' };
    if (!this.plateau.dansLePlateau(pos)) return { ok: false, raison: 'hors-plateau' };
    if (this.plateau.lire(pos) !== null) return { ok: false, raison: 'case-occupee' };

    const couleur = this.joueurCourant;
    // On essaie le coup sur une copie : si le coup est refusé, le vrai plateau n'a pas bougé.
    const essai = this.plateau.copie();
    essai.ecrire(pos, couleur);

    const nbCaptures = Partie.capturerVoisins(essai, pos, adversaire(couleur));

    // Suicide : après les captures éventuelles, le groupe qui vient de jouer n'a plus de liberté.
    if (groupeDe(essai, pos)!.libertes.length === 0) return { ok: false, raison: 'suicide' };

    // Ko : on n'a pas le droit de recréer une position déjà apparue pendant la partie.
    if (this.positionsVues.has(essai.toString())) return { ok: false, raison: 'ko' };

    this.plateau = essai;
    this.positionsVues.add(essai.toString());
    this.passesConsecutives = 0;
    this.captures[couleur] += nbCaptures;
    this.joueurCourant = adversaire(couleur);
    return { ok: true, captures: nbCaptures };
  }

  /** Retire du plateau les groupes de `victime` voisins de `pos` qui n'ont plus de liberté. */
  private static capturerVoisins(plateau: Plateau, pos: Position, victime: Couleur): number {
    let total = 0;
    for (const voisin of plateau.voisins(pos)) {
      if (plateau.lire(voisin) !== victime) continue;
      const groupe = groupeDe(plateau, voisin)!;
      if (groupe.libertes.length === 0) {
        groupe.pierres.forEach((p) => plateau.ecrire(p, null));
        total += groupe.pierres.length;
      }
    }
    return total;
  }
}
