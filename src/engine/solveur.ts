import { groupeDe } from './groupe';
import type { Partie } from './partie';
import type { Position } from './types';

/**
 * Petit solveur de problèmes de tactique (« tsumego »). Il répond à une question précise :
 * « l'attaquant peut-il capturer la pierre visée en `profondeur` coups, quoi que fasse le défenseur ? »
 * Il sert à vérifier les exercices (aucun exercice faux) et à faire répondre l'ordinateur.
 *
 * Limites assumées : la recherche reste dans une zone rectangulaire, et les passes ne sont pas
 * proposées à l'attaquant (le défenseur peut passer, ce qui évite de le forcer à se nuire).
 */

export interface Zone {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Probleme {
  /** Une pierre du groupe visé : si cette intersection devient vide, le groupe est capturé. */
  cible: Position;
  /** Nombre maximal de coups de l'attaquant. */
  profondeur: number;
  /** Coups cherchés uniquement dans ce rectangle (inclus). Tout le plateau par défaut. */
  zone?: Zone;
  /** Ne propose que les intersections à moins de `rayon` cases (en carré) du groupe visé : écarte les coups sans rapport. */
  rayon?: number;
}

/** Résultat d'un coup : joue la position, ou `null` pour une passe. */
type Coup = Position | null;

const dansLaZone = (p: Position, z?: Zone): boolean => !z || (p.x >= z.x0 && p.x <= z.x1 && p.y >= z.y0 && p.y <= z.y1);

function candidats(partie: Partie, cible: Position, zone?: Zone, rayon?: number): Position[] {
  const res: Position[] = [];
  const t = partie.plateau.taille;
  const pierres = rayon !== undefined ? (groupeDe(partie.plateau, cible)?.pierres ?? []) : [];
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < t; x++) {
      const pos = { x, y };
      if (!dansLaZone(pos, zone) || partie.plateau.lire(pos) !== null) continue;
      if (rayon !== undefined && !pierres.some((q) => Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) <= rayon)) continue;
      res.push(pos);
    }
  }
  return res;
}

/**
 * Quand le groupe visé est en atari (une seule liberté), le défenseur n'a que deux façons de l'aider :
 * prolonger sur sa liberté, ou capturer un groupe adverse voisin lui-même en atari.
 * Ne regarder que ces coups réduit énormément la recherche dans les séquences forcées (échelles…).
 */
function reponsesForcees(partie: Partie, cible: Position): Position[] | null {
  const g = groupeDe(partie.plateau, cible);
  if (!g || g.libertes.length !== 1) return null;
  const forcees: Position[] = [...g.libertes];
  const couleur = partie.plateau.lire(cible);
  const vus = new Set<string>();
  for (const pierre of g.pierres) {
    for (const v of partie.plateau.voisins(pierre)) {
      const c = partie.plateau.lire(v);
      if (c === null || c === couleur || vus.has(`${v.x},${v.y}`)) continue;
      const voisin = groupeDe(partie.plateau, v)!;
      voisin.pierres.forEach((q) => vus.add(`${q.x},${q.y}`));
      if (voisin.libertes.length === 1) forcees.push(voisin.libertes[0]!);
    }
  }
  return forcees;
}

/** Les coups légaux (avec la passe en option), chacun accompagné de la partie obtenue. */
function suites(partie: Partie, probleme: Probleme, avecPasse: boolean, defenseur = false): { coup: Coup; apres: Partie }[] {
  const liste: { coup: Coup; apres: Partie }[] = [];
  const forcees = defenseur ? reponsesForcees(partie, probleme.cible) : null;
  const pos0 = forcees ?? candidats(partie, probleme.cible, probleme.zone, probleme.rayon);
  for (const pos of pos0) {
    if (partie.plateau.lire(pos) !== null) continue;
    const essai = partie.copie();
    if (essai.jouer(pos).ok) liste.push({ coup: pos, apres: essai });
  }
  if ((avecPasse && !forcees) || liste.length === 0) {
    const essai = partie.copie();
    if (essai.passer().ok) liste.push({ coup: null, apres: essai });
  }
  return liste;
}

class Recherche {
  private readonly memoire = new Map<string, boolean>();

  constructor(private readonly probleme: Probleme) {}

  private capturee(p: Partie): boolean {
    return p.plateau.lire(this.probleme.cible) === null;
  }

