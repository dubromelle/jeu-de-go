import { compter, KOMI_PAR_DEFAUT, type Score } from './comptage';
import { groupeDe } from './groupe';
import { pierresDeHandicap } from './handicap';
import { Plateau } from './plateau';
import { adversaire, type Couleur, type Position } from './types';

export type RaisonRefus = 'hors-plateau' | 'case-occupee' | 'suicide' | 'ko' | 'partie-terminee';

export type ResultatPasse = { ok: true } | { ok: false; raison: 'partie-terminee' };

export type ResultatCoup = { ok: true; captures: number } | { ok: false; raison: RaisonRefus };

/** L'état d'une partie sous forme de données simples : on peut l'envoyer à un Web Worker. */
export interface EtatPartie {
  /** Plateau dessiné (X noir, O blanc, . vide), une chaîne par rangée. */
  lignes: string[];
  joueur: Couleur;
  /** Positions déjà vues (règle du ko). */
  historique: string[];
  passes: number;
  /** Komi de la partie (7 par défaut, 0 avec handicap). */
  komi?: number;
}

/** Une partie de go : le noir commence, puis les joueurs alternent. */
export class Partie {
  plateau: Plateau;
  joueurCourant: Couleur = 'noir';
  /** Points donnés à Blanc au comptage final : 7 normalement, 0 quand Noir a un handicap. */
  komi: number = KOMI_PAR_DEFAUT;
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

  /**
   * Partie avec handicap : Noir pose `n` pierres d'avance, Blanc joue le premier coup et le komi
   * est supprimé (les pierres de handicap compensent). `n` = 0 donne une partie normale.
   */
  static avecHandicap(n: number): Partie {
    const partie = new Partie(9);
    if (n === 0) return partie;
    for (const pos of pierresDeHandicap(n)) partie.plateau.ecrire(pos, 'noir');
    partie.joueurCourant = 'blanc';
    partie.komi = 0;
    partie.positionsVues.add(partie.plateau.toString());
    return partie;
  }

  exporter(): EtatPartie {
    const t = this.plateau.taille;
    const texte = this.plateau.toString();
    const lignes = Array.from({ length: t }, (_, y) => texte.slice(y * t, (y + 1) * t));
    return { lignes, joueur: this.joueurCourant, historique: [...this.positionsVues], passes: this.passesConsecutives, komi: this.komi };
  }

  static depuisEtat(etat: EtatPartie): Partie {
    const partie = Partie.depuisTexte(etat.lignes, etat.joueur);
    etat.historique.forEach((h) => partie.positionsVues.add(h));
    partie.passesConsecutives = etat.passes;
    if (etat.komi !== undefined) partie.komi = etat.komi;
    return partie;
  }

  /**
   * Rejoue une suite de coups depuis une partie vide (`null` = passe). Sert à reprendre une partie
   * sauvegardée et à annuler un coup (avec le même handicap qu'au départ). Lève une erreur si un coup est illégal.
   */
  static depuisCoups(coups: (Position | null)[], handicap: number = 0): Partie {
    const partie = Partie.avecHandicap(handicap);
    coups.forEach((c, i) => {
      const r = c ? partie.jouer(c) : partie.passer();
      if (!r.ok) throw new Error(`Coup ${i + 1} illégal (${r.raison}).`);
    });
    return partie;
  }

  /** Nombre de passes consécutives en cours (0 ou 1 tant que la partie n'est pas finie). */
  get passesEnCours(): number {
    return this.passesConsecutives;
  }

  /** Copie indépendante de la partie : l'IA y essaie des coups sans toucher à la vraie partie. */
  copie(): Partie {
    const autre = new Partie(this.plateau.taille);
    autre.plateau = this.plateau.copie();
    autre.joueurCourant = this.joueurCourant;
    autre.komi = this.komi;
    autre.captures.noir = this.captures.noir;
    autre.captures.blanc = this.captures.blanc;
    autre.passesConsecutives = this.passesConsecutives;
    this.positionsVues.forEach((v) => autre.positionsVues.add(v));
    return autre;
  }

  get terminee(): boolean {
    return this.passesConsecutives >= 2;
  }

  /** Score actuel (comptage simple, voir comptage.ts). */
  score(komi: number = this.komi): Score {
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
