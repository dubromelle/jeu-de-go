import { groupeDe } from '../groupe';
import type { Partie } from '../partie';
import type { Position } from '../types';
import { adversaire } from '../types';
import { coupsCandidats } from './outils';
import type { Joueur } from './types';

/**
 * Note un coup en regardant ce qu'il provoque (on le joue sur une copie).
 * Les poids sont des choix de réglage : un coup qui capture vaut plus qu'un coup qui menace, etc.
 */
export function noterCoup(partie: Partie, pos: Position): number {
  const moi = partie.joueurCourant;
  const { plateau } = partie;
  let note = 0;

  // Groupes en danger avant le coup : mes groupes en atari (1 liberté) et ceux de l'adversaire.
  const groupesAdverses = plateau
    .voisins(pos)
    .filter((v) => plateau.lire(v) === adversaire(moi))
    .map((v) => groupeDe(plateau, v)!);
  const enAtariAvant = plateau
    .voisins(pos)
    .filter((v) => plateau.lire(v) === moi)
    .some((v) => groupeDe(plateau, v)!.libertes.length === 1);

  const apres = partie.copie();
  const r = apres.jouer(pos);
  if (!r.ok) return -Infinity;

  note += 10 * r.captures; // capturer
  if (enAtariAvant && groupeDe(apres.plateau, pos)!.libertes.length > 1) note += 8; // sauver un groupe

  // Mettre un groupe adverse en atari (sans le capturer).
  for (const g of groupesAdverses) {
    const encore = groupeDe(apres.plateau, g.pierres[0]!);
    if (encore && encore.libertes.length === 1) note += 4;
  }

  // Se mettre soi-même en atari est dangereux (sauf si on vient de capturer).
  const libertes = groupeDe(apres.plateau, pos)!.libertes.length;
  if (libertes === 1 && r.captures === 0) note -= 7;
  note += Math.min(libertes, 4) * 0.5;

  // Léger goût pour le centre et pour rester près des pierres déjà posées.
  const centre = (plateau.taille - 1) / 2;
  note -= (Math.abs(pos.x - centre) + Math.abs(pos.y - centre)) * 0.15;
  if (plateau.voisins(pos).some((v) => plateau.lire(v) !== null)) note += 0.5;
  return note;
}

/** Niveau 2 : le meilleur coup selon `noterCoup`, avec un peu de hasard pour varier les parties. */
export const joueurHeuristique: Joueur = (partie, alea) => {
  const candidats = coupsCandidats(partie);
  if (candidats.length === 0) return { type: 'passe' };

  // Si l'adversaire vient de passer et que je gagne déjà, je passe aussi : la partie se termine.
  if (partie.passesEnCours === 1) {
    const s = partie.score();
    if (s.gagnant === partie.joueurCourant) return { type: 'passe' };
  }

  let meilleur: Position | null = null;
  let meilleureNote = -Infinity;
  for (const pos of candidats) {
    const note = noterCoup(partie, pos) + alea() * 0.4;
    if (note > meilleureNote) {
      meilleureNote = note;
      meilleur = pos;
    }
  }
  return meilleur ? { type: 'coup', pos: meilleur } : { type: 'passe' };
};
