import { describe, expect, it } from 'vitest';
import { Plateau } from '../src/engine/plateau';
import { Partie } from '../src/engine/partie';

describe('Plateau', () => {
  it('est vide au départ', () => {
    const p = new Plateau(9);
    expect(p.lire({ x: 4, y: 4 })).toBeNull();
  });

  it('un coin a 2 voisins, un bord 3, le centre 4', () => {
    const p = new Plateau(9);
    expect(p.voisins({ x: 0, y: 0 })).toHaveLength(2);
    expect(p.voisins({ x: 0, y: 4 })).toHaveLength(3);
    expect(p.voisins({ x: 4, y: 4 })).toHaveLength(4);
  });

  it('refuse de lire hors du plateau', () => {
    expect(() => new Plateau(9).lire({ x: 9, y: 0 })).toThrow(RangeError);
  });

  it('la copie est indépendante', () => {
    const a = new Plateau(9);
    const b = a.copie();
    b.ecrire({ x: 0, y: 0 }, 'noir');
    expect(a.lire({ x: 0, y: 0 })).toBeNull();
  });
});

describe('Partie : poser une pierre', () => {
  it('le noir commence puis les joueurs alternent', () => {
    const g = new Partie();
    expect(g.jouer({ x: 0, y: 0 })).toEqual({ ok: true, captures: 0 });
    expect(g.plateau.lire({ x: 0, y: 0 })).toBe('noir');
    g.jouer({ x: 1, y: 0 });
    expect(g.plateau.lire({ x: 1, y: 0 })).toBe('blanc');
    expect(g.joueurCourant).toBe('noir');
  });

  it('refuse une case occupée sans changer de joueur', () => {
    const g = new Partie();
    g.jouer({ x: 2, y: 2 });
    expect(g.jouer({ x: 2, y: 2 })).toEqual({ ok: false, raison: 'case-occupee' });
    expect(g.joueurCourant).toBe('blanc');
  });

  it('refuse une case hors plateau', () => {
    expect(new Partie().jouer({ x: -1, y: 3 })).toEqual({ ok: false, raison: 'hors-plateau' });
  });
});
