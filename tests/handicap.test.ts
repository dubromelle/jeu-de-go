import { beforeEach, describe, expect, it } from 'vitest';
import { pierresDeHandicap } from '../src/engine/handicap';
import { Partie } from '../src/engine/partie';
import { lireSauvegarde } from '../src/ui/sauvegarde';

describe('handicap', () => {
  it('donne 2 à 5 pierres noires sur des points distincts du goban', () => {
    for (const n of [2, 3, 4, 5]) {
      const pierres = pierresDeHandicap(n);
      expect(pierres).toHaveLength(n);
      expect(new Set(pierres.map((p) => `${p.x},${p.y}`)).size).toBe(n);
      expect(pierres.every((p) => p.x >= 0 && p.x < 9 && p.y >= 0 && p.y < 9)).toBe(true);
    }
  });

  it('refuse 1 pierre ou un nombre hors limites', () => {
    expect(() => pierresDeHandicap(1)).toThrow();
    expect(() => pierresDeHandicap(6)).toThrow();
    expect(() => pierresDeHandicap(-1)).toThrow();
  });

  it('Blanc joue en premier, sans komi', () => {
    const p = Partie.avecHandicap(3);
    expect(p.joueurCourant).toBe('blanc');
    expect(p.komi).toBe(0);
    expect(p.plateau.toString().split('X').length - 1).toBe(3);
    expect(p.score().komi).toBe(0);
  });

  it('une partie normale garde le komi par défaut et Noir commence', () => {
    const p = Partie.avecHandicap(0);
    expect(p.joueurCourant).toBe('noir');
    expect(p.komi).toBe(7);
  });

  it('rejoue une partie à handicap', () => {
    const p = Partie.depuisCoups([{ x: 4, y: 4 }, { x: 3, y: 4 }], 2);
    expect(p.plateau.lire({ x: 4, y: 4 })).toBe('blanc');
    expect(p.plateau.lire({ x: 3, y: 4 })).toBe('noir');
    expect(p.joueurCourant).toBe('blanc');
  });

  it('le komi suit la partie vers le Web Worker et dans les copies', () => {
    const p = Partie.avecHandicap(2);
    expect(Partie.depuisEtat(p.exporter()).komi).toBe(0);
    expect(p.copie().komi).toBe(0);
  });
});

describe('sauvegarde et handicap', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
  });

  it('une ancienne sauvegarde sans handicap reste lisible', () => {
    localStorage.setItem('jeu-de-go:partie:v1', JSON.stringify({ mode: 'deux', niveau: 'moyen', humain: 'noir', coups: [{ x: 1, y: 1 }] }));
    expect(lireSauvegarde()?.handicap).toBe(0);
  });

  it('refuse un handicap invalide', () => {
    localStorage.setItem('jeu-de-go:partie:v1', JSON.stringify({ mode: 'deux', niveau: 'moyen', humain: 'noir', handicap: 1, coups: [] }));
    expect(lireSauvegarde()).toBeNull();
  });
});
