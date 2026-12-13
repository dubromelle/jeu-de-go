import { describe, expect, it } from 'vitest';
import { Partie } from '../src/engine/partie';

/** Position de ko classique : noir peut capturer en (2,1), puis blanc ne peut pas reprendre aussitôt en (1,1). */
function positionDeKo(): Partie {
  return Partie.depuisTexte(['.XO.', 'XO.O', '.XO.', '....'], 'noir');
}

describe('ko', () => {
  it('interdit de reprendre immédiatement', () => {
    const g = positionDeKo();
    // Noir capture en (2,1) : la pierre blanche (1,1) disparaît.
    expect(g.jouer({ x: 2, y: 1 })).toEqual({ ok: true, captures: 1 });
    // Blanc voudrait reprendre en (1,1) : cela recréerait la position d'avant.
    expect(g.jouer({ x: 1, y: 1 })).toEqual({ ok: false, raison: 'ko' });
    expect(g.joueurCourant).toBe('blanc');
  });

  it('autorise la reprise après un autre coup (la position est alors différente)', () => {
    const g = positionDeKo();
    g.jouer({ x: 2, y: 1 });
    g.jouer({ x: 3, y: 3 }); // blanc joue ailleurs
    g.jouer({ x: 0, y: 3 }); // noir répond ailleurs
    expect(g.jouer({ x: 1, y: 1 }).ok).toBe(true);
  });
});

describe('passe', () => {
  it('passer change le joueur sans poser de pierre', () => {
    const g = new Partie();
    expect(g.passer()).toEqual({ ok: true });
    expect(g.joueurCourant).toBe('blanc');
    expect(g.plateau.toString()).toBe('.'.repeat(81));
  });

  it('deux passes consécutives terminent la partie', () => {
    const g = new Partie();
    g.passer();
    expect(g.terminee).toBe(false);
    g.passer();
    expect(g.terminee).toBe(true);
    expect(g.jouer({ x: 0, y: 0 })).toEqual({ ok: false, raison: 'partie-terminee' });
    expect(g.passer()).toEqual({ ok: false, raison: 'partie-terminee' });
  });

  it('un coup entre deux passes remet le compteur à zéro', () => {
    const g = new Partie();
    g.passer();
    g.jouer({ x: 4, y: 4 });
    g.passer();
    expect(g.terminee).toBe(false);
  });
});