  private cle(p: Partie, n: number, role: string): string {
    return `${role}${n}${p.joueurCourant[0]}${p.plateau.toString()}`;
  }

  /** L'attaquant est au trait avec `n` coups : peut-il capturer ? */
  attaqueGagne(p: Partie, n: number): boolean {
    if (n <= 0) return false;
    const k = this.cle(p, n, 'A');
    const connu = this.memoire.get(k);
    if (connu !== undefined) return connu;
    let gagne = false;
    const options = suites(p, this.probleme, false);
    // Les coups qui laissent le moins de libertés au groupe visé (ataris) d'abord : on trouve la solution plus vite.
    const libs = (q: Partie): number => groupeDe(q.plateau, this.probleme.cible)?.libertes.length ?? 0;
    options.sort((a, b) => libs(a.apres) - libs(b.apres));
    for (const { apres } of options) {
      if (this.capturee(apres) || (n > 1 && !this.defenseSurvit(apres, n - 1))) {
        gagne = true;
        break;
      }
    }
    this.memoire.set(k, gagne);
    return gagne;
  }

  /** Le défenseur est au trait, l'attaquant a encore `n` coups : peut-il éviter la capture ? */
  defenseSurvit(p: Partie, n: number): boolean {
    if (n <= 0) return true;
    const k = this.cle(p, n, 'D');
    const connu = this.memoire.get(k);
    if (connu !== undefined) return connu;
    let survit = false;
    for (const { apres } of suites(p, this.probleme, true, true)) {
      if (!this.capturee(apres) && !this.attaqueGagne(apres, n)) {
        survit = true;
        break;
      }
    }
    this.memoire.set(k, survit);
    return survit;
  }
}

/** Les coups qui font gagner le joueur au trait dans la partie, s'il est l'attaquant (`role` = 'attaquant') ou le défenseur. */
export function coupsGagnants(partie: Partie, probleme: Probleme, role: 'attaquant' | 'defenseur'): Position[] {
  const r = new Recherche(probleme);
  const gagnants: Position[] = [];
  for (const { coup, apres } of suites(partie, probleme, role === 'defenseur')) {
    if (!coup) continue;
    const captureImmediate = apres.plateau.lire(probleme.cible) === null;
    const ok =
      role === 'attaquant'
        ? captureImmediate || (probleme.profondeur > 1 && !r.defenseSurvit(apres, probleme.profondeur - 1))
        : !captureImmediate && !r.attaqueGagne(apres, probleme.profondeur);
    if (ok) gagnants.push(coup);
  }
  return gagnants;
}

/**
 * La meilleure réponse de l'adversaire après le coup du joueur (partie déjà jouée) :
 * quand l'adversaire est le défenseur, un coup qui évite la capture s'il existe, sinon le plus résistant ;
 * quand c'est l'attaquant, un coup qui capture quoi qu'il arrive s'il existe.
 * `restants` = coups encore permis à l'attaquant. Renvoie null pour « passer ».
 */
export function reponseAdverse(apres: Partie, probleme: Probleme, role: 'attaquant' | 'defenseur', restants: number): Position | null {
  const r = new Recherche(probleme);
  const options = suites(apres, probleme, role === 'attaquant', role === 'attaquant');
  // L'adversaire du joueur : défenseur si le joueur attaque, attaquant sinon.
  const reponse = role === 'attaquant' ? 'defenseur' : 'attaquant';
  let meilleur: { coup: Coup; note: number } | null = null;
  for (const { coup, apres: q } of options) {
    const prise = q.plateau.lire(probleme.cible) === null;
    let note: number;
    if (reponse === 'defenseur') {
      note = prise ? -1 : r.attaqueGagne(q, restants) ? 0 : 2; // survit sûrement > survit peut-être > capturé
    } else {
      note = prise ? 2 : restants > 1 && !r.defenseSurvit(q, restants - 1) ? 1 : 0;
    }
    // À valeur égale, l'attaquant serre le groupe (moins de libertés) et le défenseur l'élargit.
    const libs = groupeDe(q.plateau, probleme.cible)?.libertes.length ?? 0;
    note += reponse === 'defenseur' ? libs / 100 : (20 - libs) / 100;
    if (!meilleur || note > meilleur.note) meilleur = { coup, note };
  }
  return meilleur ? meilleur.coup : null;
}
