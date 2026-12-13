import { groupeDe } from './groupe';
import { Plateau } from './plateau';
import { adversaire, type Couleur, type Position } from './types';

export type RaisonRefus = 'hors-plateau' | 'case-occupee' | 'suicide' | 'partie-terminee';

export type ResultatCoup = { ok: true; captures: number } | { ok: false; raison: RaisonRefus };

/** Une partie de go : le noir commence, puis les joueurs alternent. */
export class Partie {
  plateau: Plateau;
  joueurCourant: Couleur = 'noir';
  /** Nombre de pierres adverses capturées par chaque joueur. */
  readonly captures: Record<Couleur, number> = { noir: 0, blanc: 0 };

  constructor(taille: number = 9) {
    this.plateau = new Plateau(taille);
  }

  jouer(pos: Position): ResultatCoup {
    if (!this.plateau.dansLePlateau(pos)) return { ok: false, raison: 'hors-plateau' };
    if (this.plateau.lire(pos) !== null) return { ok: false, raison: 'case-occupee' };

    const couleur = this.joueurCourant;
    // On essaie le coup sur une copie : si le coup est refusé, le vrai plateau n'a pas bougé.
    const essai = this.plateau.copie();
    essai.ecrire(pos, couleur);

    const nbCaptures = Partie.capturerVoisins(essai, pos, adversaire(couleur));

    // Suicide : après les captures éventuelles, le groupe qui vient de jouer n'a plus de liberté.
    if (groupeDe(essai, pos)!.libertes.length === 0) return { ok: false, raison: 'suicide' };

    this.plateau = essai;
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
