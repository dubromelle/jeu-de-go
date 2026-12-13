import { Plateau } from './plateau';
import { adversaire, type Couleur, type Position } from './types';

export type RaisonRefus = 'hors-plateau' | 'case-occupee' | 'partie-terminee';

export type ResultatCoup = { ok: true } | { ok: false; raison: RaisonRefus };

/** Une partie de go : le noir commence, puis les joueurs alternent. */
export class Partie {
  readonly plateau: Plateau;
  joueurCourant: Couleur = 'noir';

  constructor(taille: number = 9) {
    this.plateau = new Plateau(taille);
  }

  jouer(pos: Position): ResultatCoup {
    if (!this.plateau.dansLePlateau(pos)) return { ok: false, raison: 'hors-plateau' };
    if (this.plateau.lire(pos) !== null) return { ok: false, raison: 'case-occupee' };
    this.plateau.ecrire(pos, this.joueurCourant);
    this.joueurCourant = adversaire(this.joueurCourant);
    return { ok: true };
  }
}
