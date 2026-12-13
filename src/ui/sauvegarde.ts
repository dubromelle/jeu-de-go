import { HANDICAP_MAX } from '../engine/handicap';
import type { Niveau } from '../engine/ia';
import type { Couleur, Position } from '../engine/types';

/**
 * Sauvegarde de la partie en cours dans le navigateur (localStorage) : seulement la liste des coups,
 * la partie est reconstruite en les rejouant. Rien n'est envoyé sur Internet.
 */
const CLE = 'jeu-de-go:partie:v1';

export interface Sauvegarde {
  mode: 'deux' | 'ordi';
  niveau: Niveau;
  humain: Couleur;
  /** Pierres de handicap de Noir (0 ou 2 à 5). */
  handicap: number;
  /** Les coups dans l'ordre ; `null` = passe. Noir joue en premier. */
  coups: (Position | null)[];
}

const estPosition = (c: unknown): c is Position =>
  typeof c === 'object' && c !== null && Number.isInteger((c as Position).x) && Number.isInteger((c as Position).y);

export function lireSauvegarde(): Sauvegarde | null {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return null;
    const s = JSON.parse(brut) as Partial<Sauvegarde>;
    s.handicap ??= 0;
    const valide =
      Number.isInteger(s.handicap) &&
      s.handicap >= 0 &&
      s.handicap <= HANDICAP_MAX &&
      s.handicap !== 1 &&
      (s.mode === 'deux' || s.mode === 'ordi') &&
      (s.humain === 'noir' || s.humain === 'blanc') &&
      typeof s.niveau === 'string' &&
      Array.isArray(s.coups) &&
      s.coups.every((c) => c === null || estPosition(c));
    return valide ? (s as Sauvegarde) : null;
  } catch {
    return null;
  }
}

export function ecrireSauvegarde(s: Sauvegarde): void {
  try {
    if (s.coups.length === 0) localStorage.removeItem(CLE);
    else localStorage.setItem(CLE, JSON.stringify(s));
  } catch {
    /* navigateur sans stockage : on joue sans mémoire */
  }
}
